// Supabase Edge Function: telegram-notify
// Fitur:
// 1. Konfigurasi tersimpan aman di tabel `public.telegram_settings` (RLS tertutup dari anon).
// 2. Mendukung BANYAK penerima Telegram (chat_ids: pribadi & grup).
// 3. Mode:
//    - "get_settings"  (x-admin-secret): ambil status & daftar chat_ids (token dimasking)
//    - "save_settings" (x-admin-secret): simpan token, chat_ids, zona waktu, jam rekap
//    - "test"          (x-admin-secret): kirim pesan tes ke seluruh penerima
//    - "completion"    (publik): kirim notifikasi saat peserta menyelesaikan Try Out
//    - "daily_recap"   (x-recap-secret / x-admin-secret): rekap harian pukul 22:00
//    - Telegram Webhook (update.message): balas otomatis `/start` & `/chatid` agar mudah didaftarkan

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-secret, x-recap-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const ENV_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const ENV_CHAT_IDS = (Deno.env.get("TELEGRAM_CHAT_ID") || "")
  .split(/[\s,;]+/)
  .map((s) => s.trim())
  .filter(Boolean);
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ADMIN_SECRET = Deno.env.get("TELEGRAM_ADMIN_SECRET") || Deno.env.get("TELEGRAM_RECAP_SECRET") || "";
const RECAP_SECRET = Deno.env.get("TELEGRAM_RECAP_SECRET") || ADMIN_SECRET;
const DEFAULT_TZ_OFFSET = Number(Deno.env.get("TZ_OFFSET_HOURS") || "8");
const ADMIN_USERNAME = "athafareen706";

function jsonResp(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function getSupabaseAdmin() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY tidak tersedia.");
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

function parseChatIds(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((x) => String(x).trim()).filter(Boolean))];
  }
  return [...new Set(String(raw || "").split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
}

function maskToken(token: string): string {
  if (!token) return "";
  if (token.length <= 10) return "••••";
  return `${token.slice(0, 6)}••••${token.slice(-4)}`;
}

function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function verifyAdminSecret(req: Request): boolean {
  if (!ADMIN_SECRET) return true;
  const provided = req.headers.get("x-admin-secret") || "";
  return provided === ADMIN_SECRET;
}

function verifyRecapSecret(req: Request): boolean {
  if (!RECAP_SECRET && !ADMIN_SECRET) return true;
  const recapHdr = req.headers.get("x-recap-secret") || "";
  const adminHdr = req.headers.get("x-admin-secret") || "";
  return (RECAP_SECRET && recapHdr === RECAP_SECRET) || (ADMIN_SECRET && adminHdr === ADMIN_SECRET);
}

async function loadSettings() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("telegram_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.warn("telegram_settings read warning:", error.message);
  }

  const dbToken = data?.bot_token ? String(data.bot_token).trim() : "";
  const dbChatIds = Array.isArray(data?.chat_ids) ? data.chat_ids.map(String).filter(Boolean) : [];
  return {
    enabled: data ? Boolean(data.enabled) : Boolean(ENV_BOT_TOKEN && ENV_CHAT_IDS.length > 0),
    bot_token: dbToken || ENV_BOT_TOKEN,
    chat_ids: dbChatIds.length > 0 ? dbChatIds : ENV_CHAT_IDS,
    tz_offset_hours: Number(data?.tz_offset_hours ?? DEFAULT_TZ_OFFSET),
    recap_hour: Number(data?.recap_hour ?? 22),
    recap_minute: Number(data?.recap_minute ?? 0),
    updated_at: data?.updated_at || null
  };
}

async function sendToChatId(botToken: string, chatId: string, htmlText: string) {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: htmlText,
      parse_mode: "HTML",
      disable_web_page_preview: true
    })
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`chat_id ${chatId}: ${res.status} ${body}`);
  }
  return await res.json();
}

