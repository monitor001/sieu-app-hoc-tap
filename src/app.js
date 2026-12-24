import { AGE_FILTERS, APPS, isLocalHub, isNativeCapacitor, resolveAppUrl } from './apps-registry.js?v=3';
import { createGrowthProgram } from './growth.js?v=2';
import {
  exportAllDataSnapshot,
  importAllDataSnapshot,
  loadHubSettings,
  readAllAppsProgress,
  recordAppOpen,
  saveHubSettings,
} from './progress.js?v=3';

const $ = (sel) => document.querySelector(sel);

// Tự động dọn CacheStorage & Service Worker cũ mỗi lần mở trên Web (giữ nguyên localStorage tiến độ của bé)
if (typeof window !== 'undefined' && !isNativeCapacitor()) {
  if ('caches' in window) {
    window.caches.keys()
      .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))))
      .catch(() => {});
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  }
}

const state = {
  tab: 'kid',
  ageFilter: 'all',
  query: '',
  settings: loadHubSettings(),
  progress: readAllAppsProgress(),
  activeAppId: null,
  timer: {
    remainingSec: 0,
    running: false,
    intervalId: null,
  },
};

let growth = null;

if (state.settings.childAgeGroup && state.settings.childAgeGroup !== 'all') {
  state.ageFilter = state.settings.childAgeGroup;
}

