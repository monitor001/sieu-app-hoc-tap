// Đọc tiếng Việt cho tình huống, đáp án và phản hồi.
// Ưu tiên 1: file MP3 tiếng Việt có sẵn (VieNeu-TTS, offline) theo clipKey.
// Ưu tiên 2: Capacitor TextToSpeech (APK Android, vi-VN, rate 0.95, pitch 1.05).

import { AUDIO_CLIPS } from './audio-clips.js';

export const SPEECH_LANG = 'vi-VN';
export const SPEECH_RATE = 0.95;
export const SPEECH_PITCH = 1.05;

// Preload nhẹ: warming cache/runtime cho clip kế tiếp (không chặn UI).
const _preloadedAudio = new Map();
const _preloadInflight = new Set();

export function preloadAudioClip(clipKey, clips = AUDIO_CLIPS) {
  const src = clipKey && clips ? clips[clipKey] : null;
  if (!src || _preloadedAudio.has(src) || _preloadInflight.has(src)) return;
  _preloadInflight.add(src);
  try {
    const a = new Audio();
    a.preload = 'auto';
    a.src = src;
    // Chỉ warm browser/media cache; không play.
    const done = () => {
      _preloadInflight.delete(src);
      _preloadedAudio.set(src, true);
      a.removeEventListener('canplaythrough', done);
      a.removeEventListener('loadeddata', done);
      a.removeEventListener('error', done);
    };
    a.addEventListener('canplaythrough', done, { once: true });
    a.addEventListener('loadeddata', done, { once: true });
    a.addEventListener('error', done, { once: true });
    // load() an toàn với file local/cached; lỗi bị nuốt.
    try { a.load(); } catch { done(); }
  } catch {
    _preloadInflight.delete(src);
  }
}

export function preloadSceneAudio(sceneId, clips = AUDIO_CLIPS) {
  if (!sceneId || !clips) return;
  const keys = [sceneId];
  for (const suffix of ['__ans-safe', '__ans-try-1', '__ans-try-2', '__fb-safe', '__fb-try-1', '__fb-try-2']) {
    keys.push(`${sceneId}${suffix}`);
  }
  for (const key of keys) preloadAudioClip(key, clips);
}

function browserCapacitorTts() {
  return typeof window === 'undefined' ? null : (window.Capacitor?.Plugins?.TextToSpeech ?? null);
}

function isSafeLocalAudioSrc(src) {
  if (typeof src !== 'string' || src.length === 0 || src.length > 240) return false;
  if (src.includes('..') || src.includes('\\') || src.includes(':') || src.startsWith('//')) return false;
  // Chỉ cho phép file MP3 local trong assets/audio
  return /^\.\/assets\/audio\/[a-z0-9][a-z0-9._-]*\.mp3$/i.test(src);
}

function resolveSafeClipSrc(clips, clipKey) {
  if (typeof clipKey !== 'string' || clipKey.length === 0 || clipKey.length > 160) return null;
  if (!clips || typeof clips !== 'object') return null;
  const src = clips[clipKey];
  return isSafeLocalAudioSrc(src) ? src : null;
}

let sharedAudio = null;

function createClipElement(src) {
  if (!isSafeLocalAudioSrc(src)) return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  sharedAudio.src = src;
  return sharedAudio;
}

