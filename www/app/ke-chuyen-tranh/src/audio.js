// Âm thanh tương tác (Web Audio API) + Giọng đọc tiếng Việt (VieNeu-TTS MP3 offline + Web Speech API fallback) + Thu âm giọng bé (MediaRecorder)

function sanitizeAudioKey(key) {
  return typeof key === 'string' && /^[a-z0-9._-]+$/i.test(key) ? key : null;
}

function clampRate(value, fallback = 0.95) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0.5, Math.min(1.5, n));
}

function clampText(value, max = 1200) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

class PictureAudioHelper {
  constructor() {
    this.ctx = null;
    this.recorder = null;
    this.chunks = [];
    this.recordings = new Map(); // key: `${storyId}-${frameIdx}` -> blobUrl
    this.voiceEl = null;
    this.recEl = null;
    this.speakSeq = 0;
    this.speechRate = 0.95;
    this.bgMusicOn = false;
    this.bgMutedForRec = false;
    this.bgTimer = null;
    this.bgGain = null;
  }

  toggleBgMusic() {
    if (this.bgMusicOn) {
      this.stopBgMusic();
      return false;
    }
    this.startBgMusic();
    return true;
  }

  startBgMusic() {
    this.stopBgMusic();
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.bgMusicOn = true;
    this.bgGain = ctx.createGain();
    this.bgGain.gain.value = this.bgMutedForRec ? 0 : 0.08;
    this.bgGain.connect(ctx.destination);

    // Giai điệu hộp nhạc dịu nhẹ ấm áp cho sách tranh (ngũ cung Đô trưởng)
    const melody = [
      329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66,
      261.63, 329.63, 392.0, 440.0, 392.0, 0, 329.63, 293.66,
    ];
    let step = 0;
    const tick = () => {
      if (!this.bgMusicOn || !this.ctx || !this.bgGain) return;
      const freq = melody[step % melody.length];
      step += 1;
      if (!freq || this.bgMutedForRec) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const now = this.ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.55, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(g);
      g.connect(this.bgGain);
      osc.start(now);
      osc.stop(now + 1.2);
    };
    tick();
    this.bgTimer = setInterval(tick, 760);
  }

  stopBgMusic() {
    this.bgMusicOn = false;
    if (this.bgTimer) {
      clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
    if (this.bgGain) {
      try { this.bgGain.disconnect(); } catch { /* ignore */ }
      this.bgGain = null;
    }
  }

  ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.16) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  sfxPop() {
    this.playTone(540, 0.09, 'triangle', 0.14);
    setTimeout(() => this.playTone(720, 0.1, 'sine', 0.12), 55);
  }

