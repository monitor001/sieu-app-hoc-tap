import { VI_ALPHABET, TONE_FAMILIES, DIGRAPHS, SIMPLE_RHYMES, BUILD_EXERCISES, FILL_EXERCISES } from './data.js';

const APP_ID = 'chu-cai-tieng-viet';
const PROGRESS_KEY = 'chu-cai-tieng-viet-progress-v1';
const LEGACY_PROGRESS_KEYS = ['chu-cai-tieng-viet-v1'];
const SCHEMA_VERSION = 1;
const TOTAL_LETTERS = 29;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

const SAFE_AUDIO_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_LETTER_KEYS = new Set(VI_ALPHABET.map((l) => l.key));
const ALL_TONE_ITEMS = TONE_FAMILIES.flatMap((f) => f.items);
const VALID_AUDIO_KEYS = new Set([
  ...VI_ALPHABET.map((l) => `let-${l.key}`),
  ...ALL_TONE_ITEMS.map((it) => it.key),
  ...DIGRAPHS.map((d) => d.key),
  ...SIMPLE_RHYMES.map((r) => r.key),
  'praise-ok',
  'praise-try',
]);
const VALID_TABS = new Set(['board', 'trace', 'tones', 'quiz']);
const VALID_PHONICS_LEVELS = new Set(['1', '2', '3']);
const VALID_QUIZ_MODES = new Set(['listen', 'build', 'fill']);
const VALID_TONES = new Set(['ngang', 'huyen', 'sac', 'hoi', 'nga', 'nang']);
const VALID_FAMILY_IDS = new Set(TONE_FAMILIES.map((f) => f.id));
const DEFAULT_RESUME = {
  tab: 'board',
  idx: 0,
  phonicsLevel: '1',
  familyId: 'ba',
  quizMode: 'listen',
  quizIdx: 0,
  buildSel: { onset: '', rhyme: '', tone: 'ngang' },
};

let voiceEl = null;
let voiceToken = 0;

function setAudioStatus(msg, kind = '') {
  const el = $('#audioStatus');
  if (!el) return;
  el.textContent = msg;
  el.className = 'audio-status' + (kind ? ' ' + kind : '');
}

function clearQuizTimer() {
  if (state?.quizTimer) {
    clearTimeout(state.quizTimer);
    state.quizTimer = null;
  }
}

function stopVoice() {
  voiceToken += 1;
  clearQuizTimer();
  if (voiceEl) {
    voiceEl.onended = null;
    voiceEl.onerror = null;
    try { voiceEl.pause(); voiceEl.currentTime = 0; } catch { /* ignore */ }
    voiceEl = null;
  }
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

function safeAudioKey(key) {
  if (typeof key !== 'string') return '';
  if (key.length > 64) return '';
  if (!SAFE_AUDIO_KEY.test(key)) return '';
  if (key.includes('..') || key.includes('/') || key.includes('\\')) return '';
  if (!VALID_AUDIO_KEYS.has(key)) return '';
  return key;
}

function speakAudio(key, fallbackText, onEnd) {
  stopVoice();
  const token = voiceToken;
  let done = false;
  let fallbackTimer = null;
  const finish = () => {
    if (done || token !== voiceToken) return;
    done = true;
    clearTimeout(fallbackTimer);
    if (onEnd) onEnd();
  };
  const fallback = () => {
    if (token !== voiceToken) return;
    if (!('speechSynthesis' in window)) {
      setAudioStatus('Âm thanh: thiết bị không hỗ trợ phát âm thanh.', 'error');
      finish();
      return;
    }
    try {
      setAudioStatus('Âm thanh: đang dùng giọng đọc dự phòng của thiết bị.', 'warn');
      const u = new SpeechSynthesisUtterance(String(fallbackText || ''));
      u.lang = 'vi-VN';
      u.rate = 0.9;
      if (onEnd) {
        u.onend = finish;
        u.onerror = () => { setAudioStatus('Âm thanh: không phát được giọng đọc dự phòng.', 'error'); finish(); };
        fallbackTimer = setTimeout(finish, 3000);
      } else {
        u.onerror = () => setAudioStatus('Âm thanh: không phát được giọng đọc dự phòng.', 'error');
      }
      window.speechSynthesis.speak(u);
    } catch {
      setAudioStatus('Âm thanh: không phát được trên thiết bị này.', 'error');
      finish();
    }
  };
  const safeKey = safeAudioKey(key);
  if (!safeKey) { fallback(); return; }
  const audioPath = `./assets/audio/${safeKey}.mp3?v=2`;
  setAudioStatus('Âm thanh: đang phát...', '');
  const el = new Audio(audioPath);
  voiceEl = el;
  el.onended = () => { if (voiceEl === el) voiceEl = null; setAudioStatus('Âm thanh: sẵn sàng.', ''); finish(); };
  el.onerror = () => { if (voiceEl === el) voiceEl = null; setAudioStatus('Âm thanh: không tải được file âm thanh, đang thử giọng đọc dự phòng.', 'warn'); fallback(); };
  el.play().catch(() => { if (voiceEl === el) voiceEl = null; setAudioStatus('Âm thanh: bị chặn hoặc lỗi phát, đang thử giọng đọc dự phòng.', 'warn'); fallback(); });
}

function clampInt(n, min, max, fallback) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  const i = Math.trunc(v);
  if (i < min || i > max) return fallback;
  return i;
}