function formatClock(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getVisibleApps() {
  const hidden = new Set(state.settings.hiddenAppIds);
  const q = state.query.trim().toLowerCase();
  return APPS.filter((app) => {
    if (hidden.has(app.id)) return false;
    if (state.ageFilter !== 'all' && !app.ages.includes(state.ageFilter)) return false;
    if (!q) return true;
    const hay = [app.name, app.tagline, app.description, app.categoryLabel, ...app.keywords]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function refreshProgress() {
  state.progress = readAllAppsProgress();
  renderAll();
}

function renderTopbar() {
  const { structuredDone, structuredTotal } = state.progress.summary;
  $('#topProgressText').textContent = `${structuredDone}/${structuredTotal}`;

  const isKid = state.tab === 'kid';
  $('#tabKidBtn').classList.toggle('active', isKid);
  $('#tabKidBtn').setAttribute('aria-selected', String(isKid));
  $('#tabParentBtn').classList.toggle('active', !isKid);
  $('#tabParentBtn').setAttribute('aria-selected', String(!isKid));
  $('#kidView').hidden = !isKid;
  $('#parentView').hidden = isKid;

  const badge = $('#envBadge');
  if (isNativeCapacitor()) {
    badge.textContent = 'ANDROID APK OFFLINE · 12 ỨNG DỤNG TRONG 1';
  } else if (isLocalHub()) {
    badge.textContent = 'CHẾ ĐỘ MÁY CỤC BỘ · ĐỒNG BỘ 12 ỨNG DỤNG';
  } else {
    badge.textContent = 'HỆ SINH THÁI HỌC TẬP OFFLINE & AN TOÀN';
  }
}

function renderHero() {
  const name = state.settings.childName.trim();
  const heading = $('#heroHeading');
  heading.innerHTML = name
    ? `Chào ${escapeHtml(name)}! Hôm nay mình <span class="accent-word">học gì nào?</span>`
    : `Chào bé! Hôm nay mình <span class="accent-word">học gì nào?</span>`;

  const s = state.progress.summary;
  $('#statDone').textContent = `${s.structuredDone} / ${s.structuredTotal}`;
  $('#statPercent').textContent = `${s.structuredPercent}%`;
  $('#statStars').textContent = `${s.totalStars} ⭐`;
  $('#statGames').textContent = `${s.starCatchPlayed} / 26`;
  $('#overallBarFill').style.width = `${s.structuredPercent}%`;

  // Continue card
  const hidden = new Set(state.settings.hiddenAppIds);
  const recent = state.settings.recentApps.find((r) => !hidden.has(r.id));
  const continueApp = APPS.find((a) => a.id === recent?.id) || APPS.find((a) => !hidden.has(a.id)) || APPS[0];
  const cp = state.progress.byId[continueApp.id];
  $('#continueBody').innerHTML = `
    <button class="continue-btn" data-launch="${continueApp.id}" type="button">
      <span class="continue-icon" style="background:${continueApp.accentSoft}">${continueApp.icon}</span>
      <span class="continue-info">
        <strong>${escapeHtml(continueApp.name)}</strong>
        <span>${escapeHtml(cp.detail)} (${cp.percent}%)</span>
      </span>
      <span aria-hidden="true">→</span>
    </button>
  `;

  // Gợi ý hôm nay: 1 nhiệm vụ Vườn Lớn Khôn + tối đa 2 app ở miền còn mỏng.
  const growthPlan = growth?.getDailyPlan?.() || [];
  const dailyItems = growthPlan.map((item) => {
    if (item.type === 'mission') {
      return `
        <button class="daily-item daily-item-growth" data-growth-open="${item.mission.id}" type="button">
          <span>🌱 Nhiệm vụ ngày ${item.mission.day}: ${escapeHtml(item.mission.title)}</span>
          <span aria-hidden="true">Mở →</span>
        </button>`;
    }
    if (item.type === 'app' && item.app && !hidden.has(item.app.id)) {
      return `
        <button class="daily-item" data-launch="${item.app.id}" type="button">
          <span>${item.app.icon} Luyện thêm: ${escapeHtml(item.app.shortName)}</span>
          <span aria-hidden="true">Mở →</span>
        </button>`;
    }
    return '';
  }).filter(Boolean);

  $('#dailyPlanBody').innerHTML = dailyItems.length
    ? dailyItems.join('')
    : `<p class="muted-note" style="margin:0">Bật ít nhất 1 ứng dụng trong tab Quản Lý để nhận gợi ý luyện tập.</p>`;
}

function renderAgeFilters() {
  const bar = $('#ageFilterBar');
  bar.innerHTML = AGE_FILTERS.map(
    (f) => `
      <button class="filter-pill ${state.ageFilter === f.id ? 'active' : ''}"
        data-age="${f.id}" type="button" aria-pressed="${state.ageFilter === f.id}">
        ${f.emoji} ${f.label}
      </button>`,
  ).join('');
}

function renderAppsGrid() {
  const grid = $('#appsGrid');
  const empty = $('#emptyAppsState');
  const list = getVisibleApps();

  if (!list.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  const native = isNativeCapacitor();

  grid.innerHTML = list
    .map((app) => {
      const prog = state.progress.byId[app.id];
      const externalBtn = native
        ? ''
        : `<a class="btn btn-soft" href="${resolveAppUrl(app)}" target="_blank" rel="noopener" title="Mở ở tab mới">↗</a>`;
      return `
        <article class="app-card" style="--card-accent:${app.accent};--card-accent-soft:${app.accentSoft}">
          <div class="app-card-top">
            <div class="app-icon-wrap" aria-hidden="true">${app.icon}</div>
            <div class="app-badges">
              <span class="pill pill-accent">${escapeHtml(app.badge)}</span>
              <span class="pill">${escapeHtml(app.ageLabel)}</span>
            </div>
          </div>
          <h2>${escapeHtml(app.name)}</h2>
          <p class="app-tagline">${escapeHtml(app.tagline)}</p>
          <p class="app-desc">${escapeHtml(app.description)}</p>
          <div class="app-progress">
            <div class="app-progress-row">
              <span>${escapeHtml(prog.detail)}</span>
              <span>${prog.percent}%</span>
            </div>
            <div class="app-progress-bar">
              <div class="app-progress-fill" style="width:${prog.percent}%"></div>
            </div>
          </div>
          <div class="app-actions">
            <button class="btn btn-launch" data-launch="${app.id}" type="button">Vào học ngay →</button>
            ${externalBtn}
          </div>
        </article>`;
    })
    .join('');
}

function renderParentView() {
  $('#childNameInput').value = state.settings.childName;
  $('#childAgeSelect').value = state.settings.childAgeGroup;

  const hidden = new Set(state.settings.hiddenAppIds);
  $('#visibilityList').innerHTML = APPS.map(
    (app) => `
      <label class="vis-row">
        <span>${app.icon} ${escapeHtml(app.name)}</span>
        <input type="checkbox" data-toggle-app="${app.id}" ${hidden.has(app.id) ? '' : 'checked'} />
      </label>`,
  ).join('');

  $('#lastSyncText').textContent = `Cập nhật lúc ${new Date().toLocaleTimeString('vi-VN')}`;
  $('#progressTable').innerHTML = APPS.map((app) => {
    const p = state.progress.byId[app.id];
    return `
      <div class="pt-row">
        <div class="pt-name">
          <span style="font-size:24px">${app.icon}</span>
          <div>
            ${escapeHtml(app.name)}
            <small>${escapeHtml(app.categoryLabel)} · ${escapeHtml(app.ageLabel)}</small>
          </div>
        </div>
        <div class="pt-detail">${escapeHtml(p.detail)}</div>
        <div class="app-progress-bar">
          <div class="app-progress-fill" style="width:${p.percent}%;background:${app.accent}"></div>
        </div>
        <button class="btn btn-soft" data-launch="${app.id}" type="button">Mở</button>
      </div>`;
  }).join('');

  renderTimerUI();
}

function renderTimerUI() {
  const { remainingSec, running } = state.timer;
  const active = remainingSec > 0;
  const formatted = formatClock(remainingSec);

  $('#timerPillBtn').hidden = !active;
  $('#timerPillText').textContent = formatted;
  $('#wsTimerBadge').hidden = !active;
  $('#wsTimerBadge').textContent = `⏱️ ${formatted}`;

  $('#parentTimerText').textContent = active ? `${formatted}${running ? '' : ' (tạm dừng)'}` : 'Chưa bật';
  $('#timerToggleBtn').disabled = !active;
  $('#timerToggleBtn').textContent = running ? 'Tạm dừng' : 'Tiếp tục';
  $('#timerStopBtn').disabled = !active;
}

function startTimer(minutes) {
  stopTimer();
  state.timer.remainingSec = minutes * 60;
  state.timer.running = true;
  state.timer.intervalId = window.setInterval(() => {
    if (!state.timer.running) return;
    state.timer.remainingSec = Math.max(0, state.timer.remainingSec - 1);
    renderTimerUI();
    if (state.timer.remainingSec === 0) {
      stopTimer();
      $('#breakOverlay').hidden = false;
    }
  }, 1000);
  renderTimerUI();
}

function stopTimer() {
  if (state.timer.intervalId) {
    window.clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  state.timer.remainingSec = 0;
  state.timer.running = false;
  renderTimerUI();
}

function applyWorkspaceLockUI() {
  const locked = Boolean(state.settings.kidLock);
  const overlay = $('#workspaceOverlay');
  overlay.classList.toggle('kid-locked', locked);
  $('#wsSwitcher').hidden = locked;
  $('#wsOpenExternal').hidden = locked || isNativeCapacitor();
  const backBtn = $('#wsBackBtn');
  backBtn.setAttribute('aria-label', locked ? 'Thoát ứng dụng (cần phụ huynh)' : 'Về trang chủ');
  const backText = backBtn.querySelector('.ws-btn-text');
  const backIcon = backBtn.querySelector('.ws-btn-icon');
  if (backText) backText.textContent = locked ? 'Thoát (Phụ huynh)' : 'Trang chủ';
  if (backIcon) backIcon.textContent = locked ? '🔒' : '←';
  const lockBtn = $('#wsLockBtn');
  if (lockBtn) {
    lockBtn.hidden = locked;
  }
}

function setNativeKidLock(enable) {
  try {
    const plugin = window.Capacitor?.Plugins?.KidLock;
    if (!plugin) return;
    if (enable && typeof plugin.lock === 'function') {
      plugin.lock().catch(() => {});
    } else if (!enable && typeof plugin.unlock === 'function') {
      plugin.unlock().catch(() => {});
    }
  } catch { /* ignore on web */ }
}

function tryEnterFullscreen() {
  setNativeKidLock(true);
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  } catch { /* ignore */ }
}

function tryExitFullscreen() {
  setNativeKidLock(false);
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch { /* ignore */ }
}

function openWorkspace(appId) {
  const app = APPS.find((a) => a.id === appId);
  if (!app) return;

  state.activeAppId = app.id;
  state.settings = recordAppOpen(app.id);

  const url = resolveAppUrl(app);
  $('#wsAppTitle').textContent = `${app.icon} ${app.name}`;
  $('#wsFrame').src = url;
  $('#wsOpenExternal').href = url;

  const hidden = new Set(state.settings.hiddenAppIds);
  $('#wsSwitcher').innerHTML = APPS.filter((a) => !hidden.has(a.id))
    .map(
      (a) => `
        <button class="ws-chip ${a.id === app.id ? 'active' : ''}" data-switch="${a.id}" type="button">
          ${a.icon} ${escapeHtml(a.shortName)}
        </button>`,
    )
    .join('');

  applyWorkspaceLockUI();
  $('#workspaceOverlay').hidden = false;
  document.body.classList.add('modal-open');
  if (state.settings.kidLock) tryEnterFullscreen();
}

function closeWorkspace() {
  $('#workspaceOverlay').hidden = true;
  $('#wsFrame').src = 'about:blank';
  state.activeAppId = null;
  document.body.classList.remove('modal-open');
  tryExitFullscreen();
  refreshProgress();
}

function requestCloseWorkspace() {
  if (state.settings.kidLock) {
    openParentGate(() => closeWorkspace());
    return;
  }
  closeWorkspace();
}

function renderAll() {
  renderTopbar();
  renderHero();
  renderAgeFilters();
  renderAppsGrid();
  renderParentView();
  growth?.render();
}

// Event bindings
$('#brandHomeBtn').addEventListener('click', () => {
  state.tab = 'kid';
  renderTopbar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

$('#tabKidBtn').addEventListener('click', () => {
  state.tab = 'kid';
  parentUnlocked = false;
  refreshProgress();
});

$('#tabParentBtn').addEventListener('click', () => {
  requestParentTab();
});

$('#timerPillBtn').addEventListener('click', () => {
  requestParentTab();
});

$('#searchInput').addEventListener('input', (e) => {
  state.query = e.target.value;
  $('#clearSearchBtn').hidden = !state.query;
  renderAppsGrid();
});

$('#clearSearchBtn').addEventListener('click', () => {
  state.query = '';
  $('#searchInput').value = '';
  $('#clearSearchBtn').hidden = true;
  renderAppsGrid();
});

$('#resetFilterBtn').addEventListener('click', () => {
  state.query = '';
  state.ageFilter = 'all';
  $('#searchInput').value = '';
  $('#clearSearchBtn').hidden = true;
  renderAgeFilters();
  renderAppsGrid();
});

document.addEventListener('click', (e) => {
  const growthOpenBtn = e.target.closest('[data-open-growth], [data-growth-open]');
  if (growthOpenBtn) {
    if (growthOpenBtn.dataset.growthOpen) growth.openMission(growthOpenBtn.dataset.growthOpen);
    else growth.open();
    return;
  }
  const launchBtn = e.target.closest('[data-launch]');
  if (launchBtn) {
    openWorkspace(launchBtn.dataset.launch);
    return;
  }
  const ageBtn = e.target.closest('[data-age]');
  if (ageBtn) {
    state.ageFilter = ageBtn.dataset.age;
    growth?.syncAgeFilter(state.ageFilter);
    renderAgeFilters();
    renderAppsGrid();
    return;
  }
  const switchBtn = e.target.closest('[data-switch]');
  if (switchBtn) {
    if (state.settings.kidLock) return;
    openWorkspace(switchBtn.dataset.switch);
    return;
  }
  const presetBtn = e.target.closest('[data-minutes]');
  if (presetBtn) {
    startTimer(Number(presetBtn.dataset.minutes));
    return;
  }
  const rateBtn = e.target.closest('[data-audio-rate]');
  if (rateBtn) {
    const rate = Number(rateBtn.dataset.audioRate) || 1.0;
    state.settings.audioRate = rate;
    saveHubSettings(state.settings);
    renderAudioRateUI();
    try {
      $('#wsFrame')?.contentWindow?.postMessage({ type: 'sieu-app-audio-rate', rate }, '*');
    } catch { /* ignore */ }
    const msg = $('#audioRateSavedMsg');
    if (msg) {
      msg.textContent = `Đã áp dụng tốc độ ${rate}x cho cả 12 ứng dụng!`;
      window.setTimeout(() => { msg.textContent = ''; }, 2500);
    }
  }
});

$('#wsBackBtn').addEventListener('click', requestCloseWorkspace);
$('#wsLockBtn')?.addEventListener('click', () => {
  state.settings.kidLock = true;
  saveHubSettings(state.settings);
  renderKidLockUI();
  applyWorkspaceLockUI();
  tryEnterFullscreen();
});
$('#wsReloadBtn').addEventListener('click', () => {
  const frame = $('#wsFrame');
  if (frame.src && frame.src !== 'about:blank') {
    frame.src = frame.src;
  }
});

$('#refreshProgressBtn').addEventListener('click', refreshProgress);

$('#saveProfileBtn').addEventListener('click', () => {
  state.settings.childName = $('#childNameInput').value.trim();
  state.settings.childAgeGroup = $('#childAgeSelect').value;
  state.ageFilter = state.settings.childAgeGroup;
  saveHubSettings(state.settings);
  growth?.syncAgeFilter(state.ageFilter);
  renderAll();
  $('#profileSavedMsg').textContent = 'Đã lưu hồ sơ của bé!';
  window.setTimeout(() => { $('#profileSavedMsg').textContent = ''; }, 2500);
});

$('#visibilityList').addEventListener('change', (e) => {
  const input = e.target.closest('[data-toggle-app]');
  if (!input) return;
  const appId = input.dataset.toggleApp;
  const hidden = new Set(state.settings.hiddenAppIds);
  if (input.checked) hidden.delete(appId);
  else hidden.add(appId);
  state.settings.hiddenAppIds = [...hidden];
  saveHubSettings(state.settings);
  renderAll();
});

$('#timerToggleBtn').addEventListener('click', () => {
  if (state.timer.remainingSec <= 0) return;
  state.timer.running = !state.timer.running;
  renderTimerUI();
});

$('#timerStopBtn').addEventListener('click', stopTimer);

$('#breakCloseBtn').addEventListener('click', () => {
  $('#breakOverlay').hidden = true;
  if (state.activeAppId) closeWorkspace();
});

$('#breakExtendBtn').addEventListener('click', () => {
  $('#breakOverlay').hidden = true;
  startTimer(10);
});

$('#exportBackupBtn').addEventListener('click', () => {
  const snapshot = exportAllDataSnapshot();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `sieu-app-be-hoc-backup-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
  $('#backupStatusMsg').textContent = 'Đã tải xuống file sao lưu tiến độ!';
});

$('#importBackupInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const count = importAllDataSnapshot(JSON.parse(text));
    state.settings = loadHubSettings();
    refreshProgress();
    $('#backupStatusMsg').textContent = `Đã khôi phục ${count} mục dữ liệu thành công!`;
  } catch (err) {
    $('#backupStatusMsg').textContent = `Lỗi khôi phục: ${err.message}`;
  } finally {
    e.target.value = '';
  }
});

// Đồng bộ tự động khi các app nhúng cập nhật localStorage
window.addEventListener('storage', () => {
  state.progress = readAllAppsProgress();
  renderAll();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#parentGateOverlay').hidden) {
      $('#parentGateOverlay').hidden = true;
      return;
    }
    if (growth?.isOpen()) {
      growth.back();
      return;
    }
    if (state.activeAppId) requestCloseWorkspace();
  }
});

// Hỗ trợ nút Back vật lý trên Android APK (Capacitor)
try {
  window.Capacitor?.Plugins?.App?.addListener?.('backButton', () => {
    if (!$('#breakOverlay').hidden) {
      $('#breakOverlay').hidden = true;
      return;
    }
    if (growth?.isOpen()) {
      growth.back();
      return;
    }
    if (state.activeAppId) {
      requestCloseWorkspace();
      return;
    }
    if (state.tab === 'parent') {
      state.tab = 'kid';
      renderTopbar();
      return;
    }
    window.Capacitor?.Plugins?.App?.exitApp?.();
  });
} catch { /* ignore on web */ }

const AUDIO_RATE_LABELS = {
  0.75: '0.75x (Chậm)',
  0.85: '0.85x (Hơi chậm)',
  1: '1.0x (Chuẩn)',
  1.15: '1.15x (Hơi nhanh)',
  1.3: '1.3x (Nhanh)',
};

function renderAudioRateUI() {
  const rate = Number(state.settings.audioRate) || 1.0;
  const label = AUDIO_RATE_LABELS[rate] || `${rate}x`;
  const lblEl = $('#audioRateLabel');
  if (lblEl) lblEl.textContent = `Đang chọn: ${label}`;
  document.querySelectorAll('[data-audio-rate]').forEach((btn) => {
    const active = Math.abs(Number(btn.dataset.audioRate) - rate) < 0.01;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

let testRateAudio = null;
$('#testAudioRateBtn')?.addEventListener('click', () => {
  const rate = Number(state.settings.audioRate) || 1.0;
  try {
    if (testRateAudio) {
      testRateAudio.pause();
      testRateAudio.currentTime = 0;
    }
    const audio = new Audio('./assets/audio/sample-rate-test.mp3?v=16');
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    testRateAudio = audio;
    audio.play().catch(() => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('Xin chào bé yêu! Đây là giọng đọc tiếng Việt dùng chung cho cả mười một ứng dụng học tập của bé.');
        u.lang = 'vi-VN';
        u.rate = rate;
        window.speechSynthesis.speak(u);
      }
    });
  } catch { /* ignore */ }
});

let parentUnlocked = false;
let parentGateAnswer = 0;
let parentGateOnSuccess = null;

function openParentGate(onSuccess) {
  parentGateOnSuccess = onSuccess;
  buildParentGateQuestion();
  $('#parentGateOverlay').hidden = false;
}

function renderKidLockUI() {
  const locked = Boolean(state.settings.kidLock);
  const cb = $('#kidLockToggle');
  const txt = $('#kidLockStatusText');
  if (cb) cb.checked = locked;
  if (txt) {
    txt.textContent = locked
      ? '🔒 Đang BẬT — Bé không thể tự thoát app hay chuyển sang app khác'
      : '🔓 Đang TẮT — Bé có thể tự chuyển giữa các ứng dụng';
  }
}

$('#kidLockToggle')?.addEventListener('change', (e) => {
  state.settings.kidLock = Boolean(e.target.checked);
  saveHubSettings(state.settings);
  renderKidLockUI();
  if (state.activeAppId) {
    applyWorkspaceLockUI();
    if (state.settings.kidLock) tryEnterFullscreen();
    else tryExitFullscreen();
  } else if (!state.settings.kidLock) {
    setNativeKidLock(false);
  }
});

function buildParentGateQuestion() {
  const useMul = Math.random() < 0.65;
  let text = '';
  let ans = 0;
  if (useMul) {
    const a = 4 + Math.floor(Math.random() * 6); // 4..9
    const b = 3 + Math.floor(Math.random() * 6); // 3..8
    ans = a * b;
    text = `${a} × ${b} = ?`;
  } else {
    const a = 12 + Math.floor(Math.random() * 18); // 12..29
    const b = 11 + Math.floor(Math.random() * 17); // 11..27
    ans = a + b;
    text = `${a} + ${b} = ?`;
  }
  parentGateAnswer = ans;

  const opts = new Set([ans]);
  const offsets = [-6, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10];
  while (opts.size < 4) {
    const pick = ans + offsets[Math.floor(Math.random() * offsets.length)];
    if (pick > 0 && pick !== ans) opts.add(pick);
  }
  const shuffled = [...opts].sort(() => Math.random() - 0.5);

  $('#parentGateQuestion').textContent = text;
  $('#parentGateError').textContent = '';
  const wrap = $('#parentGateChoices');
  wrap.innerHTML = shuffled
    .map((n) => `<button class="gate-choice-btn" data-gate-ans="${n}" type="button">${n}</button>`)
    .join('');
}

function requestParentTab() {
  if (state.tab === 'parent' || parentUnlocked) {
    state.tab = 'parent';
    refreshProgress();
    return;
  }
  openParentGate(() => {
    parentUnlocked = true;
    state.tab = 'parent';
    refreshProgress();
  });
}

$('#parentGateChoices')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-gate-ans]');
  if (!btn) return;
  const val = Number(btn.dataset.gateAns);
  if (val === parentGateAnswer) {
    $('#parentGateOverlay').hidden = true;
    const cb = parentGateOnSuccess;
    parentGateOnSuccess = null;
    if (cb) cb();
  } else {
    $('#parentGateError').textContent = 'Chưa đúng rồi, hãy nhờ ba mẹ mở giúp nhé!';
    window.setTimeout(() => {
      if (!$('#parentGateOverlay').hidden) buildParentGateQuestion();
    }, 850);
  }
});

$('#parentGateCancelBtn')?.addEventListener('click', () => {
  $('#parentGateOverlay').hidden = true;
  parentGateOnSuccess = null;
});

renderAudioRateUI();
renderKidLockUI();

growth = createGrowthProgram({
  getSettings: () => state.settings,
  getAgeFilter: () => state.ageFilter,
  isAppHidden: (appId) => new Set(state.settings.hiddenAppIds).has(appId),
  getAppInfo: (appId) => APPS.find((app) => app.id === appId) || null,
  onProgressChange: () => refreshProgress(),
  onOpenApp: (appId) => openWorkspace(appId),
});

renderAll();
