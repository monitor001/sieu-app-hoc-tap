import { createGame, restoreGame } from './game.mjs';

export const APP_ID = 'be-gau-an-toan';
export const STORAGE_KEY = 'be-gau-an-toan-progress-v1';
export const PROGRESS_VERSION = 1;
import { LESSONS as NUOC } from '../content/approved/nuoc.mjs';
import { LESSONS as DIEN12 } from '../content/approved/dien-g12.mjs';
import { LESSONS as DIEN35 } from '../content/approved/dien-g35.mjs';
import { LESSONS as KHAC_AB } from '../content/approved/khac-ab.mjs';
import { LESSONS as KHAC_CD } from '../content/approved/khac-cd.mjs';
import { LESSONS as DAO_PHO } from '../content/approved/atgt-dao-pho.mjs';
import { LESSONS as DAO_MAM } from '../content/approved/dao-mam.mjs';
import { LESSONS as KHAC_LAC } from '../content/approved/khac-lac.mjs';
import { LESSONS as KHAC_HOC } from '../content/approved/khac-hoc.mjs';
import { LESSONS as KHAC_CHOI } from '../content/approved/khac-choi.mjs';
import { LESSONS as KHAC_THAN } from '../content/approved/khac-than.mjs';

/** tracks: mam-non = ưu tiên 3–6; tieu-hoc = lớp 1–5 / đầy đủ */
const MODULE_META = Object.freeze({
  nuoc: {
    id: 'nuoc',
    title: 'An toàn nước',
    icon: '💧',
    overview: 'Nhà, ao hồ, bể bơi, biển/đò và mưa lũ — nhận biết nguy cơ và gọi người lớn.',
    tracks: Object.freeze(['mam-non', 'tieu-hoc']),
  },
  dien: {
    id: 'dien',
    title: 'An toàn điện',
    icon: '⚡',
    overview: 'Ổ cắm, dây điện, trường học, mưa bão — không chạm, báo người lớn.',
    tracks: Object.freeze(['tieu-hoc']),
  },
  'khac-chay': {
    id: 'khac-chay',
    title: 'Cháy & nhiệt bếp',
    icon: '🔥',
    overview: 'Đồ nóng, diêm/bật lửa, khói — đứng xa và tìm người lớn tin cậy.',
    tracks: Object.freeze(['mam-non', 'tieu-hoc']),
  },
  'khac-nga': {
    id: 'khac-nga',
    title: 'Té ngã an toàn',
    icon: '🪜',
    overview: 'Ban công, cửa sổ, cầu thang, sàn ướt — không trèo, chơi đúng chỗ.',
    tracks: Object.freeze(['mam-non', 'tieu-hoc']),
  },
  'khac-thuoc': {
    id: 'khac-thuoc',
    title: 'Thuốc & hóa chất',
    icon: '🧴',
    overview: 'Không nếm, không mở tủ thuốc — báo người lớn khi nghi ngờ.',
    tracks: Object.freeze(['mam-non', 'tieu-hoc']),
  },
  'khac-sac': {
    id: 'khac-sac',
    title: 'Vật sắc',
    icon: '✂️',
    overview: 'Dao, kéo — chỉ dùng khi người lớn cho phép và đứng cạnh.',
    tracks: Object.freeze(['mam-non', 'tieu-hoc']),
  },
  'dao-pho': {
    id: 'dao-pho',
    title: 'Dạo phố an toàn',
    icon: '🚦',
    overview: 'ATGT lớp 1–5 cùng Bé Gấu và Mẹ Gấu — vỉa hè, đèn tín hiệu, xe buýt, mũ bảo hiểm.',
    tracks: Object.freeze(['tieu-hoc']),
  },
  'dao-mam': {
    id: 'dao-mam',
    title: 'Đường phố mầm non',
    icon: '🚸',
    overview: 'Nắm tay, ba màu đèn (cả vàng), mũ bảo hiểm, bóng, khi bị quên trong ô tô.',
    tracks: Object.freeze(['mam-non']),
  },
  'khac-lac': {
    id: 'khac-lac',
    title: 'Người lạ & bị lạc',
    icon: '🧭',
    overview: 'Không đi theo / nhận quà; đứng yên khi lạc; nhờ người giúp an toàn.',
    tracks: Object.freeze(['mam-non']),
  },
  'khac-hoc': {
    id: 'khac-hoc',
    title: 'Phòng hóc sặc',
    icon: '🍽️',
    overview: 'Ngồi ăn, nhai kỹ, không cho đồ nhỏ vào miệng–mũi–tai; gọi người lớn khi bạn sặc.',
    tracks: Object.freeze(['mam-non']),
  },
  'khac-choi': {
    id: 'khac-choi',
    title: 'Chơi & động vật',
    icon: '🛝',
    overview: 'Thú lạ, xếp hàng cầu trượt / xích đu, không xô đẩy.',
    tracks: Object.freeze(['mam-non']),
  },
  'khac-than': {
    id: 'khac-than',
    title: 'An toàn cơ thể',
    icon: '🛡️',
    overview: 'Vùng đồ bơi riêng tư; nói Không — chạy đi — kể ngay với người lớn tin cậy.',
    tracks: Object.freeze(['mam-non']),
  },
});

