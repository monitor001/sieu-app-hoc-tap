import { PICTURE_STORIES } from './stories.js?v=3';
import { renderPictureFrame } from './illustrations.js?v=3';
import { pictureAudio } from './audio.js?v=3';
import { HOTSPOT_AUDIO_KEYS } from './hotspot-audio.js?v=3';

const APP_ID = 'ke-chuyen-tranh';
const SCHEMA_VERSION = 2;
const STORAGE_KEY = 'ke-chuyen-tranh-progress-v2';
const LEGACY_STORAGE_KEYS = ['ke-chuyen-theo-tranh-v1'];
const MAX_STORED_CUSTOM_CAPTION_CHARS = 280;
const MAX_STORED_PROGRESS_BYTES = 120000;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel, root = document) => (root ? Array.from(root.querySelectorAll(sel)) : []);

const state = {
  theme: 'all',
  currentStory: null,
  mode: 'read', // 'read' | 'order' | 'create'
  frameIdx: 0,
  hideCaption: false,
  autoPlay: false,
  autoTimer: null,
  orderWinTimer: null,
  orderPool: [],
  orderPicked: [],
  recordingKey: null,
  progress: loadProgress(),
};

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function storyExists(storyId) {
  return typeof storyId === 'string' && PICTURE_STORIES.some((s) => s.id === storyId);
}

function sanitizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter((x) => typeof x === 'string');
}

function safeText(value, max = MAX_STORED_CUSTOM_CAPTION_CHARS) {
  if (typeof value !== 'string') return '';
  return value.slice(0, max);
}

function sanitizeCustomCaptions(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  for (const [storyId, value] of Object.entries(raw)) {
    if (!storyExists(storyId) || !Array.isArray(value)) continue;
    out[storyId] = [0, 1, 2, 3].map((i) => safeText(value[i]));
  }
  return out;
}

function normalizeResume(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const storyId = typeof raw.storyId === 'string' ? raw.storyId : null;
  if (!storyExists(storyId)) return null;
  const story = PICTURE_STORIES.find((s) => s.id === storyId);
  const maxFrame = Math.max(0, (story?.frames?.length || 1) - 1);
  const pageIndex = clampInt(raw.pageIndex, 0, maxFrame, 0);
  const mode = ['read', 'order', 'create'].includes(raw.mode) ? raw.mode : 'read';
  const customCaptions = Array.isArray(raw.customCaptions)
    ? [0, 1, 2, 3].map((i) => safeText(raw.customCaptions[i]))
    : undefined;
  return {
    storyId,
    pageIndex,
    mode,
    ...(customCaptions ? { customCaptions } : {}),
  };
}

function normalizeLastPlayed(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const base = normalizeResume(raw);
  if (!base) return null;
  const at = typeof raw.at === 'string' ? raw.at : null;
  return { ...base, ...(at ? { at } : {}) };
}

function defaultProgress() {
  return {
    appId: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    completedStoryIds: [],
    puzzleSolvedIds: [],
    customCaptions: {},
    stars: 0,
    lastPlayed: null,
    resume: null,
  };
}

function normalizeProgress(raw) {
  const base = defaultProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  if (raw.appId && raw.appId !== APP_ID) return base;
  const completedStoryIds = sanitizeStringArray(raw.completedStoryIds).filter(storyExists);
  const puzzleSolvedIds = sanitizeStringArray(raw.puzzleSolvedIds).filter(storyExists);
  const customCaptions = sanitizeCustomCaptions(raw.customCaptions);
  const stars = clampInt(raw.stars, 0, 99999, 0);
  const resume = normalizeResume(raw.resume);
  const lastPlayed = normalizeLastPlayed(raw.lastPlayed);
  return {
    ...base,
    completedStoryIds: Array.from(new Set(completedStoryIds)),
    puzzleSolvedIds: Array.from(new Set(puzzleSolvedIds)),
    customCaptions,
    stars,
    resume,
    lastPlayed,
  };
}

