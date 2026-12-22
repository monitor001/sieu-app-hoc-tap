import { NOTES, GUIDED_SONGS, FOLK_RHYMES, YOGA_POSES } from './data.js?v=6';

const STORAGE_KEY = 'am-nhac-van-dong-v1';
const LEGACY_KEYS = ['am-nhac-van-dong-v1', 'am-nhac-van-dong'];
const SCHEMA_VERSION = 2;
const VALID_DONE_IDS = new Set([...FOLK_RHYMES, ...YOGA_POSES].map((x) => x.id));
const VALID_SONG_IDS = new Set(GUIDED_SONGS.filter((s) => s.notes.length > 0).map((s) => s.id));
const SONG_TOTAL = GUIDED_SONGS.filter((s) => s.notes.length > 0).length;
const RHYME_TOTAL = FOLK_RHYMES.length;
const YOGA_TOTAL = YOGA_POSES.length;
const DONE_TOTAL = RHYME_TOTAL + YOGA_TOTAL;
const NOTE_BY_ID = new Map(NOTES.map((n) => [n.id, n]));
const SONG_BY_ID = new Map(GUIDED_SONGS.map((s) => [s.id, s]));
const RHYME_BY_ID = new Map(FOLK_RHYMES.map((r) => [r.id, r]));
const YOGA_BY_ID = new Map(YOGA_POSES.map((y) => [y.id, y]));
const ALLOWED_TABS = new Set(['piano', 'rhymes', 'yoga']);
const ALLOWED_TIMBRES = new Set(['triangle', 'sine', 'square']);
const ALLOWED_RHYME_RATES = new Set([0.65, 0.75, 0.9, 1.0]);
const AUDIO_KEYS = new Set([
  ...FOLK_RHYMES.map((r) => `rhyme-${r.id}`),
  ...YOGA_POSES.map((y) => `yoga-${y.id}`),
]);
const AUDIO_KEY_RE = /^(?:rhyme|yoga)-[a-z0-9-]+$/;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isSafeAudioKey(key) {
  return typeof key === 'string' && AUDIO_KEY_RE.test(key) && AUDIO_KEYS.has(key);
}

function resolveAudioSrc(key) {
  if (!isSafeAudioKey(key)) return null;
  return `./assets/audio/${encodeURIComponent(key)}.mp3?v=6`;
}

function normalizeTimbre(value) {
  return ALLOWED_TIMBRES.has(value) ? value : 'triangle';
}

function normalizeRhymeRate(value) {
  const n = Number(value);
  return ALLOWED_RHYME_RATES.has(n) ? n : 0.75;
}

function normalizeSongId(value) {
  return typeof value === 'string' && VALID_SONG_IDS.has(value) ? value : 'star';
}

function normalizeTab(value) {
  return ALLOWED_TABS.has(value) ? value : 'piano';
}

function setNowPlaying(text, playing = false) {
  const el = $('#nowPlaying');
  const label = $('#nowPlayingText');
  if (label) label.textContent = text;
  if (el) el.classList.toggle('is-playing', !!playing);
}


let audioCtx = null;
let masterGain = null;
let voiceEl = null;
let voiceToken = 0;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function effectiveVolume() {
  return state.muted ? 0 : clamp(state.volume, 0, 1);
}

function syncAudioVolume() {
  const vol = effectiveVolume();
  if (masterGain) masterGain.gain.value = vol;
  if (voiceEl) {
    try { voiceEl.volume = vol; } catch { /* ignore */ }
  }
}

function ensureCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && !masterGain) {
    masterGain = audioCtx.createGain();
    masterGain.gain.value = effectiveVolume();
    masterGain.connect(audioCtx.destination);
  }
  if (masterGain) masterGain.gain.value = effectiveVolume();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playNote(freq, timbre = 'triangle') {
  const ctx = ensureCtx();
  if (!ctx || !masterGain) return;
  const vol = effectiveVolume();
  if (vol <= 0) return;
  const safeTimbre = normalizeTimbre(timbre);
  const safeFreq = Number(freq);
  if (!Number.isFinite(safeFreq) || safeFreq <= 0 || safeFreq > 5000) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = safeTimbre;
  osc.frequency.value = safeFreq;
  const peak = (timbre === 'square' ? 0.14 : 0.35) * vol;
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.68);
}