let choiceSeq = 0;

function arrangeChoices(safeText, safeFeedback, unsafeChoices, safePosition) {
  const safe = { id: 'safe', text: safeText, safe: true, feedback: safeFeedback };
  const distractors = unsafeChoices.map((item, index) => ({
    id: `try-${index + 1}`,
    text: item.text,
    safe: false,
    feedback: item.feedback,
  }));
  const ordered = [];
  for (let i = 0; i < 3; i += 1) {
    ordered.push(i === safePosition ? safe : distractors.shift());
  }
  return ordered.map((item, index) => ({ ...item, icon: String(index + 1) }));
}

function toPlayableLesson(raw, order) {
  if (!raw?.situations || raw.situations.length !== 5) {
    throw new Error(`Bài ${raw?.id ?? '?'} phải có đúng 5 tình huống.`);
  }
  const meta = MODULE_META[raw.moduleId];
  if (!meta) throw new Error(`Thiếu module meta cho ${raw.moduleId}`);
  const situations = raw.situations.map((situation, index) => ({
    id: situation.id,
    kind: raw.moduleId,
    icon: meta.icon,
    title: raw.title,
    prompt: situation.prompt,
    hazard: situation.hazard,
    adultPresent: true,
    choices: arrangeChoices(
      situation.safeText,
      situation.safeFeedback,
      situation.unsafeChoices,
      (order + index) % 3,
    ),
  }));
  return {
    id: raw.id,
    moduleId: raw.moduleId,
    gradeBand: raw.gradeBand,
    title: raw.title,
    objective: raw.objective,
    teacherPrompt: raw.teacherPrompt,
    parentNote: raw.parentNote ?? null,
    tracks: meta.tracks,
    situations,
    scene: situations[0],
  };
}

const ALL_RAW = [
  ...NUOC,
  ...DIEN12,
  ...DIEN35,
  ...KHAC_AB,
  ...KHAC_CD,
  ...DAO_PHO,
  ...DAO_MAM,
  ...KHAC_LAC,
  ...KHAC_HOC,
  ...KHAC_CHOI,
  ...KHAC_THAN,
];
const PLAYABLE = ALL_RAW.map((lesson, index) => toPlayableLesson(lesson, choiceSeq + index));

export const MODULES = Object.freeze(
  Object.values(MODULE_META).map((meta) => {
    const lessons = PLAYABLE.filter((lesson) => lesson.moduleId === meta.id);
    return Object.freeze({
      ...meta,
      lessons: Object.freeze(lessons),
      lessonCount: lessons.length,
      situationCount: lessons.reduce((sum, lesson) => sum + lesson.situations.length, 0),
    });
  }),
);

export const SERIES = Object.freeze({
  title: 'Bé Gấu An Toàn',
  totalLessons: PLAYABLE.length,
  totalSituations: PLAYABLE.reduce((sum, lesson) => sum + lesson.situations.length, 0),
  moduleCount: MODULES.length,
});

// Dev/runtime guard: shape checks intentionally omitted here (content validated by pipeline).

export function modulesForTrack(track) {
  if (!track || track === 'all') return MODULES;
  return MODULES.filter((mod) => mod.tracks.includes(track));
}

export function createCurriculumState() {
  return {
    version: PROGRESS_VERSION,
    completedLessonIds: [],
    currentModuleId: null,
    currentLessonId: null,
    currentGame: null,
    track: 'mam-non',
    lastLessonId: null,
    lastSceneIndex: 0,
    attempts: 0,
    lastPlayed: null,
  };
}