function readStorageJSON(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw || raw.length > MAX_STORED_PROGRESS_BYTES) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStorageJSON(key, value) {
  const raw = JSON.stringify(value);
  if (raw.length > MAX_STORED_PROGRESS_BYTES) {
    // keep app functional by dropping bulky custom captions first
    const slim = { ...value, customCaptions: {} };
    const slimRaw = JSON.stringify(slim);
    if (slimRaw.length > MAX_STORED_PROGRESS_BYTES) return false;
    window.localStorage.setItem(key, slimRaw);
    return true;
  }
  window.localStorage.setItem(key, raw);
  return true;
}

function migrateLegacyProgress() {
  for (const key of LEGACY_STORAGE_KEYS) {
    const legacy = readStorageJSON(key);
    if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy)) continue;
    const migrated = normalizeProgress(legacy);
    // legacy did not have resume/lastPlayed; preserve known fields only
    return migrated;
  }
  return null;
}

function loadProgress() {
  const current = readStorageJSON(STORAGE_KEY);
  if (current) return normalizeProgress(current);
  const migrated = migrateLegacyProgress();
  if (migrated) {
    try { writeStorageJSON(STORAGE_KEY, migrated); } catch { /* ignore */ }
    return migrated;
  }
  return defaultProgress();
}

function saveProgress() {
  try {
    state.progress = normalizeProgress(state.progress);
    writeStorageJSON(STORAGE_KEY, state.progress);
  } catch { /* ignore */ }
}


function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function showToast(msg) {
  const el = $('#toast');
  el.textContent = String(msg ?? '');
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2500);
}

function updateStatsUI() {
  const done = state.progress.completedStoryIds.length;
  const solved = state.progress.puzzleSolvedIds.length;
  const total = PICTURE_STORIES.length;
  $('#topDoneCount').textContent = `${done}/${total}`;
  $('#topStarCount').textContent = String(state.progress.stars);
  $('#heroDoneStories').textContent = `${done} / ${total}`;
  $('#heroSolvedPuzzles').textContent = `${solved} / ${total}`;

  if (done === 0) {
    $('#heroNote').textContent = 'Chọn một bộ tranh bên dưới để bắt đầu hành trình kể chuyện nhé!';
  } else if (done < total) {
    $('#heroNote').textContent = `Giỏi quá! Bé đã khám phá ${done}/${total} bộ tranh và gom ${state.progress.stars} sao ⭐`;
  } else {
    $('#heroNote').textContent = `Hoan hô! Bé đã hoàn thành cả ${total} bộ tranh truyện rồi đó 🏆`;
  }
}

