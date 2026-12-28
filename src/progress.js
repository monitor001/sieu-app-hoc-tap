// Đọc và đồng bộ tiến độ thực tế từ localStorage của cả 13 ứng dụng (cùng origin)
// + lưu cấu hình Siêu App (hồ sơ bé, app đang ẩn, lịch sử mở gần đây).

export const HUB_SETTINGS_KEY = 'sieu-app-hoc-tap-settings-v1';
export const AUDIO_RATE_KEY = 'sieu-app-audio-rate';

export const APP_STORAGE_KEYS = {
  beGau: 'be-gau-loi-hay-progress-v1',
  beMit: 'be-mit-qua-pho-progress-v1',
  beGauAnToan: 'be-gau-an-toan:v1',
  unicef: 'khong_ai_hoan_hao_unicef_v1',
  artKids: 'art-kids-games-v1',
  toMau: 'app-to-mau-done-v1',
  bedtime: 'ke-chuyen-truoc-khi-ngu-v1',
  pictureStory: 'ke-chuyen-theo-tranh-v1',
  musicYoga: 'am-nhac-van-dong-v1',
  vietAlphabet: 'chu-cai-tieng-viet-v1',
  khamPha3t: 'be-kham-pha-3t-v1',
  comic: 'truyen-tranh-co-tich-v1',
};

const ART_KIDS_IDS = [
  've-tu-do',
  've-theo-net',
  'to-mau',
  'dan-sticker',
  'ghep-tranh',
  'xep-hinh',
  'noi-cap',
  'lat-the',
  'chon-mau',
];

const DEFAULT_SETTINGS = {
  childName: '',
  childAgeGroup: 'all',
  audioRate: 1.0,
  kidLock: false,
  hiddenAppIds: [],
  recentApps: [], // [{ id, at }]
};

function safeReadJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadHubSettings() {
  const parsed = safeReadJson(HUB_SETTINGS_KEY);
  const storedRate = Number(window.localStorage.getItem(AUDIO_RATE_KEY));
  if (!parsed || typeof parsed !== 'object') {
    const rate = storedRate >= 0.5 && storedRate <= 1.8 ? storedRate : 1.0;
    return { ...DEFAULT_SETTINGS, audioRate: rate };
  }
  const parsedRate = Number(parsed.audioRate);
  const audioRate = parsedRate >= 0.5 && parsedRate <= 1.8
    ? parsedRate
    : (storedRate >= 0.5 && storedRate <= 1.8 ? storedRate : 1.0);
  return {
    childName: typeof parsed.childName === 'string' ? parsed.childName.slice(0, 40) : '',
    childAgeGroup: typeof parsed.childAgeGroup === 'string' ? parsed.childAgeGroup : 'all',
    audioRate,
    kidLock: Boolean(parsed.kidLock),
    hiddenAppIds: Array.isArray(parsed.hiddenAppIds) ? parsed.hiddenAppIds.filter((x) => typeof x === 'string') : [],
    recentApps: Array.isArray(parsed.recentApps) ? parsed.recentApps.slice(0, 12) : [],
  };
}

export function saveHubSettings(settings) {
  try {
    window.localStorage.setItem(HUB_SETTINGS_KEY, JSON.stringify(settings));
    const rate = Number(settings?.audioRate);
    if (rate >= 0.5 && rate <= 1.8) {
      window.localStorage.setItem(AUDIO_RATE_KEY, String(rate));
    }
  } catch { /* ignore quota / private mode */ }
}

export function recordAppOpen(appId) {
  const settings = loadHubSettings();
  const nextRecent = [
    { id: appId, at: new Date().toISOString() },
    ...settings.recentApps.filter((item) => item && item.id !== appId),
  ].slice(0, 10);
  const next = { ...settings, recentApps: nextRecent };
  saveHubSettings(next);
  return next;
}

function countStarCatchPlayed() {
  try {
    let count = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (/-best-v\d+$|_best$|^best_/i.test(k) || k.includes('star-catch') || k.includes('2048')) {
        const val = Number(window.localStorage.getItem(k));
        if (!Number.isNaN(val) && val > 0) count += 1;
      }
    }
    return Math.min(count, 26);
  } catch {
    return 0;
  }
}