function playDrum(kind) {
  const ctx = ensureCtx();
  if (!ctx || !masterGain) return;
  const now = ctx.currentTime;
  const vol = effectiveVolume();
  if (vol <= 0) return;
  if (kind === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
    g.gain.setValueAtTime(0.5 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.24);
  } else if (kind === 'bell') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 1046.5;
    g.gain.setValueAtTime(0.28 * vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.72);
  } else {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i += 1) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = kind === 'clap' ? 1400 : 3200;
    const g = ctx.createGain();
    g.gain.value = 0.35 * vol;
    src.connect(f); f.connect(g); g.connect(masterGain);
    src.start(now);
  }
}

function stopVoice() {
  voiceToken += 1;
  if (voiceEl) {
    voiceEl.onended = null;
    voiceEl.onerror = null;
    try { voiceEl.pause(); voiceEl.currentTime = 0; } catch { /* ignore */ }
    voiceEl = null;
  }
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  if (!state.autoPlaying) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
}

function speakAudio(key, fallbackText, onEnd, rate = 1.0) {
  stopVoice();
  const token = voiceToken;
  const safeRate = normalizeRhymeRate(rate);
  const vol = effectiveVolume();
  setNowPlaying('Đang phát lời đọc...', true);
  let fellBack = false;
  const fallback = () => {
    if (fellBack || token !== voiceToken) return;
    fellBack = true;
    if (!('speechSynthesis' in window) || vol <= 0) {
      if (token === voiceToken) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
      return;
    }
    const u = new SpeechSynthesisUtterance(String(fallbackText || ''));
    u.lang = 'vi-VN';
    u.rate = safeRate;
    u.volume = vol;
    u.onend = () => {
      if (token !== voiceToken) return;
      setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
      if (onEnd) onEnd();
    };
    u.onerror = () => {
      if (token === voiceToken) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
    };
    window.speechSynthesis.speak(u);
  };
  if (vol <= 0) {
    setNowPlaying('Đang tắt âm (mute).', false);
    setTimeout(() => {
      if (token !== voiceToken) return;
      setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
      if (onEnd) onEnd();
    }, 250);
    return;
  }
  const src = resolveAudioSrc(key);
  if (!src) {
    fallback();
    return;
  }
  const el = new Audio(src);
  el.defaultPlaybackRate = safeRate;
  el.playbackRate = safeRate;
  el.volume = vol;
  if ('preservesPitch' in el) el.preservesPitch = true;
  voiceEl = el;
  el.onended = () => {
    if (token !== voiceToken) return;
    voiceEl = null;
    setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
    if (onEnd) onEnd();
  };
  el.onerror = () => {
    if (token !== voiceToken) return;
    voiceEl = null;
    fallback();
  };
  el.play().catch((err) => {
    if (token !== voiceToken || err?.name === 'AbortError') return;
    voiceEl = null;
    fallback();
  });
}

function loadPersisted() {
  const defaults = {
    completedIds: [],
    practicedSongIds: [],
    settings: { tab: 'piano', rhymeRate: 0.75, volume: 0.8, songId: 'star', timbre: 'triangle' },
    lastPlayed: null,
  };
  for (const key of LEGACY_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') continue;
      if (Number(p.schemaVersion) >= 2) {
        const settings = p.settings && typeof p.settings === 'object' ? p.settings : {};
        return {
          completedIds: Array.isArray(p.completedIds) ? [...new Set(p.completedIds.filter((id) => VALID_DONE_IDS.has(id)))] : [],
          practicedSongIds: Array.isArray(p.practicedSongIds) ? [...new Set(p.practicedSongIds.filter((id) => VALID_SONG_IDS.has(id)))] : [],
          settings: {
            tab: ['piano', 'rhymes', 'yoga'].includes(settings.tab) ? settings.tab : defaults.settings.tab,
            rhymeRate: [0.65, 0.75, 0.9, 1.0].includes(Number(settings.rhymeRate)) ? Number(settings.rhymeRate) : defaults.settings.rhymeRate,
            volume: Number.isFinite(Number(settings.volume)) ? clamp(Number(settings.volume), 0, 1) : defaults.settings.volume,
            songId: GUIDED_SONGS.some((s) => s.id === settings.songId) ? settings.songId : defaults.settings.songId,
            timbre: ['triangle', 'sine', 'square'].includes(settings.timbre) ? settings.timbre : defaults.settings.timbre,
          },
          lastPlayed: p.lastPlayed && typeof p.lastPlayed === 'object' && typeof p.lastPlayed.kind === 'string' ? p.lastPlayed : null,
        };
      }
      if (Array.isArray(p.completedIds)) {
        return {
          ...defaults,
          completedIds: [...new Set(p.completedIds.filter((id) => VALID_DONE_IDS.has(id)))],
        };
      }
    } catch { /* try next */ }
  }
  return defaults;
}