function nowIso() {
  return new Date().toISOString();
}

function normalizeBuildSel(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const onset = typeof src.onset === 'string' && /^[a-z]{0,3}$/.test(src.onset) ? src.onset : '';
  const rhyme = typeof src.rhyme === 'string' && /^[a-zA-Z\u00C0-\u1EF9]{0,6}$/.test(src.rhyme) ? src.rhyme : '';
  const tone = VALID_TONES.has(src.tone) ? src.tone : 'ngang';
  return { onset, rhyme, tone };
}

function normalizeResume(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const tab = VALID_TABS.has(src.tab) ? src.tab : DEFAULT_RESUME.tab;
  const idx = clampInt(src.idx, 0, VI_ALPHABET.length - 1, DEFAULT_RESUME.idx);
  const phonicsLevel = VALID_PHONICS_LEVELS.has(src.phonicsLevel) ? src.phonicsLevel : DEFAULT_RESUME.phonicsLevel;
  const familyId = VALID_FAMILY_IDS.has(src.familyId) ? src.familyId : DEFAULT_RESUME.familyId;
  const quizMode = VALID_QUIZ_MODES.has(src.quizMode) ? src.quizMode : DEFAULT_RESUME.quizMode;
  const quizIdx = clampInt(src.quizIdx, 0, 999999, DEFAULT_RESUME.quizIdx);
  const buildSel = normalizeBuildSel(src.buildSel);
  return { tab, idx, phonicsLevel, familyId, quizMode, quizIdx, buildSel };
}

function normalizeLearnedKeys(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = [];
  const seen = new Set();
  for (const k of raw) {
    if (typeof k !== 'string') continue;
    if (!VALID_LETTER_KEYS.has(k)) continue;
    if (seen.has(k)) continue;
    seen.add(k);
    valid.push(k);
    if (valid.length >= VI_ALPHABET.length) break;
  }
  return valid;
}

function defaultProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    appId: APP_ID,
    learnedKeys: [],
    quizAnswered: 0,
    quizCorrect: 0,
    lastPlayed: null,
    resume: normalizeResume(DEFAULT_RESUME),
  };
}

function normalizeProgress(raw) {
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const learnedKeys = normalizeLearnedKeys(raw.learnedKeys);
  const quizAnswered = clampInt(raw.quizAnswered, 0, 999999, 0);
  const quizCorrect = clampInt(raw.quizCorrect, 0, quizAnswered, 0);
  const lastPlayed = typeof raw.lastPlayed === 'string' && raw.lastPlayed ? raw.lastPlayed : null;
  const resume = normalizeResume(raw.resume);
  return {
    schemaVersion: SCHEMA_VERSION,
    appId: APP_ID,
    learnedKeys,
    quizAnswered,
    quizCorrect,
    lastPlayed,
    resume,
  };
}

function readProgressRaw() {
  const keys = [PROGRESS_KEY, ...LEGACY_PROGRESS_KEYS];
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
      return parsed;
    } catch {
      /* ignore */
    }
  }
  return null;
}

const progress = normalizeProgress(readProgressRaw());

