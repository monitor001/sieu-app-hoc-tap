import assert from 'node:assert/strict';
import {
  AGE_TRACKS,
  DOMAINS,
  MISSIONS,
  getDomainTotals,
  getMissionsForBand,
  getProgramStats,
} from '../src/growth-data.js';
import {
  GROWTH_STORAGE_KEY,
  completeGrowthMission,
  getDomainStats,
  getEffectiveStreak,
  getGrowthSummary,
  getNextMission,
  loadGrowthProgress,
  saveGrowthProgress,
  setGrowthBand,
} from '../src/growth-progress.js';
import { APPS } from '../src/apps-registry.js';
import { APP_STORAGE_KEYS, readAllAppsProgress } from '../src/progress.js';

function createStorage() {
  const data = new Map();
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
    clear() {
      data.clear();
    },
  };
}

function localDayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

globalThis.window = { localStorage: createStorage() };

// ── 1. Dữ liệu chương trình ────────────────────────────────────────────────
assert.equal(MISSIONS.length, 98, 'Tổng số nhiệm vụ phải là 98');
assert.equal(DOMAINS.length, 7, 'Phải có đúng 7 miền');
assert.equal(AGE_TRACKS.length, 4, 'Phải có 4 nhóm tuổi');

const ids = new Set();
for (const mission of MISSIONS) {
  assert.ok(mission.id, 'Mỗi nhiệm vụ phải có id');
  assert.equal(ids.has(mission.id), false, `id trùng: ${mission.id}`);
  ids.add(mission.id);
  assert.ok(mission.title && mission.lead, `Thiếu tiêu đề/dẫn nhập: ${mission.id}`);
  assert.ok(mission.doNow && mission.parentTip, `Thiếu hoạt động/gợi ý: ${mission.id}`);
  assert.ok(mission.minutes >= 5 && mission.minutes <= 15, `Thời lượng bất thường: ${mission.id}`);
  assert.ok(DOMAINS.some((domain) => domain.id === mission.domain), `Miền không hợp lệ: ${mission.id}`);
  if (!mission.parentLed) {
    assert.equal(mission.options.length, 3, `Phải có 3 lựa chọn: ${mission.id}`);
    assert.ok(mission.answer >= 0 && mission.answer < 3, `Đáp án sai: ${mission.id}`);
    assert.ok(mission.question && mission.explain, `Thiếu câu hỏi/giải thích: ${mission.id}`);
    assert.equal(new Set(mission.options).size, 3, `Lựa chọn bị trùng: ${mission.id}`);
  } else {
    assert.equal(mission.band, '0-3', `Chỉ nhóm 0–3 mới là hoạt động ba mẹ chơi cùng: ${mission.id}`);
  }
}

for (const track of AGE_TRACKS) {
  const missions = getMissionsForBand(track.id);
  assert.equal(missions.length, track.days, `Số ngày của ${track.id} phải khớp`);
  assert.deepEqual(
    missions.map((mission) => mission.day),
    Array.from({ length: track.days }, (_, index) => index + 1),
    `Ngày phải liên tục từ 1..${track.days} cho ${track.id}`,
  );

  const expectedPerDomain = track.id === '0-3' ? 2 : 4;
  const totals = getDomainTotals(track.id);
  for (const domain of DOMAINS) {
    assert.equal(totals[domain.id], expectedPerDomain, `${track.id}/${domain.id} phải có ${expectedPerDomain} nhiệm vụ`);
  }

  // Mỗi tuần phải có đủ 7 miền, không lặp miền trong cùng tuần.
  for (let week = 1; week <= Math.ceil(track.days / 7); week += 1) {
    const weekMissions = missions.filter((mission) => Math.ceil(mission.day / 7) === week);
    assert.equal(new Set(weekMissions.map((mission) => mission.domain)).size, 7, `Tuần ${week} của ${track.id} phải đủ 7 miền`);
  }
}

// Vị trí đáp án đúng phải được luân phiên, không luôn nằm ở A.
const answerPositions = new Set(MISSIONS.filter((mission) => !mission.parentLed).map((mission) => mission.answer));
assert.deepEqual([...answerPositions].sort(), [0, 1, 2], 'Đáp án đúng phải xuất hiện ở cả 3 vị trí');

const validAppIds = new Set(APPS.map((app) => app.id));
for (const mission of MISSIONS) {
  if (mission.appId) {
    assert.ok(validAppIds.has(mission.appId), `appId không tồn tại: ${mission.id} → ${mission.appId}`);
  }
}

// ── 2. Tiến độ, chuỗi ngày và cân bằng miền ─────────────────────────────────
window.localStorage.clear();
const initial = loadGrowthProgress();
assert.deepEqual(initial.completedMissionIds, []);
assert.equal(initial.band, '3-5');

const firstMission = getMissionsForBand('3-5')[0];
const secondMission = getMissionsForBand('3-5')[1];

const first = completeGrowthMission(initial, firstMission.id);
assert.equal(first.newlyCompleted, true);
assert.equal(first.progress.completedMissionIds.length, 1);
assert.equal(first.progress.streak.count, 1);
assert.ok(first.progress.startedAt, 'Cần lưu thời điểm bắt đầu');

const duplicate = completeGrowthMission(first.progress, firstMission.id);
assert.equal(duplicate.newlyCompleted, false, 'Không được tính trùng nhiệm vụ');

