(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const APP_ID = "art-kids";
  const SCHEMA_VERSION = 1;
  const STORE_KEY = "art-kids-games-v1";
  const STORAGE_PREFIX = "art-kids-";
  const TOTAL_GAMES = 9;
  const ALLOWED_FILTERS = new Set(["all", "draw", "puzzle", "brain"]);
  const GAME_FILE_RE = /^[a-z0-9-]+\.html$/;
  const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

  const GAMES = Object.freeze([
    Object.freeze({ id: "to-mau", file: "to-mau.html", category: "draw", categoryLabel: "V? & T? m?u", icon: "??", name: "T? m?u", desc: "20 tranh d? th??ng (4 ch? ??) & 16 m?u s?c", color: "#FFB7CE" }),
    Object.freeze({ id: "ve-tu-do", file: "ve-tu-do.html", category: "draw", categoryLabel: "V? & T? m?u", icon: "???", name: "V? t? do", desc: "12 gi?y n?n, 16 n?t m?u, 16 m?u & 24 con d?u", color: "#BDE7FF" }),
    Object.freeze({ id: "ve-theo-net", file: "ve-theo-net.html", category: "draw", categoryLabel: "V? & T? m?u", icon: "??", name: "V? theo n?t", desc: "24 m?u n?t ch?m (4 ch? ??) & b?t c?u v?ng", color: "#FFD2A6" }),
    Object.freeze({ id: "dan-sticker", file: "dan-sticker.html", category: "draw", categoryLabel: "V? & T? m?u", icon: "??", name: "D?n sticker", desc: "14 c?nh n?n r?c r? & 96 sticker (8 ch? ??)", color: "#FFCFD9" }),
    Object.freeze({ id: "ghep-tranh", file: "ghep-tranh.html", category: "puzzle", categoryLabel: "Gh?p & X?p", icon: "??", name: "Gh?p tranh", desc: "20 tranh minh h?a (4 ch? ??) & 3 ?? kh?", color: "#FFE08A" }),
    Object.freeze({ id: "xep-hinh", file: "xep-hinh.html", category: "puzzle", categoryLabel: "Gh?p & X?p", icon: "??", name: "X?p h?nh", desc: "12 b? ch? ?? v?i 72 h?nh SVG x?p v?o b?ng", color: "#AEE9F7" }),
    Object.freeze({ id: "noi-cap", file: "noi-cap.html", category: "brain", categoryLabel: "Tr? nh? & M?u", icon: "??", name: "N?i c?p", desc: "12 ch? ?? (144 h?nh) + H?n h?p & 3 m?c c?p", color: "#CDECC2" }),
    Object.freeze({ id: "lat-the", file: "lat-the.html", category: "brain", categoryLabel: "Tr? nh? & M?u", icon: "??", name: "L?t th?", desc: "12 b? th? (144 h?nh) + H?n h?p & 3 ?? kh?", color: "#D9CCFF" }),
    Object.freeze({ id: "chon-mau", file: "chon-mau.html", category: "brain", categoryLabel: "Tr? nh? & M?u", icon: "??", name: "Ch?n m?u ??ng", desc: "12 m?u, 95 ?? v?t, 12 h?nh SVG & Pha m?u", color: "#FFF0A6" })
  ]);

  const GAME_IDS = new Set(GAMES.map((g) => g.id));
  const GAME_BY_ID = new Map(GAMES.map((g) => [g.id, g]));

  let currentFilter = "all";
  let confettiTimer = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function isObj(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function safeParse(raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function isSafeFileName(file) {
    return typeof file === "string" && GAME_FILE_RE.test(file) && !file.includes("/") && !file.includes("\\");
  }

  function isSafeUrl(url) {
    if (typeof url !== "string" || !url) return false;
    // Allow only local relative game paths like ./games/to-mau.html
    return /^\.\/games\/[a-z0-9-]+\.html$/.test(url);
  }

  function sanitizeGameRecord(g) {
    const src = isObj(g) ? g : null;
    if (!src) return null;
    const id = typeof src.id === "string" && GAME_IDS.has(src.id) ? src.id : null;
    const file = isSafeFileName(src.file) ? src.file : null;
    const category = typeof src.category === "string" && ALLOWED_FILTERS.has(src.category) && src.category !== "all" ? src.category : null;
    const categoryLabel = typeof src.categoryLabel === "string" ? src.categoryLabel : null;
    const name = typeof src.name === "string" ? src.name : null;
    const desc = typeof src.desc === "string" ? src.desc : null;
    const icon = typeof src.icon === "string" ? src.icon : "";
    const color = typeof src.color === "string" && COLOR_RE.test(src.color) ? src.color : "#FFD2A6";
    if (!id || !file || !category || !categoryLabel || !name || !desc) return null;
    return { id, file, category, categoryLabel, name, desc, icon, color };
  }

  function readStorageRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorageRaw(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function removeStorageKey(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function listLocalStorageKeys() {
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (typeof k === "string") keys.push(k);
      }
    } catch {}
    return keys;
  }

  function normalizeResume(raw) {
    if (!isObj(raw)) return null;
    const id = typeof raw.id === "string" && GAME_IDS.has(raw.id) ? raw.id : null;
    if (!id) return null;
    const game = GAME_BY_ID.get(id);
    const file = isSafeFileName(raw.file) ? raw.file : game.file;
    const url = isSafeUrl(raw.url) ? raw.url : `./games/${game.file}`;
    return {
      id,
      name: typeof raw.name === "string" && raw.name ? raw.name.slice(0, 120) : game.name,
      file,
      url,
      ts: Number.isFinite(Number(raw.ts)) ? Number(raw.ts) : null
    };
  }

  function createDefaultProgress() {
    return {
      schemaVersion: SCHEMA_VERSION,
      appId: APP_ID,
      games: {},
      lastPlayed: null,
      resume: null,
      updatedAt: null
    };
  }

  function normalizeProgress(raw) {
    const base = createDefaultProgress();
    if (!isObj(raw)) return base;

    const completed = Object.create(null);

    // Canonical nested map
    if (isObj(raw.games)) {
      for (const [id, val] of Object.entries(raw.games)) {
        if (GAME_IDS.has(id) && val === true) completed[id] = true;
      }
    }

    // Legacy flat shape / game-written root flags (games mutate root[id]=true)
    for (const id of GAME_IDS) {
      if (raw[id] === true) completed[id] = true;
    }

    const lastPlayed = typeof raw.lastPlayed === "string" && GAME_IDS.has(raw.lastPlayed)
      ? raw.lastPlayed
      : null;

    const resume = normalizeResume(raw.resume);
    const updatedAt = typeof raw.updatedAt === "string" && raw.updatedAt.length <= 64 ? raw.updatedAt : null;

    return {
      schemaVersion: SCHEMA_VERSION,
      appId: APP_ID,
      games: completed,
      lastPlayed,
      resume,
      updatedAt
    };
  }

  function serializeProgress(progress) {
    const normalized = normalizeProgress(progress);
    // Mirror completed ids at root for backward compat with game pages.
    const out = { ...normalized };
    for (const id of Object.keys(normalized.games)) {
      out[id] = true;
    }
    return out;
  }

  function loadProgress() {
    const raw = readStorageRaw(STORE_KEY);
    const parsed = raw ? safeParse(raw) : null;
    const normalized = normalizeProgress(parsed);

    // Migrate/refresh storage when missing, invalid, or legacy shape.
    const shouldRewrite = !isObj(parsed)
      || parsed.schemaVersion !== SCHEMA_VERSION
      || parsed.appId !== APP_ID
      || !isObj(parsed.games);
    if (shouldRewrite) {
      writeStorageRaw(STORE_KEY, JSON.stringify(serializeProgress(normalized)));
    }
    return normalized;
  }

  function saveProgress(progress) {
    const normalized = normalizeProgress(progress);
    normalized.updatedAt = nowIso();
    return writeStorageRaw(STORE_KEY, JSON.stringify(serializeProgress(normalized)));
  }

  function getCompletedMap(progress) {
    const p = progress || loadProgress();
    return isObj(p.games) ? p.games : {};
  }

  function countGamesDone(gamesMap) {
    const m = isObj(gamesMap) ? gamesMap : getCompletedMap(loadProgress());
    let count = 0;
    for (const g of GAMES) {
      if (m[g.id] === true) count += 1;
    }
    return count;
  }

  function markLastPlayed(gameId) {
    if (typeof gameId !== "string" || !GAME_IDS.has(gameId)) return loadProgress();
    const p = loadProgress();
    const game = GAME_BY_ID.get(gameId);
    p.lastPlayed = gameId;
    p.resume = {
      id: gameId,
      name: game.name,
      file: game.file,
      url: `./games/${game.file}`,
      ts: Date.now()
    };
    p.updatedAt = nowIso();
    saveProgress(p);
    return p;
  }

  function buildSnapshot(progress) {
    const p = normalizeProgress(progress || loadProgress());
    const done = countGamesDone(p.games);
    return {
      appId: APP_ID,
      schemaVersion: SCHEMA_VERSION,
      done,
      total: TOTAL_GAMES,
      completed: { ...p.games },
      lastPlayed: p.lastPlayed,
      resume: p.resume ? { ...p.resume } : null,
      updatedAt: p.updatedAt
    };
  }

  function publishProgress(progress) {
    const snapshot = buildSnapshot(progress);
    try {
      window.__sieuAppProgress = snapshot;
    } catch {}
    try {
      window.parent.postMessage({
        type: "sieu-app-progress",
        appId: APP_ID,
        done: snapshot.done,
        total: snapshot.total,
        lastPlayed: snapshot.lastPlayed,
        resume: snapshot.resume,
        schemaVersion: snapshot.schemaVersion,
        updatedAt: snapshot.updatedAt
      }, "*");
    } catch {}
    return snapshot;
  }

  function installProgressMessageHandler() {
    window.addEventListener("message", (e) => {
      const d = e && e.data;
      if (!isObj(d)) return;
      if (d.type !== "sieu-app-request-progress") return;
      const sourceApp = d.appId;
      if (sourceApp && sourceApp !== APP_ID) return;
      publishProgress();
    });
  }

  function clearAllArtKidsStorage() {
    // Remove known hub key first, then any art-kids-* keys (including game sub-keys).
    const keys = listLocalStorageKeys().filter((k) => k === STORE_KEY || k.indexOf(STORAGE_PREFIX) === 0);
    if (keys.indexOf(STORE_KEY) === -1) keys.push(STORE_KEY);
    for (const k of keys) removeStorageKey(k);
  }

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch {
      return false;
    }
  }

  function scrollTopSmooth() {
    try {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    } catch {
      try { window.scrollTo(0, 0); } catch {}
    }
  }

  function clearConfetti() {
    if (confettiTimer !== null) {
      clearTimeout(confettiTimer);
      confettiTimer = null;
    }
    const box = $("#confetti");
    if (box) box.textContent = "";
  }

  function getGameProgressMessage(done, total) {
    if (done <= 0) return "Ch?i m?t tr? ?? ho?n th?nh tr? ??u ti?n nh?!";
    if (done < total) return `Con gi?i qu?! ?? ch?i xong ${done}/${total} tr? r?i!`;
    return `Tuy?t v?i! Con ?? chinh ph?c ?? ${total} tr? ch?i! ??`;
  }

  function updateCounts() {
    const counts = {
      all: GAMES.length,
      draw: GAMES.filter((g) => g.category === "draw").length,
      puzzle: GAMES.filter((g) => g.category === "puzzle").length,
      brain: GAMES.filter((g) => g.category === "brain").length
    };
    for (const k of Object.keys(counts)) {
      const el = $(`[data-count="${CSS.escape(k)}"]`);
      if (el) el.textContent = String(counts[k]);
    }
  }

  function updateProgressUI(gamesMap) {
    const done = countGamesDone(gamesMap);
    const total = GAMES.length;
    const gd = $("#gameDoneCount"); if (gd) gd.textContent = String(done);
    const gt = $("#gameTotalCount"); if (gt) gt.textContent = String(total);
    const td = $("#topDoneCount"); if (td) td.textContent = String(done);
    const tt = $("#topTotalCount"); if (tt) tt.textContent = String(total);
    const msg = $("#gameProgressMsg"); if (msg) msg.textContent = getGameProgressMessage(done, total);
  }

  function gameCard(g, gamesMap) {
    const safe = sanitizeGameRecord(g);
    if (!safe) return "";
    const done = !!(gamesMap && gamesMap[safe.id] === true);
    const href = `./games/${safe.file}`;
    return `
      <a class="lesson-card game-card" href="${esc(href)}" data-game-id="${esc(safe.id)}" style="border-color:${esc(safe.color)}99">
        ${done ? '<span class="done-badge">? ?? ch?i</span>' : ""}
        <div class="card-icon" style="background:${esc(safe.color)}66" aria-hidden="true">${esc(safe.icon)}</div>
        <h3 class="card-title">${esc(safe.name)}</h3>
        <p class="card-tag">${esc(safe.desc)}</p>
        <div class="card-bottom">
          <span class="age-pill">${esc(safe.categoryLabel)}</span>
          <span class="go-pill">Ch?i!</span>
        </div>
      </a>`;
  }

  function renderGames(gamesMap) {
    const map = isObj(gamesMap) ? gamesMap : getCompletedMap(loadProgress());
    const list = currentFilter === "all"
      ? GAMES
      : GAMES.filter((g) => g.category === currentFilter);
    const grid = $("#gameGrid");
    if (grid) {
      grid.innerHTML = list.map((g) => gameCard(g, map)).join("");
    }
    updateProgressUI(map);
  }

  function setFilter(filter) {
    currentFilter = (typeof filter === "string" && ALLOWED_FILTERS.has(filter)) ? filter : "all";
    $$(".filter-btn[data-pick]").forEach((b) => {
      const pick = typeof b.dataset.pick === "string" ? b.dataset.pick : "";
      const isActive = pick === currentFilter;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
    renderGames();
  }

  function refreshAll() {
    const progress = loadProgress();
    const games = getCompletedMap(progress);
    updateCounts();
    renderGames(games);
    publishProgress(progress);
  }

  function getFocusable(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute("hidden") && el.getAttribute("aria-hidden") !== "true");
  }

  function bind() {
    document.addEventListener("click", (e) => {
      const gameCardEl = e.target.closest(".game-card[data-game-id]");
      if (gameCardEl) {
        const id = gameCardEl.getAttribute("data-game-id");
        // Record resume/lastPlayed before navigation (sync).
        markLastPlayed(id);
        publishProgress();
        return;
      }

      const filter = e.target.closest("[data-pick]");
      if (filter) {
        const pick = filter.getAttribute("data-pick");
        if (typeof pick === "string" && ALLOWED_FILTERS.has(pick)) {
          setFilter(pick);
        }
        return;
      }
    });

    const brand = $("#brandHome");
    if (brand) {
      brand.addEventListener("click", () => {
        setFilter("all");
        scrollTopSmooth();
      });
    }

    const progressPill = $("#progressPill");
    if (progressPill) {
      progressPill.addEventListener("click", () => {
        const grid = $("#gameGrid");
        if (grid && typeof grid.scrollIntoView === "function") {
          try {
            grid.scrollIntoView({
              behavior: prefersReducedMotion() ? "auto" : "smooth",
              block: "start"
            });
          } catch {
            scrollTopSmooth();
          }
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest("[role='button']");
      if (!target) return;
      e.preventDefault();
      target.click();
    });

    function openResetConfirmModal(onConfirm) {
      let overlay = $("#resetConfirmOverlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "resetConfirmOverlay";
        overlay.className = "confirm-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-labelledby", "resetConfirmTitle");
        overlay.setAttribute("aria-describedby", "resetConfirmMsg");
        overlay.innerHTML =
          '<div class="confirm-modal" role="document">' +
            '<div class="confirm-icon" aria-hidden="true">??</div>' +
            '<h2 class="confirm-title" id="resetConfirmTitle">Ch?i l?i t? ??u nh??</h2>' +
            '<p class="confirm-msg" id="resetConfirmMsg">Con mu?n xo? d?u ?? ch?i ?? ch?i l?i c?c tr? ch?i t? ??u h??</p>' +
            '<div class="confirm-actions">' +
              '<button type="button" class="confirm-btn confirm-btn--cancel" id="resetConfirmCancel">?? sau</button>' +
              '<button type="button" class="confirm-btn confirm-btn--ok" id="resetConfirmOk">Ch?i l?i</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(overlay);
      }

      const cancelBtn = $("#resetConfirmCancel");
      const okBtn = $("#resetConfirmOk");
      const opener = document.activeElement;
      const previousOverflow = document.body.style.overflow;

      function closeModal(restoreFocus) {
        overlay.classList.remove("show");
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", onKeyDown, true);
        overlay.onclick = null;
        if (cancelBtn) cancelBtn.onclick = null;
        if (okBtn) okBtn.onclick = null;
        if (restoreFocus && opener && typeof opener.focus === "function") {
          try { opener.focus(); } catch (_) {}
        }
      }

      function onKeyDown(ev) {
        if (!overlay.classList.contains("show")) return;
        if (ev.key === "Escape") {
          ev.preventDefault();
          closeModal(true);
          return;
        }
        if (ev.key === "Tab") {
          const focusable = getFocusable(overlay);
          if (focusable.length === 0) {
            ev.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (ev.shiftKey) {
            if (active === first || !overlay.contains(active)) {
              ev.preventDefault();
              last.focus();
            }
          } else if (active === last) {
            ev.preventDefault();
            first.focus();
          }
        }
      }

      overlay.onclick = (ev) => {
        if (ev.target === overlay) closeModal(true);
      };
      if (cancelBtn) cancelBtn.onclick = () => closeModal(true);
      if (okBtn) {
        okBtn.onclick = () => {
          closeModal(true);
          if (typeof onConfirm === "function") onConfirm();
        };
      }
      document.addEventListener("keydown", onKeyDown, true);
      overlay.classList.add("show");
      document.body.style.overflow = "hidden";
      if (cancelBtn) cancelBtn.focus();
    }

    const resetGamesBtn = $("#btnResetGames");
    if (resetGamesBtn) {
      resetGamesBtn.addEventListener("click", () => {
        openResetConfirmModal(() => {
          clearAllArtKidsStorage();
          refreshAll();
        });
      });
    }

    window.addEventListener("pageshow", refreshAll);

    window.addEventListener("storage", (e) => {
      if (!e || !e.key || e.key === STORE_KEY || (typeof e.key === "string" && e.key.indexOf(STORAGE_PREFIX) === 0)) {
        refreshAll();
      }
    });

    window.addEventListener("pagehide", clearConfetti);
  }

  function init() {
    installProgressMessageHandler();
    bind();
    refreshAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
