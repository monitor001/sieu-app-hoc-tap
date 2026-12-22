const fs = require('fs');
const p = 'G:/sieu-app-hoc-tap/www/app/ke-chuyen-tranh/src/audio.js';
let s = fs.readFileSync(p, 'utf8');

function rep(a,b){ if(!s.includes(a)) throw new Error('MISS: '+a.slice(0,60)); s=s.replace(a,b); }

rep(
`// Âm thanh tương tác (Web Audio API) + Giọng đọc tiếng Việt (VieNeu-TTS MP3 offline + Web Speech API fallback) + Thu âm giọng bé (MediaRecorder)

class PictureAudioHelper {`,
`// Âm thanh tương tác (Web Audio API) + Giọng đọc tiếng Việt (VieNeu-TTS MP3 offline + Web Speech API fallback) + Thu âm giọng bé (MediaRecorder)

function sanitizeAudioKey(key) {
  return typeof key === 'string' && /^[a-z0-9._-]+$/i.test(key) ? key : null;
}

function safeRate(value, fallback = 0.95) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0.5, Math.min(1.5, n));
}

class PictureAudioHelper {`
);

rep(
`  constructor() {
    this.ctx = null;
    this.recorder = null;
    this.chunks = [];
    this.recordings = new Map(); // key: \`\${storyId}-\${frameIdx}\` -> blobUrl
    this.voiceEl = null;
    this.recEl = null;
    this.speakSeq = 0;
    this.speechRate = 0.95;
    this.bgMusicOn = false;
    this.bgMutedForRec = false;
    this.bgTimer = null;
    this.bgGain = null;
  }`,
`  constructor() {
    this.ctx = null;
    this.recorder = null;
    this.chunks = [];
    this.recordings = new Map(); // key: \`\${storyId}-\${frameIdx}\` -> blobUrl
    this.voiceEl = null;
    this.recEl = null;
    this.speakSeq = 0;
    this.speechRate = 0.95;
    this.bgMusicOn = false;
    this.bgMutedForRec = false;
    this.bgTimer = null;
    this.bgGain = null;
  }

  clearRecordings() {
    for (const url of this.recordings.values()) {
      try { URL.revokeObjectURL(url); } catch { /* ignore */ }
    }
    this.recordings.clear();
  }`
);

rep(
`  speak(text, onEnd, audioKey = null) {
    this.stopSpeak();
    const seq = this.speakSeq;`,
`  speak(text, onEnd, audioKey = null) {
    this.stopSpeak();
    const seq = this.speakSeq;
    const safeText = typeof text === 'string' ? text.trim().slice(0, 1200) : '';
    if (!safeText) return false;
    const safeKey = sanitizeAudioKey(audioKey);
    const onDone = typeof onEnd === 'function' ? onEnd : null;`
);

rep(
`    const fallbackWebSpeech = () => {
      if (seq !== this.speakSeq) return false;
      if (!('speechSynthesis' in window)) return false;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = this.speechRate;
      const voices = window.speechSynthesis.getVoices() || [];
      const vi = voices.find((v) => /^vi/i.test(v.lang));
      if (vi) utter.voice = vi;
      if (onEnd) {
        utter.onend = () => {
          if (seq !== this.speakSeq) return;
          onEnd();
        };
      }
      window.speechSynthesis.speak(utter);
      return true;
    };

    if (audioKey) {
      const el = new Audio(\`./assets/audio/\${audioKey}.mp3\`);
      el.playbackRate = Math.max(0.75, Math.min(1.25, this.speechRate));
      if ('preservesPitch' in el) el.preservesPitch = true;
      this.voiceEl = el;
      el.onended = () => {
        if (seq !== this.speakSeq || this.voiceEl !== el) return;
        this.voiceEl = null;
        if (onEnd) onEnd();
      };`,
`    const fallbackWebSpeech = () => {
      if (seq !== this.speakSeq) return false;
      if (!('speechSynthesis' in window)) return false;
      const utter = new SpeechSynthesisUtterance(safeText);
      utter.lang = 'vi-VN';
      utter.rate = safeRate(this.speechRate);
      const voices = window.speechSynthesis.getVoices() || [];
      const vi = voices.find((v) => /^vi/i.test(v.lang));
      if (vi) utter.voice = vi;
      if (onDone) {
        utter.onend = () => {
          if (seq !== this.speakSeq) return;
          onDone();
        };
      }
      try { window.speechSynthesis.speak(utter); } catch { return false; }
      return true;
    };

    if (safeKey) {
      const el = new Audio(\`./assets/audio/\${safeKey}.mp3\`);
      el.playbackRate = Math.max(0.75, Math.min(1.25, safeRate(this.speechRate)));
      if ('preservesPitch' in el) el.preservesPitch = true;
      this.voiceEl = el;
      el.onended = () => {
        if (seq !== this.speakSeq || this.voiceEl !== el) return;
        this.voiceEl = null;
        if (onDone) onDone();
      };`
);

rep(
`  async toggleRecord(key, onStatus) {
    this.stopSpeak();
    if (this.recorder && this.recorder.state === 'recording') {
      this.recorder.stop();
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onStatus('Trình duyệt hiện tại không hỗ trợ micro thu âm.');
      return false;
    }`,
`  async toggleRecord(key, onStatus) {
    const report = typeof onStatus === 'function' ? onStatus : () => {};
    const safeKey = typeof key === 'string' && /^[a-z0-9._-]+$/i.test(key) ? key : null;
    if (!safeKey) {
      report('Khóa ghi âm không hợp lệ.');
      return false;
    }
    this.stopSpeak();
    if (this.recorder && this.recorder.state === 'recording') {
      try { this.recorder.stop(); } catch { /* ignore */ }
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      report('Trình duyệt hiện tại không hỗ trợ micro thu âm.');
      return false;
    }`
);

rep(
`      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (this.recorder === rec) this.recorder = null;
        this.setBgMutedForRec(false);
        const mimeType = rec.mimeType || this.chunks[0]?.type || 'audio/webm';
        const blob = new Blob(this.chunks, { type: mimeType });
        const prev = this.recordings.get(key);
        if (prev) URL.revokeObjectURL(prev);
        this.recordings.set(key, URL.createObjectURL(blob));
        onStatus('saved');
      };
      rec.start();
      onStatus('recording');
      return true;
    } catch {
      this.setBgMutedForRec(false);
      onStatus('Chưa cấp quyền micro để thu âm giọng bé.');
      return false;
    }`,
`      rec.onstop = () => {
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
    }`
);

rep(
`  hasRecording(key) {
    return this.recordings.has(key);
  }

  playRecording(key) {
    const url = this.recordings.get(key);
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
}

export const pictureAudio = new PictureAudioHelper();`,
`  hasRecording(key) {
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

  dispose() {
    this.stopSpeak();
    this.stopBgMusic();
    try { this.stopRecorder(); } catch { /* ignore */ }
    this.clearRecordings();
  }
}

export const pictureAudio = new PictureAudioHelper();`
);

fs.writeFileSync(p, s, 'utf8');
console.log('patched audio');