const state = {
  tab: progress.resume.tab,
  idx: progress.resume.idx,
  phonicsLevel: progress.resume.phonicsLevel,
  familyId: progress.resume.familyId,
  quizMode: progress.resume.quizMode,
  quizIdx: progress.resume.quizIdx,
  quizTimer: null,
  quizLocked: false,
  buildSel: { ...progress.resume.buildSel },
  penColor: '#0ea5e9',
  drawing: false,
  doneKeys: [...progress.learnedKeys],
  quizAnswered: progress.quizAnswered,
  quizCorrect: progress.quizCorrect,
  lastPlayed: progress.lastPlayed,
};

function syncProgressFromState() {
  progress.learnedKeys = normalizeLearnedKeys(state.doneKeys);
  state.doneKeys = [...progress.learnedKeys];
  progress.quizAnswered = clampInt(state.quizAnswered, 0, 999999, 0);
  progress.quizCorrect = clampInt(state.quizCorrect, 0, progress.quizAnswered, 0);
  state.quizAnswered = progress.quizAnswered;
  state.quizCorrect = progress.quizCorrect;
  progress.lastPlayed = typeof state.lastPlayed === 'string' && state.lastPlayed ? state.lastPlayed : null;
  progress.resume = normalizeResume({
    tab: state.tab,
    idx: state.idx,
    phonicsLevel: state.phonicsLevel,
    familyId: state.familyId,
    quizMode: state.quizMode,
    quizIdx: state.quizIdx,
    buildSel: state.buildSel,
  });
}

function buildSnapshot() {
  syncProgressFromState();
  return {
    appId: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    done: progress.learnedKeys.length,
    total: TOTAL_LETTERS,
    lastPlayed: progress.lastPlayed,
    resume: { ...progress.resume, buildSel: { ...progress.resume.buildSel } },
    quizAnswered: progress.quizAnswered,
    quizCorrect: progress.quizCorrect,
    learnedKeys: [...progress.learnedKeys],
  };
}

function reportProgress() {
  const snapshot = buildSnapshot();
  try {
    window.__sieuAppProgress = snapshot;
  } catch {
    /* ignore */
  }
  try {
    window.parent.postMessage({
      type: 'sieu-app-progress',
      appId: APP_ID,
      done: snapshot.done,
      total: snapshot.total,
      lastPlayed: snapshot.lastPlayed,
      resume: snapshot.resume,
      schemaVersion: snapshot.schemaVersion,
      quizAnswered: snapshot.quizAnswered,
      quizCorrect: snapshot.quizCorrect,
    }, '*');
  } catch {
    /* ignore */
  }
  return snapshot;
}

function saveProgress(options = {}) {
  const { touchPlayed = false, emit = true } = options;
  if (touchPlayed) state.lastPlayed = nowIso();
  syncProgressFromState();
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      appId: APP_ID,
      learnedKeys: progress.learnedKeys,
      quizAnswered: progress.quizAnswered,
      quizCorrect: progress.quizCorrect,
      lastPlayed: progress.lastPlayed,
      resume: progress.resume,
    }));
  } catch {
    /* ignore */
  }
  if (emit) reportProgress();
}

function markLearned(key) {
  if (typeof key !== 'string' || !VALID_LETTER_KEYS.has(key)) return false;
  if (state.doneKeys.includes(key)) return false;
  state.doneKeys.push(key);
  saveProgress({ touchPlayed: true, emit: true });
  updateTopProgress();
  return true;
}

function recordQuizResult(correct) {
  state.quizAnswered += 1;
  if (correct) state.quizCorrect += 1;
  saveProgress({ touchPlayed: true, emit: true });
}

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { t.hidden = true; }, 2200);
}

function updateTopProgress() {
  $('#topProgress').textContent = `${state.doneKeys.length}/${TOTAL_LETTERS}`;
}

