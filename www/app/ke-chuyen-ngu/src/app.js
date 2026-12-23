import { BEDTIME_STORIES, renderStoryIllustration } from './stories.js';

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

import { audioEngine } from './audio.js';

const APP_ID = 'ke-chuyen-ngu';
const STORAGE_KEY = 'ke-chuyen-truoc-khi-ngu-v1';
const LEGACY_STORAGE_KEYS = ['ke-chuyen-truoc-khi-ngu-v1'];
const SCHEMA_VERSION = 2;
const TOTAL_STORIES = (Array.isArray(BEDTIME_STORIES) ? BEDTIME_STORIES.length : 85) || 85;
const STORY_ID_SET = new Set((Array.isArray(BEDTIME_STORIES) ? BEDTIME_STORIES : []).map((item) => item && typeof item.id === 'string' ? item.id : '').filter(Boolean));
const ALLOWED_AMBIENT = new Set(['none', 'lullaby', 'rain', 'waves']);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeIdList(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    if (typeof item !== 'string' || !item) continue;
    if (STORY_ID_SET.size > 0 && !STORY_ID_SET.has(item)) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function sanitizeAmbient(value, fallback = 'none') {
  return typeof value === 'string' && ALLOWED_AMBIENT.has(value) ? value : fallback;
}

function defaultProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    completedStoryIds: [],
    favoriteIds: [],
    lastStoryId: null,
    lastPlayed: null,
    settings: { speed: 0.85, volume: 0.4, ambient: 'none', timerMin: 0 },
  };
}

function normalizeProgress(raw) {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const _validLastStoryId = typeof parsed.lastStoryId === 'string' && STORY_ID_SET.has(parsed.lastStoryId) ? parsed.lastStoryId : null;
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const completedStoryIds = sanitizeIdList(raw.completedStoryIds);
  const favoriteIds = sanitizeIdList(raw.favoriteIds);
  const lastStoryId = typeof raw.lastStoryId === 'string' && raw.lastStoryId && (STORY_ID_SET.size === 0 || STORY_ID_SET.has(raw.lastStoryId))
    ? raw.lastStoryId
    : null;
  const srcLast = raw.lastPlayed && typeof raw.lastPlayed === 'object' && !Array.isArray(raw.lastPlayed) ? raw.lastPlayed : null;
  const srcResume = raw.resume && typeof raw.resume === 'object' && !Array.isArray(raw.resume) ? raw.resume : null;
  const src = srcLast || srcResume;
  const fallbackStoryId = lastStoryId || (completedStoryIds.length ? completedStoryIds[completedStoryIds.length - 1] : null);
  const lastPlayedStoryId = src && typeof src.storyId === 'string' && src.storyId && (STORY_ID_SET.size === 0 || STORY_ID_SET.has(src.storyId))
    ? src.storyId
    : fallbackStoryId;
  const lastPlayed = lastPlayedStoryId ? {
    storyId: lastPlayedStoryId,
    pageIndex: clampNumber(src?.pageIndex, 0, 999, 0),
    autoplay: Boolean(src?.autoplay),
    speed: clampNumber(src?.speed ?? raw?.settings?.speed, 0.75, 1.25, 0.85),
    timerSec: clampNumber(src?.timerSec ?? raw?.timerSec, 0, 24 * 3600, 0),
    timerMin: clampNumber(src?.timerMin ?? raw?.settings?.timerMin ?? raw?.timerMin, 0, 120, 0),
    volume: clampNumber(src?.volume ?? raw?.settings?.volume, 0.05, 1, 0.4),
    ambient: sanitizeAmbient(src?.ambient ?? raw?.settings?.ambient, 'none'),
    completedAt: typeof srcLast?.completedAt === 'string' ? srcLast.completedAt : (typeof raw?.completedAt === 'string' ? raw.completedAt : null),
    updatedAt: typeof srcLast?.updatedAt === 'string' ? srcLast.updatedAt : null,
  } : null;
  const settings = {
    speed: clampNumber(raw?.settings?.speed ?? lastPlayed?.speed, 0.75, 1.25, 0.85),
    volume: clampNumber(raw?.settings?.volume ?? lastPlayed?.volume, 0.05, 1, 0.4),
    ambient: sanitizeAmbient(raw?.settings?.ambient ?? lastPlayed?.ambient, 'none'),
    timerMin: clampNumber(raw?.settings?.timerMin ?? lastPlayed?.timerMin, 0, 120, 0),
  };
  return {
    schemaVersion: SCHEMA_VERSION,
    completedStoryIds,
    favoriteIds,
    lastStoryId: lastStoryId || (lastPlayed ? lastPlayed.storyId : null),
    lastPlayed,
    settings,
  };
}