const persisted = loadPersisted();

const state = {
  tab: persisted.settings.tab,
  songId: persisted.settings.songId,
  songStep: 0,
  timbre: persisted.settings.timbre,
  rhymeRate: persisted.settings.rhymeRate,
  volume: persisted.settings.volume,
  muted: false,
  autoPlaying: false,
  autoPlayTimer: null,
  activeYoga: null,
  yogaSec: 15,
  yogaInterval: null,
  doneIds: persisted.completedIds,
  practicedSongIds: persisted.practicedSongIds,
  lastPlayed: persisted.lastPlayed,
};

function getProgressCounts() {
  const rhymeDone = state.doneIds.filter((id) => FOLK_RHYMES.some((r) => r.id === id)).length;
  const yogaDone = state.doneIds.filter((id) => YOGA_POSES.some((y) => y.id === id)).length;
  const songDone = state.practicedSongIds.filter((id) => VALID_SONG_IDS.has(id)).length;
  return {
    rhymeDone,
    yogaDone,
    songDone,
    songTotal: SONG_TOTAL,
    done: rhymeDone + yogaDone,
    total: DONE_TOTAL,
  };
}

function buildProgressPayload() {
  const c = getProgressCounts();
  return {
    appId: 'am-nhac-van-dong',
    schemaVersion: SCHEMA_VERSION,
    done: c.done,
    total: c.total,
    counts: {
      pianoSongs: { done: c.songDone, total: c.songTotal },
      rhymes: { done: c.rhymeDone, total: RHYME_TOTAL },
      yoga: { done: c.yogaDone, total: YOGA_TOTAL },
    },
    lastPlayed: state.lastPlayed,
    resume: {
      tab: state.tab,
      rhythmRate: state.rhymeRate,
      volume: state.volume,
      songId: state.songId,
      timbre: state.timbre,
    },
  };
}

function emitProgress() {
  const payload = buildProgressPayload();
  window.__sieuAppProgress = payload;
  try { window.parent?.postMessage({ type: 'sieu-app-progress', ...payload }, '*'); } catch { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent('sieu-app-progress', { detail: payload })); } catch { /* ignore */ }
  return payload;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      completedIds: state.doneIds,
      practicedSongIds: state.practicedSongIds,
      settings: {
        tab: state.tab,
        rhymeRate: state.rhymeRate,
        volume: state.volume,
        songId: state.songId,
        timbre: state.timbre,
      },
      lastPlayed: state.lastPlayed,
    }));
  } catch { /* ignore */ }
}

function touchLastPlayed(kind, id) {
  state.lastPlayed = { kind, id, at: Date.now() };
  saveState();
  emitProgress();
}