/* ===== TAB 1: BẢNG 29 CHỮ CÁI ===== */
function renderBoard() {
  const item = VI_ALPHABET[state.idx];
  $('#spotChar').textContent = `${item.upper} ${item.lower}`;
  $('#spotEmoji').textContent = item.emoji;
  $('#spotWord').textContent = item.word;
  $('#spotHint').textContent = `Chữ ${item.upper} phát âm chuẩn là "${item.name}" — Ví dụ: ${item.word}.`;

  $('#alphabetGrid').innerHTML = VI_ALPHABET.map((l, i) => `
    <button class="alpha-btn ${i === state.idx ? 'active' : ''} ${state.doneKeys.includes(l.key) ? 'done' : ''}" data-i="${i}" type="button" aria-label="Chữ ${l.upper}. ${l.word}" aria-pressed="${i === state.idx}" aria-current="${i === state.idx ? 'true' : 'false'}">
      <span class="alpha-big" aria-hidden="true">${l.upper}</span>
      <span class="alpha-sm" aria-hidden="true">${l.lower} ${l.emoji}</span>
    </button>
  `).join('');

  $$('.alpha-btn', $('#alphabetGrid')).forEach((btn) => {
    btn.addEventListener('click', () => {
      state.idx = Number(btn.dataset.i);
      const cur = VI_ALPHABET[state.idx];
      markLearned(cur.key);
      saveProgress({ touchPlayed: true, emit: true });
      renderBoard();
      speakAudio(`let-${cur.key}`, `Chữ ${cur.name}. ${cur.word}.`);
    });
  });
}

/* ===== TAB 2: CANVAS TẬP TÔ ===== */
const COLORS = ['#0ea5e9', '#ef4444', '#f59e0b', '#22c55e', '#a855f7', '#ec4899'];

function drawGuideLetter() {
  const canvas = $('#traceCanvas');
  const ctx = canvas.getContext('2d');
  const item = VI_ALPHABET[state.idx];
  $('#traceTitle').textContent = `Tập tô chữ ${item.upper} (${item.word})`;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 80); ctx.lineTo(canvas.width, 80);
  ctx.moveTo(0, 240); ctx.lineTo(canvas.width, 240);
  ctx.stroke();

  ctx.save();
  ctx.font = '800 210px "Baloo 2", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
  ctx.fillText(item.upper, canvas.width / 2, canvas.height / 2 + 10);
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeText(item.upper, canvas.width / 2, canvas.height / 2 + 10);
  ctx.restore();
}