async function broadcastTelegram(botToken: string, chatIds: string[], htmlText: string) {
  if (!botToken) throw new Error("Bot Token Telegram belum dikonfigurasi.");
  if (!chatIds || chatIds.length === 0) throw new Error("Daftar Chat ID penerima masih kosong.");

  const results = await Promise.allSettled(chatIds.map((cid) => sendToChatId(botToken, cid, htmlText)));
  const sent: string[] = [];
  const failed: { chat_id: string; error: string }[] = [];

  results.forEach((r, idx) => {
    if (r.status === "fulfilled") sent.push(chatIds[idx]);
    else failed.push({ chat_id: chatIds[idx], error: String(r.reason) });
  });

  return { sent, failed };
}

function getTodayWindowUtcIso(offsetHours: number) {
  const nowMs = Date.now();
  const offsetMs = offsetHours * 3600 * 1000;
  const localNow = new Date(nowMs + offsetMs);
  const y = localNow.getUTCFullYear();
  const m = localNow.getUTCMonth();
  const d = localNow.getUTCDate();
  const startUtcMs = Date.UTC(y, m, d, 0, 0, 0) - offsetMs;
  const endUtcMs = startUtcMs + 24 * 3600 * 1000;
  const dateLabel = `${String(d).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/${y}`;
  return {
    startIso: new Date(startUtcMs).toISOString(),
    endIso: new Date(endUtcMs).toISOString(),
    dateLabel
  };
}

function formatCompletionMessage(p: Record<string, unknown>): string {
  const statusIcon = p.passed ? "✅ LULUS (≥ 100)" : "⚠️ Belum Lulus (< 100)";
  const totalPacks = Number(p.total_packs || 70);
  const acc = Number(p.accuracy ?? 0);
  return [
    `🏁 <b>Try Out Selesai — Sains Level C</b>`,
    ``,
    `👤 Peserta: <b>${escapeHtml(p.username)}</b>`,
    `📘 Paket: <b>Batch ${escapeHtml(p.batch)} • TO ${escapeHtml(p.pack_id)}</b> (${escapeHtml(p.tier)} Lv.${escapeHtml(p.level)})`,
    `📝 Judul: ${escapeHtml(p.title)}`,
    `📊 Skor: <b>${escapeHtml(p.score)} / 140</b> (Terbaik: <b>${escapeHtml(p.best_score)}</b>)`,
    `🎯 Status: <b>${statusIcon}</b>`,
    `✅ Benar: ${escapeHtml(p.correct)} | ❌ Salah: ${escapeHtml(p.wrong)} | ⏭ Kosong: ${escapeHtml(p.skip)}`,
    `📈 Akurasi: ${acc}% | ⏱ Durasi: ${formatDuration(Number(p.elapsed_sec))}`,
    ``,
    `<b>Ringkasan Progres Keseluruhan:</b>`,
    `• Paket selesai: <b>${escapeHtml(p.completed_total)} / ${totalPacks}</b>`,
    `• Lulus (≥ 100): <b>${escapeHtml(p.passed_total)} / ${totalPacks}</b>`,
    `• Lulus Batch ${escapeHtml(p.batch)}: <b>${escapeHtml(p.batch_passed)} / 10</b>`
  ].join("\n");
}

