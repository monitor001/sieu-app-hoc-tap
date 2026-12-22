import { BEDTIME_STORIES, renderStoryIllustration } from './stories.js';
import { audioEngine } from './audio.js';

const STORAGE_KEY = 'ke-chuyen-truoc-khi-ngu-v1';
const STORY_ID_SET = new Set(BEDTIME_STORIES.map((s) => s && typeof s.id === 'string' ? s.id : '').filter(Boolean));
const CATEGORY_SET = new Set(['all', 'fav', ...BEDTIME_STORIES.map((s) => s && typeof s.category === 'string' ? s.category : '').filter(Boolean)]);
const ALLOWED_AMBIENT = new Set(['none', 'lullaby', 'rain', 'waves']);

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeIdList(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  const seen = new Set();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    if (!STORY_ID_SET.has(item) || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
    if (out.length >= BEDTIME_STORIES.length) break;
  }
  return out;
}

function sanitizeAmbient(value, fallback = 'none') {
  return typeof value === 'string' && ALLOWED_AMBIENT.has(value) ? value : fallback;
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
  progress: loadProgress(),
};

function clearAutoPlayTimer() {
  if (state.autoPlayTimer) {
    clearTimeout(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
}

function loadProgress() {
  const defaults = { completedStoryIds: [], favoriteIds: [], lastStoryId: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults;

    const completedStoryIds = sanitizeIdList(parsed.completedStoryIds);
    const favoriteIds = sanitizeIdList(parsed.favoriteIds);
    const lastStoryId = typeof parsed.lastStoryId === 'string' && STORY_ID_SET.has(parsed.lastStoryId)
      ? parsed.lastStoryId
      : null;

    return { completedStoryIds, favoriteIds, lastStoryId };
  } catch {
    return defaults;
  }
}

function saveProgress() {
  try {
    const safe = {
      completedStoryIds: sanitizeIdList(state.progress.completedStoryIds),
      favoriteIds: sanitizeIdList(state.progress.favoriteIds),
      lastStoryId: typeof state.progress.lastStoryId === 'string' && STORY_ID_SET.has(state.progress.lastStoryId)
        ? state.progress.lastStoryId
        : null,
    };
    state.progress = safe;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  } catch { /* ignore */ }
}

function showToast(msg) {
  const el = #toast;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function createStarfield() {
  const layer = #starsLayer;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 42; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'star-dot';
    const size = 1.5 + Math.random() * 2.6;
    dot.style.width = ${size}px;
    dot.style.height = ${size}px;
    dot.style.left = ${Math.random() * 100}%;
    dot.style.top = ${Math.random() * 88}%;
    dot.style.setProperty('--dur', ${2.6 + Math.random() * 4.2}s);
    dot.style.animationDelay = ${Math.random() * 3}s;
    frag.appendChild(dot);
  }
  layer.appendChild(frag);
}

function updateStatsUI() {
  const doneCount = state.progress.completedStoryIds.length;
  const favCount = state.progress.favoriteIds.length;
  const total = BEDTIME_STORIES.length;
  #topProgressCount.textContent = ${doneCount}/;
  #statReadCount.textContent = ${doneCount} / ;
  #statFavCount.textContent = String(favCount);

  if (doneCount === 0) {
    #heroTip.textContent = 'B?t nh?c ru nh? v? ch?n m?t c?u chuy?n ?? c?ng b? th? gi?n nh?.';
  } else if (doneCount < total) {
    #heroTip.textContent = Tuy?t v?i! B? ?? nghe  c?u chuy?n ru ng? r?i ?? ??;
  } else {
    #heroTip.textContent = B? ?? s?u t?m ??  ng?i sao ng? ngon r?i! Th?t gi?i qu? ?;
  }
}

function renderStoriesGrid() {
  const grid = #storiesGrid;
  const doneSet = new Set(state.progress.completedStoryIds);
  const favSet = new Set(state.progress.favoriteIds);

  const list = BEDTIME_STORIES.filter((s) => {
    if (state.category === 'all') return true;
    if (state.category === 'fav') return favSet.has(s.id);
    return s.category === state.category;
  });

  if (list.length === 0) {
    grid.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'hero-card';
    empty.style.gridColumn = '1 / -1';
    empty.style.padding = '36px';
    const icon = document.createElement('div');
    icon.style.fontSize = '2.2rem';
    icon.textContent = '??';
    const p = document.createElement('p');
    p.style.color = 'var(--text-muted)';
    p.textContent = 'Ch?a c? truy?n n?o trong m?c n?y. H?y b?m bi?u t??ng tr?i tim ?? ? trang truy?n ?? l?u truy?n y?u th?ch nh?!';
    empty.append(icon, p);
    grid.appendChild(empty);
    return;
  }

  grid.innerHTML = list
    .map((story) => {
      const isDone = doneSet.has(story.id);
      const isFav = favSet.has(story.id);
      const safeId = escapeHTML(story.id);
      const safeTitle = escapeHTML(story.title);
      const safeSummary = escapeHTML(story.summary);
      const safeEmoji = escapeHTML(story.emoji);
      const safeDuration = escapeHTML(story.duration);
      const safeCat = escapeHTML(story.categoryLabel);
      const safeAge = escapeHTML(story.age);
      const illustration = renderStoryIllustration(story, 0, 'card'); // trusted internal SVG
      return 
        <article class="story-card" data-story-id="" tabindex="0" role="button" aria-label="??c truy?n ">
          <div class="story-cover">
            
            <div class="card-badges">
              <span class="badge-pill"> </span>
              
            </div>
          </div>
          <div class="story-body">
            <h3 class="story-title"></h3>
            <p class="story-summary"></p>
            <div class="story-footer">
              <span> ? </span>
              <span></span>
            </div>
          </div>
        </article>
      ;
    })
    .join('');

  ('.story-card', grid).forEach((card) => {
    const open = () => {
      const storyId = card.dataset.storyId;
      if (typeof storyId === 'string' && STORY_ID_SET.has(storyId)) openStory(storyId);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function openStory(storyId) {
  if (typeof storyId !== 'string' || !STORY_ID_SET.has(storyId)) return;
  const story = BEDTIME_STORIES.find((s) => s.id === storyId);
  if (!story) return;

  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.currentStory = story;
  state.pageIndex = 0;
  state.autoPlay = false;
  state.progress.lastStoryId = story.id;
  saveProgress();

  #libraryView.hidden = true;
  #readerView.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderReader();
}

function closeStory() {
  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.autoPlay = false;
  state.currentStory = null;
  #readerView.hidden = true;
  #libraryView.hidden = false;
  updateStatsUI();
  renderStoriesGrid();
}

function markStoryCompleted(storyId) {
  if (!state.progress.completedStoryIds.includes(storyId)) {
    state.progress.completedStoryIds.push(storyId);
    saveProgress();
    updateStatsUI();
    showToast('? B? nh?n ???c 1 Ng?i Sao Ng? Ngon!');
  }
}

function updateSpeakButtons() {
  const btn = #btnSpeakToggle;
  const autoBtn = #btnAutoPlay;
  btn.classList.toggle('speaking', audioEngine.isSpeaking);
  #speakIcon.textContent = audioEngine.isSpeaking ? '??' : '??';
  #speakLabel.textContent = audioEngine.isSpeaking ? 'D?ng ??c' : '??c trang n?y';
  autoBtn.setAttribute('aria-pressed', String(state.autoPlay));
  autoBtn.innerHTML = state.autoPlay
    ? '<span aria-hidden="true">??</span> ?ang t? k?...'
    : '<span aria-hidden="true">??</span> T? k? h?t truy?n';
}

function renderReader() {
  const story = state.currentStory;
  if (!story || !STORY_ID_SET.has(story.id)) return;

  const totalPages = Array.isArray(story.pages) ? story.pages.length : 0;
  if (totalPages === 0) {
    closeStory();
    return;
  }
  const idx = Math.max(0, Math.min(state.pageIndex, totalPages - 1));
  state.pageIndex = idx;
  const isLast = idx === totalPages - 1;
  const isFav = state.progress.favoriteIds.includes(story.id);

  #readerCat.textContent = ${story.emoji} ;
  #readerDuration.textContent = ${story.duration} ? ;
  #btnToggleFav.textContent = isFav ? '??' : '??';
  #readerTitle.textContent = story.title;
  #readerSubtitle.textContent = story.subtitle;
  #readerIllustration.innerHTML = renderStoryIllustration(story, idx, 'stage'); // trusted internal SVG
  #pageLabel.textContent = Trang  / ;
  #readerText.textContent = String(story.pages[idx] ?? '');

  #pageDots.innerHTML = story.pages
    .map((_, i) => <span class="page-dot "></span>)
    .join('');

  #whisperBox.hidden = !isLast;
  if (isLast) {
    #whisperPrompt.textContent = story.whisper;
    #goodnightWish.textContent = story.goodnight;
    markStoryCompleted(story.id);
  }

  #btnPrevPage.disabled = idx === 0;
  #btnNextPage.textContent = isLast ? '?? Ho?n th?nh' : 'Trang sau ?';
  updateSpeakButtons();
}

function speakCurrentPage() {
  clearAutoPlayTimer();
  const story = state.currentStory;
  if (!story) return;
  const isLast = state.pageIndex === story.pages.length - 1;
  const text = isLast
    ? ${story.pages[state.pageIndex]} 
    : story.pages[state.pageIndex];

  const audioKey = ${story.id}-p;
  const ok = audioEngine.speak(text, {
    audioKey,
    onStart: () => updateSpeakButtons(),
    onEnd: () => {
      updateSpeakButtons();
      if (state.autoPlay && state.currentStory) {
        if (state.pageIndex < state.currentStory.pages.length - 1) {
          state.pageIndex += 1;
          renderReader();
          clearAutoPlayTimer();
          state.autoPlayTimer = setTimeout(() => {
            state.autoPlayTimer = null;
            if (state.autoPlay && state.currentStory) speakCurrentPage();
          }, 850);
        } else {
          state.autoPlay = false;
          updateSpeakButtons();
          showToast('?? ?? k? xong c?u chuy?n. Ch?c b? ng? ngon!');
        }
      }
    },
    onError: (msg) => {
      clearAutoPlayTimer();
      state.autoPlay = false;
      updateSpeakButtons();
      if (msg) showToast(msg);
    },
  });

  if (!ok) {
    clearAutoPlayTimer();
    state.autoPlay = false;
    updateSpeakButtons();
  }
}

function updateAmbientUI() {
  const active = audioEngine.currentSound !== 'none';
  #btnLullabyQuick.setAttribute('aria-pressed', String(active));
  ('#soundOptions .sound-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sound === audioEngine.currentSound);
  });
}

function startSleepTimer(minutes) {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  const safeMinutes = Number.isFinite(Number(minutes)) ? Math.max(0, Math.min(120, Math.floor(Number(minutes)))) : 0;
  state.timerSec = safeMinutes * 60;

  ('#timerOptions .timer-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.min) === safeMinutes);
  });

  if (safeMinutes === 0) {
    #timerStatus.textContent = 'Ch?a b?t h?n gi? t?t.';
    return;
  }

  const updateLabel = () => {
    const m = Math.floor(state.timerSec / 60);
    const s = state.timerSec % 60;
    #timerStatus.textContent = ? T? ??ng t?t nh?c & gi?ng ??c sau :;
  };

  updateLabel();
  showToast(? ?? h?n gi? t?t sau  ph?t);

  state.timerInterval = setInterval(() => {
    state.timerSec -= 1;
    if (state.timerSec <= 0) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.fadeOutAll(() => updateAmbientUI());
      updateSpeakButtons();
      updateAmbientUI();
      #timerStatus.textContent = '?? ?? h?t gi? ? nh?c v? gi?ng ??c ?? t?t ?m d?u.';
      showToast('?? H?t gi? h?n ? ch?c b? ng? th?t ngon!');
      return;
    }
    updateLabel();
  }, 1000);
}

function bindEvents() {
  const brandHome = #brandHome;
  brandHome.addEventListener('click', closeStory);
  brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      closeStory();
    }
  });
  #btnBackLibrary.addEventListener('click', closeStory);

  #btnRandomStory.addEventListener('click', () => {
    const pick = BEDTIME_STORIES[Math.floor(Math.random() * BEDTIME_STORIES.length)];
    openStory(pick.id);
  });

  // L?c danh m?c
  ('#categoryFilters .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = typeof btn.dataset.cat === 'string' ? btn.dataset.cat : 'all';
      state.category = CATEGORY_SET.has(cat) ? cat : 'all';
      ('#categoryFilters .filter-chip').forEach((b) => b.classList.toggle('active', b.dataset.cat === state.category));
      renderStoriesGrid();
    });
  });

  // ?i?u khi?n trong Reader
  #btnPrevPage.addEventListener('click', () => {
    if (!state.currentStory || state.pageIndex === 0) return;
    clearAutoPlayTimer();
    audioEngine.stopSpeech();
    state.autoPlay = false;
    state.pageIndex -= 1;
    renderReader();
  });

  #btnNextPage.addEventListener('click', () => {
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

  #btnToggleFav.addEventListener('click', () => {
    if (!state.currentStory) return;
    const id = state.currentStory.id;
    const idx = state.progress.favoriteIds.indexOf(id);
    if (idx >= 0) {
      state.progress.favoriteIds.splice(idx, 1);
      showToast('?? b? kh?i m?c y?u th?ch');
    } else {
      state.progress.favoriteIds.push(id);
      showToast('?? ?? l?u v?o truy?n y?u th?ch!');
    }
    saveProgress();
    updateStatsUI();
    renderReader();
  });

  #btnSpeakToggle.addEventListener('click', () => {
    if (audioEngine.isSpeaking) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.stopSpeech();
      updateSpeakButtons();
    } else if (audioEngine.isSpeechPending) {
      return;
    } else {
      speakCurrentPage();
    }
  });

  #btnAutoPlay.addEventListener('click', () => {
    if (state.autoPlay) {
      clearAutoPlayTimer();
      state.autoPlay = false;
      audioEngine.stopSpeech();
      updateSpeakButtons();
    } else {
      clearAutoPlayTimer();
      state.autoPlay = true;
      speakCurrentPage();
    }
  });

  ('.speed-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.dataset.rate);
      const safeRate = Number.isFinite(rate) ? Math.max(0.75, Math.min(1.25, rate)) : 0.85;
      audioEngine.setSpeechRate(safeRate);
      ('.speed-chip').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(?? ch?nh gi?ng ??c: );
    });
  });

  // Ch? ?? ??n ng?
  #btnDimMode.addEventListener('click', () => {
    state.dimMode = !state.dimMode;
    document.body.classList.toggle('dim-active', state.dimMode);
    #btnDimMode.setAttribute('aria-pressed', String(state.dimMode));
    showToast(state.dimMode ? '??? ?? b?t ch? ?? ??n Ng? d?u m?t' : '?? t?t ch? ?? ??n Ng?');
  });

  // B?t nhanh nh?c ru
  #btnLullabyQuick.addEventListener('click', () => {
    if (audioEngine.currentSound === 'none') {
      audioEngine.playAmbient('lullaby');
      showToast('?? ?ang ph?t H?p Nh?c Ru Ng?');
    } else {
      audioEngine.stopAmbient();
      showToast('?? ?? t?t nh?c ru');
    }
    updateAmbientUI();
  });

  // Modal ?m thanh & h?n gi?
  #btnOpenAmbient.addEventListener('click', () => {
    #ambientModal.hidden = false;
  });
  #btnCloseAmbient.addEventListener('click', () => {
    #ambientModal.hidden = true;
  });
  #ambientModal.addEventListener('click', (e) => {
    if (e.target === #ambientModal) #ambientModal.hidden = true;
  });

  ('#soundOptions .sound-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sound = typeof btn.dataset.sound === 'string' ? btn.dataset.sound : 'none';
      audioEngine.playAmbient(sanitizeAmbient(sound, 'none'));
      updateAmbientUI();
    });
  });

  #volumeSlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    const safeVal = Number.isFinite(val) ? Math.max(5, Math.min(100, val)) : 40;
    #volumeVal.textContent = ${safeVal}%;
    audioEngine.setVolume(safeVal / 100);
  });

  ('#timerOptions .timer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const min = Number(btn.dataset.min);
      startSleepTimer(Number.isFinite(min) ? min : 0);
    });
  });
}

// Kh?i ??ng
createStarfield();
updateStatsUI();
renderStoriesGrid();
bindEvents();