function setupCanvas() {
  const canvas = $('#traceCanvas');
  const ctx = canvas.getContext('2d');
  const getPos = (e) => {
    const r = canvas.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    return {
      x: ((pt.clientX - r.left) / r.width) * canvas.width,
      y: ((pt.clientY - r.top) / r.height) * canvas.height,
    };
  };
  const start = (e) => {
    e.preventDefault();
    state.drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = state.penColor;
  };
  const move = (e) => {
    if (!state.drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const end = () => { state.drawing = false; };

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);
  window.addEventListener('touchcancel', end);

    $('#colorDots').innerHTML = COLORS.map((c) =>
    `<button class="c-dot ${c === state.penColor ? 'active' : ''}" data-c="${c}" style="background:${c}" type="button" role="radio" aria-checked="${c === state.penColor}" aria-label="Màu bút"></button>`
  ).join('');
  $$('.c-dot', $('#colorDots')).forEach((b) => {
    b.addEventListener('click', () => {
      state.penColor = b.dataset.c;
      $$('.c-dot', $('#colorDots')).forEach((x) => {
        const on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-checked', String(on));
      });
    });
  });
}

/* ===== TAB 3: HỌC GHÉP VẦN 3 CẤP ĐỘ (100% VIENEU-TTS) ===== */
function renderTones() {
  $('#phonicsLevel1').hidden = state.phonicsLevel !== '1';
  $('#phonicsLevel2').hidden = state.phonicsLevel !== '2';
  $('#phonicsLevel3').hidden = state.phonicsLevel !== '3';

  // Cấp độ 1
  $('#wordFamilies').innerHTML = TONE_FAMILIES.map((f) =>
    `<button class="fam-btn ${f.id === state.familyId ? 'active' : ''}" data-fam="${f.id}" type="button" aria-pressed="${f.id === state.familyId}">${f.label}</button>`
  ).join('');
  $$('.fam-btn', $('#wordFamilies')).forEach((btn) => {
    btn.addEventListener('click', () => {
      state.familyId = btn.dataset.fam;
      saveProgress({ touchPlayed: true, emit: true });
      renderTones();
    });
  });

  const fam = TONE_FAMILIES.find((f) => f.id === state.familyId) || TONE_FAMILIES[0];
  $('#toneCards').innerHTML = fam.items.map((it) => `
    <button class="tone-card" data-key="${it.key}" data-tts="${it.tts}" type="button">
      <div class="tone-word">${it.word}</div>
      <div class="tone-label">${it.tone}</div>
      <div class="tone-spell">${it.spell}</div>
      <div class="tone-meaning">${it.meaning}</div>
    </button>
  `).join('');

  // Cấp độ 2: 11 phụ âm ghép
  $('#digraphCards').innerHTML = DIGRAPHS.map((d) => `
    <button class="tone-card" data-key="${d.key}" data-tts="${d.tts}" type="button">
      <div class="tone-word">${d.sound}</div>
      <div class="tone-label">Đọc: "${d.read}"</div>
      <div class="tone-meaning">${d.emoji} ${d.example}</div>
    </button>
  `).join('');

  // Cấp độ 3: 10 vần đơn giản
  $('#rhymeCards').innerHTML = SIMPLE_RHYMES.map((r) => `
    <button class="tone-card" data-key="${r.key}" data-tts="${r.tts}" type="button">
      <div class="tone-word">${r.rhyme} → ${r.word}</div>
      <div class="tone-spell">${r.spell}</div>
      <div class="tone-meaning">${r.emoji} ${r.meaning}</div>
    </button>
  `).join('');

  $$('#panelTones .tone-card').forEach((card) => {
    card.addEventListener('click', () => {
      saveProgress({ touchPlayed: true, emit: true });
      speakAudio(card.dataset.key, card.dataset.tts);
    });
  });
}

const TONE_ID_MAP = {
  ngang: 'ngang',
  huyen: 'huyen',
  'huyền': 'huyen',
  sac: 'sac',
  'sắc': 'sac',
  hoi: 'hoi',
  'hỏi': 'hoi',
  nga: 'nga',
  'ngã': 'nga',
  nang: 'nang',
  'nặng': 'nang',
};

function scheduleNextQuiz(delay, resetBuild = false) {
  clearQuizTimer();
  const mode = state.quizMode;
  state.quizTimer = setTimeout(() => {
    state.quizTimer = null;
    if (state.tab !== 'quiz' || state.quizMode !== mode) return;
    state.quizIdx += 1;
    if (resetBuild) state.buildSel = { onset: '', rhyme: '', tone: 'ngang' };
    saveProgress({ touchPlayed: true, emit: true });
    renderQuiz();
  }, delay);
}

/* ===== TAB 4: 3 DẠNG BÀI TẬP GHÉP VẦN ĐA DẠNG ===== */
function renderQuiz() {
  clearQuizTimer();
  state.quizLocked = false;
  const body = $('#quizBody');

  if (state.quizMode === 'listen') {
    const target = ALL_TONE_ITEMS[state.quizIdx % ALL_TONE_ITEMS.length];
    const pool = ALL_TONE_ITEMS.filter((x) => x.key !== target.key);
    const distractors = pool.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);

    body.innerHTML = `
      <div class="quiz-emoji">🎧</div>
      <div class="quiz-prompt">Bé hãy nghe và chọn đúng tiếng vừa đọc nhé!</div>
      <button class="btn-sky" id="btnReplayListen" type="button">🔊 Nghe lại câu hỏi</button>
      <div class="quiz-options">
        ${options.map((o) => `<button class="quiz-opt" data-k="${o.key}" type="button">${o.word}</button>`).join('')}
      </div>
      <div class="quiz-feedback" id="quizFb" role="status" aria-live="polite" aria-atomic="true"></div>
    `;

    const playQ = () => {
      if (state.quizLocked) return;
      speakAudio(target.key, target.tts);
    };
    $('#btnReplayListen').addEventListener('click', playQ);
    playQ();

    $$('.quiz-opt', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.quizLocked) return;
        if (btn.dataset.k === target.key) {
          state.quizLocked = true;
          recordQuizResult(true);
          $$('.quiz-opt', body).forEach((b) => { b.disabled = true; });
          $('#btnReplayListen').disabled = true;
          btn.classList.add('ok');
          $('#quizFb').classList.remove('bad');
          $('#quizFb').textContent = `🎉 Giỏi lắm! Đúng là tiếng "${target.word}" (${target.meaning})!`;
          speakAudio('praise-ok', 'Giỏi lắm! Bé chọn đúng rồi!', () => scheduleNextQuiz(600));
        } else {
          recordQuizResult(false);
          btn.classList.add('bad');
          $('#quizFb').classList.add('bad');
          $('#quizFb').textContent = 'Chưa đúng rồi, bé nghe lại rồi chọn nhé!';
          speakAudio('praise-try', 'Chưa đúng rồi, bé thử lại nhé!');
        }
      });
    });
    return;
  }

  if (state.quizMode === 'build') {
    const item = BUILD_EXERCISES[state.quizIdx % BUILD_EXERCISES.length];
    const TONES = [
      { id: 'ngang', label: 'Không dấu' },
      { id: 'huyen', label: 'Huyền' },
      { id: 'sac', label: 'Sắc' },
      { id: 'hoi', label: 'Hỏi' },
      { id: 'nang', label: 'Nặng' },
    ];
    const toneMap = {
      a: { ngang: 'a', huyen: 'à', sac: 'á', hoi: 'ả', nang: 'ạ' },
      e: { ngang: 'e', huyen: 'è', sac: 'é', hoi: 'ẻ', nang: 'ẹ' },
      o: { ngang: 'o', huyen: 'ò', sac: 'ó', hoi: 'ỏ', nang: 'ọ' },
      i: { ngang: 'i', huyen: 'ì', sac: 'í', hoi: 'ỉ', nang: 'ị' },
      u: { ngang: 'u', huyen: 'ù', sac: 'ú', hoi: 'ủ', nang: 'ụ' },
    };
    const preview = (state.buildSel.onset || '_') + (toneMap[state.buildSel.rhyme]?.[state.buildSel.tone] || '_');

    body.innerHTML = `
      <div class="quiz-emoji">${item.emoji}</div>
      <div class="quiz-prompt">Bé hãy ghép tiếng: <strong>"${item.hint}"</strong></div>
      <div class="build-preview">${preview}</div>
      <div class="build-row">
        <div class="build-group">
          <div class="build-group-title">1. Chọn Âm đầu</div>
          ${item.onsets.map((o) => `<button class="chip-pick ${state.buildSel.onset === o ? 'active' : ''}" data-b-onset="${o}" type="button">${o}</button>`).join('')}
        </div>
        <div class="build-group">
          <div class="build-group-title">2. Chọn Nguyên âm</div>
          ${item.rhymes.map((r) => `<button class="chip-pick ${state.buildSel.rhyme === r ? 'active' : ''}" data-b-rhyme="${r}" type="button">${r}</button>`).join('')}
        </div>
        <div class="build-group">
          <div class="build-group-title">3. Chọn Dấu thanh</div>
          ${TONES.map((t) => `<button class="chip-pick ${state.buildSel.tone === t.id ? 'active' : ''}" data-b-tone="${t.id}" type="button">${t.label}</button>`).join('')}
        </div>
      </div>
      <div style="margin-top:10px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
        <button class="btn-amber" id="btnHintBuild" type="button">🔊 Nghe gợi ý</button>
        <button class="btn-sky" id="btnCheckBuild" type="button">✅ Kiểm tra tiếng bé ghép</button>
      </div>
      <div class="quiz-feedback" id="quizFb" role="status" aria-live="polite" aria-atomic="true"></div>
    `;

    $$('[data-b-onset]', body).forEach((b) => b.addEventListener('click', () => {
      if (state.quizLocked) return;
      state.buildSel.onset = b.dataset.bOnset;
      saveProgress({ touchPlayed: true, emit: true });
      renderQuiz();
    }));
    $$('[data-b-rhyme]', body).forEach((b) => b.addEventListener('click', () => {
      if (state.quizLocked) return;
      state.buildSel.rhyme = b.dataset.bRhyme;
      saveProgress({ touchPlayed: true, emit: true });
      renderQuiz();
    }));
    $$('[data-b-tone]', body).forEach((b) => b.addEventListener('click', () => {
      if (state.quizLocked) return;
      state.buildSel.tone = b.dataset.bTone;
      saveProgress({ touchPlayed: true, emit: true });
      renderQuiz();
    }));
    $('#btnHintBuild').addEventListener('click', () => {
      if (state.quizLocked) return;
      speakAudio(item.audioKey, item.hint);
    });
    $('#btnCheckBuild').addEventListener('click', () => {
      if (state.quizLocked) return;
      const expectedTone = TONE_ID_MAP[item.tone] || item.tone;
      const ok = state.buildSel.onset === item.onset && state.buildSel.rhyme === item.rhyme && state.buildSel.tone === expectedTone;
      if (ok) {
        state.quizLocked = true;
        recordQuizResult(true);
        $$('button', body).forEach((b) => { b.disabled = true; });
        $('#quizFb').classList.remove('bad');
        $('#quizFb').textContent = `🎉 Tuyệt vời! Bé ghép đúng tiếng "${item.result}" (${item.hint})!`;
        speakAudio(item.audioKey, item.hint, () => scheduleNextQuiz(700, true));
      } else {
        recordQuizResult(false);
        $('#quizFb').classList.add('bad');
        $('#quizFb').textContent = 'Gần đúng rồi! Bé nghe gợi ý và thử chọn lại âm/dấu nhé!';
        speakAudio('praise-try', 'Chưa đúng rồi, bé thử lại nhé!');
      }
    });
    return;
  }

  // Dạng 3: Điền chữ cái / vần còn thiếu
  const item = FILL_EXERCISES[state.quizIdx % FILL_EXERCISES.length];
  body.innerHTML = `
    <div class="quiz-emoji">${item.emoji}</div>
    <div class="quiz-prompt">Điền mảnh còn thiếu cho từ: <strong>"${item.fullWord}"</strong></div>
    <div class="build-preview">${item.display}</div>
    <div style="margin-bottom:10px;"><button class="btn-amber" id="btnHintFill" type="button">🔊 Nghe đọc mẫu</button></div>
    <div class="quiz-options" style="grid-template-columns:repeat(3,1fr);">
      ${item.choices.map((c) => `<button class="quiz-opt" data-c="${c}" type="button">${c}</button>`).join('')}
    </div>
    <div class="quiz-feedback" id="quizFb" role="status" aria-live="polite" aria-atomic="true"></div>
  `;
  $('#btnHintFill').addEventListener('click', () => {
    if (state.quizLocked) return;
    speakAudio(item.audioKey, item.fullWord);
  });
  speakAudio(item.audioKey, item.fullWord);

  $$('.quiz-opt', body).forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.quizLocked) return;
      if (btn.dataset.c === item.answer) {
        state.quizLocked = true;
        recordQuizResult(true);
        $$('.quiz-opt', body).forEach((b) => { b.disabled = true; });
        $('#btnHintFill').disabled = true;
        btn.classList.add('ok');
        $('#quizFb').classList.remove('bad');
        $('#quizFb').textContent = `🎉 Chính xác! Đáp án là "${item.answer}" (${item.fullWord})!`;
        speakAudio('praise-ok', 'Giỏi lắm! Bé chọn đúng rồi!', () => scheduleNextQuiz(600));
      } else {
        recordQuizResult(false);
        btn.classList.add('bad');
        $('#quizFb').classList.add('bad');
        $('#quizFb').textContent = 'Chưa đúng rồi, bé nghe lại rồi chọn mảnh khác nhé!';
        speakAudio('praise-try', 'Chưa đúng rồi, bé thử lại nhé!');
      }
    });
  });
}

