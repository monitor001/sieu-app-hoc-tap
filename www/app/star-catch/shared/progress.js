// Star Catch progress helper (shared)
// Schema versioned, localStorage-backed. Safe to include from hub or game pages.
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.StarCatchProgress && window.StarCatchProgress.__ready) return;

  var APP_ID = 'star-catch';
  var SCHEMA_VERSION = 1;
  var STORAGE_KEY = 'star-catch-progress-v1';
  var GAME_IDS = Object.freeze([
    'abc-vui',
    'bao-ve-dai-ngan-ha',
    'bat-sao',
    'cam-xuc',
    'chem-hoa-qua',
    'dap-chuot',
    'dem-vat',
    'dong-vat',
    'ghep-chu-vui',
    'gio-nao-roi',
    'hinh-vui',
    'lat-hinh',
    'mau-sac',
    'ne-xe',
    'nhay-nhay',
    'phep-tinh-nhanh',
    'phuong-tien',
    'rau-cu-qua',
    'so-sanh-nho',
    'to-nho',
    'trai-cay',
    'xep-so-2048'
  ]);
  var TOTAL = GAME_IDS.length;
  var GAME_ID_SET = {};
  for (var i = 0; i < GAME_IDS.length; i += 1) GAME_ID_SET[GAME_IDS[i]] = true;

  function nowIso() {
    return new Date().toISOString();
  }

  function safeParse(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function asInt(value, fallback) {
    var n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.floor(n);
  }

  function asNonNegativeInt(value, fallback) {
    var n = asInt(value, fallback);
    return n < 0 ? fallback : n;
  }

  function normalizeGameId(gameId) {
    if (typeof gameId !== 'string') return '';
    var id = gameId.trim().replace(/^\.\/+/, '').replace(/\/+$/, '');
    if (!id) return '';
    // Accept full paths like "./bat-sao/" or "/app/star-catch/bat-sao/index.html"
    if (GAME_ID_SET[id]) return id;
    var parts = id.split('/').filter(Boolean);
    for (var j = parts.length - 1; j >= 0; j -= 1) {
      if (GAME_ID_SET[parts[j]]) return parts[j];
    }
    return id; // allow unknown ids for forward-compat, but won't count in done/total
  }

  function defaultGameEntry() {
    return { played: 0, best: null, stars: 0, lastPlayed: null };
  }

  function normalizeGameEntry(raw) {
    var base = defaultGameEntry();
    if (!raw || typeof raw !== 'object') return base;
    base.played = asNonNegativeInt(raw.played, 0);
    base.stars = asNonNegativeInt(raw.stars, 0);
    if (raw.best === null || raw.best === undefined || raw.best === '') {
      base.best = null;
    } else {
      var b = Number(raw.best);
      base.best = Number.isFinite(b) ? b : null;
    }
    base.lastPlayed = typeof raw.lastPlayed === 'string' ? raw.lastPlayed : null;
    return base;
  }

  function createDefaultProgress() {
    var games = {};
    for (var i = 0; i < GAME_IDS.length; i += 1) {
      games[GAME_IDS[i]] = defaultGameEntry();
    }
    return {
      schemaVersion: SCHEMA_VERSION,
      appId: APP_ID,
      games: games,
      lastPlayed: null,
      updatedAt: null
    };
  }

  function normalizeProgress(raw) {
    var base = createDefaultProgress();
    if (!raw || typeof raw !== 'object') return base;

    var srcGames = raw.games && typeof raw.games === 'object' ? raw.games : {};
    // Migrate legacy flat shape: { "bat-sao": {...}, ... }
    var keys = Object.keys(srcGames);
    if (keys.length === 0) {
      // maybe legacy top-level game entries
      for (var k in raw) {
        if (Object.prototype.hasOwnProperty.call(raw, k) && GAME_ID_SET[k] && typeof raw[k] === 'object') {
          srcGames[k] = raw[k];
        }
      }
    }

    for (var i = 0; i < GAME_IDS.length; i += 1) {
      var id = GAME_IDS[i];
      if (srcGames[id]) base.games[id] = normalizeGameEntry(srcGames[id]);
    }
    // Keep unknown game entries (forward compat) without affecting totals.
    for (var key in srcGames) {
      if (Object.prototype.hasOwnProperty.call(srcGames, key) && !GAME_ID_SET[key] && typeof srcGames[key] === 'object') {
        base.games[key] = normalizeGameEntry(srcGames[key]);
      }
    }

    base.lastPlayed = typeof raw.lastPlayed === 'string' ? normalizeGameId(raw.lastPlayed) : null;
    if (base.lastPlayed && !GAME_ID_SET[base.lastPlayed]) {
      // keep raw string if it was a known-ish value; otherwise null
      if (typeof raw.lastPlayed !== 'string') base.lastPlayed = null;
    }
    base.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
    return base;
  }

  function readStorage() {
    try {
      if (typeof localStorage === 'undefined') return null;
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(value) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(STORAGE_KEY, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function load() {
    var raw = readStorage();
    var parsed = raw ? safeParse(raw) : null;
    var normalized = normalizeProgress(parsed);
    // Self-heal/migrate storage.
    if (parsed == null || parsed.schemaVersion !== SCHEMA_VERSION || parsed.appId !== APP_ID) {
      writeStorage(JSON.stringify(normalized));
    }
    return normalized;
  }

  function save(progress) {
    var normalized = normalizeProgress(progress);
    normalized.updatedAt = nowIso();
    writeStorage(JSON.stringify(normalized));
    return normalized;
  }

  function getGame(progress, gameId) {
    var id = normalizeGameId(gameId);
    if (!id) return { id: '', entry: defaultGameEntry() };
    var p = progress || load();
    var entry = p.games[id] ? normalizeGameEntry(p.games[id]) : defaultGameEntry();
    return { id: id, entry: entry };
  }

  function computeSnapshot(progress) {
    var p = normalizeProgress(progress || load());
    var done = 0;
    var stars = 0;
    var lastPlayed = p.lastPlayed || null;
    var lastPlayedAt = null;

    for (var i = 0; i < GAME_IDS.length; i += 1) {
      var id = GAME_IDS[i];
      var g = p.games[id] || defaultGameEntry();
      if (asNonNegativeInt(g.played, 0) > 0 || g.lastPlayed) done += 1;
      stars += asNonNegativeInt(g.stars, 0);
      if (g.lastPlayed) {
        if (!lastPlayedAt || String(g.lastPlayed) > String(lastPlayedAt)) {
          lastPlayedAt = g.lastPlayed;
          lastPlayed = id;
        }
      }
    }

    if (!lastPlayed && p.lastPlayed && GAME_ID_SET[p.lastPlayed]) {
      lastPlayed = p.lastPlayed;
    }

    return {
      appId: APP_ID,
      schemaVersion: SCHEMA_VERSION,
      done: done,
      total: TOTAL,
      stars: stars,
      lastPlayed: lastPlayed || null,
      updatedAt: p.updatedAt || null
    };
  }

  var lastSnapshotJson = '';

  function publish(progress) {
    var snapshot = computeSnapshot(progress);
    var json = '';
    try { json = JSON.stringify(snapshot); } catch (e) { json = ''; }

    try {
      var api = function __sieuAppProgress() { return snapshot; };
      api.get = function () { return snapshot; };
      api.getSnapshot = function () { return snapshot; };
      api.appId = APP_ID;
      api.schemaVersion = SCHEMA_VERSION;
      window.__sieuAppProgress = api;
    } catch (e) {}

    // Avoid spamming identical messages.
    if (json && json === lastSnapshotJson) return snapshot;
    lastSnapshotJson = json;

    var message = { type: 'sieu-app-progress', appId: APP_ID, payload: snapshot };
    try {
      if (window.parent && window.parent !== window && typeof window.parent.postMessage === 'function') {
        window.parent.postMessage(message, '*');
      }
    } catch (e) {}

    try {
      window.dispatchEvent(new CustomEvent('sieu-app-progress', { detail: snapshot }));
    } catch (e) {}

    return snapshot;
  }

  function touchPlayed(gameId, opts) {
    var id = normalizeGameId(gameId);
    if (!id) return computeSnapshot(load());
    var p = load();
    if (!p.games[id]) p.games[id] = defaultGameEntry();
    var g = p.games[id];
    g.played = asNonNegativeInt(g.played, 0) + 1;
    g.lastPlayed = nowIso();
    p.lastPlayed = id;
    if (opts && opts.stars !== undefined) {
      g.stars = Math.max(asNonNegativeInt(g.stars, 0), asNonNegativeInt(opts.stars, 0));
    }
    if (opts && opts.best !== undefined) {
      applyBestValue(g, opts.best, opts.bestMode);
    }
    save(p);
    return publish(p);
  }

  function applyBestValue(entry, value, mode) {
    if (value === null || value === undefined || value === '') return;
    var n = Number(value);
    if (!Number.isFinite(n)) return;
    var m = mode === 'min' ? 'min' : 'max';
    if (entry.best === null || entry.best === undefined) {
      entry.best = n;
      return;
    }
    var cur = Number(entry.best);
    if (!Number.isFinite(cur)) { entry.best = n; return; }
    if (m === 'min') {
      if (n < cur) entry.best = n;
    } else {
      if (n > cur) entry.best = n;
    }
  }

  function markBest(gameId, value, mode) {
    var id = normalizeGameId(gameId);
    if (!id) return computeSnapshot(load());
    var p = load();
    if (!p.games[id]) p.games[id] = defaultGameEntry();
    var g = p.games[id];
    applyBestValue(g, value, mode);
    // Mark as played implicitly when a best score is recorded.
    if (asNonNegativeInt(g.played, 0) === 0) g.played = 1;
    if (!g.lastPlayed) g.lastPlayed = nowIso();
    p.lastPlayed = id;
    save(p);
    return publish(p);
  }

  function setStars(gameId, stars) {
    var id = normalizeGameId(gameId);
    if (!id) return computeSnapshot(load());
    var p = load();
    if (!p.games[id]) p.games[id] = defaultGameEntry();
    var g = p.games[id];
    g.stars = Math.max(asNonNegativeInt(g.stars, 0), asNonNegativeInt(stars, 0));
    if (asNonNegativeInt(g.played, 0) === 0) g.played = 1;
    if (!g.lastPlayed) g.lastPlayed = nowIso();
    p.lastPlayed = id;
    save(p);
    return publish(p);
  }

  function getSnapshot() {
    return computeSnapshot(load());
  }

  function installMessageHandler() {
    if (typeof window.addEventListener !== 'function') return function () {};
    var handler = function (event) {
      var data = event && event.data;
      var type = typeof data === 'string' ? data : (data && data.type);
      if (type !== 'sieu-app-progress-request' && type !== 'request-sieu-app-progress' && type !== 'star-catch-progress-request') {
        return;
      }
      var snapshot = getSnapshot();
      var message = { type: 'sieu-app-progress', appId: APP_ID, payload: snapshot };
      try {
        var target = event && event.source && typeof event.source.postMessage === 'function' ? event.source : window.parent;
        if (target && typeof target.postMessage === 'function') target.postMessage(message, '*');
      } catch (e) {}
    };
    window.addEventListener('message', handler);
    return function () { window.removeEventListener('message', handler); };
  }

  var api = {
    __ready: true,
    APP_ID: APP_ID,
    SCHEMA_VERSION: SCHEMA_VERSION,
    STORAGE_KEY: STORAGE_KEY,
    TOTAL: TOTAL,
    GAME_IDS: GAME_IDS,
    load: load,
    save: function (progress) { return save(progress); },
    getSnapshot: getSnapshot,
    publish: function () { return publish(load()); },
    markPlayed: function (gameId, opts) { return touchPlayed(gameId, opts); },
    markBest: function (gameId, value, mode) { return markBest(gameId, value, mode); },
    setStars: function (gameId, stars) { return setStars(gameId, stars); },
    getGame: function (gameId) { return getGame(load(), gameId); },
    normalizeGameId: normalizeGameId
  };

  window.StarCatchProgress = api;
  installMessageHandler();

  // Publish on load so hub/parent can read current state.
  publish(load());
})();