  sfxSuccess() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.16), i * 95);
    });
  }

  sfxOops() {
    this.playTone(260, 0.16, 'sawtooth', 0.08);
    setTimeout(() => this.playTone(210, 0.2, 'sawtooth', 0.08), 120);
  }

  setBgMutedForRec(muted) {
    this.bgMutedForRec = muted;
    if (this.bgGain && this.ctx) {
      this.bgGain.gain.setValueAtTime(muted ? 0 : 0.08, this.ctx.currentTime);
    }
  }

  speak(text, onEnd, audioKey = null) {
    this.stopSpeak();
    const seq = this.speakSeq;
    const safeText = clampText(text, 1200);
    if (!safeText) return false;
    const safeKey = sanitizeAudioKey(audioKey);
    const onDone = typeof onEnd === 'function' ? onEnd : null;

    const fallbackWebSpeech = () => {
      if (seq !== this.speakSeq) return false;
      if (!('speechSynthesis' in window)) return false;
      const utter = new SpeechSynthesisUtterance(safeText);
      utter.lang = 'vi-VN';
      utter.rate = clampRate(this.speechRate);
      const voices = window.speechSynthesis.getVoices() || [];
      const vi = voices.find((v) => /^vi/i.test(v.lang));
      if (vi) utter.voice = vi;
      utter.onend = () => {
        if (seq !== this.speakSeq) return;
        if (onDone) onDone();
      };
      utter.onerror = () => {
        if (seq !== this.speakSeq) return;
        if (onDone) onDone();
      };
      try {
        window.speechSynthesis.speak(utter);
        return true;
      } catch {
        return false;
      }
    };

    if (safeKey) {
      const el = new Audio(`./assets/audio/${safeKey}.mp3`);
      el.playbackRate = Math.max(0.75, Math.min(1.25, clampRate(this.speechRate)));
      if ('preservesPitch' in el) el.preservesPitch = true;
      this.voiceEl = el;
      el.onended = () => {
        if (seq !== this.speakSeq || this.voiceEl !== el) return;
        this.voiceEl = null;
        if (onDone) onDone();
      };
      el.onerror = () => {
        if (seq !== this.speakSeq || this.voiceEl !== el) return;
        this.voiceEl = null;
        const ok = fallbackWebSpeech();
        if (!ok && onDone) onDone();
      };
      try {
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (seq !== this.speakSeq || this.voiceEl !== el) return;
            this.voiceEl = null;
            if (err && err.name === 'AbortError') return;
            const ok = fallbackWebSpeech();
            if (!ok && onDone) onDone();
          });
        }
      } catch {
        this.voiceEl = null;
        const ok = fallbackWebSpeech();
        if (!ok && onDone) onDone();
        return ok;
      }
      return true;
    }

    return fallbackWebSpeech();
  }

  stopRecordingPlayback() {
    if (this.recEl) {
      try {
        this.recEl.onended = null;
        this.recEl.onerror = null;
        this.recEl.pause();
        this.recEl.currentTime = 0;
      } catch { /* ignore */ }
      this.recEl = null;
    }
  }

  stopSpeak() {
    this.speakSeq += 1;
    if (this.voiceEl) {
      try {
        this.voiceEl.onended = null;
        this.voiceEl.onerror = null;
        this.voiceEl.pause();
        this.voiceEl.currentTime = 0;
      } catch { /* ignore */ }
      this.voiceEl = null;
    }
    this.stopRecordingPlayback();
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
  }

  stopRecorder() {
    if (this.recorder && this.recorder.state === 'recording') {
      try {
        this.recorder.stop();
      } catch { /* ignore */ }
      return true;
    }
    return false;
  }

  async toggleRecord(key, onStatus) {
    const report = typeof onStatus === 'function' ? onStatus : () => {};
    const safeKey = typeof key === 'string' && /^[a-z0-9._-]+$/i.test(key) ? key : null;
    if (!safeKey) {
      report('Khóa ghi âm không hợp lệ.');
      return false;
    }
    this.stopSpeak();
    this.stopRecordingPlayback();
    if (this.recorder && this.recorder.state === 'recording') {
      try { this.recorder.stop(); } catch { /* ignore */ }
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      report('Trình duyệt hiện tại không hỗ trợ micro thu âm.');
      return false;
    }

    try {
      this.setBgMutedForRec(true);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      const rec = new MediaRecorder(stream);
      this.recorder = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => { try { t.stop(); } catch { /* ignore */ } });
        if (this.recorder === rec) this.recorder = null;
        this.setBgMutedForRec(false);
        const mimeType = rec.mimeType || this.chunks[0]?.type || 'audio/webm';
        const blob = new Blob(this.chunks, { type: mimeType });
        const prev = this.recordings.get(safeKey);
        if (prev) { try { URL.revokeObjectURL(prev); } catch { /* ignore */ } }
        if (blob.size > 0 && blob.size <= 10 * 1024 * 1024) {
          this.recordings.set(safeKey, URL.createObjectURL(blob));
          report('saved');
        } else {
          report('Bản thu âm trống hoặc quá lớn.');
        }
      };
      rec.start();
      report('recording');
      return true;
    } catch {
      this.setBgMutedForRec(false);
      report('Chưa cấp quyền micro để thu âm giọng bé.');
      return false;
    }
  }

  hasRecording(key) {
    const safeKey = typeof key === 'string' ? key : '';
    return this.recordings.has(safeKey);
  }

  playRecording(key) {
    const safeKey = typeof key === 'string' ? key : '';
    const url = this.recordings.get(safeKey);
    if (!url) return false;
    this.stopSpeak();
    const audio = new Audio(url);
    this.recEl = audio;
    audio.onended = () => {
      if (this.recEl === audio) this.recEl = null;
    };
    audio.onerror = () => {
      if (this.recEl === audio) this.recEl = null;
    };
    audio.play().catch(() => {
      if (this.recEl === audio) this.recEl = null;
    });
    return true;
  }

  clearRecording(key) {
    const safeKey = typeof key === 'string' ? key : '';
    const url = this.recordings.get(safeKey);
    if (!url) return false;
    if (this.recEl && this.recEl.src === url) {
      this.stopRecordingPlayback();
    }
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
    this.recordings.delete(safeKey);
    return true;
  }

  clearRecordingsForPrefix(prefix) {
    const safePrefix = typeof prefix === 'string' ? prefix : '';
    for (const key of Array.from(this.recordings.keys())) {
      if (key.startsWith(safePrefix)) this.clearRecording(key);
    }
  }

  clearAllRecordings() {
    for (const key of Array.from(this.recordings.keys())) {
      this.clearRecording(key);
    }
  }

  prefetchAudioKeys(keys) {
    const list = Array.isArray(keys) ? keys.map(sanitizeAudioKey).filter(Boolean) : [];
    for (const key of list) {
      // Preload qua Audio object; SW runtime cache sẽ giữ lại mp3 khi online.
      const el = new Audio();
      el.preload = 'auto';
      el.src = `./assets/audio/${key}.mp3`;
      // Không play; chỉ kích hoạt fetch của browser.
      try { el.load(); } catch { /* ignore */ }
    }
  }

  dispose() {
    this.stopSpeak();
    this.stopBgMusic();
    try { this.stopRecorder(); } catch { /* ignore */ }
    this.clearAllRecordings();
  }
}

export const pictureAudio = new PictureAudioHelper();