function switchTab(tab, options = {}) {
  const { emit = true } = options;
  const nextTab = VALID_TABS.has(tab) ? tab : 'board';
  stopVoice();
  state.quizLocked = false;
  state.tab = nextTab;
  $$('.tab-btn').forEach((b) => {
    const on = b.dataset.tab === nextTab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  const panels = {
    board: $('#panelBoard'),
    trace: $('#panelTrace'),
    tones: $('#panelTones'),
    quiz: $('#panelQuiz'),
  };
  Object.entries(panels).forEach(([name, panel]) => {
    const on = name === nextTab;
    panel.hidden = !on;
    panel.setAttribute('aria-hidden', String(!on));
  });
  if (nextTab === 'trace') drawGuideLetter();
  if (nextTab === 'quiz') renderQuiz();
  if (emit) saveProgress({ touchPlayed: true, emit: true });
}

function bindTabKeyboard(tabs, activate) {
  tabs.forEach((tab, i) => {
    tab.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
      if (e.key === 'Enter' || e.key === ' ') return; // native button activation
      e.preventDefault();
      let next = i;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      tabs[next].focus();
      activate(tabs[next]);
    });
  });
}

function bindEvents() {
  const mainTabs = $$('.tab-btn');
  mainTabs.forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  bindTabKeyboard(mainTabs, (t) => t.click());

  const plevelTabs = $$('[data-plevel]');
  plevelTabs.forEach((b) => {
    b.addEventListener('click', () => {
      stopVoice();
      state.phonicsLevel = VALID_PHONICS_LEVELS.has(b.dataset.plevel) ? b.dataset.plevel : '1';
      plevelTabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
        x.setAttribute('tabindex', on ? '0' : '-1');
      });
      saveProgress({ touchPlayed: true, emit: true });
      renderTones();
    });
  });
  bindTabKeyboard(plevelTabs, (t) => t.click());

  const qmodeTabs = $$('[data-qmode]');
  qmodeTabs.forEach((b) => {
    b.addEventListener('click', () => {
      stopVoice();
      state.quizLocked = false;
      state.quizMode = VALID_QUIZ_MODES.has(b.dataset.qmode) ? b.dataset.qmode : 'listen';
      state.quizIdx = 0;
      state.buildSel = { onset: '', rhyme: '', tone: 'ngang' };
      qmodeTabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
        x.setAttribute('tabindex', on ? '0' : '-1');
      });
      saveProgress({ touchPlayed: true, emit: true });
      renderQuiz();
    });
  });
  bindTabKeyboard(qmodeTabs, (t) => t.click());

  $('#btnSpeakLetter').addEventListener('click', () => {
    const cur = VI_ALPHABET[state.idx];
    markLearned(cur.key);
    saveProgress({ touchPlayed: true, emit: true });
    renderBoard();
    speakAudio(`let-${cur.key}`, `Chữ ${cur.name}. ${cur.word}.`);
  });

  $('#btnGoTrace').addEventListener('click', () => switchTab('trace'));

  $('#btnPrevTrace').addEventListener('click', () => {
    state.idx = (state.idx - 1 + VI_ALPHABET.length) % VI_ALPHABET.length;
    saveProgress({ touchPlayed: false, emit: true });
    drawGuideLetter();
  });

  $('#btnNextTrace').addEventListener('click', () => {
    state.idx = (state.idx + 1) % VI_ALPHABET.length;
    saveProgress({ touchPlayed: false, emit: true });
    drawGuideLetter();
  });

  $('#btnClearTrace').addEventListener('click', drawGuideLetter);

  $('#btnDoneTrace').addEventListener('click', () => {
    const cur = VI_ALPHABET[state.idx];
    markLearned(cur.key);
    renderBoard();
    saveProgress({ touchPlayed: true, emit: true });
    speakAudio(`let-${cur.key}`, `Hoan h?! B?n ?? t?p t? xong ch? ${cur.name} r?i!`);
    showToast(`Giỏi quá! Bé đã tập tô chữ ${cur.upper}!`);
  });
}