export function createSpeechController({
  capacitorTts = browserCapacitorTts,
  clips = AUDIO_CLIPS,
  playClip = createClipElement,
  muted = () => false,
} = {}) {
  let currentClip = null;
  let currentCleanup = null;
  let queuedStart = null;
  let queuedPrevious = null;
  let cancelSeq = 0;

  function resolveCapacitorTts() {
    return typeof capacitorTts === 'function' ? capacitorTts() : capacitorTts;
  }

  function clearCurrentListeners() {
    if (currentClip && currentCleanup) {
      try {
        currentClip.removeEventListener?.('ended', currentCleanup);
        currentClip.removeEventListener?.('error', currentCleanup);
      } catch { /* bỏ qua */ }
    }
    currentCleanup = null;
  }

  function clearQueuedClip() {
    if (queuedPrevious && queuedStart) {
      try {
        queuedPrevious.removeEventListener?.('ended', queuedStart);
        queuedPrevious.removeEventListener?.('error', queuedStart);
      } catch { /* bỏ qua */ }
    }
    queuedPrevious = null;
    queuedStart = null;
  }

  function stopClip() {
    clearQueuedClip();
    clearCurrentListeners();
    if (!currentClip) return;
    try {
      currentClip.pause?.();
      if ('currentTime' in currentClip) currentClip.currentTime = 0;
    } catch { /* bỏ qua */ }
    currentClip = null;
  }

  function stopCapacitorTts() {
    try {
      const cap = resolveCapacitorTts();
      if (cap && typeof cap.stop === 'function') {
        Promise.resolve(cap.stop()).catch(() => {});
      }
    } catch { /* bỏ qua */ }
  }

  function speakCapacitorFallback(text, { queue = false } = {}) {
    if (muted()) return null;
    const cap = resolveCapacitorTts();
    if (!cap || typeof cap.speak !== 'function') return null;
    try {
      if (!queue && typeof cap.stop === 'function') {
        Promise.resolve(cap.stop()).catch(() => {});
      }
      const promise = Promise.resolve(
        cap.speak({
          text: String(text),
          lang: SPEECH_LANG,
          rate: SPEECH_RATE,
          pitch: SPEECH_PITCH,
          volume: 1.0,
          category: 'ambient',
        }),
      ).catch(() => {});
      return { mode: 'capacitor', promise };
    } catch {
      return null;
    }
  }

  function playFile(src, text, queue) {
    if (!isSafeLocalAudioSrc(src)) {
      if (!queue) {
        cancelSeq += 1;
        stopClip();
      }
      const fallback = speakCapacitorFallback(text, { queue });
      return fallback ? fallback.mode : false;
    }
    const seq = queue ? cancelSeq : ++cancelSeq;
    const startNow = () => {
      clearQueuedClip();
      clearCurrentListeners();
      if (muted() || seq !== cancelSeq) return;
      try {
        const element = playClip(src);
        if (!element) {
          const fallback = speakCapacitorFallback(text, { queue: false });
          return fallback ? fallback.mode : false;
        }
        currentClip = element;
        const onFinish = () => {
          if (currentClip === element) {
            clearCurrentListeners();
            currentClip = null;
          }
        };
        currentCleanup = onFinish;
        element?.addEventListener?.('ended', onFinish, { once: true });
        element?.addEventListener?.('error', onFinish, { once: true });

        const handlePlayFailure = () => {
          const nextQueued = queuedPrevious === element ? queuedStart : null;
          if (currentClip === element) {
            clearCurrentListeners();
            currentClip = null;
          }
          clearQueuedClip();
          if (muted() || seq !== cancelSeq) return;
          const fallback = speakCapacitorFallback(text, { queue: false });
          if (fallback && nextQueued) {
            fallback.promise.finally(() => {
              if (!muted() && seq === cancelSeq) nextQueued();
            });
          } else if (nextQueued) {
            nextQueued();
          }
        };

        const result = element?.play?.();
        if (result && typeof result.catch === 'function') {
          result.catch(handlePlayFailure);
        }
      } catch {
        const nextQueued = queuedStart;
        clearCurrentListeners();
        clearQueuedClip();
        currentClip = null;
        if (muted() || seq !== cancelSeq) return;
        const fallback = speakCapacitorFallback(text, { queue: false });
        if (fallback && nextQueued) {
          fallback.promise.finally(() => {
            if (!muted() && seq === cancelSeq) nextQueued();
          });
        } else if (nextQueued) {
          nextQueued();
        }
      }
      return 'clip';
    };

    if (queue && currentClip && !currentClip.ended && !currentClip.paused) {
      clearQueuedClip();
      queuedPrevious = currentClip;
      queuedStart = () => startNow();
      currentClip.addEventListener?.('ended', queuedStart, { once: true });
      currentClip.addEventListener?.('error', queuedStart, { once: true });
      return 'clip';
    }

    stopClip();
    stopCapacitorTts();
    startNow();
    return 'clip';
  }

  function speak(text, { clipKey = null, queue = false } = {}) {
    if (!text) return false;
    if (muted()) return false;
    const src = resolveSafeClipSrc(clips, clipKey);
    if (src) return playFile(src, text, queue);
    if (!queue) {
      cancelSeq += 1;
      stopClip();
    }
    const fallback = speakCapacitorFallback(text, { queue });
    return fallback ? fallback.mode : false;
  }

  return {
    speak,
    cancel() {
      cancelSeq += 1;
      stopClip();
      stopCapacitorTts();
    },
    isAvailable() {
      const cap = resolveCapacitorTts();
      if (cap && typeof cap.speak === 'function') return true;
      return Boolean(clips && Object.keys(clips).length > 0);
    },
    hasClip: (clipKey) => Boolean(clipKey && clips && clips[clipKey]),
  };
}
