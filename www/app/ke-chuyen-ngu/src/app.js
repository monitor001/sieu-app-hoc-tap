import { BEDTIME_STORIES, renderStoryIllustration } from './stories.js';
import { audioEngine } from './audio.js';

const STORAGE_KEY = 'ke-chuyen-truoc-khi-ngu-v1';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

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

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedStoryIds: [], favoriteIds: [], lastStoryId: null };
    const parsed = JSON.parse(raw);
    return {
      completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
      lastStoryId: typeof parsed.lastStoryId === 'string' ? parsed.lastStoryId : null,
    };
  } catch {
    return { completedStoryIds: [], favoriteIds: [], lastStoryId: null };
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch { /* ignore */ }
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
        <article class="story-card" data-story-id="${story.id}" tabindex="0" role="button" aria-label="??c truy?n ${story.title}">
          <div class="story-cover">
            ${renderStoryIllustration(story, 0, 'card')}
            <div class="card-badges">
              <span class="badge-pill">${story.emoji} ${story.duration}</span>
              ${isDone ? '<span class="badge-pill badge-done">? ?? nghe</span>' : ''}
            </div>
          </div>
          <div class="story-body">
            <h3 class="story-title">${story.title}</h3>
            <p class="story-summary">${story.summary}</p>
            <div class="story-footer">
              <span>${story.categoryLabel} ? ${story.age}</span>
              <span>${isFav ? '??' : '??'}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  $$('.story-card', grid).forEach((card) => {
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

function openStory(storyId) {
  const story = BEDTIME_STORIES.find((s) => s.id === storyId);
  if (!story) return;

  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.currentStory = story;
  state.pageIndex = 0;
  state.autoPlay = false;
  state.progress.lastStoryId = story.id;
  saveProgress();

  $('#libraryView').hidden = true;
  $('#readerView').hidden = false;
  scrollToTop();
  renderReader();
}

function closeStory() {
  clearAutoPlayTimer();
  audioEngine.stopSpeech();
  state.autoPlay = false;
  state.currentStory = null;
  $('#readerView').hidden = true;
  $('#libraryView').hidden = false;
  updateStatsUI();
  renderStoriesGrid();
}

function markStoryCompleted(storyId) {
  if (!state.progress.completedStoryIds.includes(storyId)) {
    state.progress.completedStoryIds.push(storyId);
    saveProgress();
    updateStatsUI();
    showToast('? B? ?? nh?n ???c 1 Ng?i Sao Ng? Ngon!');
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

  const totalPages = story.pages.length;
  const idx = state.pageIndex;
  const isLast = idx === totalPages - 1;
  const isFav = state.progress.favoriteIds.includes(story.id);

  $('#readerCat').textContent = `${story.emoji} ${story.categoryLabel}`;
  $('#readerDuration').textContent = `${story.duration} ? ${story.age}`;
  $('#btnToggleFav').textContent = isFav ? '??' : '??';
  $('#readerTitle').textContent = story.title;
  $('#readerSubtitle').textContent = story.subtitle;
  $('#readerIllustration').innerHTML = renderStoryIllustration(story, idx, 'stage');
  $('#pageLabel').textContent = `Trang ${idx + 1} / ${totalPages}`;
  $('#readerText').textContent = story.pages[idx];

  $('#pageDots').innerHTML = story.pages
    .map((_, i) => `<span class="page-dot ${i === idx ? 'active' : ''}"></span>`)
    .join('');

  $('#whisperBox').hidden = !isLast;
  if (isLast) {
    $('#whisperPrompt').textContent = story.whisper;
    $('#goodnightWish').textContent = story.goodnight;
    markStoryCompleted(story.id);
  }

  $('#btnPrevPage').disabled = idx === 0;
  $('#btnNextPage').textContent = isLast ? '?? Ho?n th?nh' : 'Trang sau ?';
  updateSpeakButtons();
}

function speakCurrentPage() {
  clearAutoPlayTimer();
  const story = state.currentStory;
  if (!story) return;
  const isLast = state.pageIndex === story.pages.length - 1;
  const text = isLast
    ? `${story.pages[state.pageIndex]} ${story.goodnight}`
    : story.pages[state.pageIndex];

  const audioKey = `${story.id}-p${state.pageIndex}`;
  const ok = audioEngine.speak(text, {
    audioKey,
    onStart: () => {
      updateSpeakButtons();
    },
    onPause: () => updateSpeakButtons(),
    onResume: () => updateSpeakButtons(),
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
  $('#btnLullabyQuick').setAttribute('aria-pressed', String(active));
  $$('#soundOptions .sound-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sound === audioEngine.currentSound);
  });
}

function startSleepTimer(minutes) {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
  state.timerSec = minutes * 60;

  $$('#timerOptions .timer-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.min) === minutes);
  });

  if (minutes === 0) {
    $('#timerStatus').textContent = 'Ch?a b?t h?n gi? t?t. Nh?c v? gi?ng ??c s? ti?p t?c cho ??n khi ph? huynh t?t.';
    return;
  }

  const updateLabel = () => {
    const m = Math.floor(state.timerSec / 60);
    const s = state.timerSec % 60;
    $('#timerStatus').textContent = `? T? ??ng t?t nh?c & gi?ng ??c sau ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  updateLabel();
  showToast(`?? ?? h?n gi? t?t sau ${minutes} ph?t`);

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
      $('#timerStatus').textContent = '?? ?? h?t gi? h?n. Nh?c v? gi?ng ??c ?? t?t ?m ?? b? ng? ngon.';
      showToast('?? H?t gi? h?n. Ch?c b? ng? th?t ngon!');
      return;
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
      audioEngine.setSpeechRate(Number(btn.dataset.rate) || 0.85);
      $$('.speed-chip').forEach((b) => b.classList.toggle('active', b === btn));
      showToast(`?? ch?nh t?c ?? ??c: ${btn.textContent.trim()}`);
    });
  });

  // Ch? ?? ??n ng?
  $('#btnDimMode').addEventListener('click', () => {
    state.dimMode = !state.dimMode;
    document.body.classList.toggle('dim-active', state.dimMode);
    $('#btnDimMode').setAttribute('aria-pressed', String(state.dimMode));
    showToast(state.dimMode ? '?? ?? b?t ch? ?? ??n Ng? d?u m?t.' : '?? t?t ch? ?? ??n Ng?.');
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
    updateAmbientUI();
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
      audioEngine.playAmbient(btn.dataset.sound);
      updateAmbientUI();
    });
  });

  $('#volumeSlider').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    $('#volumeVal').textContent = `${val}%`;
    audioEngine.setVolume(val / 100);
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
createStarfield();
updateStatsUI();
renderStoriesGrid();
bindEvents();
registerServiceWorker();
