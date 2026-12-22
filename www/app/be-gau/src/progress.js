/** Progress storage + hub API for Bé Gấu Lời Hay. */
export const APP_ID = 'be-gau-loi-hay';
export const PROGRESS_SCHEMA_VERSION = 1;
export const PROGRESS_STORAGE_KEY = 'be-gau-progress-v1';
const LEGACY_PROGRESS_KEYS = Object.freeze(['be-gau-loi-hay-progress-v1']);

function nowIso() {
  return new Date().toISOString();
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function asStringArray(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item) => typeof item === 'string' && item.length > 0))];
}

function asPositiveInt(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.floor(num);
}

function normalizeResume(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const lessonId = typeof raw.lessonId === 'string' ? raw.lessonId : null;
  if (!lessonId) return null;
  const sceneIndex = asPositiveInt(raw.sceneIndex, 0);
  const stars = asPositiveInt(raw.stars, 0);
  const attempts = asPositiveInt(raw.attempts, 0);
  const wrong = asPositiveInt(raw.wrong, 0);
  const updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
  return { lessonId, sceneIndex, stars, attempts, wrong, updatedAt };
}

function normalizeLessonResults(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [lessonId, value] of Object.entries(raw)) {
    if (typeof lessonId !== 'string' || !lessonId) continue;
    if (!value || typeof value !== 'object') continue;
    out[lessonId] = {
      stars: asPositiveInt(value.stars, 0),
      attempts: asPositiveInt(value.attempts, 0),
      wrong: asPositiveInt(value.wrong, 0),
      completedAt: typeof value.completedAt === 'string' ? value.completedAt : null,
    };
  }
  return out;
}

export function createDefaultProgress(defaultTrack = 'mam-3-6') {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    appId: APP_ID,
    completedLessonIds: [],
    lessonResults: {},
    track: defaultTrack,
    lastPlayed: null,
    resume: null,
    stats: { totalAttempts: 0, totalWrong: 0 },
  };
}

function normalizeProgress(raw, { defaultTrack = 'mam-3-6', validLessonIds = null, validTracks = null } = {}) {
  const base = createDefaultProgress(defaultTrack);
  if (!raw || typeof raw !== 'object') return base;

  const allowedTracks = Array.isArray(validTracks) && validTracks.length > 0
    ? validTracks
    : ['mam-3-6', 'tieu-6-8', 'all'];
  const track = allowedTracks.includes(raw.track) ? raw.track : base.track;

  let completedLessonIds = asStringArray(raw.completedLessonIds);
  if (validLessonIds instanceof Set) {
    completedLessonIds = completedLessonIds.filter((id) => validLessonIds.has(id));
  }

  const lessonResults = normalizeLessonResults(raw.lessonResults);
  if (validLessonIds instanceof Set) {
    for (const id of Object.keys(lessonResults)) {
      if (!validLessonIds.has(id)) delete lessonResults[id];
    }
  }

  let resume = normalizeResume(raw.resume);
  if (resume && validLessonIds instanceof Set && !validLessonIds.has(resume.lessonId)) {
    resume = null;
  }

  const statsRaw = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
  const stats = {
    totalAttempts: asPositiveInt(statsRaw.totalAttempts, 0),
    totalWrong: asPositiveInt(statsRaw.totalWrong, 0),
  };

  const lastPlayed = typeof raw.lastPlayed === 'string' ? raw.lastPlayed : null;

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    appId: APP_ID,
    completedLessonIds,
    lessonResults,
    track,
    lastPlayed,
    resume,
    stats,
  };
}

function readStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function removeStorage(storage, key) {
  try {
    storage.removeItem(key);
  } catch {
    /* bỏ qua */
  }
}