const second = completeGrowthMission(first.progress, secondMission.id);
assert.equal(second.progress.streak.count, 1, 'Hoàn thành thêm trong cùng ngày không tăng chuỗi');

// Giả lập hôm qua đã hoàn thành để kiểm tra nối chuỗi.
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const simulated = {
  ...second.progress,
  streak: { lastDay: localDayKey(yesterday), count: 4 },
};
const thirdMission = getMissionsForBand('3-5')[5];
const third = completeGrowthMission(simulated, thirdMission.id);
assert.equal(third.progress.streak.count, 5, 'Chuỗi ngày phải nối tiếp nếu hôm qua có hoạt động');

// Bỏ lỡ một ngày thì chuỗi bắt đầu lại từ 1.
const old = new Date();
old.setDate(old.getDate() - 3);
const broken = completeGrowthMission(
  { ...third.progress, streak: { lastDay: localDayKey(old), count: 9 } },
  getMissionsForBand('3-5')[6].id,
);
assert.equal(broken.progress.streak.count, 1, 'Bỏ lỡ ngày thì chuỗi phải bắt đầu lại');
assert.equal(getEffectiveStreak({ streak: { lastDay: localDayKey(old), count: 9 } }), 0, 'Chuỗi cũ quá hạn phải hiển thị 0');

const current = broken.progress;
const domainStats = getDomainStats(current, '3-5');
assert.equal(domainStats.length, 7);
assert.equal(domainStats.reduce((sum, item) => sum + item.done, 0), current.completedMissionIds.length);
assert.equal(domainStats.reduce((sum, item) => sum + item.total, 0), 28);

const summary = getGrowthSummary(current, '3-5');
assert.ok(summary.nextMission, 'Phải gợi ý nhiệm vụ kế tiếp');
assert.ok(!current.completedMissionIds.includes(summary.nextMission.id), 'Nhiệm vụ kế tiếp không được trùng nhiệm vụ đã xong');
assert.equal(summary.percent, Math.round((summary.done / summary.total) * 100));
assert.ok(summary.weakestDomain, 'Phải xác định được miền mỏng nhất');

// Nhóm 0–3 chỉ có 14 hoạt động và hoàn thành được.
const parentMission = getMissionsForBand('0-3')[0];
const parentResult = completeGrowthMission(current, parentMission.id);
assert.equal(parentResult.newlyCompleted, true);
assert.equal(getProgramStats(parentResult.progress.completedMissionIds, '0-3').done, 1);

// Đổi nhóm tuổi phải lưu và không làm mất tiến độ nhóm cũ.
const switched = setGrowthBand(parentResult.progress, '6-8');
assert.equal(switched.band, '6-8');
assert.equal(switched.completedMissionIds.length, parentResult.progress.completedMissionIds.length);

// Dữ liệu bẩn/không hợp lệ phải bị loại khi đọc.
saveGrowthProgress({ ...switched, completedMissionIds: ['fake-id', firstMission.id], streak: { lastDay: 'x', count: -3 } });
const cleaned = loadGrowthProgress();
assert.deepEqual(cleaned.completedMissionIds, [firstMission.id], 'Phải loại id không tồn tại');
assert.equal(cleaned.streak.count, 0, 'Phải loại số ngày âm');
assert.equal(cleaned.streak.lastDay, null, 'Phải loại ngày sai định dạng');

// Dữ liệu lưu phải đúng key riêng, không đụng key của app con.
assert.ok(window.localStorage.getItem(GROWTH_STORAGE_KEY), 'Phải lưu vào key riêng của chương trình');
assert.equal(window.localStorage.getItem('be-gau-loi-hay-progress-v1'), null);

// Nhiệm vụ kế tiếp phải bỏ qua nhiệm vụ đã hoàn thành.
const next = getNextMission(broken.progress, '3-5');
assert.ok(next);
assert.equal(next.id, getMissionsForBand('3-5').find((mission) => !broken.progress.completedMissionIds.includes(mission.id)).id);

// ── 3. Tổng tiến độ hệ sinh thái đã tính đủ 85 truyện ru ngủ ────────────────
window.localStorage.clear();
window.localStorage.setItem(
  APP_STORAGE_KEYS.bedtime,
  JSON.stringify({ completedStoryIds: Array.from({ length: 85 }, (_, index) => `story-${index}`) }),
);
const hubProgress = readAllAppsProgress();
assert.equal(hubProgress.byId['ke-chuyen-truoc-khi-ngu'].total, 85);
assert.equal(hubProgress.byId['ke-chuyen-truoc-khi-ngu'].done, 85);
assert.equal(hubProgress.byId['am-nhac-van-dong'].total, 60);
assert.equal(hubProgress.byId['star-catch'].total, 26);
  assert.equal(hubProgress.byId['to-mau'].total, 202);
assert.equal(hubProgress.byId['to-mau'].done, 0);
  assert.equal(hubProgress.summary.structuredTotal, 682);

window.localStorage.setItem(APP_STORAGE_KEYS.toMau, JSON.stringify(['ai-con-cho', 'ai-con-cuu']));
const hubProgressWithToMau = readAllAppsProgress();
assert.equal(hubProgressWithToMau.byId['to-mau'].done, 2);
  assert.equal(hubProgressWithToMau.byId['to-mau'].total, 202);

console.log('✓ Vườn Lớn Khôn: 98 nhiệm vụ, 7 miền, 4 nhóm tuổi, tiến độ và chuỗi ngày hợp lệ.');