function uniqLessonIds(ids) {
  if (!Array.isArray(ids)) return [];
  const known = new Set(PLAYABLE.map((lesson) => lesson.id));
  const out = [];
  for (const id of ids) {
    if (typeof id === 'string' && known.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

function normalizeTrack(track) {
  return track === 'all' || track === 'tieu-hoc' || track === 'mam-non' ? track : 'mam-non';
}

export function normalizeSavedProgress(raw) {
  const base = createCurriculumState();
  if (!raw || typeof raw !== 'object') return base;
  // migration from old shape / unknown version
  const track = normalizeTrack(raw.track);
  const completedLessonIds = uniqLessonIds(raw.completedLessonIds);
  const lastLessonId = typeof raw.lastLessonId === 'string' && findLesson(raw.lastLessonId)
    ? raw.lastLessonId
    : (typeof raw.currentLessonId === 'string' && findLesson(raw.currentLessonId) ? raw.currentLessonId : null);
  const currentLesson = lastLessonId ? findLesson(lastLessonId) : null;
  const currentModuleId = currentLesson
    ? currentLesson.moduleId
    : (typeof raw.currentModuleId === 'string' && findModule(raw.currentModuleId) ? raw.currentModuleId : null);
  const lastSceneIndex = Number.isInteger(raw.lastSceneIndex) && raw.lastSceneIndex >= 0
    ? raw.lastSceneIndex
    : (Number.isInteger(raw.sceneIndex) && raw.sceneIndex >= 0 ? raw.sceneIndex : 0);
  const attempts = Number.isInteger(raw.attempts) && raw.attempts >= 0 ? raw.attempts : 0;
  const lastPlayed = typeof raw.lastPlayed === 'string' ? raw.lastPlayed : null;
  return {
    ...base,
    track,
    completedLessonIds,
    currentModuleId,
    currentLessonId: lastLessonId,
    lastLessonId,
    lastSceneIndex,
    attempts,
    lastPlayed,
    currentGame: null,
  };
}

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return createCurriculumState();
    return normalizeSavedProgress(JSON.parse(raw));
  } catch {
    return createCurriculumState();
  }
}

export function serializeProgress(state) {
  const lesson = state.currentLessonId ? findLesson(state.currentLessonId) : null;
  const game = state.currentGame;
  const totalScenes = lesson?.situations?.length ?? 0;
  const sceneIndex = game && Number.isInteger(game.sceneIndex)
    ? Math.min(Math.max(game.sceneIndex, 0), totalScenes)
    : (Number.isInteger(state.lastSceneIndex) ? state.lastSceneIndex : 0);
  return {
    version: PROGRESS_VERSION,
    completedLessonIds: uniqLessonIds(state.completedLessonIds),
    track: normalizeTrack(state.track),
    currentModuleId: lesson?.moduleId ?? (typeof state.currentModuleId === 'string' ? state.currentModuleId : null),
    currentLessonId: lesson?.id ?? (typeof state.currentLessonId === 'string' ? state.currentLessonId : null),
    lastLessonId: lesson?.id ?? (typeof state.lastLessonId === 'string' ? state.lastLessonId : null),
    sceneIndex,
    lastSceneIndex: sceneIndex,
    attempts: game && Number.isInteger(game.attempts)
      ? Math.max(game.attempts, 0)
      : (Number.isInteger(state.attempts) ? Math.max(state.attempts, 0) : 0),
    lastPlayed: typeof state.lastPlayed === 'string' ? state.lastPlayed : null,
  };
}

export function saveProgress(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(serializeProgress(state)));
  } catch {
    /* bỏ qua quota/private mode */
  }
  return state;
}

export function clearProgress(storage = globalThis.localStorage) {
  try { storage?.removeItem(STORAGE_KEY); } catch { /* bỏ qua */ }
}

export function getHubProgress(state) {
  const overall = { completed: state.completedLessonIds.length, total: PLAYABLE.length };
  const byTrack = getCurriculumProgress(state);
  const currentLesson = state.currentLessonId ? findLesson(state.currentLessonId) : null;
  const game = state.currentGame;
  const totalScenes = currentLesson?.situations?.length ?? 0;
  const sceneIndex = game && Number.isInteger(game.sceneIndex) ? game.sceneIndex : (state.lastSceneIndex ?? 0);
  const done = overall.completed >= overall.total && overall.total > 0;
  return {
    appId: APP_ID,
    version: PROGRESS_VERSION,
    done,
    total: overall.total,
    stars: overall.completed,
    completed: overall.completed,
    track: normalizeTrack(state.track),
    trackDone: byTrack.completed,
    trackTotal: byTrack.total,
    lastLessonId: state.lastLessonId ?? state.currentLessonId ?? null,
    lastPlayed: state.lastPlayed ?? null,
    resume: Boolean(state.lastLessonId || state.currentLessonId),
    lesson: currentLesson ? {
      id: currentLesson.id,
      moduleId: currentLesson.moduleId,
      title: currentLesson.title,
      sceneIndex,
      totalScenes,
      attempts: game && Number.isInteger(game.attempts) ? game.attempts : (state.attempts ?? 0),
      completed: Boolean(game?.completed),
    } : null,
  };
}