function stopSongAutoPlay() {
  const wasPlaying = state.autoPlaying;
  state.autoPlaying = false;
  if (state.autoPlayTimer) {
    clearTimeout(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
  const btn = $('#btnAutoPlaySong');
  if (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '▶️ Tự chơi bài này';
  }
  if (wasPlaying) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
}

function startSongAutoPlay() {
  stopSongAutoPlay();
  let song = GUIDED_SONGS.find((s) => s.id === state.songId);
  if (!song || !song.notes.length) {
    state.songId = 'star';
    song = GUIDED_SONGS.find((s) => s.id === 'star');
  }
  state.autoPlaying = true;
  state.songStep = 0;
  touchLastPlayed('song', song.id);
  const btn = $('#btnAutoPlaySong');
  if (btn) {
    btn.setAttribute('aria-pressed', 'true');
    btn.textContent = '⏹️ Dừng tự chơi';
  }
  setNowPlaying(`Đang tự chơi: ${song.name}`, true);

  const stepPlay = () => {
    if (!state.autoPlaying) return;
    if (state.songStep >= song.notes.length) {
      stopSongAutoPlay();
      markSongPracticed(song.id);
      state.songStep = 0;
      updatePianoUI();
      setNowPlaying(`Đã chơi xong: ${song.name}.`, false);
      showToast(`🎵 Đã tự chơi xong bài ${song.name}!`);
      return;
    }
    const noteId = song.notes[state.songStep];
    const note = NOTES.find((n) => n.id === noteId);
    updatePianoUI();
    if (note) {
      playNote(note.freq, state.timbre);
      setNowPlaying(`Đang tự chơi: ${song.name} (nốt ${note.label})`, true);
      const keyEl = $(`.xylo-key[data-note="${note.id}"]`);
      if (keyEl) {
        keyEl.classList.add('hit');
        setTimeout(() => keyEl.classList.remove('hit'), 180);
      }
    }
    state.songStep += 1;
    state.autoPlayTimer = setTimeout(stepPlay, song.tempo || 420);
  };

  stepPlay();
}

function markDone(id) {
  if (!VALID_DONE_IDS.has(id)) return;
  if (!state.doneIds.includes(id)) {
    state.doneIds.push(id);
  }
  saveState();
  updateTopProgress();
  emitProgress();
}

function markSongPracticed(songId) {
  if (!VALID_SONG_IDS.has(songId)) return;
  if (!state.practicedSongIds.includes(songId)) {
    state.practicedSongIds.push(songId);
  }
  state.lastPlayed = { kind: 'song', id: songId, at: Date.now() };
  saveState();
  updateTopProgress();
  emitProgress();
}

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { t.hidden = true; }, 2200);
}

function updateTopProgress() {
  const c = getProgressCounts();
  const el = $('#topProgress');
  el.textContent = `🎹${c.songDone}/${c.songTotal} · Đồng dao ${c.rhymeDone}/${RHYME_TOTAL} · Yoga ${c.yogaDone}/${YOGA_TOTAL}`;
  el.title = `Đàn đã luyện: ${c.songDone}/${c.songTotal}. Đồng dao: ${c.rhymeDone}/${RHYME_TOTAL}. Yoga: ${c.yogaDone}/${YOGA_TOTAL}. Tổng hoàn thành (đồng dao+yoga): ${c.done}/${c.total}.`;
  el.setAttribute('aria-label', el.title);
}

function updatePianoUI() {
  $$('.song-chip', $('#songPicks')).forEach((btn) => {
    const on = btn.dataset.song === state.songId;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });

  const activeSong = GUIDED_SONGS.find((s) => s.id === state.songId);
  const expectedNote = activeSong?.notes?.[state.songStep] || null;
  if (state.autoPlaying && activeSong?.notes?.length) {
    $('#pianoGuide').textContent = `🎵 Đang tự chơi: ${activeSong.name} - Nốt ${Math.min(state.songStep + 1, activeSong.notes.length)}/${activeSong.notes.length}`;
  } else {
    $('#pianoGuide').textContent = expectedNote
      ? `✨ Chạm phím đang phát sáng (${NOTES.find((n) => n.id === expectedNote)?.label}) - Bước ${state.songStep + 1}/${activeSong.notes.length}`
      : '✨ Chạm phím bất kỳ để tạo giai điệu vui tai!';
  }

  $$('.xylo-key', $('#xylophone')).forEach((btn) => {
    const isHint = expectedNote === btn.dataset.note;
    btn.classList.toggle('hint', isHint);
    btn.setAttribute('aria-pressed', String(isHint));
  });
}