function renderBookGrid() {
  const grid = $('#bookGrid');
  const doneSet = new Set(state.progress.completedStoryIds);
  const solvedSet = new Set(state.progress.puzzleSolvedIds);

  const list = PICTURE_STORIES.filter((s) => state.theme === 'all' || s.theme === state.theme);

  grid.innerHTML = list
    .map((story) => {
      const isDone = doneSet.has(story.id);
      const isSolved = solvedSet.has(story.id);
      return `
        <article class="book-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="Mở bộ tranh ${story.title}">
          <div class="book-thumb">
            <div class="thumb-placeholder" data-thumb-story="${story.id}" data-thumb-frame="0" aria-hidden="true"></div>
            <div class="book-badges">
              <span class="b-pill">${story.emoji} 4 tranh</span>
              ${isDone ? '<span class="b-pill done">✓ Đã đọc</span>' : ''}
            </div>
          </div>
          <div class="book-body">
            <h3 class="book-title">${story.title}</h3>
            <p class="book-desc">${story.description}</p>
            <div class="book-meta">
              <span>${story.themeLabel} · ${story.age}</span>
              <span>${isSolved ? '🧩⭐' : '📖'}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  $$('.book-card', grid).forEach((card) => {
    const open = () => openStory(card.dataset.storyId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  hydrateThumbs(grid);
}

function hydrateThumbs(root) {
  const nodes = $$('.thumb-placeholder[data-thumb-story]', root);
  if (!nodes.length) return;
  const renderOne = (el) => {
    if (!el || el.dataset.hydrated === '1') return;
    const storyId = el.dataset.thumbStory;
    const frame = Number(el.dataset.thumbFrame || '0');
    el.innerHTML = renderPictureFrame(storyId, frame);
    el.dataset.hydrated = '1';
    el.classList.remove('thumb-placeholder');
  };

  if (!('IntersectionObserver' in window)) {
    nodes.forEach(renderOne);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      renderOne(entry.target);
      io.unobserve(entry.target);
    });
  }, { rootMargin: '200px 0px', threshold: 0.01 });

  nodes.forEach((el) => io.observe(el));
}

function stopAutoPlay() {
  state.autoPlay = false;
  if (state.autoTimer) {
    clearTimeout(state.autoTimer);
    state.autoTimer = null;
  }
  if (state.orderWinTimer) {
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = null;
  }
  pictureAudio.stopSpeak();
  state.speaking = false;
  state.speakingKind = null;
  updateSpeakUI();
  updateAutoPlayBtn();
}

function updateAutoPlayBtn() {
  const btn = $('#btnAutoStory');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(state.autoPlay));
  btn.textContent = state.autoPlay ? '⏹️ Dừng tự kể' : '▶️ Tự kể cả bộ tranh';
  btn.setAttribute('aria-label', state.autoPlay ? 'Dừng tự kể cả bộ tranh' : 'Tự kể cả bộ tranh');
}

function recordSessionProgress({ touchLastPlayed = true } = {}) {
  if (!state.currentStory) return;
  const now = new Date().toISOString();
  const resume = {
    storyId: state.currentStory.id,
    pageIndex: state.frameIdx,
    mode: state.mode,
    customCaptions: Array.isArray(state.progress.customCaptions[state.currentStory.id])
      ? state.progress.customCaptions[state.currentStory.id].slice(0, 4)
      : undefined,
  };
  state.progress.resume = resume;
  if (touchLastPlayed) {
    state.progress.lastPlayed = { ...resume, at: now };
  }
  saveProgress();
}

function playAutoFromCurrent() {
  const story = state.currentStory;
  if (!story || !state.autoPlay) return;
  const idx = state.frameIdx;
  const text = story.frames[idx].caption;
  updateAutoPlayBtn();
  beginSpeak(text, 'auto', `${story.id}-f${idx}`, () => {
    if (!state.autoPlay || !state.currentStory) return;
    if (state.frameIdx < state.currentStory.frames.length - 1) {
      state.autoTimer = setTimeout(() => {
        if (!state.autoPlay || !state.currentStory) return;
        state.frameIdx += 1;
        renderReadMode();
        playAutoFromCurrent();
      }, 850);
    } else {
      state.autoPlay = false;
      state.speaking = false;
      state.speakingKind = null;
      updateAutoPlayBtn();
      updateSpeakUI();
      pictureAudio.sfxSuccess();
      showToast('🎉 Đã kể xong cả 4 bức tranh rồi!');
      setReadStatus('Đã kể xong cả bộ tranh.');
    }
  });
}

function openStory(storyId, options = {}) {
  const story = PICTURE_STORIES.find((s) => s.id === storyId);
  if (!story) return;

  stopAutoPlay();
  state.currentStory = story;
  state.mode = ['read', 'order', 'create'].includes(options.mode) ? options.mode : 'read';
  state.frameIdx = clampInt(options.frameIdx, 0, Math.max(0, story.frames.length - 1), 0);
  state.hideCaption = false;

  $('#libraryView').hidden = true;
  $('#storyView').hidden = false;
  $('#storyTitle').textContent = `${story.emoji} ${story.title}`;
  $('#storyAge').textContent = story.age;

  switchMode(state.mode, { skipRecord: true });
  recordSessionProgress();
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function closeStory() {
  stopAutoPlay();
  pictureAudio.stopRecorder();
  state.recordingKey = null;
  if (!state.currentStory) return;
  // Giải phóng blob URL ghi âm của truyện đang đóng để tránh rò rỉ bộ nhớ.
  pictureAudio.clearRecordingsForPrefix(`${state.currentStory.id}-`);
  recordSessionProgress();
  state.currentStory = null;
  $('#storyView').hidden = true;
  $('#libraryView').hidden = false;
  updateStatsUI();
  renderBookGrid();
}

function switchMode(mode, opts = {}) {
  stopAutoPlay();
  pictureAudio.stopRecorder();
  state.recordingKey = null;
  state.mode = mode;

  $$('.mode-tab').forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.setAttribute('tabindex', active ? '0' : '-1');
  });

  const panels = [
    { id: '#modeRead', mode: 'read' },
    { id: '#modeOrder', mode: 'order' },
    { id: '#modeCreate', mode: 'create' },
  ];
  panels.forEach(({ id, mode: panelMode }) => {
    const panel = $(id);
    const active = panelMode === mode;
    panel.hidden = !active;
    panel.setAttribute('aria-hidden', String(!active));
  });

  if (mode === 'read') renderReadMode();
  if (mode === 'order') initOrderPuzzle();
  if (mode === 'create') renderCreateMode();

  if (opts.focusTab) {
    const activeTab = $(`.mode-tab[data-mode="${mode}"]`);
    if (activeTab) activeTab.focus();
  }
}

/* ============ CHẾ ĐỘ 1: XEM TRANH & NGHE KỂ ============ */
function prefetchFrameAudio(story, idx) {
  if (!story) return;
  const keys = [`${story.id}-f${idx}`];
  // Prefetch frame kế tiếp để bấm "Nghe kể" / tự kể mượt hơn.
  if (idx + 1 < story.frames.length) keys.push(`${story.id}-f${idx + 1}`);
  pictureAudio.prefetchAudioKeys(keys);
}

function renderReadMode() {
  const story = state.currentStory;
  if (!story) return;

  const idx = state.frameIdx;
  const frame = story.frames[idx];
  const total = story.frames.length;
  prefetchFrameAudio(story, idx);

  $('#frameCounter').textContent = `Tranh ${idx + 1} / ${total}`;
  const svgBox = $('#readSvgContainer');
  svgBox.innerHTML = renderPictureFrame(story.id, idx);
  svgBox.setAttribute('aria-label', `Tranh ${idx + 1} trên ${total}: ${story.title}`);
  $('#hotspotTip').textContent = '💡 Mẹo: Chạm hoặc dùng phím Tab rồi Enter/Space vào nhân vật, đồ vật trong tranh để nghe gợi ý vui nhé!';
  setReadStatus(`Đang xem tranh ${idx + 1} trên ${total}. ${frame.caption}`);

  // Gắn sự kiện + a11y cho hotspot trong SVG
  $$('.hotspot', svgBox).forEach((node, i) => {
    const hint = node.getAttribute('data-hint') || 'Gợi ý trong tranh';
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');
    node.setAttribute('aria-label', hint);
    node.setAttribute('aria-pressed', 'false');
    node.dataset.hotspotIndex = String(i);

    const activate = () => {
      if (!hint) return;
      if (state.autoPlay) stopAutoPlay();
      pictureAudio.sfxPop();
      $$('.hotspot', svgBox).forEach((n) => n.setAttribute('aria-pressed', 'false'));
      node.setAttribute('aria-pressed', 'true');
      $('#hotspotTip').textContent = `✨ ${hint}`;
      const audioKey = HOTSPOT_AUDIO_KEYS[hint] || null;
      beginSpeak(hint, 'hotspot', audioKey);
    };

    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

    $('#readCaption').textContent = frame.caption;
  $('#captionBox').classList.toggle('hidden-text', state.hideCaption);
  const capBtn = $('#btnToggleCaption');
  capBtn.setAttribute('aria-pressed', String(state.hideCaption));
  capBtn.setAttribute('aria-controls', 'captionBox');
  capBtn.setAttribute('aria-expanded', String(!state.hideCaption));
  capBtn.setAttribute('aria-label', state.hideCaption ? 'Hiện lại chữ kể chuyện' : 'Ẩn chữ để bé tự kể');
  capBtn.textContent = state.hideCaption ? '👁️ Hiện lại chữ' : '🙈 Ẩn chữ để bé tự kể';

  $('#vocabRow').innerHTML = frame.vocab.map((w) => `<span class="vocab-tag"># ${escapeHTML(w)}</span>`).join('');
  $('#readPrompt').textContent = frame.prompt;

  $('#btnPrevFrame').disabled = idx === 0;
  $('#btnNextFrame').textContent = idx === total - 1 ? '🏆 Hoàn thành bộ tranh' : 'Tranh sau →';

  $('#thumbStrip').innerHTML = story.frames
    .map((_, i) => `<button class="thumb-dot ${i === idx ? 'active' : ''}" data-i="${i}" type="button">${i + 1}</button>`)
    .join('');

  $$('.thumb-dot', $('#thumbStrip')).forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAutoPlay();
      state.frameIdx = Number(btn.dataset.i);
      renderReadMode();
      recordSessionProgress();
    });
  });

  if (idx === total - 1 && !state.progress.completedStoryIds.includes(story.id)) {
    state.progress.completedStoryIds.push(story.id);
    state.progress.stars += 2;
    saveProgress();
    updateStatsUI();
    if (!state.autoPlay) {
      pictureAudio.sfxSuccess();
    }
    showToast('🌟 Tuyệt vời! Bé hoàn thành bộ tranh và nhận +2 sao!');
  } else {
    publishProgress();
  }

  updateSpeakUI();
}