export function loadProgress({
  storage = typeof window !== 'undefined' ? window.localStorage : null,
  defaultTrack = 'mam-3-6',
  validLessonIds = null,
  validTracks = null,
} = {}) {
  const base = createDefaultProgress(defaultTrack);
  if (!storage) return base;

  const rawCurrent = readStorage(storage, PROGRESS_STORAGE_KEY);
  let parsed = rawCurrent ? safeParse(rawCurrent) : null;

  if (!parsed) {
    for (const legacyKey of LEGACY_PROGRESS_KEYS) {
      const rawLegacy = readStorage(storage, legacyKey);
      const legacyParsed = rawLegacy ? safeParse(rawLegacy) : null;
      if (legacyParsed && typeof legacyParsed === 'object') {
        parsed = legacyParsed;
        break;
      }
    }
  }

  const normalized = normalizeProgress(parsed, { defaultTrack, validLessonIds, validTracks });
  // Persist normalized/migrated shape so future loads are clean.
  writeStorage(storage, PROGRESS_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function saveProgress(progress, {
  storage = typeof window !== 'undefined' ? window.localStorage : null,
  validLessonIds = null,
  validTracks = null,
} = {}) {
  if (!storage) return false;
  const normalized = normalizeProgress(progress, { validLessonIds, validTracks, defaultTrack: progress?.track || 'mam-3-6' });
  return writeStorage(storage, PROGRESS_STORAGE_KEY, JSON.stringify(normalized));
}

export function clearLegacyProgressKeys({
  storage = typeof window !== 'undefined' ? window.localStorage : null,
} = {}) {
  if (!storage) return;
  for (const legacyKey of LEGACY_PROGRESS_KEYS) {
    if (legacyKey !== PROGRESS_STORAGE_KEY) removeStorage(storage, legacyKey);
  }
}

export function markLessonCompleted(progress, lessonId, { stars = 0, attempts = 0, wrong = 0 } = {}) {
  const base = normalizeProgress(progress);
  if (typeof lessonId !== 'string' || !lessonId) return base;
  const completedLessonIds = base.completedLessonIds.includes(lessonId)
    ? base.completedLessonIds
    : [...base.completedLessonIds, lessonId];
  const prev = base.lessonResults[lessonId] || { stars: 0, attempts: 0, wrong: 0, completedAt: null };
  const lessonResults = {
    ...base.lessonResults,
    [lessonId]: {
      stars: Math.max(asPositiveInt(prev.stars, 0), asPositiveInt(stars, 0)),
      attempts: Math.max(asPositiveInt(prev.attempts, 0), asPositiveInt(attempts, 0)),
      wrong: Math.max(asPositiveInt(prev.wrong, 0), asPositiveInt(wrong, 0)),
      completedAt: prev.completedAt || nowIso(),
    },
  };
  const resume = base.resume?.lessonId === lessonId ? null : base.resume;
  return {
    ...base,
    completedLessonIds,
    lessonResults,
    resume,
    lastPlayed: nowIso(),
  };
}

export function setResume(progress, resume) {
  const base = normalizeProgress(progress);
  const nextResume = normalizeResume({ ...resume, updatedAt: nowIso() });
  return {
    ...base,
    resume: nextResume,
    lastPlayed: nowIso(),
  };
}

export function clearResume(progress, lessonId = null) {
  const base = normalizeProgress(progress);
  if (lessonId && base.resume?.lessonId !== lessonId) return base;
  return { ...base, resume: null };
}

export function recordAnswer(progress, { correct = false } = {}) {
  const base = normalizeProgress(progress);
  return {
    ...base,
    stats: {
      totalAttempts: base.stats.totalAttempts + 1,
      totalWrong: base.stats.totalWrong + (correct ? 0 : 1),
    },
    lastPlayed: nowIso(),
  };
}

export function getProgressSnapshot(progress, { totalLessons = 0 } = {}) {
  const base = normalizeProgress(progress);
  const done = base.completedLessonIds.length;
  const total = Math.max(asPositiveInt(totalLessons, 0), done);
  const stars = Object.values(base.lessonResults).reduce((sum, item) => sum + asPositiveInt(item?.stars, 0), 0);
  return {
    appId: APP_ID,
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    done,
    total,
    stars,
    lastPlayed: base.lastPlayed,
    resume: base.resume,
  };
}

export function publishProgressSnapshot(progress, { totalLessons = 0 } = {}) {
  const snapshot = getProgressSnapshot(progress, { totalLessons });
  if (typeof window !== 'undefined') {
    const api = Object.assign(function getSieuAppProgress() { return snapshot; }, {
      get: () => snapshot,
      getSnapshot: () => snapshot,
      appId: APP_ID,
      schemaVersion: PROGRESS_SCHEMA_VERSION,
    });
    window.__sieuAppProgress = api;

    const message = { type: 'sieu-app-progress', payload: snapshot };
    try {
      window.parent?.postMessage(message, '*');
    } catch {
      /* bỏ qua cross-origin */
    }
    try {
      window.dispatchEvent(new CustomEvent('sieu-app-progress', { detail: snapshot }));
    } catch {
      /* bỏ qua */
    }
  }
  return snapshot;
}

export function installProgressMessageHandler(getSnapshot) {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return () => {};
  const handler = (event) => {
    const data = event?.data;
    const type = typeof data === 'string' ? data : data?.type;
    if (
      type !== 'sieu-app-progress-request'
      && type !== 'be-gau-progress-request'
      && type !== 'request-sieu-app-progress'
    ) {
      return;
    }
    const snapshot = typeof getSnapshot === 'function' ? getSnapshot() : null;
    const message = { type: 'sieu-app-progress', payload: snapshot };
    try {
      const target = event?.source && typeof event.source.postMessage === 'function'
        ? event.source
        : window.parent;
      target?.postMessage(message, '*');
    } catch {
      /* bỏ qua */
    }
  };
  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}