export function publishProgress(state, win = globalThis) {
  const progress = getHubProgress(state);
  try { win.__sieuAppProgress = progress; } catch { /* bỏ qua */ }
  try {
    win.parent?.postMessage(
      {
        type: 'sieu-app-progress',
        ...progress,
      },
      '*',
    );
  } catch { /* bỏ qua */ }
  return progress;
}

export function getCurriculumProgress(state) {
  const visible = modulesForTrack(state.track ?? 'all');
  const visibleLessonIds = new Set(visible.flatMap((mod) => mod.lessons.map((lesson) => lesson.id)));
  const completed = state.completedLessonIds.filter((id) => visibleLessonIds.has(id)).length;
  return {
    completed,
    total: visibleLessonIds.size,
  };
}

export function selectLesson(state, lessonId) {
  const lesson = PLAYABLE.find((item) => item.id === lessonId);
  if (!lesson) throw new Error(`KhA'ng tA�m th���y bA�i ${lessonId}`);
  return {
    ...state,
    currentModuleId: lesson.moduleId,
    currentLessonId: lesson.id,
    currentGame: createGame(lesson.situations),
    lastLessonId: lesson.id,
    lastSceneIndex: 0,
    attempts: 0,
    lastPlayed: new Date().toISOString(),
  };
}

export function resumeLesson(state, lessonId = state.lastLessonId ?? state.currentLessonId) {
  const lesson = PLAYABLE.find((item) => item.id === lessonId);
  if (!lesson) return null;
  const saved = state.currentLessonId === lesson.id ? state : { ...state, currentLessonId: lesson.id, lastLessonId: lesson.id };
  const base = selectLesson(saved, lesson.id);
  const restored = restoreGame(lesson.situations, {
    sceneIndex: state.lastSceneIndex,
    attempts: state.attempts,
    completed: false,
  });
  return {
    ...base,
    currentGame: restored,
    lastSceneIndex: restored.sceneIndex,
    attempts: restored.attempts,
    lastPlayed: state.lastPlayed ?? base.lastPlayed,
  };
}
export function completeLesson(state) {
  const id = state.currentLessonId;
  if (!id) return state;
  const completedLessonIds = state.completedLessonIds.includes(id)
    ? state.completedLessonIds
    : [...state.completedLessonIds, id];
  return {
    ...state,
    completedLessonIds,
    currentGame: null,
    currentLessonId: null,
    lastLessonId: id,
    lastSceneIndex: 0,
    attempts: 0,
    lastPlayed: new Date().toISOString(),
  };
}

export function returnToModuleHub(state) {
  const game = state.currentGame;
  const sceneIndex = game && Number.isInteger(game.sceneIndex) ? game.sceneIndex : (state.lastSceneIndex ?? 0);
  return {
    ...state,
    currentLessonId: null,
    currentGame: null,
    lastLessonId: state.currentLessonId ?? state.lastLessonId ?? null,
    lastSceneIndex: sceneIndex,
    attempts: game && Number.isInteger(game.attempts) ? game.attempts : (state.attempts ?? 0),
  };
}

export function syncGameState(state, game) {
  return {
    ...state,
    currentGame: game,
    lastLessonId: state.currentLessonId ?? state.lastLessonId ?? null,
    lastSceneIndex: game && Number.isInteger(game.sceneIndex) ? game.sceneIndex : (state.lastSceneIndex ?? 0),
    attempts: game && Number.isInteger(game.attempts) ? Math.max(game.attempts, 0) : (state.attempts ?? 0),
    lastPlayed: new Date().toISOString(),
  };
}

export function setTrack(state, track) {
  return { ...state, track };
}

export function findLesson(lessonId) {
  return PLAYABLE.find((item) => item.id === lessonId) ?? null;
}

export function findModule(moduleId) {
  return MODULES.find((item) => item.id === moduleId) ?? null;
}