/* ============ CHẾ ĐỘ 2: XẾP TRANH ĐÚNG THỨ TỰ ============ */
function initOrderPuzzle() {
  const story = state.currentStory;
  if (!story) return;

  if (state.orderWinTimer) {
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = null;
  }
  pictureAudio.stopSpeak();

  const indices = [0, 1, 2, 3];
  // Xáo trộn sao cho không trùng nguyên thứ tự 0,1,2,3
  do {
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  } while (indices.every((v, i) => v === i));

  state.orderPool = indices;
  state.orderPicked = [];
  $('#orderFeedback').textContent = '';
  $('#orderFeedback').classList.remove('wrong');
  renderOrderPuzzle();
}

function renderOrderPuzzle() {
  const story = state.currentStory;
  const slotsEl = $('#orderSlots');
  const poolEl = $('#orderPool');

  slotsEl.innerHTML = [0, 1, 2, 3]
    .map((pos) => {
      const pickedFrameIdx = state.orderPicked[pos];
      if (pickedFrameIdx === undefined) {
        return `<button type="button" class="order-slot empty-slot" data-empty-pos="${pos}" aria-label="Ô tranh số ${pos + 1} đang trống" aria-disabled="true" disabled><span class="slot-num">${pos + 1}</span><span>Tranh số ${pos + 1}</span></button>`;
      }
      return `
        <button type="button" class="order-slot filled" data-pos="${pos}" aria-label="Bỏ tranh đã chọn ở vị trí ${pos + 1}" title="Bấm để bỏ tranh này ra">
          <span class="slot-num">${pos + 1}</span>
          ${renderPictureFrame(story.id, pickedFrameIdx)}
        </button>
      `;
    })
    .join('');

  $$('.order-slot.filled', slotsEl).forEach((slot) => {
    slot.addEventListener('click', () => {
      const pos = Number(slot.dataset.pos);
      state.orderPicked.splice(pos, 1);
      pictureAudio.sfxPop();
      $('#orderFeedback').textContent = '';
      renderOrderPuzzle();
    });
  });

  const usedSet = new Set(state.orderPicked);
  poolEl.innerHTML = state.orderPool
    .map((frameIdx) => {
      const used = usedSet.has(frameIdx);
      const label = used ? `Tranh ${frameIdx + 1} đã được chọn` : `Chọn tranh ${frameIdx + 1} để xếp vào câu chuyện`;
      return `
      <button type="button" class="pool-card ${used ? 'used' : ''}" data-frame="${frameIdx}" aria-label="${label}" aria-pressed="${used ? 'true' : 'false'}" ${used ? 'disabled' : ''}>
        ${renderPictureFrame(story.id, frameIdx)}
      </button>
    `;
    })
    .join('');

  $$('.pool-card:not(.used)', poolEl).forEach((card) => {
    card.addEventListener('click', () => {
      if (state.orderPicked.length >= 4) return;
      state.orderPicked.push(Number(card.dataset.frame));
      pictureAudio.sfxPop();
      setReadStatus(`Đã chọn tranh ${Number(card.dataset.frame) + 1} vào vị trí ${state.orderPicked.length}.`);
      renderOrderPuzzle();
      if (state.orderPicked.length === 4) {
        checkOrderAnswer();
      }
    });
  });
}