function renderPiano() {
  $('#songPicks').innerHTML = GUIDED_SONGS.map((s) =>
    `<button class="song-chip" data-song="${s.id}" type="button" aria-pressed="${String(s.id === state.songId)}">${s.name}</button>`
  ).join('');

  $$('.song-chip', $('#songPicks')).forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSongAutoPlay();
      state.songId = btn.dataset.song;
      state.songStep = 0;
      touchLastPlayed('song', state.songId);
      updatePianoUI();
    });
  });

  $('#xylophone').innerHTML = NOTES.map((n) => `
    <button class="xylo-key" data-note="${n.id}" aria-label="Nốt ${n.label}" aria-pressed="false" style="background:${n.color};height:${n.h}px${n.ink ? `;color:${n.ink}` : ''}" type="button">
      <span aria-hidden="true">${n.label}</span>
    </button>
  `).join('');

  $$('.xylo-key', $('#xylophone')).forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.autoPlaying) stopSongAutoPlay();
      const note = NOTES.find((n) => n.id === btn.dataset.note);
      if (!note) return;
      playNote(note.freq, state.timbre);
      setNowPlaying(`Đang phát: nốt ${note.label}`, true);
      setTimeout(() => { if (!state.autoPlaying && !voiceEl) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false); }, 700);
      btn.classList.add('hit');
      setTimeout(() => btn.classList.remove('hit'), 130);
      const activeSong = GUIDED_SONGS.find((s) => s.id === state.songId);
      const expectedNote = activeSong?.notes?.[state.songStep] || null;
      touchLastPlayed('song', state.songId);
      if (expectedNote && note.id === expectedNote) {
        state.songStep += 1;
        if (state.songStep >= activeSong.notes.length) {
          state.songStep = 0;
          markSongPracticed(activeSong.id);
          showToast(`🎉 Hoan hô! Bé đánh xong bài ${activeSong.name}!`);
        }
      }
      updatePianoUI();
    });
  });

  updatePianoUI();
}

function renderRhymes() {
  $('#rhymeGrid').innerHTML = FOLK_RHYMES.map((r) => `
    <article class="rhyme-card ${state.doneIds.includes(r.id) ? 'done' : ''}">
      <div class="rhyme-head">
        <span class="rhyme-title">${r.emoji} ${r.title}</span>
        <span aria-hidden="true">${state.doneIds.includes(r.id) ? '⭐' : ''}</span>
      </div>
      <div class="rhyme-lines">${r.lines}</div>
      <p class="rhyme-tip">💡 ${r.tip}</p>
      <div class="rhyme-actions">
        <button class="btn-main" data-speak-rhyme="${r.id}" type="button" aria-label="Nghe đọc đồng dao ${r.title}">🔊 Nghe đọc đồng dao</button>
        <button class="btn-green" data-clap="${r.id}" type="button" aria-label="Gõ nhịp cho ${r.title}">👏 Gõ nhịp</button>
      </div>
    </article>
  `).join('');

  $$('[data-speak-rhyme]', $('#rhymeGrid')).forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = FOLK_RHYMES.find((x) => x.id === btn.dataset.speakRhyme);
      if (!r) return;
      touchLastPlayed('rhyme', r.id);
      speakAudio(`rhyme-${r.id}`, `${r.title}. ${r.lines.replace(/\n/g, ', ')}`, () => {
        markDone(r.id);
        touchLastPlayed('rhyme', r.id);
        renderRhymes();
        showToast(`⭐ Bé vừa nghe xong bài ${r.title}!`);
      }, state.rhymeRate);
    });
  });

  $$('[data-clap]', $('#rhymeGrid')).forEach((btn) => {
    btn.addEventListener('click', () => {
      playDrum('clap');
      setNowPlaying('Đang phát: vỗ tay theo nhịp', true);
      setTimeout(() => { if (!state.autoPlaying && !voiceEl) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false); }, 500);
    });
  });
}

