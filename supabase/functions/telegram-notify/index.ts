// Supabase Edge Function: telegram-notify
// Fitur lengkap:
// 1. Konfigurasi tersimpan aman di tabel `public.telegram_settings` (RLS tertutup dari anon).
// 2. Mendukung BANYAK penerima Telegram (`chat_ids`: pribadi & grup).
// 3. Pengingat & Rekap Otomatis (WITA / UTC+8 default):
//    - "morning_check"   (10:00): kirim pengingat jika belum ada TO selesai hari ini (== 0)
//    - "afternoon_check" (16:00): kirim pengingat jika TO selesai hari ini < 5
//    - "daily_recap"     (22:00): kirim rekapitulasi harian lengkap
// 4. Menu Bot Interaktif (Inline Keyboard + Commands: /start, /menu, /hariini, /progres, /skor, /target, /chatid)
// 5. Admin API: "get_settings", "save_settings", "test", "reset_progress", "set_webhook"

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
const DAILY_TARGET_TO = 5;
const TOTAL_PACKS = 70;
const UNLOCK_MIN_SCORE = 100;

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

function buildMainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        { text: "📊 Progres Hari Ini", callback_data: "menu:hariini" },
        { text: "🎯 Target Harian", callback_data: "menu:target" }
      ],
      [
        { text: "🏆 Progres 7 Batch", callback_data: "menu:progres" },
        { text: "📈 Skor & Terbaru", callback_data: "menu:skor" }
      ],
      [
        { text: "🆔 Chat ID Saya", callback_data: "menu:chatid" }
      ]
    ]
  };
}

