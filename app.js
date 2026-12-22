(() => {
  const STORAGE_KEY = "venus_sains_c_2026_state_v1";
  const SCORE_CORRECT = 4;
  const SCORE_WRONG = -1;
  const SCORE_SKIP = -1;
  const UNLOCK_MIN_SCORE = 100;
  const ADMIN_USERNAME = "athafareen706";

  function isAdminUser(name) {
    return String(name || "").trim().toLowerCase() === ADMIN_USERNAME;
  }

  let adminRows = [];

  const syllabusMap = {};
  (window.OLIMPIADE_SYLLABUS || []).forEach((t) => {
    syllabusMap[t.id] = t.title;
  });

  const PACKS_PER_BATCH = window.PACKS_PER_BATCH || 10;
  const BATCHES = Array.isArray(window.TRYOUT_BATCHES) && window.TRYOUT_BATCHES.length > 0
    ? window.TRYOUT_BATCHES
    : [{ batch: 1, startId: 1, endId: 10, label: "Batch 1", title: "Fondasi & Simulasi Utama", preloaded: true, script: null }];
  const TOTAL_PACKS = window.TOTAL_PACKS || (BATCHES.length * PACKS_PER_BATCH);

  let packs = [];
  const batchLoadState = {}; // batchNum -> "loaded" | "loading" | "missing"
  const batchLoadPromises = {};

  function refreshPacksFromWindow() {
    const raw = Array.isArray(window.TRYOUT_PACKS) ? window.TRYOUT_PACKS : [];
    const seen = new Set();
    const list = [];
    raw.forEach((p) => {
      if (!p || typeof p.id !== "number" || seen.has(p.id)) return;
      seen.add(p.id);
      if (typeof window.normalizePackMeta === "function") {
        window.normalizePackMeta(p);
      } else {
        p.batch = p.batch || Math.ceil(p.id / PACKS_PER_BATCH);
        p.localNumber = p.localNumber || (((p.id - 1) % PACKS_PER_BATCH) + 1);
      }
      list.push(p);
    });
    list.sort((a, b) => a.id - b.id);
    packs = list;
  }

  refreshPacksFromWindow();
  BATCHES.forEach((b) => {
    if (b.preloaded || packs.some((p) => p.batch === b.batch)) {
      batchLoadState[b.batch] = "loaded";
    }
  });

  function ensureBatchLoaded(batchNum) {
    const meta = BATCHES.find((b) => b.batch === batchNum);
    if (!meta) return Promise.resolve(false);
    if (batchLoadState[batchNum] === "loaded") return Promise.resolve(true);
    if (batchLoadState[batchNum] === "missing") return Promise.resolve(false);
    if (batchLoadPromises[batchNum]) return batchLoadPromises[batchNum];
    if (!meta.script) {
      batchLoadState[batchNum] = "missing";
      return Promise.resolve(false);
    }

    batchLoadState[batchNum] = "loading";
    batchLoadPromises[batchNum] = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = meta.script;
      script.async = true;
      script.onload = () => {
        refreshPacksFromWindow();
        const hasAny = packs.some((p) => p.batch === batchNum);
        batchLoadState[batchNum] = hasAny ? "loaded" : "missing";
        resolve(hasAny);
      };
      script.onerror = () => {
        batchLoadState[batchNum] = "missing";
        resolve(false);
      };
      document.body.appendChild(script);
    });
    return batchLoadPromises[batchNum];
  }

  // Clear legacy browser-stored answers so nothing remains in localStorage
  try {
    localStorage.removeItem("venus_sains_c_2026_state_v1");
  } catch {
    // ignore storage access errors
  }

  // Cloud sync helper using Supabase REST API (no localStorage for answers)
  const sbConfig = window.SUPABASE_CONFIG || null;
  let lastCloudSaveAt = 0;

  function isSupabaseReady() {
    return Boolean(sbConfig && sbConfig.url && sbConfig.publishableKey && sbConfig.table);
  }

  function sbHeaders(extra = {}) {
    return {
      apikey: sbConfig.publishableKey,
      Authorization: `Bearer ${sbConfig.publishableKey}`,
      "Content-Type": "application/json",
      ...extra
    };
  }

  function normalizeUserKey(name) {
    return String(name || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function setSyncBadge(mode, text) {
    const el = $("syncPill");
    if (!el) return;
    el.classList.remove("hidden", "ok", "err");
    if (mode === "ok") el.classList.add("ok");
    if (mode === "err") el.classList.add("err");
    el.textContent = text;
  }

  async function loadUserFromSupabase(displayUsername) {
    if (!isSupabaseReady() || !displayUsername) return;
    const userKey = normalizeUserKey(displayUsername);
    setSyncBadge("loading", "⏳ Memuat data...");
    try {
      const endpoint = `${sbConfig.url}/rest/v1/${sbConfig.table}?username=eq.${encodeURIComponent(userKey)}&select=*`;
      const res = await fetch(endpoint, { method: "GET", headers: sbHeaders() });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        console.warn("Supabase load error:", res.status, body);
        setSyncBadge("err", "⚠️ Gagal muat cloud");
        return;
      }
      const rows = await res.json();
      const map = {};
      rows.forEach((r) => {
        map[r.pack_id] = {
          answers: r.answers || {},
          currentIndex: Number(r.current_index) || 0,
          elapsedSec: Number(r.elapsed_sec) || 0,
          completed: Boolean(r.completed),
          bestScore: r.best_score !== null && r.best_score !== undefined ? Number(r.best_score) : null,
          lastScore: r.last_score !== null && r.last_score !== undefined ? Number(r.last_score) : null,
          lastDate: r.updated_at || null
        };
      });
      sessionsByUser[userKey] = map;
      setSyncBadge("ok", "☁️ Tersinkron");
    } catch (err) {
      console.warn("Supabase load exception:", err);
      setSyncBadge("err", "⚠️ Offline");
    }
  }

  async function syncPackToSupabase(packId) {
    if (!isSupabaseReady() || !currentUsername || !packId) return;
    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;
    const userKey = normalizeUserKey(currentUsername);
    const userMap = sessionsByUser[userKey] || {};
    const prog = userMap[packId];
    if (!prog) return;

    const st = calcStats(pack, prog);
    const payload = {
      username: userKey,
      pack_id: packId,
      answers: prog.answers || {},
      current_index: prog.currentIndex || 0,
      elapsed_sec: prog.elapsedSec || 0,
      completed: Boolean(prog.completed),
      best_score: prog.bestScore !== undefined ? prog.bestScore : null,
      last_score: prog.lastScore !== undefined ? prog.lastScore : st.score,
      correct_count: st.correct,
      wrong_count: st.wrong,
      skip_count: st.skipped,
      updated_at: new Date().toISOString()
    };

    setSyncBadge("loading", "⏳ Menyimpan...");
    try {
      const endpoint = `${sbConfig.url}/rest/v1/${sbConfig.table}?on_conflict=username,pack_id`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: sbHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        console.warn("Supabase save error:", res.status, body);
        setSyncBadge("err", "⚠️ Gagal simpan");
        return;
      }
      lastCloudSaveAt = Date.now();
      setSyncBadge("ok", "☁️ Tersimpan");
    } catch (err) {
      console.warn("Supabase save exception:", err);
      setSyncBadge("err", "⚠️ Offline");
    }
  }

  // In-memory cache grouped by normalized username (source of truth is Supabase cloud)
  const sessionsByUser = {};
  let currentUsername = "";
  let pendingPackId = null;

  const voiceSettings = {
    autoRead: true,
    rate: 1.15,
    voiceURI: ""
  };

  function getActiveUserProgressMap() {
    if (!currentUsername) return {};
    const userKey = normalizeUserKey(currentUsername);
    if (!sessionsByUser[userKey]) {
      sessionsByUser[userKey] = {};
    }
    return sessionsByUser[userKey];
  }

  const state = {
    get voice() {
      return voiceSettings;
    },
    get progress() {
      return getActiveUserProgressMap();
    },
    set progress(val) {
      if (currentUsername) {
        sessionsByUser[normalizeUserKey(currentUsername)] = val || {};
      }
    }
  };

  // Sync active pack to Supabase cloud (answers are NOT stored in localStorage)
  function saveState(forceImmediate = false) {
    if (!currentPack || !currentUsername) return;
    if (forceImmediate || Date.now() - lastCloudSaveAt > 12000) {
      syncPackToSupabase(currentPack.id);
    }
  }

  function updateUserChip() {
    const label = $("userChipLabel");
    if (label) {
      label.textContent = currentUsername ? currentUsername : "Masuk Peserta";
    }
    const resetBtn = $("btnResetProgress");
    if (resetBtn) {
      resetBtn.classList.toggle("hidden", !isAdminUser(currentUsername));
    }
  }

  function openUsernameModal(packId = null, required = false) {
    pendingPackId = packId;
    const mustEnter = required || !currentUsername;
    const closeBtn = $("btnCloseUsername");
    const cancelBtn = $("btnCancelUsername");
    if (closeBtn) closeBtn.classList.toggle("hidden", mustEnter);
    if (cancelBtn) cancelBtn.classList.toggle("hidden", mustEnter);
    const inp = $("usernameInput");
    inp.value = currentUsername || "";
    openModal("modalUsername");
    setTimeout(() => inp.focus(), 60);
  }

  // Runtime state
  let activeBatch = 1;
  let activeTierFilter = "all";
  let currentPack = null;
  let currentIndex = 0;
  let selectedOptionIndex = null;
  let timerInterval = null;
  let activeSpeechText = "";
  let reviewFilter = "all";

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  // Speech Synthesis Engine (strictly Indonesian only)
  const synth = window.speechSynthesis || null;
  let availableVoices = [];

  function isIndonesianVoice(v) {
    if (!v) return false;
    const lang = (v.lang || "").toLowerCase();
    const name = (v.name || "").toLowerCase();
    return lang === "id" || lang.startsWith("id-") || lang.startsWith("id_") || name.includes("indonesia");
  }

  function populateVoices() {
    if (!synth) {
      $("voiceHint").textContent = "Browser ini tidak mendukung fitur suara (Text-to-Speech).";
      $("voiceSelect").innerHTML = `<option value="">Tidak tersedia</option>`;
      return;
    }

    availableVoices = synth.getVoices() || [];
    const sel = $("voiceSelect");
    sel.innerHTML = "";

    const idVoices = availableVoices.filter(isIndonesianVoice);

    if (idVoices.length === 0) {
      state.voice.voiceURI = "";
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "🇮🇩 Bahasa Indonesia (otomatis sistem)";
      sel.appendChild(opt);
      $("voiceHint").textContent = "Belum ada suara Bahasa Indonesia terpasang di perangkat ini. Suara tetap dipaksa memakai kode bahasa id-ID (tanpa suara bahasa asing).";
      return;
    }

    idVoices.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v.voiceURI;
      opt.textContent = `🇮🇩 ${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });

    if (state.voice.voiceURI && idVoices.some((v) => v.voiceURI === state.voice.voiceURI)) {
      sel.value = state.voice.voiceURI;
    } else {
      state.voice.voiceURI = idVoices[0].voiceURI;
      sel.value = state.voice.voiceURI;
      saveState();
    }

    $("voiceHint").textContent = `Mode khusus Bahasa Indonesia aktif (${idVoices.length} suara id-ID tersedia).`;
  }

  function stopSpeaking() {
    if (synth && (synth.speaking || synth.pending)) {
      synth.cancel();
    }
    const wave = $("voiceWave");
    const stopBtn = $("btnSpeakStop");
    if (wave) wave.classList.add("hidden");
    if (stopBtn) stopBtn.classList.add("hidden");
  }

  function speakText(text) {
    if (!synth || !text) return;
    stopSpeaking();

    const clean = text
      .replace(/[*_`#]/g, "")
      .replace(/−/g, "minus ")
      .replace(/\s+/g, " ")
      .trim();

    activeSpeechText = clean;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "id-ID";
    utter.rate = state.voice.rate || 1.0;
    utter.pitch = 1.0;

    // Strictly use Indonesian voice only (never assign a foreign voice)
    const idVoices = availableVoices.filter(isIndonesianVoice);
    const chosen = idVoices.find((v) => v.voiceURI === state.voice.voiceURI);
    if (chosen) {
      utter.voice = chosen;
    } else if (idVoices.length > 0) {
      utter.voice = idVoices[0];
    }

    utter.onstart = () => {
      const wave = $("voiceWave");
      const stopBtn = $("btnSpeakStop");
      if (wave) wave.classList.remove("hidden");
      if (stopBtn) stopBtn.classList.remove("hidden");
    };

    utter.onend = utter.onerror = () => {
      const wave = $("voiceWave");
      const stopBtn = $("btnSpeakStop");
      if (wave) wave.classList.add("hidden");
      if (stopBtn) stopBtn.classList.add("hidden");
    };

    synth.speak(utter);
  }

  function updateVoiceTopIcon() {
    $("voiceTopIcon").textContent = state.voice.autoRead ? "🔊" : "🔇";
  }

  if (synth) {
    populateVoices();
    if (typeof synth.onvoiceschanged !== "undefined") {
      synth.onvoiceschanged = populateVoices;
    }
  }

  // Normalization for short answers
  function normalizeAnswer(str) {
    return String(str || "")
      .toLowerCase()
      .trim()
      .replace(/[.,;:!?'"()\-_/]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function checkShortAnswer(input, question) {
    const norm = normalizeAnswer(input);
    if (!norm) return false;
    const accepted = Array.isArray(question.acceptedAnswers) && question.acceptedAnswers.length > 0
      ? question.acceptedAnswers
      : [question.answer];
    return accepted.some((ans) => normalizeAnswer(ans) === norm);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function getPackProgress(packId) {
    if (!state.progress[packId]) {
      state.progress[packId] = {
        answers: {},
        currentIndex: 0,
        elapsedSec: 0,
        completed: false,
        bestScore: null,
        lastScore: null,
        lastDate: null
      };
    }
    return state.progress[packId];
  }

  function calcStats(pack, prog) {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let score = 0;

    pack.questions.forEach((_, idx) => {
      const a = prog.answers[idx];
      if (!a) return;
      if (a.status === "correct") {
        correct++;
        score += SCORE_CORRECT;
      } else if (a.status === "wrong") {
        wrong++;
        score += SCORE_WRONG;
      } else if (a.status === "skip") {
        skipped++;
        score += SCORE_SKIP;
      }
    });

    const answered = correct + wrong + skipped;
    return { correct, wrong, skipped, answered, score };
  }

  // View Switching
  function showView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    $(viewId).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function isPackPassed(packId) {
    const prog = state.progress[packId];
    if (!prog || !prog.completed) return false;
    const best = prog.bestScore !== null && prog.bestScore !== undefined ? prog.bestScore : prog.lastScore;
    return best !== null && best >= UNLOCK_MIN_SCORE;
  }

  function getBatchMeta(batchNum) {
    return BATCHES.find((b) => b.batch === batchNum) || BATCHES[0];
  }

  function getBatchPassedCount(batchNum) {
    const meta = getBatchMeta(batchNum);
    let passed = 0;
    for (let pid = meta.startId; pid <= meta.endId; pid++) {
      if (isPackPassed(pid)) passed++;
    }
    return passed;
  }

  function isBatchUnlocked(batchNum) {
    if (batchNum <= 1) return true;
    for (let b = 1; b < batchNum; b++) {
      const meta = getBatchMeta(b);
      if (getBatchPassedCount(b) < (meta.endId - meta.startId + 1)) {
        return false;
      }
    }
    return true;
  }

  function getPackLockInfo(packId) {
    const batchNum = Math.ceil(packId / PACKS_PER_BATCH);
    if (packId <= 1) return { unlocked: true, reason: "" };

    // Cross-batch rule: all previous batches must be fully passed (score >= 100)
    if (batchNum > 1 && !isBatchUnlocked(batchNum)) {
      const prevBatch = batchNum - 1;
      const prevMeta = getBatchMeta(prevBatch);
      const passedPrev = getBatchPassedCount(prevBatch);
      return {
        unlocked: false,
        reason: `Selesaikan seluruh ${prevMeta.label} (${passedPrev}/${PACKS_PER_BATCH} lulus ≥ ${UNLOCK_MIN_SCORE})`
      };
    }

    const prevProg = state.progress[packId - 1];
    if (!prevProg || !prevProg.completed) {
      return {
        unlocked: false,
        reason: `Selesaikan Try Out ${packId - 1} (skor min. ${UNLOCK_MIN_SCORE})`
      };
    }
    const prevBest = prevProg.bestScore !== null && prevProg.bestScore !== undefined ? prevProg.bestScore : prevProg.lastScore;
    if (prevBest === null || prevBest < UNLOCK_MIN_SCORE) {
      return {
        unlocked: false,
        reason: `Skor TO ${packId - 1}: ${prevBest ?? 0}/${UNLOCK_MIN_SCORE} (ulangi hingga ≥ ${UNLOCK_MIN_SCORE})`
      };
    }
    return { unlocked: true, reason: "" };
  }

  function updateTierTabLabels() {
    const meta = getBatchMeta(activeBatch);
    const s = meta.startId;
    const labels = {
      all: `Semua (${PACKS_PER_BATCH})`,
      Pemula: `🌱 Pemula (TO ${s}–${s + 2})`,
      Menengah: `⚡ Menengah (TO ${s + 3}–${s + 5})`,
      Lanjutan: `🔥 Lanjutan (TO ${s + 6}–${s + 7})`,
      Mahir: `👑 Mahir (TO ${s + 8}–${s + 9})`
    };
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      const t = tab.getAttribute("data-tier");
      if (labels[t]) tab.textContent = labels[t];
    });
  }

  function renderBatchTabs() {
    const container = $("batchTabs");
    if (!container) return;
    container.innerHTML = BATCHES.map((b) => {
      const passed = getBatchPassedCount(b.batch);
      const total = b.endId - b.startId + 1;
      const unlocked = isBatchUnlocked(b.batch);
      const isActive = b.batch === activeBatch;
      const icon = !unlocked ? "🔒" : passed === total ? "✅" : "📘";
      return `
        <button class="batch-tab${isActive ? " active" : ""}${unlocked ? "" : " is-locked"}" data-batch="${b.batch}" type="button">
          <span class="batch-tab-top">
            <span>${b.label}</span>
            <span>${icon}</span>
          </span>
          <span class="batch-tab-meta">TO ${b.startId}–${b.endId} • ${passed}/${total} lulus</span>
        </button>
      `;
    }).join("");

    container.querySelectorAll("[data-batch]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const b = Number(btn.getAttribute("data-batch"));
        activeBatch = b;
        activeTierFilter = "all";
        document.querySelectorAll(".filter-tab").forEach((t) => {
          t.classList.toggle("active", t.getAttribute("data-tier") === "all");
        });
        renderBatchTabs();
        updateTierTabLabels();
        if (batchLoadState[b] !== "loaded" && batchLoadState[b] !== "missing") {
          $("packGrid").innerHTML = `
            <div class="empty-batch-card">
              <div class="empty-batch-icon">⏳</div>
              <h3>Memuat ${getBatchMeta(b).label}...</h3>
              <p>Sedang mengambil daftar paket Try Out untuk batch ini.</p>
            </div>
          `;
          await ensureBatchLoaded(b);
        }
        renderDashboard();
      });
    });
  }

  // Render Dashboard
  function renderDashboard() {
    stopTimer();
    stopSpeaking();

    let completedCount = 0;
    let passedCountAll = 0;
    let totalAnswered = 0;
    let totalCorrect = 0;
    let bestScoreOverall = null;
    let scoreSum = 0;

    for (let pid = 1; pid <= TOTAL_PACKS; pid++) {
      const prog = state.progress[pid];
      if (!prog) continue;
      const packObj = packs.find((p) => p.id === pid);
      if (packObj) {
        const st = calcStats(packObj, prog);
        totalAnswered += st.correct + st.wrong;
        totalCorrect += st.correct;
      }
      if (prog.completed && prog.bestScore !== null) {
        completedCount++;
        scoreSum += prog.bestScore;
        if (prog.bestScore >= UNLOCK_MIN_SCORE) passedCountAll++;
        if (bestScoreOverall === null || prog.bestScore > bestScoreOverall) {
          bestScoreOverall = prog.bestScore;
        }
      }
    }

    const avgScore = completedCount > 0 ? Math.round(scoreSum / completedCount) : "-";
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) + "%" : "-";

    $("heroStats").innerHTML = `
      <div class="stat-tile">
        <div class="stat-label">Paket Selesai</div>
        <div class="stat-val">${completedCount} / ${TOTAL_PACKS}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-label">Lulus (≥ ${UNLOCK_MIN_SCORE})</div>
        <div class="stat-val">${passedCountAll} / ${TOTAL_PACKS}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-label">Skor Tertinggi</div>
        <div class="stat-val">${bestScoreOverall === null ? "-" : bestScoreOverall}</div>
      </div>
      <div class="stat-tile">
        <div class="stat-label">Rata-rata / Akurasi</div>
        <div class="stat-val">${avgScore} • ${accuracy}</div>
      </div>
    `;

    renderBatchTabs();
    updateTierTabLabels();

    const batchMeta = getBatchMeta(activeBatch);
    const batchUnlocked = isBatchUnlocked(activeBatch);
    const batchPacks = packs.filter((p) => p.batch === activeBatch);
    const noticeEl = $("batchNotice");

    if (noticeEl) {
      if (!batchUnlocked) {
        const prevMeta = getBatchMeta(activeBatch - 1);
        const passedPrev = getBatchPassedCount(activeBatch - 1);
        noticeEl.className = "batch-notice is-locked";
        noticeEl.innerHTML = `🔒 <span><strong>${batchMeta.label} (${batchMeta.title})</strong> masih terkunci. Selesaikan seluruh TO pada <strong>${prevMeta.label} (TO ${prevMeta.startId}–${prevMeta.endId})</strong> dengan skor minimal <strong>${UNLOCK_MIN_SCORE}</strong> terlebih dahulu (${passedPrev}/${PACKS_PER_BATCH} lulus).</span>`;
      } else if (batchPacks.length === 0) {
        noticeEl.className = "batch-notice is-upcoming";
        noticeEl.innerHTML = `🛠️ <span><strong>${batchMeta.label} (${batchMeta.title})</strong> siap dihubungkan. Konten soal TO ${batchMeta.startId}–${batchMeta.endId} sedang disiapkan pada tahap berikutnya.</span>`;
      } else {
        noticeEl.className = "batch-notice hidden";
        noticeEl.innerHTML = "";
      }
    }

    if (batchPacks.length === 0) {
      $("packGrid").innerHTML = `
        <div class="empty-batch-card">
          <div class="empty-batch-icon">📚</div>
          <h3>${batchMeta.label}: TO ${batchMeta.startId}–${batchMeta.endId} (Segera Hadir)</h3>
          <p>${batchMeta.title}. Setiap paket akan berisi 30 PG + 5 Isian Singkat unik lengkap dengan gambar/diagram dan pembahasan suara sesuai 15 materi Sains Level C.</p>
          <button class="btn btn-primary" type="button" id="btnBackToBatch1">Kembali ke Batch 1</button>
        </div>
      `;
      const backBtn = $("btnBackToBatch1");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          activeBatch = 1;
          renderDashboard();
        });
      }
      return;
    }

    const filtered = activeTierFilter === "all"
      ? batchPacks
      : batchPacks.filter((p) => p.tier === activeTierFilter);

    $("packGrid").innerHTML = filtered.map((p) => {
      const prog = state.progress[p.id];
      const totalQ = p.questions.length;
      const pgCount = p.questions.filter((q) => q.type === "pg").length;
      const isianCount = p.questions.filter((q) => q.type === "isian").length;
      const lockInfo = getPackLockInfo(p.id);
      const localNum = p.localNumber || (((p.id - 1) % PACKS_PER_BATCH) + 1);

      let statusHtml = `<span class="status-new">Belum dikerjakan</span>`;
      let btnLabel = "Mulai Try Out";
      let pct = 0;

      if (!lockInfo.unlocked) {
        statusHtml = `<span class="status-locked">🔒 ${lockInfo.reason}</span>`;
        btnLabel = "🔒 Terkunci";
      } else if (prog) {
        const st = calcStats(p, prog);
        pct = Math.round((st.answered / totalQ) * 100);
        if (prog.completed) {
          const passed = prog.bestScore !== null && prog.bestScore >= UNLOCK_MIN_SCORE;
          statusHtml = `<span class="${passed ? "status-done" : "status-prog"}">${passed ? "✅" : "⚠️"} Skor terbaik: ${prog.bestScore}/140${passed ? "" : ` (butuh ≥ ${UNLOCK_MIN_SCORE})`}</span>`;
          btnLabel = "Ulangi / Lihat Hasil";
        } else if (st.answered > 0) {
          statusHtml = `<span class="status-prog">⏳ ${st.answered}/${totalQ} soal • Skor ${st.score}</span>`;
          btnLabel = "Lanjutkan Try Out";
        }
      }

      const reqLabel = p.id === 1
        ? "🎯 Maks 140 Poin"
        : localNum === 1
          ? `🔓 Syarat: Batch ${p.batch - 1} lulus semua`
          : `🔓 Syarat: TO ${p.id - 1} ≥ ${UNLOCK_MIN_SCORE}`;

      return `
        <article class="pack-card${lockInfo.unlocked ? "" : " is-locked"}">
          <div class="pack-top">
            <span class="pack-num">${batchMeta.label} • TO ${p.id} (${localNum}/${PACKS_PER_BATCH})</span>
            <span class="tier-badge tier-${p.tier}">${p.tier} • Lv.${p.level}</span>
          </div>
          <h3>${p.title}</h3>
          <p class="pack-desc">${p.description}</p>
          <div class="pack-meta">
            <span>📝 ${pgCount} PG + ${isianCount} Isian</span>
            <span>${reqLabel}</span>
          </div>
          <div class="pack-progress-line"><div style="width:${pct}%"></div></div>
          <div class="pack-status-row">
            ${statusHtml}
            <span class="muted">${pct}%</span>
          </div>
          <button class="btn ${lockInfo.unlocked ? "btn-primary" : "btn-ghost"}" data-start-pack="${p.id}" type="button" ${lockInfo.unlocked ? "" : "disabled"}>${btnLabel}</button>
        </article>
      `;
    }).join("");

    document.querySelectorAll("[data-start-pack]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-start-pack"));
        openPack(id);
      });
    });
  }

  // Timer
  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (!currentPack) return;
      const prog = getPackProgress(currentPack.id);
      prog.elapsedSec = (prog.elapsedSec || 0) + 1;
      $("hudTimer").textContent = formatTime(prog.elapsedSec);
      if (prog.elapsedSec % 10 === 0) saveState();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function isPackUnlocked(packId) {
    return getPackLockInfo(packId).unlocked;
  }

  // Open a Try Out Pack (requires participant username + sequential & cross-batch lock score >= 100)
  function openPack(packId) {
    if (!currentUsername) {
      openUsernameModal(packId, true);
      return;
    }

    const lockInfo = getPackLockInfo(packId);
    if (!lockInfo.unlocked) {
      alert(`Try Out ${packId} masih terkunci. ${lockInfo.reason}.`);
      renderDashboard();
      return;
    }

    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;
    currentPack = pack;
    const prog = getPackProgress(packId);

    if (prog.completed) {
      showResult(pack);
      return;
    }

    currentIndex = Math.min(prog.currentIndex || 0, pack.questions.length - 1);
    selectedOptionIndex = null;

    $("quizPackTitle").textContent = `${pack.title} — ${currentUsername}`;
    const badge = $("quizTierBadge");
    badge.textContent = `${pack.tier} • Lv.${pack.level}`;
    badge.className = `tier-badge tier-${pack.tier}`;
    $("hudTimer").textContent = formatTime(prog.elapsedSec);

    showView("viewQuiz");
    renderQuestion();
    renderNavigator();
    startTimer();
  }

  function startFreshPack(packId) {
    if (!currentUsername) {
      openUsernameModal(packId, true);
      return;
    }
    if (!isPackUnlocked(packId)) {
      alert(`Try Out ${packId} masih terkunci. Selesaikan Try Out ${packId - 1} dengan skor minimal ${UNLOCK_MIN_SCORE} untuk membukanya.`);
      return;
    }
    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;
    const prevBest = state.progress[packId] ? state.progress[packId].bestScore : null;
    state.progress[packId] = {
      answers: {},
      currentIndex: 0,
      elapsedSec: 0,
      completed: false,
      bestScore: prevBest,
      lastScore: null,
      lastDate: null
    };
    currentPack = pack;
    saveState(true);
    openPack(packId);
  }

  function renderQuestion() {
    if (!currentPack) return;
    stopSpeaking();

    const prog = getPackProgress(currentPack.id);
    prog.currentIndex = currentIndex;
    saveState();

    const q = currentPack.questions[currentIndex];
    const total = currentPack.questions.length;
    const st = calcStats(currentPack, prog);

    $("hudScore").textContent = st.score;
    $("progressText").textContent = `Soal ${currentIndex + 1} dari ${total}`;
    $("progressAnswered").textContent = `${st.answered} dari ${total} selesai`;
    $("progressFill").style.width = `${Math.round(((currentIndex + 1) / total) * 100)}%`;

    const topicName = syllabusMap[q.topicId] || `Materi ${q.topicId}`;
    $("quizTopicName").textContent = `Materi ${q.topicId}: ${topicName}`;
    $("qTypeBadge").textContent = q.type === "pg" ? `Pilihan Ganda • No. ${currentIndex + 1}` : `Isian Singkat • No. ${currentIndex + 1}`;
    $("qDiffBadge").textContent = q.difficulty || currentPack.tier;
    $("qTopicPill").textContent = `Topik ${q.topicId}`;
    $("questionText").textContent = q.question;

    const figEl = $("questionFigure");
    const diagram = q.diagramId && window.SCIENCE_DIAGRAMS ? window.SCIENCE_DIAGRAMS[q.diagramId] : null;
    if (diagram) {
      const cap = q.diagramCaption || diagram.title || "";
      figEl.innerHTML = `${diagram.svg}${cap ? `<figcaption>${cap}</figcaption>` : ""}`;
      figEl.classList.remove("hidden");
    } else if (q.imageSrc) {
      const cap = q.diagramCaption || "";
      figEl.innerHTML = `<img src="${q.imageSrc}" alt="${cap || "Gambar soal"}" />${cap ? `<figcaption>${cap}</figcaption>` : ""}`;
      figEl.classList.remove("hidden");
    } else {
      figEl.innerHTML = "";
      figEl.classList.add("hidden");
    }

    const existing = prog.answers[currentIndex];
    selectedOptionIndex = null;

    if (q.type === "pg") {
      $("optionsList").classList.remove("hidden");
      $("shortAnswerBox").classList.add("hidden");

      const letters = ["A", "B", "C", "D"];
      $("optionsList").innerHTML = q.options.map((opt, i) => {
        let cls = "option-btn";
        if (existing) {
          if (i === q.answer) cls += " correct";
          else if (existing.status === "wrong" && existing.userValue === i) cls += " wrong";
        }
        return `
          <button class="${cls}" type="button" data-opt-index="${i}" ${existing ? "disabled" : ""}>
            <span class="option-key">${letters[i]}</span>
            <span>${opt}</span>
          </button>
        `;
      }).join("");

      if (!existing) {
        document.querySelectorAll("[data-opt-index]").forEach((btn) => {
          btn.addEventListener("click", () => {
            selectedOptionIndex = Number(btn.getAttribute("data-opt-index"));
            document.querySelectorAll("[data-opt-index]").forEach((b) => b.classList.remove("selected"));
            btn.classList.add("selected");
          });
        });
      }
    } else {
      $("optionsList").classList.add("hidden");
      $("shortAnswerBox").classList.remove("hidden");
      const inp = $("shortAnswerInput");
      inp.value = existing && existing.userValue ? existing.userValue : "";
      inp.disabled = Boolean(existing);
      $("shortHint").textContent = q.hint || "Tulis jawaban singkat (huruf besar/kecil tidak berpengaruh).";
      if (!existing) {
        setTimeout(() => inp.focus(), 60);
      }
    }

    if (existing) {
      $("beforeSubmitActions").classList.add("hidden");
      showFeedbackPanel(q, existing, false);
    } else {
      $("beforeSubmitActions").classList.remove("hidden");
      $("feedbackPanel").classList.add("hidden");
    }

    $("btnPrevAfter").disabled = currentIndex === 0;
    $("btnNextQuestion").textContent = currentIndex === total - 1
      ? "Selesai & Lihat Skor →"
      : "Soal Berikutnya →";
  }

  function getCorrectAnswerDisplay(q) {
    if (q.type === "pg") {
      const letters = ["A", "B", "C", "D"];
      return `${letters[q.answer]}. ${q.options[q.answer]}`;
    }
    return q.answer;
  }

  function buildSpeechForFeedback(q, rec) {
    const correctText = q.type === "pg"
      ? `${["A", "B", "C", "D"][q.answer]}, ${q.options[q.answer]}`
      : q.answer;

    if (rec.status === "correct") {
      return `Benar. ${q.explanation}`;
    } else if (rec.status === "wrong") {
      return `Salah. Jawaban yang benar adalah ${correctText}. ${q.explanation}`;
    } else {
      return `Tidak menjawab. Jawaban yang benar adalah ${correctText}. ${q.explanation}`;
    }
  }

  function showFeedbackPanel(q, rec, autoSpeak) {
    const panel = $("feedbackPanel");
    panel.classList.remove("hidden", "is-correct", "is-wrong", "is-skip");

    if (rec.status === "correct") {
      panel.classList.add("is-correct");
      $("feedbackIcon").textContent = "✅";
      $("feedbackStatus").textContent = "Benar";
      $("feedbackPoints").textContent = "+4 Poin";
    } else if (rec.status === "wrong") {
      panel.classList.add("is-wrong");
      $("feedbackIcon").textContent = "❌";
      $("feedbackStatus").textContent = "Salah";
      $("feedbackPoints").textContent = "−1 Poin";
    } else {
      panel.classList.add("is-skip");
      $("feedbackIcon").textContent = "⏭️";
      $("feedbackStatus").textContent = "Tidak Menjawab";
      $("feedbackPoints").textContent = "−1 Poin";
    }

    $("feedbackCorrectAnswer").textContent = getCorrectAnswerDisplay(q);
    $("feedbackExplanationText").textContent = q.explanation;

    activeSpeechText = buildSpeechForFeedback(q, rec);

    if (autoSpeak && state.voice.autoRead) {
      speakText(activeSpeechText);
    }
  }

  function submitCurrentAnswer(forceSkip = false) {
    if (!currentUsername) {
      openUsernameModal(currentPack ? currentPack.id : null, true);
      return;
    }
    if (!currentPack) return;
    const prog = getPackProgress(currentPack.id);
    if (prog.answers[currentIndex]) return;

    const q = currentPack.questions[currentIndex];
    let rec;

    if (forceSkip) {
      rec = { status: "skip", userValue: null, isCorrect: false, points: SCORE_SKIP };
    } else if (q.type === "pg") {
      if (selectedOptionIndex === null) {
        alert("Pilih salah satu jawaban (A, B, C, atau D) terlebih dahulu, atau klik 'Lewati (Skor −1)'.");
        return;
      }
      const isOk = selectedOptionIndex === q.answer;
      rec = {
        status: isOk ? "correct" : "wrong",
        userValue: selectedOptionIndex,
        isCorrect: isOk,
        points: isOk ? SCORE_CORRECT : SCORE_WRONG
      };
    } else {
      const val = $("shortAnswerInput").value.trim();
      if (!val) {
        alert("Ketik jawabanmu terlebih dahulu, atau klik 'Lewati (Skor −1)'.");
        return;
      }
      const isOk = checkShortAnswer(val, q);
      rec = {
        status: isOk ? "correct" : "wrong",
        userValue: val,
        isCorrect: isOk,
        points: isOk ? SCORE_CORRECT : SCORE_WRONG
      };
    }

    prog.answers[currentIndex] = rec;
    saveState(true);

    // Update UI cleanly
    if (q.type === "pg") {
      document.querySelectorAll("[data-opt-index]").forEach((btn, i) => {
        btn.disabled = true;
        btn.classList.remove("selected");
        if (i === q.answer) btn.classList.add("correct");
        else if (rec.status === "wrong" && rec.userValue === i) btn.classList.add("wrong");
      });
    } else {
      $("shortAnswerInput").disabled = true;
    }

    $("beforeSubmitActions").classList.add("hidden");
    showFeedbackPanel(q, rec, true);

    const st = calcStats(currentPack, prog);
    $("hudScore").textContent = st.score;
    $("progressAnswered").textContent = `${st.answered} dari ${currentPack.questions.length} selesai`;
    renderNavigator();
  }

  function renderNavigator() {
    if (!currentPack) return;
    const prog = getPackProgress(currentPack.id);
    const pgWrap = $("navGridPG");
    const isianWrap = $("navGridIsian");

    const pgHtml = [];
    const isianHtml = [];

    currentPack.questions.forEach((q, idx) => {
      const ans = prog.answers[idx];
      let cls = "nav-btn";
      if (idx === currentIndex) cls += " current";
      if (ans) cls += ` ${ans.status}`;
      const btnStr = `<button class="${cls}" type="button" data-jump="${idx}">${idx + 1}</button>`;
      if (q.type === "pg") pgHtml.push(btnStr);
      else isianHtml.push(btnStr);
    });

    pgWrap.innerHTML = pgHtml.join("");
    isianWrap.innerHTML = isianHtml.join("");

    const st = calcStats(currentPack, prog);
    $("sideCorrect").textContent = st.correct;
    $("sideWrong").textContent = st.wrong;
    $("sideSkip").textContent = st.skipped;

    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentIndex = Number(btn.getAttribute("data-jump"));
        renderQuestion();
        renderNavigator();
        $("quizSidebar").classList.remove("open");
      });
    });
  }

  async function notifyTelegramCompletion(pack, prog, finalStats) {
    const tgConfig = window.TELEGRAM_CONFIG || null;
    if (!tgConfig || !tgConfig.enabled || !tgConfig.endpoint || !currentUsername || !pack) return;
    if (isAdminUser(currentUsername)) return;

    let completedTotal = 0;
    let passedTotal = 0;
    for (let pid = 1; pid <= TOTAL_PACKS; pid++) {
      const p = state.progress[pid];
      if (!p || !p.completed) continue;
      completedTotal++;
      const best = p.bestScore !== null && p.bestScore !== undefined ? p.bestScore : p.lastScore;
      if (best !== null && best >= UNLOCK_MIN_SCORE) passedTotal++;
    }

    const total = pack.questions.length;
    const payload = {
      mode: "completion",
      username: currentUsername,
      pack_id: pack.id,
      batch: pack.batch || Math.ceil(pack.id / PACKS_PER_BATCH),
      local_number: pack.localNumber || (((pack.id - 1) % PACKS_PER_BATCH) + 1),
      title: pack.title,
      tier: pack.tier,
      level: pack.level,
      score: finalStats.score,
      best_score: prog.bestScore,
      passed: finalStats.score >= UNLOCK_MIN_SCORE,
      correct: finalStats.correct,
      wrong: finalStats.wrong,
      skip: finalStats.skipped,
      accuracy: Math.round((finalStats.correct / total) * 100),
      elapsed_sec: prog.elapsedSec || 0,
      completed_total: completedTotal,
      passed_total: passedTotal,
      batch_passed: getBatchPassedCount(pack.batch || Math.ceil(pack.id / PACKS_PER_BATCH)),
      total_packs: TOTAL_PACKS,
      finished_at: prog.lastDate || new Date().toISOString()
    };

    try {
      await fetch(tgConfig.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      });
    } catch (err) {
      console.warn("Telegram notify error:", err);
    }
  }

  function finishTryout(confirmIfIncomplete = true) {
    if (!currentPack) return;
    const prog = getPackProgress(currentPack.id);
    const total = currentPack.questions.length;
    const st = calcStats(currentPack, prog);

    if (confirmIfIncomplete && st.answered < total) {
      const rem = total - st.answered;
      const ok = confirm(`Masih ada ${rem} soal belum dijawab. Soal kosong akan dihitung tidak menjawab (−1 poin per soal). Selesaikan try out sekarang?`);
      if (!ok) return;
    }

    // Mark remaining unanswered as skip (-1)
    currentPack.questions.forEach((_, idx) => {
      if (!prog.answers[idx]) {
        prog.answers[idx] = { status: "skip", userValue: null, isCorrect: false, points: SCORE_SKIP };
      }
    });

    const finalStats = calcStats(currentPack, prog);
    prog.completed = true;
    prog.lastScore = finalStats.score;
    prog.lastDate = new Date().toISOString();
    if (prog.bestScore === null || finalStats.score > prog.bestScore) {
      prog.bestScore = finalStats.score;
    }
    saveState(true);
    notifyTelegramCompletion(currentPack, prog, finalStats);

    stopTimer();
    stopSpeaking();
    showResult(currentPack);
  }

  function showResult(pack) {
    currentPack = pack;
    const prog = getPackProgress(pack.id);
    const st = calcStats(pack, prog);
    const total = pack.questions.length;
    const acc = Math.round((st.correct / total) * 100);

    let medal = "💪";
    let headline = "Tetap Semangat Berlatih!";
    let sub = "Terus ulangi pembahasan yang salah agar pemahamanmu semakin kuat.";
    if (st.score >= 115) {
      medal = "🥇";
      headline = "Luar Biasa! Siap Juara Emas!";
      sub = "Penguasaan materi Sains Level C kamu sudah sangat mantap untuk Grand Final Nasional!";
    } else if (st.score >= 90) {
      medal = "🥈";
      headline = "Hebat Sekali! Raihan Perak!";
      sub = "Hampir sempurna! Pelajari sedikit lagi soal yang salah untuk menembus skor emas.";
    } else if (st.score >= 60) {
      medal = "🥉";
      headline = "Bagus! Raihan Perunggu!";
      sub = "Fondasimu sudah kuat. Fokus perbaiki topik dengan persentase terendah di bawah ini.";
    }

    $("resultMedal").textContent = medal;
    $("resultTierLabel").textContent = `Peserta: ${currentUsername || "-"} • ${pack.title} • ${pack.tier} (Level ${pack.level})`;
    $("resultHeadline").textContent = headline;
    $("resultSubtext").textContent = sub;
    $("resultScoreValue").textContent = st.score;
    $("resCorrect").textContent = st.correct;
    $("resWrong").textContent = st.wrong;
    $("resSkip").textContent = st.skipped;
    $("resAccuracy").textContent = `${acc}%`;
    $("resTime").textContent = formatTime(prog.elapsedSec);

    // Topic breakdown
    const topicStats = {};
    pack.questions.forEach((q, idx) => {
      if (!topicStats[q.topicId]) topicStats[q.topicId] = { total: 0, correct: 0 };
      topicStats[q.topicId].total++;
      if (prog.answers[idx] && prog.answers[idx].status === "correct") {
        topicStats[q.topicId].correct++;
      }
    });

    const sortedTopics = Object.keys(topicStats).map(Number).sort((a, b) => a - b);
    $("topicBars").innerHTML = sortedTopics.map((tid) => {
      const ts = topicStats[tid];
      const pct = Math.round((ts.correct / ts.total) * 100);
      const color = pct >= 75 ? "#15803d" : pct >= 50 ? "#d97706" : "#dc2626";
      return `
        <div class="topic-item">
          <div class="topic-item-head">
            <span>${tid}. ${syllabusMap[tid] || `Materi ${tid}`}</span>
            <span style="color:${color}">${ts.correct}/${ts.total} (${pct}%)</span>
          </div>
          <div class="topic-bar-track">
            <div class="topic-bar-fill" style="width:${pct}%; background:${color};"></div>
          </div>
        </div>
      `;
    }).join("");

    // Next pack button (requires bestScore >= UNLOCK_MIN_SCORE)
    const nextPack = packs.find((p) => p.id === pack.id + 1);
    const nextBtn = $("btnNextPack");
    if (nextPack) {
      const canAdvance = prog.bestScore !== null && prog.bestScore >= UNLOCK_MIN_SCORE;
      nextBtn.classList.remove("hidden");
      nextBtn.disabled = !canAdvance;
      nextBtn.textContent = canAdvance
        ? `Lanjut ke Try Out ${nextPack.id} →`
        : `🔒 Butuh skor ≥ ${UNLOCK_MIN_SCORE} untuk TO ${nextPack.id}`;
    } else {
      nextBtn.classList.add("hidden");
    }

    $("reviewSection").classList.add("hidden");
    reviewFilter = "all";
    document.querySelectorAll("[data-rf]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-rf") === "all"));

    showView("viewResult");
  }

  function renderReviewList() {
    if (!currentPack) return;
    const prog = getPackProgress(currentPack.id);
    const letters = ["A", "B", "C", "D"];

    const items = currentPack.questions
      .map((q, idx) => ({ q, idx, ans: prog.answers[idx] || { status: "skip", userValue: null } }))
      .filter(({ ans }) => {
        if (reviewFilter === "wrong") return ans.status !== "correct";
        if (reviewFilter === "correct") return ans.status === "correct";
        return true;
      });

    if (items.length === 0) {
      $("reviewList").innerHTML = `<p class="muted">Tidak ada soal pada kategori filter ini.</p>`;
      return;
    }

    $("reviewList").innerHTML = items.map(({ q, idx, ans }) => {
      const cls = ans.status === "correct" ? "ok" : ans.status === "wrong" ? "bad" : "skip";
      const badge = ans.status === "correct" ? "✅ Benar (+4)" : ans.status === "wrong" ? "❌ Salah (−1)" : "⏭️ Kosong (−1)";
      let userText = "Tidak dijawab";
      if (ans.status !== "skip") {
        userText = q.type === "pg" ? `${letters[ans.userValue]}. ${q.options[ans.userValue]}` : ans.userValue;
      }

      const revDiag = q.diagramId && window.SCIENCE_DIAGRAMS ? window.SCIENCE_DIAGRAMS[q.diagramId] : null;
      const revFigHtml = revDiag ? `<div class="review-figure">${revDiag.svg}</div>` : "";

      return `
        <div class="review-item ${cls}">
          <div class="review-item-top">
            <div>
              <strong>Soal ${idx + 1}</strong> •
              <span>${q.type === "pg" ? "Pilihan Ganda" : "Isian Singkat"}</span> •
              <span class="muted">Materi ${q.topicId}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong>${badge}</strong>
              <button class="btn-voice" type="button" data-review-speak="${idx}">🔊 Dengarkan</button>
            </div>
          </div>
          <p class="q">${q.question}</p>
          ${revFigHtml}
          <div class="review-ans-line">
            Jawabanmu: <strong>${userText}</strong> &nbsp;|&nbsp;
            Jawaban benar: <strong style="color:var(--ok)">${getCorrectAnswerDisplay(q)}</strong>
          </div>
          <div class="review-exp">💡 <strong>Pembahasan:</strong> ${q.explanation}</div>
        </div>
      `;
    }).join("");

    document.querySelectorAll("[data-review-speak]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-review-speak"));
        const q = currentPack.questions[idx];
        const rec = prog.answers[idx] || { status: "skip" };
        speakText(buildSpeechForFeedback(q, rec));
      });
    });
  }

  // Modals
  function openModal(id) {
    $(id).classList.remove("hidden");
  }
  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  // Render Syllabus List
  function renderSyllabusModal() {
    $("syllabusList").innerHTML = (window.OLIMPIADE_SYLLABUS || [])
      .map((t) => `<li>${t.title}</li>`)
      .join("");
  }

  function formatDateTime(iso) {
    if (!iso) return "-";
    try {
      const d = new Date(iso);
      return d.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return iso;
    }
  }

  async function loadAdminData() {
    if (!isSupabaseReady()) {
      setSyncBadge("err", "⚠️ Supabase belum siap");
      return;
    }
    setSyncBadge("loading", "⏳ Memuat semua data...");
    try {
      const endpoint = `${sbConfig.url}/rest/v1/${sbConfig.table}?select=*&order=updated_at.desc`;
      const res = await fetch(endpoint, { method: "GET", headers: sbHeaders() });
      if (!res.ok) {
        console.warn("Admin load error:", res.status);
        setSyncBadge("err", "⚠️ Gagal muat admin");
        return;
      }
      adminRows = await res.json();
      setSyncBadge("ok", `☁️ ${adminRows.length} baris`);
      renderAdminDashboard();
    } catch (err) {
      console.warn("Admin load exception:", err);
      setSyncBadge("err", "⚠️ Offline");
    }
  }

  function initAdminControls() {
    const batchSel = $("adminBatchFilter");
    if (batchSel) {
      batchSel.innerHTML = BATCHES.map(
        (b) => `<option value="${b.batch}">${b.label} (TO ${b.startId}–${b.endId})</option>`
      ).join("");
    }
    const packSel = $("adminPackFilter");
    if (packSel) {
      const opts = [`<option value="all">Semua Try Out (1–${TOTAL_PACKS})</option>`];
      BATCHES.forEach((b) => {
        const groupOpts = [];
        for (let pid = b.startId; pid <= b.endId; pid++) {
          groupOpts.push(`<option value="${pid}">TO ${pid}</option>`);
        }
        opts.push(`<optgroup label="${b.label} (${b.startId}–${b.endId})">${groupOpts.join("")}</optgroup>`);
      });
      packSel.innerHTML = opts.join("");
    }
  }

  function renderAdminDashboard() {
    $("adminActiveName").textContent = currentUsername || ADMIN_USERNAME;

    const search = ($("adminSearch").value || "").trim().toLowerCase();
    const adminBatchNum = Number($("adminBatchFilter")?.value || 1);
    const adminBatchMeta = getBatchMeta(adminBatchNum);
    const packFilter = $("adminPackFilter").value || "all";
    const statusFilter = $("adminStatusFilter").value || "all";

    const titleEl = $("adminMatrixTitle");
    if (titleEl) {
      titleEl.textContent = `📊 Ringkasan Skor per Peserta — ${adminBatchMeta.label} (TO ${adminBatchMeta.startId}–${adminBatchMeta.endId})`;
    }

    const headEl = $("adminMatrixHead");
    if (headEl) {
      const cols = [];
      for (let pid = adminBatchMeta.startId; pid <= adminBatchMeta.endId; pid++) {
        cols.push(`<th>TO ${pid}</th>`);
      }
      headEl.innerHTML = `
        <tr>
          <th>Username</th>
          ${cols.join("")}
          <th>Lulus Batch</th>
          <th>Rata-rata</th>
          <th>Update Terakhir</th>
        </tr>
      `;
    }

    // Filter out admin itself if ever present
    const allParticipantRows = adminRows.filter((r) => !isAdminUser(r.username));

    const uniqueUsersAll = [...new Set(allParticipantRows.map((r) => r.username))];
    const completedRowsAll = allParticipantRows.filter((r) => r.completed);
    const passedRowsAll = completedRowsAll.filter((r) => Number(r.best_score ?? r.last_score ?? -999) >= UNLOCK_MIN_SCORE);
    const avgAll = completedRowsAll.length > 0
      ? Math.round(completedRowsAll.reduce((acc, r) => acc + Number(r.best_score ?? r.last_score ?? 0), 0) / completedRowsAll.length)
      : "-";

    $("adminStats").innerHTML = `
      <div class="admin-stat-card"><span>Total Peserta</span><strong>${uniqueUsersAll.length}</strong></div>
      <div class="admin-stat-card"><span>Paket Selesai</span><strong>${completedRowsAll.length}</strong></div>
      <div class="admin-stat-card"><span>Lulus Syarat (≥ ${UNLOCK_MIN_SCORE})</span><strong>${passedRowsAll.length}</strong></div>
      <div class="admin-stat-card"><span>Rata-rata Skor Terbaik</span><strong>${avgAll}</strong></div>
    `;

    // Matrix per user for selected batch
    const byUser = {};
    allParticipantRows.forEach((r) => {
      if (search && !String(r.username).toLowerCase().includes(search)) return;
      if (!byUser[r.username]) byUser[r.username] = { packs: {}, lastUpdate: "" };
      byUser[r.username].packs[r.pack_id] = r;
      if (!byUser[r.username].lastUpdate || (r.updated_at && r.updated_at > byUser[r.username].lastUpdate)) {
        byUser[r.username].lastUpdate = r.updated_at || "";
      }
    });

    const userNames = Object.keys(byUser).sort((a, b) => a.localeCompare(b));
    if (userNames.length === 0) {
      $("adminMatrixBody").innerHTML = `<tr><td colspan="14" class="muted">Belum ada data peserta yang cocok.</td></tr>`;
    } else {
      $("adminMatrixBody").innerHTML = userNames.map((uname) => {
        const entry = byUser[uname];
        let passedCount = 0;
        let scoreSum = 0;
        let scoreCount = 0;
        const cells = [];

        for (let pid = adminBatchMeta.startId; pid <= adminBatchMeta.endId; pid++) {
          const r = entry.packs[pid];
          if (!r) {
            cells.push(`<td><span class="score-chip none">-</span></td>`);
          } else if (r.completed) {
            const sc = Number(r.best_score ?? r.last_score ?? 0);
            scoreSum += sc;
            scoreCount++;
            if (sc >= UNLOCK_MIN_SCORE) passedCount++;
            cells.push(`<td><span class="score-chip ${sc >= UNLOCK_MIN_SCORE ? "pass" : "fail"}">${sc}</span></td>`);
          } else {
            const ansCount = r.answers ? Object.keys(r.answers).length : 0;
            cells.push(`<td><span class="score-chip prog">${ansCount}/35</span></td>`);
          }
        }

        const avgUser = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : "-";
        return `
          <tr>
            <td><strong>${uname}</strong></td>
            ${cells.join("")}
            <td><strong>${passedCount}/${PACKS_PER_BATCH}</strong></td>
            <td>${avgUser}</td>
            <td>${formatDateTime(entry.lastUpdate)}</td>
          </tr>
        `;
      }).join("");
    }

    // Detail rows
    const detailRows = allParticipantRows.filter((r) => {
      if (search && !String(r.username).toLowerCase().includes(search)) return false;
      if (packFilter !== "all" && String(r.pack_id) !== packFilter) return false;
      const sc = Number(r.best_score ?? r.last_score ?? -999);
      if (statusFilter === "passed" && !(r.completed && sc >= UNLOCK_MIN_SCORE)) return false;
      if (statusFilter === "completed" && !r.completed) return false;
      if (statusFilter === "progress" && r.completed) return false;
      return true;
    });

    if (detailRows.length === 0) {
      $("adminDetailBody").innerHTML = `<tr><td colspan="8" class="muted">Belum ada riwayat yang cocok.</td></tr>`;
    } else {
      $("adminDetailBody").innerHTML = detailRows.map((r) => {
        const sc = r.best_score ?? r.last_score ?? "-";
        const isPassed = r.completed && Number(sc) >= UNLOCK_MIN_SCORE;
        const stLabel = r.completed
          ? (isPassed ? `<span class="score-chip pass">Lulus</span>` : `<span class="score-chip fail">Selesai</span>`)
          : `<span class="score-chip prog">Berjalan</span>`;
        return `
          <tr>
            <td><strong>${r.username}</strong></td>
            <td>TO ${r.pack_id}</td>
            <td>${stLabel}</td>
            <td><strong>${r.best_score ?? "-"}</strong></td>
            <td>${r.last_score ?? "-"}</td>
            <td>${r.correct_count ?? 0} / ${r.wrong_count ?? 0} / ${r.skip_count ?? 0}</td>
            <td>${formatTime(r.elapsed_sec)}</td>
            <td>${formatDateTime(r.updated_at)}</td>
          </tr>
        `;
      }).join("");
    }
  }

  // Telegram Admin Settings Panel helpers
  function getTgEndpoint() {
    const inp = $("tgEndpoint");
    const raw = (inp && inp.value.trim()) || (window.TELEGRAM_CONFIG && window.TELEGRAM_CONFIG.endpoint) || "";
    return raw;
  }

  function setTgFeedback(msg, mode = "") {
    const el = $("tgFeedback");
    if (!el) return;
    el.textContent = msg;
    el.style.color = mode === "ok" ? "var(--ok)" : mode === "err" ? "var(--bad)" : "var(--muted)";
  }

  function initTelegramAdminForm() {
    const inp = $("tgEndpoint");
    if (inp && !inp.value) {
      inp.value = (window.TELEGRAM_CONFIG && window.TELEGRAM_CONFIG.endpoint) || "";
    }
  }

  async function callTelegramEdge(payload, useAdminSecret = true) {
    const endpoint = getTgEndpoint();
    if (!endpoint) throw new Error("Endpoint Edge Function belum diisi.");
    const secret = ($("tgAdminSecret")?.value || "").trim();
    const headers = { "Content-Type": "application/json" };
    if (useAdminSecret && secret) headers["x-admin-secret"] = secret;

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  async function loadTelegramSettingsAdmin() {
    setTgFeedback("Memuat pengaturan Telegram dari Supabase...");
    try {
      const data = await callTelegramEdge({ mode: "get_settings" }, true);
      $("tgEnabled").checked = Boolean(data.enabled);
      $("tgChatIds").value = Array.isArray(data.chat_ids) ? data.chat_ids.join("\n") : "";
      $("tgTimezone").value = String(data.tz_offset_hours ?? 8);
      $("tgRecapHour").value = String(data.recap_hour ?? 22);
      $("tgRecapMinute").value = String(data.recap_minute ?? 0);
      $("tgBotToken").value = "";
      $("tgTokenHint").textContent = data.has_token
        ? `Token tersimpan: ${data.token_hint} (kosongkan jika tidak diubah).`
        : "Belum ada Bot Token tersimpan.";

      const chip = $("tgStatusChip");
      if (chip) {
        chip.className = `score-chip ${data.enabled && data.has_token ? "pass" : "prog"}`;
        chip.textContent = data.enabled && data.has_token
          ? `Aktif • ${(data.chat_ids || []).length} penerima`
          : "Nonaktif / Belum lengkap";
      }
      setTgFeedback("✅ Pengaturan Telegram berhasil dimuat.", "ok");
    } catch (err) {
      setTgFeedback(`❌ Gagal memuat: ${err.message}`, "err");
    }
  }

  async function saveTelegramSettingsAdmin() {
    setTgFeedback("Menyimpan pengaturan Telegram...");
    const chatIds = ($("tgChatIds").value || "")
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const data = await callTelegramEdge({
        mode: "save_settings",
        enabled: $("tgEnabled").checked,
        bot_token: ($("tgBotToken").value || "").trim(),
        chat_ids: chatIds,
        tz_offset_hours: Number($("tgTimezone").value || 8),
        recap_hour: Number($("tgRecapHour").value ?? 22),
        recap_minute: Number($("tgRecapMinute").value ?? 0)
      }, true);
      $("tgBotToken").value = "";
      $("tgTokenHint").textContent = data.has_token
        ? `Token tersimpan: ${data.token_hint} (kosongkan jika tidak diubah).`
        : "Belum ada Bot Token tersimpan.";
      const chip = $("tgStatusChip");
      if (chip) {
        chip.className = `score-chip ${data.enabled && data.has_token ? "pass" : "prog"}`;
        chip.textContent = data.enabled && data.has_token
          ? `Aktif • ${(data.chat_ids || []).length} penerima`
          : "Nonaktif / Belum lengkap";
      }
      setTgFeedback(`✅ Pengaturan tersimpan (${(data.chat_ids || []).length} Chat ID penerima).`, "ok");
    } catch (err) {
      setTgFeedback(`❌ Gagal menyimpan: ${err.message}`, "err");
    }
  }

  async function testTelegramAdmin() {
    setTgFeedback("Mengirim pesan tes ke semua penerima...");
    const chatIds = ($("tgChatIds").value || "")
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      const data = await callTelegramEdge({
        mode: "test",
        bot_token: ($("tgBotToken").value || "").trim(),
        chat_ids: chatIds.length > 0 ? chatIds : undefined
      }, true);
      const okCount = (data.sent || []).length;
      const failCount = (data.failed || []).length;
      setTgFeedback(
        `✅ Pesan tes terkirim ke ${okCount} penerima${failCount > 0 ? `, gagal ${failCount}` : ""}.`,
        failCount > 0 ? "err" : "ok"
      );
    } catch (err) {
      setTgFeedback(`❌ Gagal kirim tes: ${err.message}`, "err");
    }
  }

  async function sendDailyRecapNowAdmin() {
    setTgFeedback("Mengirim rekap harian ke semua penerima...");
    try {
      const data = await callTelegramEdge({ mode: "daily_recap" }, true);
      if (data.skipped === "disabled") {
        setTgFeedback("⚠️ Notifikasi Telegram sedang nonaktif.", "err");
        return;
      }
      const okCount = (data.sent || []).length;
      const failCount = (data.failed || []).length;
      setTgFeedback(
        `✅ Rekap harian terkirim ke ${okCount} penerima${failCount > 0 ? `, gagal ${failCount}` : ""}.`,
        failCount > 0 ? "err" : "ok"
      );
    } catch (err) {
      setTgFeedback(`❌ Gagal kirim rekap: ${err.message}`, "err");
    }
  }

  function exportAdminCsv() {
    const rows = adminRows.filter((r) => !isAdminUser(r.username));
    if (rows.length === 0) {
      alert("Belum ada data peserta untuk diunduh.");
      return;
    }
    const header = ["username", "pack_id", "completed", "best_score", "last_score", "correct_count", "wrong_count", "skip_count", "elapsed_sec", "updated_at"];
    const lines = [header.join(",")];
    rows.forEach((r) => {
      lines.push(header.map((k) => {
        const val = r[k] === null || r[k] === undefined ? "" : String(r[k]).replace(/"/g, '""');
        return `"${val}"`;
      }).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `progres-peserta-venus-sains-c-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Wire up events
  $("btnHome").addEventListener("click", () => {
    currentPack = null;
    if (isAdminUser(currentUsername)) {
      showView("viewAdmin");
      loadAdminData();
      return;
    }
    renderDashboard();
    showView("viewHome");
  });

  $("btnQuizBack").addEventListener("click", () => {
    currentPack = null;
    renderDashboard();
    showView("viewHome");
  });

  $("btnUserChip").addEventListener("click", () => openUsernameModal(null));

  $("usernameForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const cleaned = $("usernameInput").value.trim().replace(/\s+/g, " ");
    if (cleaned.length < 2) {
      alert("Username peserta minimal 2 karakter.");
      return;
    }
    const submitBtn = $("usernameForm").querySelector('button[type="submit"]');
    const prevBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Memuat data...";
    }

    const switchingUser = normalizeUserKey(cleaned) !== normalizeUserKey(currentUsername);
    currentUsername = cleaned;
    updateUserChip();

    if (isAdminUser(cleaned)) {
      await loadAdminData();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
      pendingPackId = null;
      closeModal("modalUsername");
      showView("viewAdmin");
      return;
    }

    await loadUserFromSupabase(cleaned);

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = prevBtnText;
    }

    closeModal("modalUsername");

    const nextPackId = pendingPackId;
    pendingPackId = null;

    if (nextPackId !== null) {
      openPack(nextPackId);
    } else if (switchingUser && currentPack && $("viewQuiz").classList.contains("active")) {
      openPack(currentPack.id);
    } else {
      showView("viewHome");
      renderDashboard();
    }
  });

  $("btnToggleSyllabus").addEventListener("click", () => openModal("modalSyllabus"));
  $("btnAdminRefresh").addEventListener("click", loadAdminData);
  $("btnAdminExport").addEventListener("click", exportAdminCsv);
  $("btnAdminResetAll").addEventListener("click", async () => {
    if (!isAdminUser(currentUsername)) {
      alert("Akses ditolak. Hanya admin yang dapat mereset progres secara menyeluruh.");
      return;
    }
    const secret = ($("tgAdminSecret")?.value || "").trim();
    if (!secret) {
      alert("Masukkan PIN / Secret Admin terlebih dahulu pada kolom 'PIN / Secret Admin' di panel bawah.");
      $("tgAdminSecret")?.focus();
      return;
    }
    const ok = confirm("PERINGATAN: Anda akan menghapus SELURUH progres semua peserta (Batch 1–7) di database Supabase. Tindakan ini tidak dapat dibatalkan. Lanjutkan?");
    if (!ok) return;
    const confirmText = prompt("Ketik HAPUS SEMUA untuk mengonfirmasi reset menyeluruh:");
    if (confirmText !== "HAPUS SEMUA") {
      alert("Reset dibatalkan.");
      return;
    }
    try {
      await callTelegramEdge({ mode: "reset_progress", scope: "all" }, true);
      Object.keys(sessionsByUser).forEach((k) => delete sessionsByUser[k]);
      adminRows = [];
      renderAdminDashboard();
      alert("Seluruh progres peserta berhasil direset oleh admin.");
    } catch (err) {
      alert(`Gagal mereset progres: ${err.message}`);
    }
  });
  $("btnAdminLogout").addEventListener("click", () => openUsernameModal(null, false));
  $("adminSearch").addEventListener("input", renderAdminDashboard);
  $("adminBatchFilter").addEventListener("change", renderAdminDashboard);
  $("adminPackFilter").addEventListener("change", renderAdminDashboard);
  $("adminStatusFilter").addEventListener("change", renderAdminDashboard);
  $("btnTgLoad").addEventListener("click", loadTelegramSettingsAdmin);
  $("btnTgSave").addEventListener("click", saveTelegramSettingsAdmin);
  $("btnTgTest").addEventListener("click", testTelegramAdmin);
  $("btnTgRecapNow").addEventListener("click", sendDailyRecapNowAdmin);
  $("btnVoiceSettings").addEventListener("click", () => {
    populateVoices();
    openModal("modalVoice");
  });

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetId = el.getAttribute("data-close");
      if (targetId === "modalUsername" && !currentUsername) return;
      closeModal(targetId);
    });
  });

  $("chkAutoRead").checked = state.voice.autoRead;
  $("rateRange").value = state.voice.rate;
  $("rateVal").textContent = `${Number(state.voice.rate).toFixed(2).replace(/\.00$/, ".0")}x`;
  updateVoiceTopIcon();

  $("chkAutoRead").addEventListener("change", (e) => {
    state.voice.autoRead = e.target.checked;
    updateVoiceTopIcon();
    saveState();
  });

  $("voiceSelect").addEventListener("change", (e) => {
    state.voice.voiceURI = e.target.value;
    saveState();
  });

  $("rateRange").addEventListener("input", (e) => {
    state.voice.rate = Number(e.target.value);
    $("rateVal").textContent = `${state.voice.rate.toFixed(2).replace(/\.00$/, ".0")}x`;
    saveState();
  });

  $("btnTestVoice").addEventListener("click", () => {
    speakText("Halo! Ini adalah contoh suara pembahasan Try Out Olimpiade Sains Level C Kompetisi Venus ke-4. Semangat belajar!");
  });

  // Level filters
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTierFilter = tab.getAttribute("data-tier");
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderDashboard();
    });
  });

  $("btnResetProgress").addEventListener("click", () => {
    if (!isAdminUser(currentUsername)) {
      alert("Hanya admin yang diizinkan mereset progres.");
      return;
    }
    showView("viewAdmin");
    loadAdminData();
  });

  // Quiz buttons
  $("btnSubmitAnswer").addEventListener("click", () => submitCurrentAnswer(false));
  $("btnSkipQuestion").addEventListener("click", () => submitCurrentAnswer(true));
  $("btnSpeakReplay").addEventListener("click", () => {
    if (activeSpeechText) speakText(activeSpeechText);
  });
  $("btnSpeakStop").addEventListener("click", stopSpeaking);

  $("btnPrevAfter").addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
      renderNavigator();
    }
  });

  $("btnNextQuestion").addEventListener("click", () => {
    if (!currentPack) return;
    if (currentIndex < currentPack.questions.length - 1) {
      currentIndex++;
      renderQuestion();
      renderNavigator();
    } else {
      finishTryout(true);
    }
  });

  $("btnFinishTryout").addEventListener("click", () => finishTryout(true));
  $("btnToggleNav").addEventListener("click", () => $("quizSidebar").classList.toggle("open"));
  $("btnCloseNav").addEventListener("click", () => $("quizSidebar").classList.remove("open"));

  // Result buttons
  $("btnSpeakResult").addEventListener("click", () => {
    if (!currentPack) return;
    const prog = getPackProgress(currentPack.id);
    const st = calcStats(currentPack, prog);
    speakText(
      `Selamat telah menyelesaikan ${currentPack.title}. Skor akhirmu adalah ${st.score} dari maksimal 140 poin. ` +
      `Dengan rincian ${st.correct} jawaban benar, ${st.wrong} jawaban salah, dan ${st.skipped} soal tidak dijawab. ` +
      `${$("resultHeadline").textContent} ${$("resultSubtext").textContent}`
    );
  });

  $("btnReviewAnswers").addEventListener("click", () => {
    const sec = $("reviewSection");
    sec.classList.remove("hidden");
    renderReviewList();
    sec.scrollIntoView({ behavior: "smooth" });
  });

  $("btnRetryPack").addEventListener("click", () => {
    if (!currentPack) return;
    if (confirm(`Ulangi ${currentPack.title} dari awal? (Skor terbaik tetap tersimpan)`)) {
      startFreshPack(currentPack.id);
    }
  });

  $("btnNextPack").addEventListener("click", async () => {
    if (!currentPack) return;
    const nextId = currentPack.id + 1;
    if (nextId > TOTAL_PACKS) return;
    const nextBatch = Math.ceil(nextId / PACKS_PER_BATCH);
    if (batchLoadState[nextBatch] !== "loaded") {
      await ensureBatchLoaded(nextBatch);
    }
    const next = packs.find((p) => p.id === nextId);
    if (!next) {
      activeBatch = nextBatch;
      renderDashboard();
      showView("viewHome");
      return;
    }
    activeBatch = nextBatch;
    openPack(next.id);
  });

  document.querySelectorAll("[data-rf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      reviewFilter = btn.getAttribute("data-rf");
      document.querySelectorAll("[data-rf]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderReviewList();
    });
  });

  // Keyboard shortcuts during quiz
  document.addEventListener("keydown", (e) => {
    if (!$("viewQuiz").classList.contains("active") || !currentPack) return;
    const prog = getPackProgress(currentPack.id);
    const existing = prog.answers[currentIndex];
    const q = currentPack.questions[currentIndex];
    const key = e.key.toLowerCase();

    if (e.target.tagName === "INPUT" && q.type === "isian") {
      if (e.key === "Enter" && !existing) {
        e.preventDefault();
        submitCurrentAnswer(false);
      }
      return;
    }

    if (!existing && q.type === "pg") {
      const idx = ["a", "b", "c", "d"].indexOf(key);
      if (idx !== -1) {
        selectedOptionIndex = idx;
        document.querySelectorAll("[data-opt-index]").forEach((b, i) => b.classList.toggle("selected", i === idx));
      } else if (e.key === "Enter" && selectedOptionIndex !== null) {
        e.preventDefault();
        submitCurrentAnswer(false);
      }
    } else if (existing && e.key === "Enter") {
      e.preventDefault();
      $("btnNextQuestion").click();
    }
  });

  // Init: render UI and require participant username before starting
  updateUserChip();
  renderSyllabusModal();
  initAdminControls();
  initTelegramAdminForm();
  renderDashboard();
  if (!currentUsername) {
    openUsernameModal(null, true);
  }
})();