function renderYogaGrid() {
  $('#yogaGrid').innerHTML = YOGA_POSES.map((y) => `
    <article class="yoga-card ${state.doneIds.includes(y.id) ? 'done' : ''}" data-yoga="${y.id}" role="button" tabindex="0">
      <div class="yoga-emoji">${y.emoji}</div>
      <h3>${y.title}</h3>
      <p style="color:var(--muted);font-size:0.9rem;">${y.short}</p>
      <div style="font-weight:800;color:#15803d;">${state.doneIds.includes(y.id) ? '⭐ Đã tập xong' : 'Chạm để tập cùng bé →'}</div>
    </article>
  `).join('');

  $$('.yoga-card', $('#yogaGrid')).forEach((card) => {
    card.addEventListener('click', () => openYoga(card.dataset.yoga));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openYoga(card.dataset.yoga);
      }
    });
  });
}

function openYoga(id) {
  const pose = YOGA_BY_ID.get(id);
  if (!pose) return;
  clearInterval(state.yogaInterval);
  stopVoice();
  state.activeYoga = pose;
  state.yogaSec = 15;
  $('#yogaStage').hidden = false;
  $('#yogaTitle').textContent = `${pose.emoji} ${pose.title}`;
  $('#yogaVisual').textContent = pose.emoji;
  $('#yogaGuide').textContent = pose.guide;
  $('#yogaTimer').textContent = '15s';
  touchLastPlayed('yoga', pose.id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyResumeUI() {
  $$('.tab-btn').forEach((b) => {
    const on = b.dataset.tab === state.tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
  });
  $('#panelPiano').hidden = state.tab !== 'piano';
  $('#panelRhymes').hidden = state.tab !== 'rhymes';
  $('#panelYoga').hidden = state.tab !== 'yoga';

  const inst = $('#instrumentSelect');
  if (inst) inst.value = state.timbre;
  const vol = $('#volumeRange');
  if (vol) vol.value = String(Math.round(clamp(state.volume, 0, 1) * 100));
  const muteBtn = $('#btnMute');
  if (muteBtn) {
    muteBtn.setAttribute('aria-pressed', String(state.muted));
    muteBtn.textContent = state.muted ? '🔇 Đã tắt âm' : '🔊 Âm thanh';
    muteBtn.setAttribute('aria-label', state.muted ? 'Bật âm thanh' : 'Tắt âm thanh');
  }

  $$('[data-rhyme-rate]').forEach((b) => {
    const on = Number(b.dataset.rhymeRate) === state.rhymeRate;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // Offline registration failure is non-blocking; app still works online.
    });
  });
}

function activateTab(tabId, { focusTab = false } = {}) {
  stopVoice();
  stopSongAutoPlay();
  updatePianoUI();
  clearInterval(state.yogaInterval);
  state.tab = normalizeTab(tabId);
  const tabs = $$('.tab-btn');
  tabs.forEach((b) => {
    const on = b.dataset.tab === state.tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
    if (on && focusTab) b.focus();
  });
  $('#panelPiano').hidden = state.tab !== 'piano';
  $('#panelRhymes').hidden = state.tab !== 'rhymes';
  $('#panelYoga').hidden = state.tab !== 'yoga';
  saveState();
  emitProgress();
}