async function handleDailyRecap() {
  const settings = await loadSettings();
  if (!settings.enabled) {
    return { sent: [], failed: [], skipped: "disabled" };
  }

  const supabase = getSupabaseAdmin();
  const { startIso, endIso, dateLabel } = getTodayWindowUtcIso(settings.tz_offset_hours);
  const tzLabel = settings.tz_offset_hours === 7 ? "WIB" : settings.tz_offset_hours === 9 ? "WIT" : "WITA";
  const timeLabel = `${String(settings.recap_hour).padStart(2, "0")}:${String(settings.recap_minute).padStart(2, "0")} ${tzLabel}`;

  const { data, error } = await supabase
    .from("participant_progress")
    .select("*")
    .gte("updated_at", startIso)
    .lt("updated_at", endIso)
    .order("updated_at", { ascending: true });

  if (error) {
    throw new Error(`Supabase query error: ${error.message}`);
  }

  const rows = (data || []).filter(
    (r) => String(r.username || "").trim().toLowerCase() !== ADMIN_USERNAME
  );

  if (rows.length === 0) {
    const emptyMsg = [
      `📅 <b>Rekap Harian Try Out Sains Level C</b>`,
      `Tanggal: <b>${dateLabel}</b> (${timeLabel})`,
      ``,
      `Belum ada aktivitas pengerjaan Try Out hari ini.`
    ].join("\n");
    return await broadcastTelegram(settings.bot_token, settings.chat_ids, emptyMsg);
  }

  const byUser = new Map<string, typeof rows>();
  for (const r of rows) {
    const u = String(r.username);
    if (!byUser.has(u)) byUser.set(u, []);
    byUser.get(u)!.push(r);
  }

  const completed = rows.filter((r) => Boolean(r.completed));
  const passed = completed.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= 100);
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((s, r) => s + Number(r.last_score ?? r.best_score ?? 0), 0) / completed.length)
    : 0;

  const lines = [
    `📅 <b>Rekap Harian Try Out Sains Level C</b>`,
    `Tanggal: <b>${dateLabel}</b> (${timeLabel})`,
    ``,
    `👥 Peserta aktif hari ini: <b>${byUser.size}</b>`,
    `🏁 TO selesai hari ini: <b>${completed.length}</b> (Lulus ≥100: <b>${passed.length}</b>)`,
    `📈 Rata-rata skor hari ini: <b>${completed.length > 0 ? avgScore : "-"}</b>`,
    ``,
    `<b>Rincian per Peserta:</b>`
  ];

  for (const [uname, list] of byUser.entries()) {
    const done = list.filter((r) => r.completed);
    const passCount = done.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= 100).length;
    const detail = list
      .map((r) => {
        if (r.completed) {
          const sc = Number(r.last_score ?? r.best_score ?? 0);
          return `TO ${r.pack_id} (${sc}${sc >= 100 ? "✅" : "⚠️"})`;
        }
        const answered = r.answers ? Object.keys(r.answers).length : 0;
        return `TO ${r.pack_id} (${answered}/35⏳)`;
      })
      .join(", ");
    lines.push(`• <b>${escapeHtml(uname)}</b> — ${done.length} selesai, ${passCount} lulus\n  ${detail}`);
  }

  const res = await broadcastTelegram(settings.bot_token, settings.chat_ids, lines.join("\n"));
  return { ...res, users: byUser.size, rows: rows.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResp({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => ({}));

    // Handle optional Telegram Bot Webhook so any user can send /start or /chatid
    if (body?.message?.chat?.id !== undefined) {
      const chatId = String(body.message.chat.id);
      const settings = await loadSettings();
      const firstName = escapeHtml(body.message.from?.first_name || "Pengguna");
      if (settings.bot_token) {
        const reply = [
          `👋 Halo <b>${firstName}</b>!`,
          `Chat ID Telegram kamu adalah: <code>${chatId}</code>`,
          ``,
          `Berikan Chat ID ini kepada Admin (<b>athafareen706</b>) agar dapat menerima notifikasi hasil Try Out & rekap harian pukul 22:00.`
        ].join("\n");
        await sendToChatId(settings.bot_token, chatId, reply).catch(() => {});
      }
      return jsonResp({ ok: true, mode: "webhook", chat_id: chatId });
    }

    const mode = String(body.mode || "completion");

    if (mode === "get_settings") {
      if (!verifyAdminSecret(req)) return jsonResp({ ok: false, error: "PIN/Secret Admin salah." }, 401);
      const s = await loadSettings();
      return jsonResp({
        ok: true,
        enabled: s.enabled,
        has_token: Boolean(s.bot_token),
        token_hint: maskToken(s.bot_token),
        chat_ids: s.chat_ids,
        tz_offset_hours: s.tz_offset_hours,
        recap_hour: s.recap_hour,
        recap_minute: s.recap_minute,
        updated_at: s.updated_at
      });
    }

    if (mode === "save_settings") {
      if (!verifyAdminSecret(req)) return jsonResp({ ok: false, error: "PIN/Secret Admin salah." }, 401);
      const current = await loadSettings();
      const incomingToken = String(body.bot_token || "").trim();
      const finalToken = incomingToken || current.bot_token;
      const chatIds = parseChatIds(body.chat_ids);
      const enabled = Boolean(body.enabled);
      const tzOffset = [7, 8, 9].includes(Number(body.tz_offset_hours)) ? Number(body.tz_offset_hours) : 8;
      const recapHour = Math.min(23, Math.max(0, Number(body.recap_hour ?? 22)));
      const recapMinute = Math.min(59, Math.max(0, Number(body.recap_minute ?? 0)));

      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from("telegram_settings").upsert({
        id: 1,
        enabled,
        bot_token: finalToken,
        chat_ids: chatIds,
        tz_offset_hours: tzOffset,
        recap_hour: recapHour,
        recap_minute: recapMinute,
        updated_at: new Date().toISOString()
      });

      if (error) return jsonResp({ ok: false, error: error.message }, 500);
      return jsonResp({
        ok: true,
        enabled,
        has_token: Boolean(finalToken),
        token_hint: maskToken(finalToken),
        chat_ids: chatIds,
        tz_offset_hours: tzOffset,
        recap_hour: recapHour,
        recap_minute: recapMinute
      });
    }

    if (mode === "test") {
      if (!verifyAdminSecret(req)) return jsonResp({ ok: false, error: "PIN/Secret Admin salah." }, 401);
      const s = await loadSettings();
      const token = String(body.bot_token || "").trim() || s.bot_token;
      const chatIds = body.chat_ids ? parseChatIds(body.chat_ids) : s.chat_ids;
      const testMsg = [
        `✅ <b>Tes Notifikasi Bot Telegram Berhasil!</b>`,
        `Try Out Olimpiade Sains Level C — Venus ke-4 2026`,
        `Total penerima aktif: <b>${chatIds.length}</b> Chat ID.`
      ].join("\n");
      const res = await broadcastTelegram(token, chatIds, testMsg);
      return jsonResp({ ok: true, mode, ...res });
    }

    if (mode === "reset_progress") {
      if (!verifyAdminSecret(req)) return jsonResp({ ok: false, error: "PIN/Secret Admin salah." }, 401);
      const supabase = getSupabaseAdmin();
      const targetUser = String(body.username || "").trim().toLowerCase();
      if (body.scope === "all") {
        const { error } = await supabase
          .from("participant_progress")
          .delete()
          .neq("username", "__never__");
        if (error) return jsonResp({ ok: false, error: error.message }, 500);
        return jsonResp({ ok: true, mode, scope: "all" });
      }
      if (!targetUser) return jsonResp({ ok: false, error: "Username target belum diisi." }, 400);
      const { error } = await supabase
        .from("participant_progress")
        .delete()
        .eq("username", targetUser);
      if (error) return jsonResp({ ok: false, error: error.message }, 500);
      return jsonResp({ ok: true, mode, scope: "user", username: targetUser });
    }

    if (mode === "daily_recap") {
      if (!verifyRecapSecret(req)) return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      const result = await handleDailyRecap();
      return jsonResp({ ok: true, mode, ...result });
    }

    // Completion notification (called automatically when participant finishes TO)
    if (!body.username || !body.pack_id) {
      return jsonResp({ ok: false, error: "Missing username or pack_id" }, 400);
    }

    const s = await loadSettings();
    if (!s.enabled) {
      return jsonResp({ ok: true, mode: "completion", skipped: "disabled" });
    }
    const msg = formatCompletionMessage(body);
    const res = await broadcastTelegram(s.bot_token, s.chat_ids, msg);
    return jsonResp({ ok: true, mode: "completion", ...res });
  } catch (err) {
    return jsonResp({ ok: false, error: String(err) }, 500);
  }
});