export function readAllAppsProgress() {
  const beGauRaw = safeReadJson(APP_STORAGE_KEYS.beGau);
  const beGauDone = Array.isArray(beGauRaw?.completedLessonIds)
    ? new Set(beGauRaw.completedLessonIds).size
    : 0;

  const beMitRaw = safeReadJson(APP_STORAGE_KEYS.beMit);
  const beMitDone = Array.isArray(beMitRaw?.completedLessonIds)
    ? new Set(beMitRaw.completedLessonIds).size
    : 0;

  const anToanRaw = safeReadJson(APP_STORAGE_KEYS.beGauAnToan);
  const anToanDone = Array.isArray(anToanRaw?.completedLessonIds)
    ? new Set(anToanRaw.completedLessonIds).size
    : 0;

  const unicefRaw = safeReadJson(APP_STORAGE_KEYS.unicef);
  const unicefDone = Array.isArray(unicefRaw?.completedLessonIds)
    ? new Set(unicefRaw.completedLessonIds).size
    : 0;
  const unicefStars = unicefRaw?.earnedLessonStars && typeof unicefRaw.earnedLessonStars === 'object'
    ? Object.values(unicefRaw.earnedLessonStars).reduce((sum, n) => sum + (Number(n) || 0), 0)
    : 0;
  const unicefJournals = Array.isArray(unicefRaw?.journalEntries) ? unicefRaw.journalEntries.length : 0;

  const artRaw = safeReadJson(APP_STORAGE_KEYS.artKids);
  const artDone = artRaw && typeof artRaw === 'object'
    ? ART_KIDS_IDS.filter((id) => Boolean(artRaw[id])).length
    : 0;

  const toMauRaw = safeReadJson(APP_STORAGE_KEYS.toMau);
  const toMauDone = Array.isArray(toMauRaw) ? new Set(toMauRaw).size : 0;

  const starCatchPlayed = countStarCatchPlayed();

  const bedtimeRaw = safeReadJson(APP_STORAGE_KEYS.bedtime);
  const bedtimeDone = Array.isArray(bedtimeRaw?.completedStoryIds)
    ? new Set(bedtimeRaw.completedStoryIds).size
    : 0;

  const pictureRaw = safeReadJson(APP_STORAGE_KEYS.pictureStory);
  const pictureDone = Array.isArray(pictureRaw?.completedStoryIds)
    ? new Set(pictureRaw.completedStoryIds).size
    : 0;
  const pictureStars = Number(pictureRaw?.stars) || 0;

  const musicRaw = safeReadJson(APP_STORAGE_KEYS.musicYoga);
  const musicDone = Array.isArray(musicRaw?.completedIds)
    ? new Set(musicRaw.completedIds).size
    : 0;

  const alphaRaw = safeReadJson(APP_STORAGE_KEYS.vietAlphabet);
  const alphaDone = Array.isArray(alphaRaw?.learnedKeys)
    ? new Set(alphaRaw.learnedKeys).size
    : 0;

  const khamPhaRaw = safeReadJson(APP_STORAGE_KEYS.khamPha3t);
  const khamPhaDone = Array.isArray(khamPhaRaw?.completedTopics)
    ? new Set(khamPhaRaw.completedTopics).size
    : 0;
  const khamPhaStars = Number(khamPhaRaw?.stars) || 0;

  const comicRaw = safeReadJson(APP_STORAGE_KEYS.comic);
  const comicDone = Array.isArray(comicRaw?.completedStoryIds)
    ? new Set(comicRaw.completedStoryIds).size
    : 0;

  const byId = {
    'be-gau-loi-hay': {
      done: Math.min(beGauDone, 15),
      total: 15,
      percent: Math.round((Math.min(beGauDone, 15) / 15) * 100),
      detail: `${Math.min(beGauDone, 15)} / 15 bài học`,
    },
    'be-mit-qua-pho': {
      done: Math.min(beMitDone, 25),
      total: 25,
      percent: Math.round((Math.min(beMitDone, 25) / 25) * 100),
      detail: `${Math.min(beMitDone, 25)} / 25 bài ATGT`,
    },
    'be-gau-an-toan': {
      done: Math.min(anToanDone, 100),
      total: 100,
      percent: Math.round((Math.min(anToanDone, 100) / 100) * 100),
      detail: `${Math.min(anToanDone, 100)} / 100 bài an toàn`,
    },
    'khong-ai-hoan-hao-unicef': {
      done: Math.min(unicefDone, 12),
      total: 12,
      percent: Math.round((Math.min(unicefDone, 12) / 12) * 100),
      detail: `${Math.min(unicefDone, 12)} / 12 bài · ${unicefStars} sao`,
      extra: { stars: unicefStars, journals: unicefJournals },
    },
    'art-kids': {
      done: Math.min(artDone, 9),
      total: 9,
      percent: Math.round((Math.min(artDone, 9) / 9) * 100),
      detail: `${Math.min(artDone, 9)} / 9 trò sáng tạo`,
    },
    'to-mau': {
      done: Math.min(toMauDone, 101),
      total: 101,
      percent: Math.round((Math.min(toMauDone, 101) / 101) * 100),
      detail: `${Math.min(toMauDone, 101)} / 101 tranh tô màu`,
    },
    'star-catch': {
      done: starCatchPlayed,
      total: 26,
      percent: Math.round((starCatchPlayed / 26) * 100),
      detail: starCatchPlayed > 0 ? `${starCatchPlayed} / 26 trò có điểm kỷ lục` : '26 mini-game sẵn sàng',
    },
    'ke-chuyen-truoc-khi-ngu': {
      done: Math.min(bedtimeDone, 85),
      total: 85,
      percent: Math.round((Math.min(bedtimeDone, 85) / 85) * 100),
      detail: `${Math.min(bedtimeDone, 85)} / 85 truyện ru ngủ`,
    },
    'ke-chuyen-theo-tranh': {
      done: Math.min(pictureDone, 20),
      total: 20,
      percent: Math.round((Math.min(pictureDone, 20) / 20) * 100),
      detail: `${Math.min(pictureDone, 20)} / 20 bộ tranh · ${pictureStars} sao`,
    },
    'am-nhac-van-dong': {
      done: Math.min(musicDone, 60),
      total: 60,
      percent: Math.round((Math.min(musicDone, 60) / 60) * 100),
      detail: `${Math.min(musicDone, 60)} / 60 bài nhạc, vận động & tự chăm sóc`,
    },
    'chu-cai-tieng-viet': {
      done: Math.min(alphaDone, 29),
      total: 29,
      percent: Math.round((Math.min(alphaDone, 29) / 29) * 100),
      detail: `${Math.min(alphaDone, 29)} / 29 chữ cái`,
    },
    'be-kham-pha-3-tuoi': {
      done: Math.min(khamPhaDone, 25),
      total: 25,
      percent: Math.round((Math.min(khamPhaDone, 25) / 25) * 100),
      detail: khamPhaStars > 0 ? `${Math.min(khamPhaDone, 25)} / 25 chủ đề · ${khamPhaStars} sao` : `${Math.min(khamPhaDone, 25)} / 25 chủ đề thẻ`,
    },
    'truyen-tranh-co-tich': {
      done: Math.min(comicDone, 100),
      total: 100,
      percent: Math.round((Math.min(comicDone, 100) / 100) * 100),
      detail: `${Math.min(comicDone, 100)} / 100 truyện tranh`,
    },
  };

  const structuredDone = byId['be-gau-loi-hay'].done
    + byId['be-mit-qua-pho'].done
    + byId['be-gau-an-toan'].done
    + byId['khong-ai-hoan-hao-unicef'].done
    + byId['art-kids'].done
    + byId['to-mau'].done
    + byId['ke-chuyen-truoc-khi-ngu'].done
    + byId['ke-chuyen-theo-tranh'].done
    + byId['am-nhac-van-dong'].done
    + byId['chu-cai-tieng-viet'].done
    + byId['be-kham-pha-3-tuoi'].done
    + byId['truyen-tranh-co-tich'].done;
  const structuredTotal = 15 + 25 + 100 + 12 + 9 + 101 + 85 + 20 + 60 + 29 + 25 + 100; // 581

  return {
    byId,
    summary: {
      structuredDone,
      structuredTotal,
      structuredPercent: Math.round((structuredDone / structuredTotal) * 100),
      totalStars: unicefStars + pictureStars + khamPhaStars,
      starCatchPlayed,
      journals: unicefJournals,
    },
  };
}

export function exportAllDataSnapshot() {
  const dump = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k) dump[k] = window.localStorage.getItem(k);
    }
  } catch { /* ignore */ }
  return {
    schema: 'sieu-app-hoc-tap-backup-v1',
    exportedAt: new Date().toISOString(),
    origin: typeof window !== 'undefined' ? window.location.origin : '',
    storage: dump,
  };
}

export function importAllDataSnapshot(payload) {
  if (!payload || typeof payload !== 'object' || !payload.storage || typeof payload.storage !== 'object') {
    throw new Error('File sao lưu không hợp lệ.');
  }
  const entries = Object.entries(payload.storage);
  let restored = 0;
  for (const [k, v] of entries) {
    if (typeof k === 'string' && typeof v === 'string') {
      window.localStorage.setItem(k, v);
      restored += 1;
    }
  }
  return restored;
}
