// Äá»c vÃ  Ä‘á»“ng bá»™ tiáº¿n Ä‘á»™ thá»±c táº¿ tá»« localStorage cá»§a cáº£ 10 á»©ng dá»¥ng (cÃ¹ng origin)
// + lÆ°u cáº¥u hÃ¬nh SiÃªu App (há»“ sÆ¡ bÃ©, app Ä‘ang áº©n, lá»‹ch sá»­ má»Ÿ gáº§n Ä‘Ã¢y).

export const HUB_SETTINGS_KEY = 'sieu-app-hoc-tap-settings-v1';

export const APP_STORAGE_KEYS = {
  beGau: 'be-gau-loi-hay-progress-v1',
  beMit: 'be-mit-qua-pho-progress-v1',
  beGauAnToan: 'be-gau-an-toan:v1',
  unicef: 'khong_ai_hoan_hao_unicef_v1',
  artKids: 'art-kids-games-v1',
  bedtime: 'ke-chuyen-truoc-khi-ngu-v1',
  pictureStory: 'ke-chuyen-theo-tranh-v1',
  musicYoga: 'am-nhac-van-dong-v1',
  vietAlphabet: 'chu-cai-tieng-viet-v1',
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
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
  return {
    childName: typeof parsed.childName === 'string' ? parsed.childName.slice(0, 40) : '',
    childAgeGroup: typeof parsed.childAgeGroup === 'string' ? parsed.childAgeGroup : 'all',
    hiddenAppIds: Array.isArray(parsed.hiddenAppIds) ? parsed.hiddenAppIds.filter((x) => typeof x === 'string') : [],
    recentApps: Array.isArray(parsed.recentApps) ? parsed.recentApps.slice(0, 12) : [],
  };
}

export function saveHubSettings(settings) {
  try {
    window.localStorage.setItem(HUB_SETTINGS_KEY, JSON.stringify(settings));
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
    return Math.min(count, 22);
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

  const byId = {
    'be-gau-loi-hay': {
      done: Math.min(beGauDone, 15),
      total: 15,
      percent: Math.round((Math.min(beGauDone, 15) / 15) * 100),
      detail: `${Math.min(beGauDone, 15)} / 15 bÃ i há»c`,
    },
    'be-mit-qua-pho': {
      done: Math.min(beMitDone, 25),
      total: 25,
      percent: Math.round((Math.min(beMitDone, 25) / 25) * 100),
      detail: `${Math.min(beMitDone, 25)} / 25 bÃ i ATGT`,
    },
    'be-gau-an-toan': {
      done: Math.min(anToanDone, 100),
      total: 100,
      percent: Math.round((Math.min(anToanDone, 100) / 100) * 100),
      detail: `${Math.min(anToanDone, 100)} / 100 bÃ i an toÃ n`,
    },
    'khong-ai-hoan-hao-unicef': {
      done: Math.min(unicefDone, 12),
      total: 12,
      percent: Math.round((Math.min(unicefDone, 12) / 12) * 100),
      detail: `${Math.min(unicefDone, 12)} / 12 bÃ i Â· ${unicefStars} sao`,
      extra: { stars: unicefStars, journals: unicefJournals },
    },
    'art-kids': {
      done: Math.min(artDone, 9),
      total: 9,
      percent: Math.round((Math.min(artDone, 9) / 9) * 100),
      detail: `${Math.min(artDone, 9)} / 9 trÃ² sÃ¡ng táº¡o`,
    },
    'star-catch': {
      done: starCatchPlayed,
      total: 22,
      percent: Math.round((starCatchPlayed / 22) * 100),
      detail: starCatchPlayed > 0 ? `${starCatchPlayed} / 22 trÃ² cÃ³ Ä‘iá»ƒm ká»· lá»¥c` : '22 mini-game sáºµn sÃ ng',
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
      detail: `${Math.min(pictureDone, 20)} / 20 bá»™ tranh Â· ${pictureStars} sao`,
    },
    'am-nhac-van-dong': {
      done: Math.min(musicDone, 20),
      total: 20,
      percent: Math.round((Math.min(musicDone, 20) / 20) * 100),
      detail: `${Math.min(musicDone, 20)} / 20 bÃ i nháº¡c & thá»ƒ dá»¥c`,
    },
    'chu-cai-tieng-viet': {
      done: Math.min(alphaDone, 29),
      total: 29,
      percent: Math.round((Math.min(alphaDone, 29) / 29) * 100),
      detail: `${Math.min(alphaDone, 29)} / 29 chá»¯ cÃ¡i`,
    },
  };

  const structuredDone = byId['be-gau-loi-hay'].done
    + byId['be-mit-qua-pho'].done
    + byId['be-gau-an-toan'].done
    + byId['khong-ai-hoan-hao-unicef'].done
    + byId['art-kids'].done
    + byId['ke-chuyen-truoc-khi-ngu'].done
    + byId['ke-chuyen-theo-tranh'].done
    + byId['am-nhac-van-dong'].done
    + byId['chu-cai-tieng-viet'].done;
  const structuredTotal = 15 + 25 + 100 + 12 + 9 + 85 + 20 + 20 + 29; // 315 mục cấu trúcreturn {
    byId,
    summary: {
      structuredDone,
      structuredTotal,
      structuredPercent: Math.round((structuredDone / structuredTotal) * 100),
      totalStars: unicefStars + pictureStars,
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
    throw new Error('File sao lÆ°u khÃ´ng há»£p lá»‡.');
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