async function telegramApi(botToken: string, method: string, payload: Record<string, unknown>) {
  const url = `https://api.telegram.org/bot${botToken}/${method}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`${method} ${res.status}: ${body}`);
  }
  return await res.json();
}

async function sendToChatId(botToken: string, chatId: string, htmlText: string, replyMarkup?: unknown) {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: htmlText,
    parse_mode: "HTML",
    disable_web_page_preview: true
  };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  try {
    return await telegramApi(botToken, "sendMessage", payload);
  } catch (err) {
    throw new Error(`chat_id ${chatId}: ${err}`);
  }
}

async function broadcastTelegram(botToken: string, chatIds: string[], htmlText: string, withMenu = false) {
  if (!botToken) throw new Error("Bot Token Telegram belum dikonfigurasi.");
  if (!chatIds || chatIds.length === 0) throw new Error("Daftar Chat ID penerima masih kosong.");

  const markup = withMenu ? buildMainMenuKeyboard() : undefined;
  const results = await Promise.allSettled(chatIds.map((cid) => sendToChatId(botToken, cid, htmlText, markup)));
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

function getTzLabel(offsetHours: number): string {
  return offsetHours === 7 ? "WIB" : offsetHours === 9 ? "WIT" : "WITA";
}

async function fetchTodayRows(offsetHours: number) {
  const supabase = getSupabaseAdmin();
  const { startIso, endIso, dateLabel } = getTodayWindowUtcIso(offsetHours);
  const { data, error } = await supabase
    .from("participant_progress")
    .select("*")
    .gte("updated_at", startIso)
    .lt("updated_at", endIso)
    .order("updated_at", { ascending: true });

  if (error) throw new Error(`Supabase query error: ${error.message}`);
  const rows = (data || []).filter(
    (r) => String(r.username || "").trim().toLowerCase() !== ADMIN_USERNAME
  );
  return { rows, dateLabel, tzLabel: getTzLabel(offsetHours) };
}

async function fetchAllParticipantRows() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("participant_progress")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(`Supabase query error: ${error.message}`);
  return (data || []).filter(
    (r) => String(r.username || "").trim().toLowerCase() !== ADMIN_USERNAME
  );
}

function buildTodaySummaryText(rows: Record<string, unknown>[], dateLabel: string, tzLabel: string): string {
  if (rows.length === 0) {
    return [
      `📊 <b>Progres Hari Ini</b> (${dateLabel} ${tzLabel})`,
      ``,
      `Belum ada Try Out yang dikerjakan hari ini.`,
      `🎯 Target harian: <b>0 / ${DAILY_TARGET_TO} TO</b>`
    ].join("\n");
  }

  const byUser = new Map<string, Record<string, unknown>[]>();
  for (const r of rows) {
    const u = String(r.username);
    if (!byUser.has(u)) byUser.set(u, []);
    byUser.get(u)!.push(r);
  }

  const completed = rows.filter((r) => Boolean(r.completed));
  const passed = completed.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE);
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((s, r) => s + Number(r.last_score ?? r.best_score ?? 0), 0) / completed.length)
    : 0;

  const lines = [
    `📊 <b>Ringkasan Hari Ini</b> (${dateLabel} ${tzLabel})`,
    `👥 Peserta aktif: <b>${byUser.size}</b>`,
    `🏁 TO selesai: <b>${completed.length}</b> (Lulus ≥100: <b>${passed.length}</b>)`,
    `🎯 Target harian (${DAILY_TARGET_TO} TO): <b>${completed.length >= DAILY_TARGET_TO ? "✅ Tercapai!" : `Kurang ${DAILY_TARGET_TO - completed.length} TO`}</b>`,
    `📈 Rata-rata skor: <b>${completed.length > 0 ? `${avgScore} / 140` : "-"}</b>`,
    ``,
    `<b>Detail Perolehan TO per Peserta:</b>`
  ];

  const sortedUsers = [...byUser.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  for (const [uname, list] of sortedUsers) {
    const sortedPacks = list.slice().sort((a, b) => Number(a.pack_id) - Number(b.pack_id));
    const done = sortedPacks.filter((r) => Boolean(r.completed));
    const passCount = done.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE).length;
    const avgUser = done.length > 0
      ? Math.round(done.reduce((s, r) => s + Number(r.last_score ?? r.best_score ?? 0), 0) / done.length)
      : null;

    lines.push(``);
    lines.push(`👤 <b>Nama Peserta: ${escapeHtml(uname)}</b>`);
    lines.push(`   Ringkasan: ${done.length} selesai | ${passCount} lulus${avgUser !== null ? ` | Rata-rata: <b>${avgUser}</b>` : ""}`);

    sortedPacks.forEach((r, idx) => {
      const pid = Number(r.pack_id);
      const batch = Math.ceil(pid / 10);
      if (r.completed) {
        const lastSc = Number(r.last_score ?? r.best_score ?? 0);
        const bestSc = Number(r.best_score ?? lastSc);
        const isPassed = bestSc >= UNLOCK_MIN_SCORE;
        const b = Number(r.correct_count ?? 0);
        const s = Number(r.wrong_count ?? 0);
        const k = Number(r.skip_count ?? 0);
        const dur = formatDuration(Number(r.elapsed_sec ?? 0));
        lines.push(`   ${idx + 1}. <b>Batch ${batch} • TO ${pid}</b> — Skor: <b>${lastSc}/140</b> (Terbaik: ${bestSc}) ${isPassed ? "✅ LULUS" : "⚠️ Belum"}`);
        lines.push(`      B: ${b} | S: ${s} | K: ${k} | Durasi: ${dur}`);
      } else {
        const answered = r.answers && typeof r.answers === "object" ? Object.keys(r.answers).length : 0;
        const dur = formatDuration(Number(r.elapsed_sec ?? 0));
        lines.push(`   ${idx + 1}. <b>Batch ${batch} • TO ${pid}</b> — Sedang dikerjakan (${answered}/35 soal, ${dur}) ⏳`);
      }
    });
  }

  let output = lines.join("\n");
  if (output.length > 3950) {
    output = output.slice(0, 3900) + "\n\n<i>...(sebagian daftar dipotong karena batas pesan Telegram)</i>";
  }
  return output;
}

function buildAllBatchProgressText(rows: Record<string, unknown>[]): string {
  const completed = rows.filter((r) => Boolean(r.completed));
  const passed = completed.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE);
  const users = [...new Set(rows.map((r) => String(r.username)))];

  const batchLines: string[] = [];
  for (let b = 1; b <= 7; b++) {
    const start = (b - 1) * 10 + 1;
    const end = b * 10;
    const bRows = completed.filter((r) => Number(r.pack_id) >= start && Number(r.pack_id) <= end);
    const bPass = bRows.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE).length;
    const uniquePass = new Set(
      bRows
        .filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE)
        .map((r) => `${r.username}:${r.pack_id}`)
    ).size;
    batchLines.push(`• Batch ${b} (TO ${start}–${end}): <b>${bRows.length}</b> selesai | <b>${uniquePass || bPass}</b> lulus`);
  }

  return [
    `🏆 <b>Ringkasan Progres 7 Batch</b>`,
    ``,
    `👥 Total peserta terdaftar: <b>${users.length}</b>`,
    `✅ Total paket selesai: <b>${completed.length}</b>`,
    `🥇 Total lulus (≥ 100): <b>${passed.length}</b> (dari target ${TOTAL_PACKS} TO/peserta)`,
    ``,
    ...batchLines
  ].join("\n");
}

function buildScoreSummaryText(rows: Record<string, unknown>[]): string {
  const completed = rows.filter((r) => Boolean(r.completed));
  if (completed.length === 0) {
    return `📈 <b>Statistik Skor</b>\n\nBelum ada Try Out yang selesai dikerjakan.`;
  }

  const bestOverall = Math.max(...completed.map((r) => Number(r.best_score ?? r.last_score ?? 0)));
  const avgOverall = Math.round(
    completed.reduce((s, r) => s + Number(r.best_score ?? r.last_score ?? 0), 0) / completed.length
  );
  const recent = completed.slice(0, 6).map((r) => {
    const sc = Number(r.last_score ?? r.best_score ?? 0);
    return `• <b>${escapeHtml(r.username)}</b> — TO ${r.pack_id}: <b>${sc}/140</b> ${sc >= UNLOCK_MIN_SCORE ? "✅" : "⚠️"}`;
  });

  return [
    `📈 <b>Statistik Skor &amp; Hasil Terbaru</b>`,
    ``,
    `🥇 Skor tertinggi: <b>${bestOverall} / 140</b>`,
    `📊 Rata-rata skor terbaik: <b>${avgOverall} / 140</b>`,
    ``,
    `<b>6 Hasil Terbaru:</b>`,
    ...recent
  ].join("\n");
}

function buildTargetStatusText(rows: Record<string, unknown>[], dateLabel: string, tzLabel: string): string {
  const completed = rows.filter((r) => Boolean(r.completed));
  const doneCount = completed.length;
  const remaining = Math.max(0, DAILY_TARGET_TO - doneCount);
  const pct = Math.min(100, Math.round((doneCount / DAILY_TARGET_TO) * 100));
  const barFilled = Math.round((pct / 100) * 10);
  const bar = "🟩".repeat(barFilled) + "⬜".repeat(10 - barFilled);

  return [
    `🎯 <b>Status Target Harian (${dateLabel} ${tzLabel})</b>`,
    ``,
    `${bar} <b>${pct}%</b>`,
    `Selesai hari ini: <b>${doneCount} / ${DAILY_TARGET_TO} TO</b>`,
    remaining === 0
      ? `🎉 Hebat! Target harian sudah tercapai!`
      : `⏳ Masih kurang <b>${remaining} TO</b> lagi untuk mencapai target hari ini.`,
    ``,
    `<i>Jadwal pengingat otomatis: 10:00 (jika 0 TO), 16:00 (jika &lt; 5 TO), 22:00 (rekap harian).</i>`
  ].join("\n");
}

function formatCompletionMessage(p: Record<string, unknown>): string {
  const statusIcon = p.passed ? "✅ LULUS (≥ 100)" : "⚠️ Belum Lulus (< 100)";
  const totalPacks = Number(p.total_packs || TOTAL_PACKS);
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

async function handleMorningCheck() {
  const settings = await loadSettings();
  if (!settings.enabled) return { sent: [], failed: [], skipped: "disabled" };

  const { rows, dateLabel, tzLabel } = await fetchTodayRows(settings.tz_offset_hours);
  const completedCount = rows.filter((r) => Boolean(r.completed)).length;
  const activeCount = rows.length;

  if (activeCount > 0) {
    return { sent: [], failed: [], skipped: "already_active", active_count: activeCount, completed_count: completedCount };
  }

  const msg = [
    `⏰ <b>Pengingat Pagi (10:00 ${tzLabel}) — ${dateLabel}</b>`,
    ``,
    `Belum ada Try Out yang dikerjakan hari ini.`,
    `Yuk mulai latihan sekarang agar target harian <b>${DAILY_TARGET_TO} TO</b> bisa tercapai dengan santai! 💪`,
    ``,
    `Gunakan tombol menu di bawah untuk mengecek progres terbaru.`
  ].join("\n");

  const res = await broadcastTelegram(settings.bot_token, settings.chat_ids, msg, true);
  return { ...res, triggered: true, active_count: activeCount, completed_count: completedCount };
}

async function handleAfternoonCheck() {
  const settings = await loadSettings();
  if (!settings.enabled) return { sent: [], failed: [], skipped: "disabled" };

  const { rows, dateLabel, tzLabel } = await fetchTodayRows(settings.tz_offset_hours);
  const completedCount = rows.filter((r) => Boolean(r.completed)).length;

  if (completedCount >= DAILY_TARGET_TO) {
    return { sent: [], failed: [], skipped: "target_reached", completed_count: completedCount };
  }

  const remaining = DAILY_TARGET_TO - completedCount;
  const msg = [
    `🔔 <b>Pengingat Sore (16:00 ${tzLabel}) — ${dateLabel}</b>`,
    ``,
    `Jumlah Try Out yang selesai hari ini baru <b>${completedCount} / ${DAILY_TARGET_TO} TO</b>.`,
    `Masih kurang <b>${remaining} TO</b> lagi sebelum rekap harian pukul 22:00!`,
    ``,
    `Semangat menyelesaikan target hari ini! 🚀`
  ].join("\n");

  const res = await broadcastTelegram(settings.bot_token, settings.chat_ids, msg, true);
  return { ...res, triggered: true, completed_count: completedCount, remaining };
}

async function handleDailyRecap() {
  const settings = await loadSettings();
  if (!settings.enabled) return { sent: [], failed: [], skipped: "disabled" };

  const { rows, dateLabel, tzLabel } = await fetchTodayRows(settings.tz_offset_hours);
  const timeLabel = `${String(settings.recap_hour).padStart(2, "0")}:${String(settings.recap_minute).padStart(2, "0")} ${tzLabel}`;
  const header = `📅 <b>Rekap Harian Try Out Sains Level C</b>\nTanggal: <b>${dateLabel}</b> (${timeLabel})\n\n`;
  const body = buildTodaySummaryText(rows, dateLabel, tzLabel);
  const res = await broadcastTelegram(settings.bot_token, settings.chat_ids, header + body, true);
  return { ...res, rows: rows.length };
}

async function handleMenuAction(botToken: string, chatId: string, action: string, tzOffset: number) {
  if (action === "chatid") {
    await sendToChatId(
      botToken,
      chatId,
      [
        `🆔 <b>Chat ID Telegram Kamu:</b> <code>${chatId}</code>`,
        ``,
        `Berikan Chat ID ini kepada Admin (<b>athafareen706</b>) agar dapat menerima notifikasi otomatis.`
      ].join("\n"),
      buildMainMenuKeyboard()
    );
    return;
  }

  if (action === "hariini") {
    const { rows, dateLabel, tzLabel } = await fetchTodayRows(tzOffset);
    await sendToChatId(botToken, chatId, buildTodaySummaryText(rows, dateLabel, tzLabel), buildMainMenuKeyboard());
    return;
  }

  if (action === "target") {
    const { rows, dateLabel, tzLabel } = await fetchTodayRows(tzOffset);
    await sendToChatId(botToken, chatId, buildTargetStatusText(rows, dateLabel, tzLabel), buildMainMenuKeyboard());
    return;
  }

  if (action === "progres") {
    const rows = await fetchAllParticipantRows();
    await sendToChatId(botToken, chatId, buildAllBatchProgressText(rows), buildMainMenuKeyboard());
    return;
  }

  if (action === "skor") {
    const rows = await fetchAllParticipantRows();
    await sendToChatId(botToken, chatId, buildScoreSummaryText(rows), buildMainMenuKeyboard());
    return;
  }

  const welcome = [
    `🤖 <b>Menu Informasi Bot Olimpiade Sains Level C</b>`,
    `Pilih informasi yang ingin kamu ketahui:`,
    ``,
    `🆔 Chat ID kamu: <code>${chatId}</code>`
  ].join("\n");
  await sendToChatId(botToken, chatId, welcome, buildMainMenuKeyboard());
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonResp({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => ({}));

    // 1. Handle Telegram Inline Keyboard callback_query
    if (body?.callback_query?.id) {
      const cb = body.callback_query;
      const settings = await loadSettings();
      const chatId = String(cb.message?.chat?.id || cb.from?.id || "");
      const dataStr = String(cb.data || "");
      if (settings.bot_token) {
        await telegramApi(settings.bot_token, "answerCallbackQuery", { callback_query_id: cb.id }).catch(() => {});
        const action = dataStr.startsWith("menu:") ? dataStr.slice(5) : "menu";
        if (chatId) {
          await handleMenuAction(settings.bot_token, chatId, action, settings.tz_offset_hours).catch(() => {});
        }
      }
      return jsonResp({ ok: true, mode: "callback_query", data: dataStr });
    }

    // 2. Handle Telegram Bot text commands (/start, /menu, /hariini, /target, /progres, /skor, /chatid)
    if (body?.message?.chat?.id !== undefined) {
      const chatId = String(body.message.chat.id);
      const rawText = String(body.message.text || "").trim().toLowerCase();
      const cmd = rawText.split(/\s+/)[0].split("@")[0];
      const settings = await loadSettings();
      if (settings.bot_token) {
        let action = "menu";
        if (cmd === "/hariini") action = "hariini";
        else if (cmd === "/target") action = "target";
        else if (cmd === "/progres") action = "progres";
        else if (cmd === "/skor") action = "skor";
        else if (cmd === "/chatid") action = "chatid";
        await handleMenuAction(settings.bot_token, chatId, action, settings.tz_offset_hours).catch(() => {});
      }
      return jsonResp({ ok: true, mode: "webhook", chat_id: chatId, cmd });
    }

    const mode = String(body.mode || "completion");

    if (mode === "set_webhook") {
      if (!verifyAdminSecret(req)) return jsonResp({ ok: false, error: "PIN/Secret Admin salah." }, 401);
      const s = await loadSettings();
      if (!s.bot_token) return jsonResp({ ok: false, error: "Bot Token belum tersimpan." }, 400);
      const webhookUrl = String(body.webhook_url || `${SUPABASE_URL}/functions/v1/telegram-notify`);
      const whRes = await telegramApi(s.bot_token, "setWebhook", { url: webhookUrl });
      const cmdRes = await telegramApi(s.bot_token, "setMyCommands", {
        commands: [
          { command: "menu", description: "Tampilkan menu utama informasi" },
          { command: "hariini", description: "Progres Try Out hari ini" },
          { command: "target", description: "Status target harian (5 TO)" },
          { command: "progres", description: "Ringkasan progres 7 Batch" },
          { command: "skor", description: "Skor tertinggi & hasil terbaru" },
          { command: "chatid", description: "Lihat Chat ID Telegram saya" }
        ]
      });
      return jsonResp({ ok: true, mode, webhookUrl, webhook: whRes, commands: cmdRes });
    }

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
        `Total penerima aktif: <b>${chatIds.length}</b> Chat ID.`,
        ``,
        `Gunakan menu di bawah untuk cek informasi progres kapan saja:`
      ].join("\n");
      const res = await broadcastTelegram(token, chatIds, testMsg, true);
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

    if (mode === "morning_check") {
      if (!verifyRecapSecret(req)) return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      const result = await handleMorningCheck();
      return jsonResp({ ok: true, mode, ...result });
    }

    if (mode === "afternoon_check") {
      if (!verifyRecapSecret(req)) return jsonResp({ ok: false, error: "Unauthorized" }, 401);
      const result = await handleAfternoonCheck();
      return jsonResp({ ok: true, mode, ...result });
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
    const res = await broadcastTelegram(s.bot_token, s.chat_ids, msg, true);
    return jsonResp({ ok: true, mode: "completion", ...res });
  } catch (err) {
    return jsonResp({ ok: false, error: String(err) }, 500);
  }
});