function checkOrderAnswer() {
  const story = state.currentStory;
  const ok = state.orderPicked.every((val, i) => val === i);
  const fb = $('#orderFeedback');

  if (ok) {
    fb.classList.remove('wrong');
    fb.textContent = '🎉 Chính xác 100%! Bé xếp cốt truyện siêu giỏi luôn!';
    setReadStatus('Đã xếp đúng thứ tự cả 4 tranh.');
    pictureAudio.sfxSuccess();
    clearTimeout(state.orderWinTimer);
    state.orderWinTimer = setTimeout(() => {
      state.orderWinTimer = null;
      if (state.currentStory && state.mode === 'order') {
        beginSpeak('Hoan hô! Bé đã xếp đúng thứ tự cả bốn bức tranh rồi!', 'frame', 'order-win');
      }
    }, 480);
    if (!state.progress.puzzleSolvedIds.includes(story.id)) {
      state.progress.puzzleSolvedIds.push(story.id);
      state.progress.stars += 3;
      saveProgress();
      updateStatsUI();
      showToast('🧩 Bé nhận được +3 sao xếp tranh!');
    }
  } else {
    fb.classList.add('wrong');
    fb.textContent = '🤔 Gần đúng rồi! Bé bấm vào ô tranh phía trên để đổi lại thứ tự nhé.';
    setReadStatus('Thứ tự chưa đúng, bé hãy thử đổi lại.');
    pictureAudio.sfxOops();
  }
}