function hydrateUiFromState() {
  $$('[data-plevel]').forEach((b) => {
    const on = b.dataset.plevel === state.phonicsLevel;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  $$('[data-qmode]').forEach((b) => {
    const on = b.dataset.qmode === state.quizMode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  $$('.tab-btn').forEach((b) => {
    const on = b.dataset.tab === state.tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  const panels = {
    board: $('#panelBoard'),
    trace: $('#panelTrace'),
    tones: $('#panelTones'),
    quiz: $('#panelQuiz'),
  };
  Object.entries(panels).forEach(([name, panel]) => {
    const on = name === state.tab;
    panel.hidden = !on;
    panel.setAttribute('aria-hidden', String(!on));
  });
}

function handleParentCommand(event) {
  const data = event?.data;
  if (!data || typeof data !== 'object') return;
  if (data.type !== 'sieu-app-command') return;
  if (data.appId && data.appId !== APP_ID) return;
  if (data.command === 'report-progress') {
    reportProgress();
  }
}

updateTopProgress();
renderBoard();
setupCanvas();
renderTones();
bindEvents();
switchTab(state.tab, { emit: false });
hydrateUiFromState();
if (state.tab === 'trace') drawGuideLetter();
if (state.tab === 'quiz') renderQuiz();
saveProgress({ touchPlayed: false, emit: true });
window.addEventListener('message', handleParentCommand);