function readStorageRaw(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function loadProgress() {
  try {
    const keys = [STORAGE_KEY, ...LEGACY_STORAGE_KEYS.filter((k) => k !== STORAGE_KEY)];
    for (const key of keys) {
      const raw = readStorageRaw(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const normalized = normalizeProgress(parsed);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized)); } catch { /* ignore */ }
      return normalized;
    }
    return defaultProgress();
  } catch {
    return defaultProgress();
  }
}

const state = {
  category: 'all',
  currentStory: null,
  pageIndex: 0,
  autoPlay: false,
  autoPlayTimer: null,
  dimMode: false,
  timerSec: 0,
  timerInterval: null,
  modalTrigger: null,
  progress: loadProgress(),
};

function clearAutoPlayTimer() {
  if (state.autoPlayTimer) {
    clearTimeout(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
}

function saveProgress() {
  try {
    state.progress.schemaVersion = SCHEMA_VERSION;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch { /* ignore */ }
}

function getDoneCount() {
  return Array.isArray(state.progress.completedStoryIds) ? state.progress.completedStoryIds.length : 0;
}

function syncSettingsFromEngines() {
  state.progress.settings = {
    speed: clampNumber(audioEngine.speechRate ?? state.progress.settings?.speed, 0.75, 1.25, 0.85),
    volume: clampNumber(audioEngine.volume ?? state.progress.settings?.volume, 0.05, 1, 0.4),
    ambient: sanitizeAmbient(audioEngine.currentSound ?? state.progress.settings?.ambient, 'none'),
    timerMin: clampNumber(state.progress.settings?.timerMin, 0, 120, 0),
  };
}

function buildResumePayload() {
  const story = state.currentStory;
  const lastPlayed = state.progress.lastPlayed || {};
  const storyId = story?.id || lastPlayed.storyId || state.progress.lastStoryId || null;
  const activeTimerSec = Number.isFinite(state.timerSec) ? Math.max(0, Math.floor(state.timerSec)) : 0;
  const timerMin = clampNumber(state.progress.settings?.timerMin ?? lastPlayed.timerMin, 0, 120, 0);
  const speed = clampNumber(audioEngine.speechRate ?? state.progress.settings?.speed ?? lastPlayed.speed, 0.75, 1.25, 0.85);
  const volume = clampNumber(audioEngine.volume ?? state.progress.settings?.volume ?? lastPlayed.volume, 0.05, 1, 0.4);
  const ambient = sanitizeAmbient(audioEngine.currentSound ?? state.progress.settings?.ambient ?? lastPlayed.ambient, 'none');
  if (!storyId) {
    return { storyId: null, pageIndex: 0, autoplay: false, speed, timerSec: activeTimerSec, timerMin, timerSetting: { min: timerMin, secRemaining: activeTimerSec }, volume, ambient };
  }
  const pageIndex = story
    ? clampNumber(state.pageIndex, 0, Math.max(0, (Array.isArray(story.pages) ? story.pages.length : 1) - 1), 0)
    : clampNumber(lastPlayed.pageIndex, 0, 999, 0);
  return {
    storyId,
    pageIndex,
    autoplay: story ? Boolean(state.autoPlay) : Boolean(lastPlayed.autoplay),
    speed,
    timerSec: activeTimerSec,
    timerMin,
    timerSetting: { min: timerMin, secRemaining: activeTimerSec },
    volume,
    ambient,
  };
}

function buildProgressPayload() {
  const resume = buildResumePayload();
  const done = getDoneCount();
  return {
    appId: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    done,
    total: TOTAL_STORIES,
    completedCount: done,
    totalCount: TOTAL_STORIES,
    lastPlayed: state.progress.lastPlayed,
    resume,
    progress: {
      completedStoryIds: [...(state.progress.completedStoryIds || [])],
      favoriteIds: [...(state.progress.favoriteIds || [])],
      lastStoryId: state.progress.lastStoryId || null,
    },
  };
}

function emitProgress(reason = 'update') {
  const payload = buildProgressPayload();
  payload.reason = reason;
  payload.updatedAt = new Date().toISOString();
  try { window.__sieuAppProgress = payload; } catch { /* ignore */ }
  try { window.parent?.postMessage({ type: 'sieu-app-progress', ...payload }, '*'); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent('sieu-app-progress', { detail: payload })); } catch { /* ignore */ }
  return payload;
}

function touchLastPlayed(extra = {}) {
  const resume = buildResumePayload();
  state.progress.lastStoryId = resume.storyId || state.progress.lastStoryId || null;
  syncSettingsFromEngines();
  if (!resume.storyId) {
    saveProgress();
    emitProgress(extra.reason || 'touch');
    return;
  }
  const prev = state.progress.lastPlayed && state.progress.lastPlayed.storyId === resume.storyId ? state.progress.lastPlayed : {};
  state.progress.lastPlayed = { ...prev, ...resume, ...extra, storyId: resume.storyId, updatedAt: new Date().toISOString() };
  syncSettingsFromEngines();
  saveProgress();
  emitProgress(extra.reason || 'touch');
}

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

function createStarfield() {
  const layer = $('#starsLayer');
  if (!layer) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 42; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 1.5 + Math.random() * 2.6;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 88}%`;
    dot.style.setProperty('--dur', `${2.6 + Math.random() * 4.2}s`);
    dot.style.animationDelay = `${Math.random() * 3}s`;
    frag.appendChild(dot);
  }
  layer.appendChild(frag);
}

function updateStatsUI() {
  const doneCount = state.progress.completedStoryIds.length;
  const favCount = state.progress.favoriteIds.length;
  const total = BEDTIME_STORIES.length;
  $('#topProgressCount').textContent = `${doneCount}/${total}`;
  $('#statReadCount').textContent = `${doneCount} / ${total}`;
  $('#statFavCount').textContent = String(favCount);

  if (doneCount === 0) {
    $('#heroTip').textContent = 'M?o cho ph? huynh: b?t nh?c ru nh?, ch?n m?t truy?n ng?n, r?i b?m ?T? ??c ti?p c? truy?n?.';
  } else if (doneCount < total) {
    $('#heroTip').textContent = `Tuy?t v?i! B? ?? nghe ${doneCount} c?u chuy?n ru ng? r?i.`;
  } else {
    $('#heroTip').textContent = `B? ?? s?u t?m ?? ${total} ng?i sao ng? ngon r?i! Th?t gi?i qu?.`;
  }
}

function renderStoriesGrid() {
  const grid = $('#storiesGrid');
  const doneSet = new Set(state.progress.completedStoryIds);
  const favSet = new Set(state.progress.favoriteIds);

  const list = BEDTIME_STORIES.filter((s) => {
    if (state.category === 'all') return true;
    if (state.category === 'fav') return favSet.has(s.id);
    return s.category === state.category;
  });

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="hero-card" style="grid-column: 1 / -1; padding: 36px;">
        <div style="font-size: 2.2rem;">??</div>
        <p style="color: var(--text-muted);">Ch?a c? truy?n n?o trong m?c n?y. H?y b?m bi?u t??ng tr?i tim ? trang truy?n ?? l?u truy?n y?u th?ch nh?!</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list
    .map((story) => {
      const isDone = doneSet.has(story.id);
      const isFav = favSet.has(story.id);
      return `
        <article class="story-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="Đọc truyện ${escapeHTML(story.title)}">
          <div class="story-cover">
            ${renderStoryIllustration(story, 0, 'card')}
            <div class="card-badges">
              <span class="badge-pill">${story.emoji} ${story.duration}</span>
              ${isDone ? '<span class="badge-pill badge-done">? ?? nghe</span>' : ''}
            </div>
          </div>
          <div class="story-body">
            <h3 class="story-title">${escapeHTML(story.title)}</h3>
            <p class="story-summary">${escapeHTML(story.summary)}</p>
            <div class="story-footer">
              <span>${story.categoryLabel} ? ${story.age}</span>
              <span>${isFav ? '??' : '??'}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  Array.from(grid.querySelectorAll('.story-card')).forEach((card) => {
    const open = () => openStory(card.dataset.storyId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function openStory(storyId, options = {}) {
  if (typeof storyId !== 'string' || !STORY_ID_SET.has(storyId)) return;
  const story = BEDTIME_STORIES.find((x) => x.id === storyId);
  if (!story) return;

  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.currentStory = story;
  const maxPage = Math.max(0, (Array.isArray(story.pages) ? story.pages.length : 1) - 1);
  state.pageIndex = clampNumber(options.pageIndex ?? 0, 0, maxPage, 0);
  state.autoPlay = Boolean(options.autoplay);
  state.progress.lastStoryId = story.id;
  syncSettingsFromEngines();
  touchLastPlayed({ reason: 'open-story' });

  $('#libraryView').hidden = true;
  $('#readerView').hidden = false;
  if (options.smooth === false) window.scrollTo({ top: 0, behavior: 'auto' }); else scrollToTop();
  renderReader();

  if (state.autoPlay) speakCurrentPage();
}

function closeStory(options = {}) {
  touchLastPlayed({ reason: options.reason || 'close-story' });
  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.autoPlay = false;
  state.currentStory = null;
  $('#readerView').hidden = true;
  $('#libraryView').hidden = false;
  updateStatsUI();
  renderStoriesGrid();
  emitProgress(options.reason || 'close-story');
}

function markStoryCompleted(storyId) {
  if (typeof storyId !== 'string') return;
  if (!state.progress.completedStoryIds.includes(storyId)) {
    state.progress.completedStoryIds.push(storyId);
    touchLastPlayed({ reason: 'complete-story', completedAt: new Date().toISOString() });
    updateStatsUI();
    renderStoriesGrid();
    showToast('? B? nh?n ???c 1 Ng?i Sao Ng? Ngon!');
  } else {
    touchLastPlayed({ reason: 'complete-story' });
  }
}

function updateSpeakButtons() {
  const btn = $('#btnSpeakToggle');
  const autoBtn = $('#btnAutoPlay');
  const continueBtn = $('#btnContinueListening');
  const status = $('#speechStatus');
  if (!btn || !autoBtn || !continueBtn || !status) return;

  const speaking = audioEngine.isSpeaking;
  const pending = audioEngine.isSpeechPending;
  const paused = typeof audioEngine.isSpeechPaused === 'function' ? audioEngine.isSpeechPaused() : false;

  btn.classList.toggle('speaking', speaking);
  btn.classList.toggle('loading', pending);
  btn.setAttribute('aria-pressed', String(speaking));
  btn.setAttribute('aria-label', speaking ? 'T?m d?ng ??c trang n?y' : '??c trang n?y');

  if (pending) {
    $('#speakIcon').textContent = '?';
    $('#speakLabel').textContent = '?ang chu?n b?...';
  } else if (speaking) {
    $('#speakIcon').textContent = '??';
    $('#speakLabel').textContent = 'T?m d?ng ??c';
  } else {
    $('#speakIcon').textContent = '??';
    $('#speakLabel').textContent = '??c trang n?y';
  }

  continueBtn.hidden = !(paused && !state.autoPlay);
  autoBtn.setAttribute('aria-pressed', String(state.autoPlay));
  autoBtn.innerHTML = state.autoPlay
    ? '<span aria-hidden="true">??</span> ?ang t? ??c ti?p...'
    : '<span aria-hidden="true">??</span> T? ??c ti?p c? truy?n';

  if (pending) {
    status.dataset.state = 'loading';
    status.textContent = '?ang t?i gi?ng ??c trang n?y...';
  } else if (speaking && state.autoPlay) {
    status.dataset.state = 'reading';
    status.textContent = '?ang ??c t? ??ng cho b?. C? th? b?m ?T?m d?ng ??c? b?t c? l?c n?o.';
  } else if (speaking) {
    status.dataset.state = 'reading';
    status.textContent = '?ang ??c trang n?y cho b? nghe.';
  } else if (paused) {
    status.dataset.state = 'paused';
    status.textContent = '?ang t?m d?ng. B?m ?Ti?p t?c nghe? ?? ??c ti?p t? ch? ?? d?ng.';
  } else {
    status.dataset.state = 'ready';
    status.textContent = 'S?n s?ng ??c. Ph? huynh c? th? b?m ???c trang n?y? ho?c ?T? ??c ti?p c? truy?n?.';
  }
}

function renderReader() {
  const story = state.currentStory;
  if (!story) return;

  const totalPages = Array.isArray(story.pages) ? story.pages.length : 0;
  if (totalPages === 0) {
    closeStory({ reason: 'invalid-story' });
    return;
  }
  const idx = clampNumber(state.pageIndex, 0, totalPages - 1, 0);
  state.pageIndex = idx;
  const isLast = idx === totalPages - 1;
  const isFav = Array.isArray(state.progress.favoriteIds) && state.progress.favoriteIds.includes(story.id);

  $('#readerCat').textContent = (story.emoji || '') + ' ' + (story.categoryLabel || '');
  $('#readerDuration').textContent = (story.duration || '') + ' ? ' + (story.age || '');
  $('#btnToggleFav').textContent = isFav ? '??' : '??';
  $('#readerTitle').textContent = story.title || '';
  $('#readerSubtitle').textContent = story.subtitle || '';
  $('#readerIllustration').innerHTML = renderStoryIllustration(story, idx, 'stage');
  $('#pageLabel').textContent = 'Trang ' + (idx + 1) + ' / ' + totalPages;
  $('#readerText').textContent = story.pages[idx] || '';

  $('#pageDots').innerHTML = story.pages
    .map((_, i) => '<span class="page-dot ' + (i === idx ? 'active' : '') + '"></span>')
    .join('');

  $('#whisperBox').hidden = !isLast;
  if (isLast) {
    $('#whisperPrompt').textContent = story.whisper || '';
    $('#goodnightWish').textContent = story.goodnight || '';
    if (!state.progress.completedStoryIds.includes(story.id)) {
      markStoryCompleted(story.id);
    } else {
      touchLastPlayed({ reason: 'last-page' });
    }
  }

  $('#btnPrevPage').disabled = idx === 0;
  $('#btnNextPage').textContent = isLast ? '?? Ho?n th?nh' : 'Trang sau ?';
  updateSpeakButtons();
  touchLastPlayed({ reason: 'render-reader' });
}

function speakCurrentPage() {
  clearAutoPlayTimer();
  const story = state.currentStory;
  if (!story) return;
  const totalPages = Array.isArray(story.pages) ? story.pages.length : 0;
  if (totalPages === 0) return;
  const idx = clampNumber(state.pageIndex, 0, totalPages - 1, 0);
  state.pageIndex = idx;
  const isLast = idx === totalPages - 1;
  const text = isLast
    ? String(story.pages[idx] || '') + ' ' + String(story.goodnight || '')
    : String(story.pages[idx] || '');

  const audioKey = story.id + '-p' + idx;
  const ok = audioEngine.speak(text, {
    audioKey,
    onStart: () => {
      updateSpeakButtons();
      touchLastPlayed({ reason: 'speech-start' });
    },
    onPause: () => { updateSpeakButtons(); touchLastPlayed({ reason: 'speech-pause' }); },
    onResume: () => { updateSpeakButtons(); touchLastPlayed({ reason: 'speech-resume' }); },
    onEnd: () => {
      updateSpeakButtons();
      if (state.autoPlay && state.currentStory && state.currentStory.id === story.id) {
        if (state.pageIndex < totalPages - 1) {
          state.pageIndex += 1;
          renderReader();
          clearAutoPlayTimer();
          state.autoPlayTimer = setTimeout(() => {
            state.autoPlayTimer = null;
            if (state.autoPlay && state.currentStory && state.currentStory.id === story.id) speakCurrentPage();
          }, 850);
        } else {
          state.autoPlay = false;
          touchLastPlayed({ reason: 'autoplay-finished' });
          updateSpeakButtons();
          showToast('?? ?? k? xong c?u chuy?n. Ch?c b? ng? ngon!');
        }
      } else {
        touchLastPlayed({ reason: 'speech-end' });
      }
    },
    onError: (msg) => {
      clearAutoPlayTimer();
      state.autoPlay = false;
      touchLastPlayed({ reason: 'speech-error' });
      updateSpeakButtons();
      if (msg) showToast(msg);
    },
  });

  if (!ok) {
    clearAutoPlayTimer();
    state.autoPlay = false;
    touchLastPlayed({ reason: 'speech-unavailable' });
    updateSpeakButtons();
  } else {
    // ensure resume payload reflects "current page being read"
    touchLastPlayed({ reason: 'speech-requested' });
  }
}

function updateAmbientUI() {
  const active = audioEngine.currentSound !== 'none';
  $('#btnLullabyQuick').setAttribute('aria-pressed', String(active));
  $$('#soundOptions .sound-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sound === audioEngine.currentSound);
  });
}

function startSleepTimer(minutes) {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  const safeMinutes = clampNumber(minutes, 0, 120, 0);
  state.timerSec = safeMinutes * 60;
  state.progress.settings.timerMin = safeMinutes;
  syncSettingsFromEngines();
  saveProgress();

  $$('#timerOptions .timer-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.min) === safeMinutes);
  });

  if (safeMinutes === 0) {
    $('#timerStatus').textContent = 'Ch?a b?t h?n gi? t?t. Nh?c v? gi?ng ??c s? ti?p t?c cho ??n khi ph? huynh t?t.';
    touchLastPlayed({ reason: 'timer-off' });
    return;
  }

  const updateLabel = () => {
    const m = Math.floor(state.timerSec / 60);
    const sec = state.timerSec % 60;
    $('#timerStatus').textContent = '? T? ??ng t?t nh?c & gi?ng ??c sau ' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  };

  updateLabel();
  showToast('? ?? h?n gi? t?t sau ' + safeMinutes + ' ph?t');
  touchLastPlayed({ reason: 'timer-start' });

  state.timerInterval = setInterval(() => {
    state.timerSec -= 1;
    if (state.timerSec <= 0) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      state.timerSec = 0;
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.fadeOutAll(() => updateAmbientUI());
      updateSpeakButtons();
      updateAmbientUI();
      $('#timerStatus').textContent = '?? ?? h?t gi? h?n. Nh?c v? gi?ng ??c ?? t?t ?m ?? b? ng? ngon.';
      showToast('?? H?t gi? h?n. Ch?c b? ng? th?t ngon!');
      touchLastPlayed({ reason: 'timer-fired' });
      return;
    }
    if (state.timerSec % 5 === 0) {
      touchLastPlayed({ reason: 'timer-tick' });
    } else if (state.progress.lastPlayed) {
      state.progress.lastPlayed.timerSec = state.timerSec;
      state.progress.lastPlayed.timerSetting = { min: safeMinutes, secRemaining: state.timerSec };
    }
    updateLabel();
  }, 1000);
}

function getFocusable(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
}

function openAmbientModal(triggerEl) {
  const modal = $('#ambientModal');
  const card = $('#ambientModalCard');
  if (!modal || !card) return;
  state.modalTrigger = triggerEl || document.activeElement;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  updateAmbientUI();
  const focusables = getFocusable(card);
  (focusables[0] || card).focus({ preventScroll: true });
}

function closeAmbientModal() {
  const modal = $('#ambientModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  const trigger = state.modalTrigger;
  state.modalTrigger = null;
  if (trigger && typeof trigger.focus === 'function') {
    trigger.focus({ preventScroll: true });
  }
}

function handleModalKeydown(e) {
  const modal = $('#ambientModal');
  if (!modal || modal.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeAmbientModal();
    return;
  }
  if (e.key !== 'Tab') return;
  const card = $('#ambientModalCard');
  const focusables = getFocusable(card);
  if (focusables.length === 0) {
    e.preventDefault();
    card.focus();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || active === card) {
      e.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    e.preventDefault();
    first.focus();
  }
}

function applySavedSettingsToUI() {
  const settings = state.progress.settings || defaultProgress().settings;
  const speed = clampNumber(settings.speed, 0.75, 1.25, 0.85);
  const volume = clampNumber(settings.volume, 0.05, 1, 0.4);
  const ambient = sanitizeAmbient(settings.ambient, 'none');
  const timerMin = clampNumber(settings.timerMin, 0, 120, 0);
  audioEngine.setSpeechRate(speed);
  audioEngine.setVolume(volume);
  $('.speed-chip').forEach((btn) => { btn.classList.toggle('active', Number(btn.dataset.rate) === speed); });
  const volumeSlider = $('#volumeSlider');
  const volumeVal = $('#volumeVal');
  if (volumeSlider) volumeSlider.value = String(Math.round(volume * 100));
  if (volumeVal) volumeVal.textContent = Math.round(volume * 100) + '%';
  $('#soundOptions .sound-btn').forEach((btn) => { btn.classList.toggle('active', btn.dataset.sound === ambient); });
  $('#timerOptions .timer-btn').forEach((btn) => { btn.classList.toggle('active', Number(btn.dataset.min) === timerMin); });
  state.progress.settings = { speed, volume, ambient, timerMin };
}

function bindEvents() {
  const brandHome = $('#brandHome');
  brandHome.addEventListener('click', closeStory);
  brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeStory();
    }
  });
  $('#btnBackLibrary').addEventListener('click', closeStory);

  $('#btnRandomStory').addEventListener('click', () => {
    const pick = BEDTIME_STORIES[Math.floor(Math.random() * BEDTIME_STORIES.length)];
    openStory(pick.id);
  });

  // L?c danh m?c
  $$('#categoryFilters .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      $$('#categoryFilters .filter-chip').forEach((b) => b.classList.toggle('active', b === btn));
      renderStoriesGrid();
    });
  });

  // ?i?u khi?n trong Reader
  $('#btnPrevPage').addEventListener('click', () => {
    if (!state.currentStory || state.pageIndex === 0) return;
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    state.pageIndex -= 1;
    renderReader();
  });

  $('#btnNextPage').addEventListener('click', () => {
    if (!state.currentStory) return;
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    if (state.pageIndex < state.currentStory.pages.length - 1) {
      state.pageIndex += 1;
      renderReader();
    } else {
      closeStory();
    }
  });

  $('#btnToggleFav').addEventListener('click', () => {
    if (!state.currentStory) return;
    const id = state.currentStory.id;
    const idx = state.progress.favoriteIds.indexOf(id);
    if (idx >= 0) {
      state.progress.favoriteIds.splice(idx, 1);
      showToast('?? b? kh?i m?c y?u th?ch.');
    } else {
      state.progress.favoriteIds.push(id);
      showToast('?? ?? l?u v?o truy?n y?u th?ch!');
    }
    saveProgress();
    updateStatsUI();
    renderReader();
    touchLastPlayed({ reason: 'toggle-favorite' });
  });

  $('#btnSpeakToggle').addEventListener('click', () => {
    if (audioEngine.isSpeaking) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      const paused = audioEngine.pauseSpeech ? audioEngine.pauseSpeech() : false;
      if (!paused) {
        audioEngine.stopSpeech();
      }
      updateSpeakButtons();
    } else if (audioEngine.isSpeechPending) {
      return;
    } else {
      const resumed = !state.autoPlay && audioEngine.resumeSpeech ? audioEngine.resumeSpeech() : false;
      if (resumed) {
        updateSpeakButtons();
      } else {
        speakCurrentPage();
      }
    }
  });

  $('#btnContinueListening').addEventListener('click', () => {
    if (audioEngine.resumeSpeech && audioEngine.resumeSpeech()) {
      updateSpeakButtons();
      return;
    }
    speakCurrentPage();
  });

  $('#btnAutoPlay').addEventListener('click', () => {
    if (state.autoPlay) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.stopSpeech();
      updateSpeakButtons();
    } else {
      clearAutoPlayTimer();
      state.autoPlay = true;
      if (audioEngine.isSpeechPaused && audioEngine.isSpeechPaused()) {
        audioEngine.resumeSpeech();
        updateSpeakButtons();
      } else {
        speakCurrentPage();
      }
    }
  });

    $$('.speed-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = clampNumber(Number(btn.dataset.rate), 0.75, 1.25, 0.85);
      audioEngine.setSpeechRate(rate);
      $$('.speed-chip').forEach((b) => b.classList.toggle('active', b === btn));
      syncSettingsFromEngines();
      saveProgress();
      emitProgress('speed-change');
      showToast('?? ch?nh t?c ?? ??c: ' + btn.textContent.trim());
    });
  });

  // Ch? ?? ??n ng?
  $('#btnDimMode').addEventListener('click', () => {
    state.dimMode = !state.dimMode;
    document.body.classList.toggle('dim-active', state.dimMode);
    $('#btnDimMode').setAttribute('aria-pressed', String(state.dimMode));
    touchLastPlayed({ reason: 'dim-toggle' });
    showToast(state.dimMode ? '?? ?? b?t ch? ?? ??n Ng? d?u m?t.' : '?? ?? t?t ch? ?? ??n Ng?.');
  });

  // B?t nhanh nh?c ru
  $('#btnLullabyQuick').addEventListener('click', () => {
    if (audioEngine.currentSound === 'none') {
      audioEngine.playAmbient('lullaby');
      showToast('?? ?ang ph?t h?p nh?c ru ng?.');
    } else {
      audioEngine.stopAmbient();
      showToast('?? ?? t?t nh?c ru.');
    }
    syncSettingsFromEngines();
    saveProgress();
    updateAmbientUI();
    emitProgress('ambient-toggle');
  });

  // Modal ?m thanh & h?n gi? (focus trap + Esc + tr? focus)
  $('#btnOpenAmbient').addEventListener('click', (e) => openAmbientModal(e.currentTarget));
  $('#btnCloseAmbient').addEventListener('click', closeAmbientModal);
  $('#ambientModal').addEventListener('click', (e) => {
    if (e.target === $('#ambientModal')) closeAmbientModal();
  });
  document.addEventListener('keydown', handleModalKeydown);

  $$('#soundOptions .sound-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioEngine.playAmbient(sanitizeAmbient(btn.dataset.sound, 'none'));
      syncSettingsFromEngines();
      saveProgress();
      updateAmbientUI();
      emitProgress('ambient-change');
    });
  });

  $('#volumeSlider').addEventListener('input', (e) => {
    const val = clampNumber(Number(e.target.value), 0, 100, 40);
    $('#volumeVal').textContent = Math.round(val) + '%';
    audioEngine.setVolume(val / 100);
    syncSettingsFromEngines();
    saveProgress();
    emitProgress('volume-change');
  });

  $$('#timerOptions .timer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      startSleepTimer(Number(btn.dataset.min));
    });
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

// Kh?i ??ng
applySavedSettingsToUI();
createStarfield();
updateStatsUI();
renderStoriesGrid();
bindEvents();
registerServiceWorker();
emitProgress('init');

// Expose for host shell / debugging
try {
  window.__sieuAppProgress = buildProgressPayload();
  window.__sieuAppGetProgress = () => buildProgressPayload();
  window.__sieuAppResume = () => buildProgressPayload().resume;
} catch { /* ignore */ }

window.addEventListener('beforeunload', () => {
  try { touchLastPlayed({ reason: 'beforeunload' }); } catch { /* ignore */ }
});