/* ============ CHẾ ĐỘ 3: BÉ TỰ KỂ & SÁNG TẠO ============ */
function renderCreateMode() {
  const story = state.currentStory;
  if (!story) return;

  const container = $('#createFrames');
  const saved = state.progress.customCaptions[story.id] || ['', '', '', ''];

  container.innerHTML = story.frames
    .map((frame, i) => {
      const recKey = `${story.id}-${i}`;
      const isRec = state.recordingKey === recKey;
      const hasRec = pictureAudio.hasRecording(recKey);
      return `
        <div class="create-item">
          <div class="create-item-svg" aria-hidden="true">${renderPictureFrame(story.id, i)}</div>
          <div class="create-item-body">
            <label class="create-label" for="cap-${i}">Tranh ${i + 1} — Lời kể của bé:</label>
            <textarea class="create-textarea" id="cap-${i}" data-idx="${i}" aria-label="Lời kể của bé cho tranh ${i + 1}" placeholder="Gợi ý: ${frame.prompt}">${saved[i] || ''}</textarea>
            <div class="create-actions">
              <button class="rec-btn ${isRec ? 'recording status-recording-live' : ''}" data-rec="${i}" type="button" aria-pressed="${isRec ? 'true' : 'false'}" aria-label="${isRec ? `Dừng thu âm tranh ${i + 1}` : `Thu âm giọng kể cho tranh ${i + 1}`}">
                ${isRec ? '⏹️ Đang thu âm...' : '🎤 Thu âm giọng bé'}
              </button>
              ${hasRec ? `<button class="play-rec-btn" data-play="${i}" type="button" aria-label="Nghe lại bản thu âm tranh ${i + 1}">▶️ Nghe giọng bé</button>` : ''}
              <span class="sr-only" id="rec-status-${i}" role="status" aria-live="polite">${isRec ? 'Đang thu âm.' : (hasRec ? 'Đã có bản ghi âm.' : '')}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  $$('.create-textarea', container).forEach((ta) => {
    ta.addEventListener('input', () => {
      const idx = Number(ta.dataset.idx);
      if (!state.progress.customCaptions[story.id]) {
        state.progress.customCaptions[story.id] = ['', '', '', ''];
      }
      state.progress.customCaptions[story.id][idx] = ta.value;
      if (state.currentStory && state.currentStory.id === story.id) {
        state.progress.resume = {
          storyId: story.id,
          pageIndex: state.frameIdx,
          mode: state.mode,
          customCaptions: state.progress.customCaptions[story.id].slice(0, 4),
        };
        state.progress.lastPlayed = { ...state.progress.resume, at: new Date().toISOString() };
      }
      saveProgress();
    });
  });

  $$('.rec-btn', container).forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.rec);
      const key = `${story.id}-${idx}`;
      stopAutoPlay();
      updateSpeakUI();
      await pictureAudio.toggleRecord(key, (status) => {
        if (status === 'recording') {
          state.recordingKey = key;
          showToast('🎤 Đang thu âm giọng kể của bé...');
          setReadStatus(`Đang thu âm tranh ${idx + 1}.`);
        } else if (status === 'saved') {
          state.recordingKey = null;
          if (state.currentStory && state.mode === 'create') {
            pictureAudio.sfxSuccess();
            showToast('✅ Đã lưu đoạn thu âm giọng bé!');
            setReadStatus(`Đã lưu bản thu âm tranh ${idx + 1}.`);
          }
        } else {
          state.recordingKey = null;
          showToast(status);
          setReadStatus(String(status));
        }
        if (state.currentStory && state.mode === 'create') {
          renderCreateMode();
          const nextBtn = $(`.rec-btn[data-rec="${idx}"]`, $('#createFrames'));
          if (nextBtn) nextBtn.focus();
        }
      });
    });
  });
  $$('.play-rec-btn', container).forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = `${story.id}-${btn.dataset.play}`;
      const ok = pictureAudio.playRecording(key);
      if (ok) {
        setReadStatus(`Đang phát bản thu âm tranh ${Number(btn.dataset.play) + 1}.`);
        showToast('▶️ Đang phát lại giọng kể của bé.');
      }
    });
  });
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
  $('#btnBackHome').addEventListener('click', closeStory);

  $$('#themeFilters .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.theme = btn.dataset.theme;
      $$('#themeFilters .filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderBookGrid();
    });
  });

  const tabs = $$('.mode-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode, { focusTab: true }));
    tab.addEventListener('keydown', (e) => {
      const currentIndex = tabs.indexOf(tab);
      let nextIndex = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') nextIndex = 0;
      if (e.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex >= 0) {
        e.preventDefault();
        const nextMode = tabs[nextIndex].dataset.mode;
        switchMode(nextMode, { focusTab: true });
      }
    });
  });

  $('#btnPrevFrame').addEventListener('click', () => {
    if (!state.currentStory || state.frameIdx === 0) return;
    stopAutoPlay();
    state.frameIdx -= 1;
    renderReadMode();
    recordSessionProgress();
  });

  $('#btnNextFrame').addEventListener('click', () => {
    if (!state.currentStory) return;
    stopAutoPlay();
    if (state.frameIdx < state.currentStory.frames.length - 1) {
      state.frameIdx += 1;
      renderReadMode();
      recordSessionProgress();
    } else {
      switchMode('order');
    }
  });

  $('#btnToggleCaption').addEventListener('click', () => {
    state.hideCaption = !state.hideCaption;
    renderReadMode();
  });

  $('#btnSpeakFrame').addEventListener('click', () => {
    if (!state.currentStory) return;
    const isReadingFrame = state.speaking && (state.speakingKind === 'frame' || state.speakingKind === 'auto' || state.speakingKind === 'hotspot');
    if (isReadingFrame) {
      stopAutoPlay();
      setReadStatus('Đã dừng đọc.');
      return;
    }
    stopAutoPlay();
    const text = state.currentStory.frames[state.frameIdx].caption;
    beginSpeak(text, 'frame', `${state.currentStory.id}-f${state.frameIdx}`);
  });

  $('#btnAutoStory').addEventListener('click', () => {
    if (!state.currentStory) return;
    if (state.autoPlay) {
      stopAutoPlay();
    } else {
      if (state.frameIdx >= state.currentStory.frames.length - 1) {
        state.frameIdx = 0;
        renderReadMode();
      }
      state.autoPlay = true;
      playAutoFromCurrent();
    }
  });

  $$('.speed-chip').forEach((btn) => {
    const rate = Number(btn.dataset.rate) || 0.95;
    const active = Math.abs(rate - pictureAudio.speechRate) < 0.001;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      pictureAudio.speechRate = Number(btn.dataset.rate) || 0.95;
      $$('.speed-chip').forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      if (pictureAudio.voiceEl) {
        pictureAudio.voiceEl.playbackRate = pictureAudio.speechRate;
      }
      showToast(`Đã chỉnh giọng đọc: ${btn.textContent.trim()}`);
    });
  });

  $('#btnBgMusic').addEventListener('click', () => {
    const on = pictureAudio.toggleBgMusic();
    $('#btnBgMusic').setAttribute('aria-pressed', String(on));
    $('#bgMusicLabel').textContent = on ? 'Đang phát nhạc' : 'Nhạc nền';
    showToast(on ? '🎵 Đã bật nhạc nền dịu nhẹ' : '🔇 Đã tắt nhạc nền');
  });

  $('#btnResetOrder').addEventListener('click', initOrderPuzzle);

  $('#btnPlayMyStory').addEventListener('click', () => {
    if (!state.currentStory) return;
    const saved = state.progress.customCaptions[state.currentStory.id] || [];
    const combined = saved.map((x) => safeText(x).trim()).filter(Boolean).join('. ').slice(0, 1200);
    if (!combined) {
      showToast('Bé hãy viết vài dòng lời kể vào các ô tranh trước nhé!');
      return;
    }
    const ok = beginSpeak(combined, 'custom');
    if (ok) {
      showToast('🔊 Đang đọc lại câu chuyện do bé sáng tạo!');
    } else {
      showToast('⚠️ Thiết bị chưa hỗ trợ đọc văn bản tự động, bé thử bấm Nghe giọng bé nhé!');
    }
  });

  const pauseAudioOnHide = () => {
    stopAutoPlay();
    pictureAudio.stopRecorder();
    state.recordingKey = null;
    if (pictureAudio.bgMusicOn) {
      pictureAudio.stopBgMusic();
      $('#btnBgMusic').setAttribute('aria-pressed', 'false');
      $('#bgMusicLabel').textContent = 'Nhạc nền';
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAudioOnHide();
  });

  document.addEventListener('keydown', (e) => {
    if (!state.currentStory || state.mode !== 'read') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (e.key === 'ArrowLeft' && state.frameIdx > 0) {
      e.preventDefault();
      stopAutoPlay();
      state.frameIdx -= 1;
      renderReadMode();
    }
    if (e.key === 'ArrowRight' && state.frameIdx < state.currentStory.frames.length - 1) {
      e.preventDefault();
      stopAutoPlay();
      state.frameIdx += 1;
      renderReadMode();
    }
  });
  window.addEventListener('pagehide', pauseAudioOnHide);
  window.addEventListener('beforeunload', () => {
    try { pictureAudio.dispose(); } catch { /* ignore */ }
  });
}

function restoreResume() {
  const r = state.progress?.resume;
  if (!r || !storyExists(r.storyId)) return false;
  openStory(r.storyId, { frameIdx: r.pageIndex, mode: r.mode || 'read' });
  return true;
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // Đăng ký sau load để không tranh tài nguyên với lần render đầu.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
  // Nếu load đã qua (module defer), thử đăng ký luôn.
  if (document.readyState === 'complete') {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

// Khởi động
updateStatsUI();
renderBookGrid();
bindEvents();
registerServiceWorker();
publishProgress();
restoreResume();
