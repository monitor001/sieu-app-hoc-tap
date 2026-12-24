// Tiến độ riêng của chương trình "Vườn Lớn Khôn".
// Tách khỏi tiến độ của 12 ứng dụng con để không làm thay đổi dữ liệu cũ.

import {
  AGE_TRACKS,
  DOMAINS,
  getDomainTotals,
  getMissionsForBand,
  getMission,
  getProgramStats,
  getTrack,
} from './growth-data.js';

export const GROWTH_STORAGE_KEY = 'sieu-app-vuon-lon-khon-v1';
export const GROWTH_STORAGE_VERSION = 1;

const STAGE_LABELS = ['Hạt giống', 'Mầm nhỏ', 'Lá xanh', 'Nụ hoa', 'Bông hoa'];

function emptyProgress() {
  return {
    version: GROWTH_STORAGE_VERSION,
    band: '3-5',
    completedMissionIds: [],
    streak: { lastDay: null, count: 0 },
    startedAt: null,
    updatedAt: null,
  };
}

function localDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function previousDayKey(date = new Date()) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return localDayKey(copy);
}

function readRaw() {
  try {
    const raw = window.localStorage.getItem(GROWTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadGrowthProgress() {
  const raw = readRaw();
  const base = emptyProgress();
  if (!raw || typeof raw !== 'object') return base;

  const validIds = new Set();
  for (const mission of getMissionsForBand(base.band)) validIds.add(mission.id);
  for (const track of AGE_TRACKS) {
    for (const mission of getMissionsForBand(track.id)) validIds.add(mission.id);
  }

  const completed = Array.isArray(raw.completedMissionIds)
    ? [...new Set(raw.completedMissionIds.filter((id) => typeof id === 'string' && validIds.has(id)))]
    : [];

  const band = typeof raw.band === 'string' && AGE_TRACKS.some((track) => track.id === raw.band)
    ? raw.band
    : base.band;

  const streakCount = Number(raw.streak?.count);
  const lastDay = typeof raw.streak?.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.streak.lastDay)
    ? raw.streak.lastDay
    : null;

  return {
    version: GROWTH_STORAGE_VERSION,
    band,
    completedMissionIds: completed,
    streak: {
      lastDay,
      count: Number.isFinite(streakCount) && streakCount > 0 ? Math.floor(streakCount) : 0,
    },
    startedAt: typeof raw.startedAt === 'string' ? raw.startedAt : null,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

export function saveGrowthProgress(progress) {
  const safe = {
    version: GROWTH_STORAGE_VERSION,
    band: getTrack(progress?.band).id,
    completedMissionIds: Array.isArray(progress?.completedMissionIds)
      ? [...new Set(progress.completedMissionIds.filter((id) => typeof id === 'string'))]
      : [],
    streak: {
      lastDay: typeof progress?.streak?.lastDay === 'string' ? progress.streak.lastDay : null,
      count: Number.isFinite(Number(progress?.streak?.count)) ? Math.max(0, Math.floor(Number(progress.streak.count))) : 0,
    },
    startedAt: typeof progress?.startedAt === 'string' ? progress.startedAt : null,
    updatedAt: typeof progress?.updatedAt === 'string' ? progress.updatedAt : null,
  };
  try {
    window.localStorage.setItem(GROWTH_STORAGE_KEY, JSON.stringify(safe));
  } catch { /* private mode / quota: vẫn chạy trong bộ nhớ của phiên */ }
  return safe;
}

export function setGrowthBand(progress, band) {
  const safeBand = getTrack(band).id;
  if (progress.band === safeBand) return progress;
  const next = { ...progress, band: safeBand, updatedAt: new Date().toISOString() };
  saveGrowthProgress(next);
  return next;
}

export function completeGrowthMission(progress, missionId) {
  const mission = getMission(missionId);
  if (!mission) return { progress, mission: null, newlyCompleted: false };

  const completed = new Set(progress.completedMissionIds);
  if (completed.has(missionId)) {
    return { progress, mission, newlyCompleted: false };
  }
  completed.add(missionId);

  const today = localDayKey();
  const previous = progress.streak?.lastDay;
  let count = Math.max(0, Number(progress.streak?.count) || 0);
  if (previous === today) {
    // Đã hoàn thành ít nhất một nhiệm vụ hôm nay: giữ nguyên chuỗi ngày.
  } else if (previous === previousDayKey()) {
    count += 1;
  } else {
    count = 1;
  }

  const now = new Date().toISOString();
  const next = {
    ...progress,
    band: progress.band || mission.band,
    completedMissionIds: [...completed],
    streak: { lastDay: today, count },
    startedAt: progress.startedAt || now,
    updatedAt: now,
  };
  saveGrowthProgress(next);
  return { progress: next, mission, newlyCompleted: true };
}

export function getEffectiveStreak(progress, now = new Date()) {
  const lastDay = progress.streak?.lastDay;
  if (!lastDay) return 0;
  if (lastDay !== localDayKey(now) && lastDay !== previousDayKey(now)) return 0;
  return Math.max(0, Number(progress.streak?.count) || 0);
}

export function getNextMission(progress, band) {
  const completed = new Set(progress.completedMissionIds);
  return getMissionsForBand(band).find((mission) => !completed.has(mission.id)) || null;
}

export function getDomainStats(progress, band) {
  const completed = new Set(progress.completedMissionIds);
  const totals = getDomainTotals(band);
  return DOMAINS.map((domain) => {
    const done = getMissionsForBand(band).filter(
      (mission) => mission.domain === domain.id && completed.has(mission.id),
    ).length;
    const total = totals[domain.id] || 0;
    const ratio = total ? done / total : 0;
    const stageIndex = done === 0 ? 0 : Math.min(STAGE_LABELS.length - 1, Math.ceil(ratio * (STAGE_LABELS.length - 1)));
    return {
      domain,
      done,
      total,
      percent: total ? Math.round((done / total) * 100) : 0,
      stageIndex,
      stageLabel: STAGE_LABELS[stageIndex],
      complete: total > 0 && done >= total,
    };
  });
}

export function getWeakestDomains(progress, band) {
  return getDomainStats(progress, band)
    .filter((item) => item.total > 0)
    .sort((a, b) => a.percent - b.percent || a.done - b.done || a.domain.name.localeCompare(b.domain.name));
}

export function getGrowthBadges(progress, band) {
  const stats = getProgramStats(progress.completedMissionIds, band);
  const badges = [
    { id: 'first', icon: '🌱', label: 'Mầm đầu tiên', threshold: 1 },
    { id: 'week', icon: '🌿', label: 'Vườn xanh 7 ngày', threshold: 7 },
    { id: 'half', icon: '🌻', label: 'Nửa hành trình', threshold: Math.max(8, Math.ceil(stats.total / 2)) },
    { id: 'all', icon: '🏆', label: 'Khu vườn rực rỡ', threshold: stats.total },
  ];
  return badges.map((badge) => ({ ...badge, earned: stats.done >= badge.threshold }));
}

export function getGrowthSummary(progress, band) {
  const stats = getProgramStats(progress.completedMissionIds, band);
  const domains = getDomainStats(progress, band);
  const weakest = getWeakestDomains(progress, band)[0]?.domain || null;
  return {
    ...stats,
    band,
    domains,
    weakestDomain: weakest,
    streak: getEffectiveStreak(progress),
    nextMission: getNextMission(progress, band),
    badges: getGrowthBadges(progress, band),
    started: Boolean(progress.startedAt),
  };
}

export function resetGrowthProgress(band = '3-5') {
  const next = { ...emptyProgress(), band: getTrack(band).id };
  saveGrowthProgress(next);
  return next;
}

export { localDayKey };