function bindEvents() {
  const tabs = $$('.tab-btn');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      const currentIndex = tabs.indexOf(btn);
      if (currentIndex < 0) return;
      let nextIndex = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIndex = 0;
      else if (e.key === 'End') nextIndex = tabs.length - 1;
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateTab(btn.dataset.tab);
        return;
      }
      if (nextIndex === null) return;
      e.preventDefault();
      activateTab(tabs[nextIndex].dataset.tab, { focusTab: true });
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSongAutoPlay();
      stopVoice();
      clearInterval(state.yogaInterval);
      updatePianoUI();
    }
  });
  window.addEventListener('pagehide', () => {
    stopSongAutoPlay();
    stopVoice();
    clearInterval(state.yogaInterval);
  });

  $('#btnAutoPlaySong').addEventListener('click', () => {
    if (state.autoPlaying) {
      stopSongAutoPlay();
      updatePianoUI();
    } else {
      startSongAutoPlay();
    }
  });

  $('#instrumentSelect').addEventListener('change', (e) => {
    state.timbre = normalizeTimbre(e.target.value);
    const selected = e.target.options[e.target.selectedIndex];
    saveState();
    emitProgress();
    showToast(selected ? `🎶 Đã đổi nhạc cụ: ${selected.text}` : '🎶 Đã đổi nhạc cụ.');
  });

  const muteBtn = $('#btnMute');
  const volumeRange = $('#volumeRange');
  if (volumeRange) {
    volumeRange.value = String(Math.round(clamp(state.volume, 0, 1) * 100));
    volumeRange.addEventListener('input', (e) => {
      const v = clamp(Number(e.target.value) / 100, 0, 1);
      state.volume = v;
      if (v > 0) state.muted = false;
      syncAudioVolume();
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', String(state.muted));
        muteBtn.textContent = state.muted ? '🔇 Đã tắt âm' : '🔊 Âm thanh';
        muteBtn.setAttribute('aria-label', state.muted ? 'Bật âm thanh' : 'Tắt âm thanh');
      }
      saveState();
      emitProgress();
    });
  }
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      state.muted = !state.muted;
      syncAudioVolume();
      muteBtn.setAttribute('aria-pressed', String(state.muted));
      muteBtn.textContent = state.muted ? '🔇 Đã tắt âm' : '🔊 Âm thanh';
      muteBtn.setAttribute('aria-label', state.muted ? 'Bật âm thanh' : 'Tắt âm thanh');
      if (state.muted) {
        stopVoice();
        setNowPlaying('Đang tắt âm (mute).', false);
      } else {
        showToast('🔊 Đã bật âm thanh');
      }
      saveState();
      emitProgress();
    });
  }

  $$('[data-rhyme-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.rhymeRate = normalizeRhymeRate(btn.dataset.rhymeRate);
      $$('[data-rhyme-rate]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (voiceEl) {
        voiceEl.playbackRate = state.rhymeRate;
        try { voiceEl.defaultPlaybackRate = state.rhymeRate; } catch { /* ignore */ }
      }
      saveState();
      emitProgress();
      showToast(`🐢 Tốc độ đồng dao: ${state.rhymeRate}x`);
    });
  });

  $$('.drum-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playDrum(btn.dataset.drum);
      const names = { kick: 'trống cái', shaker: 'lục lạc', bell: 'chuông leng keng', clap: 'vỗ tay nhịp' };
      setNowPlaying(`Đang phát: ${names[btn.dataset.drum] || 'nhạc cụ'}`, true);
      setTimeout(() => { if (!state.autoPlaying && !voiceEl) setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false); }, 500);
    });
  });

  $('#btnCloseYoga').addEventListener('click', () => {
    clearInterval(state.yogaInterval);
    stopVoice();
    $('#yogaStage').hidden = true;
    setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
  });

  $('#btnSpeakYoga').addEventListener('click', () => {
    if (!state.activeYoga) return;
    touchLastPlayed('yoga', state.activeYoga.id);
    speakAudio(`yoga-${state.activeYoga.id}`, `${state.activeYoga.title}. ${state.activeYoga.guide}`);
  });

  $('#btnStartYogaTimer').addEventListener('click', () => {
    if (!state.activeYoga) return;
    clearInterval(state.yogaInterval);
    state.yogaSec = 15;
    $('#yogaTimer').textContent = '15s';
    touchLastPlayed('yoga', state.activeYoga.id);
    speakAudio(`yoga-${state.activeYoga.id}`, `${state.activeYoga.title}. ${state.activeYoga.guide}`);
    state.yogaInterval = setInterval(() => {
      state.yogaSec -= 1;
      $('#yogaTimer').textContent = `${state.yogaSec}s`;
      if (state.yogaSec <= 0) {
        clearInterval(state.yogaInterval);
        playDrum('bell');
        markDone(state.activeYoga.id);
        touchLastPlayed('yoga', state.activeYoga.id);
        renderYogaGrid();
        showToast(`🎉 Hoan hô! Bé tập xong bài ${state.activeYoga.title}!`);
      }
    }, 1000);
  });
}

updateTopProgress();
renderPiano();
renderRhymes();
renderYogaGrid();
bindEvents();
applyResumeUI();
setNowPlaying('Đang yên: chạm một phím để nghe nhạc.', false);
syncAudioVolume();
saveState();
emitProgress();
registerServiceWorker();

