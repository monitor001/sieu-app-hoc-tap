// Giao diện chương trình "Vườn Lớn Khôn" trong Siêu App.
// Chương trình là một lớp lộ trình nằm trên 12 ứng dụng, không thay đổi dữ liệu
// tiến độ hiện có của các ứng dụng con.

import {
  AGE_TRACKS,
  DOMAINS,
  getDomainTotals,
  getMission,
  getMissionsForBand,
  getTrack,
  getWeek,
  getWeekTheme,
} from './growth-data.js';
import {
  completeGrowthMission,
  getDomainStats,
  getGrowthSummary,
  getNextMission,
  getWeakestDomains,
  loadGrowthProgress,
  saveGrowthProgress,
  setGrowthBand,
} from './growth-progress.js';

const $ = (selector, root = document) => root.querySelector(selector);

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STAGE_EMOJI = ['🟫', '🌱', '🌿', '🌼', '🌸'];

export function createGrowthProgram({
  getSettings,
  getAgeFilter,
  isAppHidden,
  getAppInfo,
  onProgressChange,
  onOpenApp,
}) {
  const overlay = $('#growthOverlay');
  const content = $('#growthContent');
  const bandPills = $('#growthBandPills');
  const backBtn = $('#growthBackBtn');
  if (!overlay || !content || !bandPills || !backBtn) {
    // Môi trường test không có DOM: vẫn cho phép dùng các hàm dữ liệu thuần.
    return {
      render() {},
      open() {},
      close() {},
      back() {},
      isOpen: () => false,
      getDailyPlan: () => [],
      syncAgeFilter() {},
    };
  }

  let progress = loadGrowthProgress();
  let band = pickInitialBand();
  let view = 'overview';
  let currentMissionId = null;
  let selectedOption = null;
  let justCompletedId = null;

  function validBand(id) {
    return AGE_TRACKS.some((track) => track.id === id);
  }

  function pickInitialBand() {
    const filter = getAgeFilter?.();
    if (validBand(filter)) return filter;
    const profileBand = getSettings?.().childAgeGroup;
    if (validBand(profileBand)) return profileBand;
    return validBand(progress.band) ? progress.band : '3-5';
  }

  function currentBand() {
    return getTrack(band).id;
  }

  function isOpen() {
    return !overlay.hidden;
  }

  function stopSpeaking() {
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    try { window.Capacitor?.Plugins?.TextToSpeech?.stop?.(); } catch { /* ignore */ }
  }

  function speak(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const rate = Number(getSettings?.().audioRate) || 1;
    try {
      const plugin = window.Capacitor?.Plugins?.TextToSpeech;
      if (plugin?.speak) {
        plugin.stop?.();
        plugin.speak({ text: clean, language: 'vi-VN', rate });
        return;
      }
    } catch { /* thử web speech bên dưới */ }
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'vi-VN';
      utterance.rate = Math.min(1.3, Math.max(0.75, rate));
      window.speechSynthesis.speak(utterance);
    } catch { /* thiết bị không hỗ trợ */ }
  }

  function setBodyModal() {
    const workspaceOpen = !$('#workspaceOverlay')?.hidden;
    if (isOpen() || workspaceOpen) document.body.classList.add('modal-open');
    else document.body.classList.remove('modal-open');
  }

  function renderCard() {
    const root = $('#growthCard');
    if (!root) return;
    const track = getTrack(currentBand());
    const summary = getGrowthSummary(progress, track.id);
    root.innerHTML = `
      <div class="growth-card-main">
        <p class="growth-eyebrow">CHƯƠNG TRÌNH PHÁT TRIỂN TOÀN DIỆN · ${track.days} NGÀY</p>
        <h2 id="growthCardTitle">🌱 Vườn Lớn Khôn</h2>
        <p class="growth-copy">
          Mỗi ngày một nhiệm vụ ngắn 5–15 phút, luân phiên đủ <strong>7 miền phát triển</strong>:
          thể chất, ngôn ngữ, tư duy, cảm xúc – xã hội, khám phá khoa học, sáng tạo và công dân nhỏ.
          Bé vừa chơi, vừa làm việc thật, vừa thấy khu vườn của mình lớn lên.
        </p>
        <div class="growth-domain-row" aria-label="Bảy miền phát triển">
          ${DOMAINS.map((domain) => `<span class="growth-domain-pill" style="--g:${domain.color};--gs:${domain.soft}">${domain.icon} ${esc(domain.shortName)}</span>`).join('')}
        </div>
        <div class="growth-card-actions">
          <button class="btn btn-growth" data-open-growth type="button">${summary.nextMission ? `Vào nhiệm vụ ngày ${summary.nextMission.day} →` : 'Ngắm khu vườn →'}</button>
          <span class="growth-age-chip">${track.emoji} ${esc(track.label)} · ${esc(track.title)}</span>
        </div>
      </div>
      <div class="growth-card-side">
        <div class="growth-ring" style="--p:${summary.percent}" role="img" aria-label="Đã hoàn thành ${summary.percent}%">
          <div class="growth-ring-inner">
            <strong>${summary.percent}%</strong>
            <span>${summary.done}/${summary.total} nhiệm vụ</span>
          </div>
        </div>
        <p class="growth-card-note">${summary.streak > 0 ? `🔥 Chuỗi ${summary.streak} ngày` : '🌱 Bắt đầu hôm nay'}</p>
      </div>`;
  }

  function renderBandPills() {
    bandPills.innerHTML = AGE_TRACKS.map(
      (track) => `
        <button class="growth-band-pill ${track.id === currentBand() ? 'active' : ''}"
          data-growth-band="${track.id}" type="button" aria-pressed="${track.id === currentBand()}">
          <span class="growth-band-emoji">${track.emoji}</span> ${esc(track.label)}
        </button>`,
    ).join('');
  }

  function renderStats(summary) {
    const completeDomains = summary.domains.filter((item) => item.complete).length;
    const earnedBadges = summary.badges.filter((badge) => badge.earned).length;
    return `
      <div class="growth-stats">
        <div class="growth-stat"><strong>${summary.done}/${summary.total}</strong><span>nhiệm vụ</span></div>
        <div class="growth-stat"><strong>${summary.streak} 🔥</strong><span>chuỗi ngày</span></div>
        <div class="growth-stat"><strong>${completeDomains}/7</strong><span>miền đã nở hoa</span></div>
        <div class="growth-stat"><strong>${earnedBadges}/${summary.badges.length}</strong><span>huy hiệu</span></div>
      </div>`;
  }

  function renderGarden(summary) {
    return `
      <div class="growth-garden" aria-label="Khu vườn bảy miền">
        ${summary.domains.map((item) => `
          <div class="growth-plant ${item.complete ? 'complete' : ''}" title="${esc(item.domain.name)}: ${item.done}/${item.total} – ${esc(item.stageLabel)}">
            <span class="plant-stage">${STAGE_EMOJI[item.stageIndex]}</span>
            <span class="plant-icon">${item.domain.icon}</span>
            <span class="plant-label">${esc(item.domain.shortName)}</span>
            <span class="plant-progress">${item.done}/${item.total}</span>
          </div>`).join('')}
      </div>`;
  }

  function renderBadges(summary) {
    return `
      <div class="growth-badges">
        ${summary.badges.map((badge) => `
          <span class="growth-badge ${badge.earned ? 'earned' : ''}" title="${badge.earned ? 'Đã đạt' : `Cần ${badge.threshold} nhiệm vụ`}">
            ${badge.icon} ${esc(badge.label)}
          </span>`).join('')}
      </div>`;
  }

  function renderOverview() {
    const track = getTrack(currentBand());
    const summary = getGrowthSummary(progress, track.id);
    const completed = new Set(progress.completedMissionIds);
    const missions = getMissionsForBand(track.id);
    const weekNumbers = track.id === '0-3' ? [1, 2] : [1, 2, 3, 4];
    const next = summary.nextMission;

    content.innerHTML = `
      <section class="growth-hero">
        <div class="growth-hero-copy">
          <p class="growth-eyebrow">${track.emoji} ${esc(track.label)} · ${esc(track.title)}</p>
          <h2>${next ? `Hôm nay mình chăm một mầm nhé!` : 'Khu vườn của con đã nở hoa!'}</h2>
          <p class="growth-hero-sub">${esc(track.subtitle)}. Mỗi nhiệm vụ gồm một câu hỏi nhỏ và một việc làm thật; ba mẹ chỉ cần 5–15 phút mỗi ngày.</p>
          ${renderStats(summary)}
          ${summary.streak === 0 && !summary.started ? '<p class="growth-start-note">Chưa có gì phải vội: hãy bắt đầu từ nhiệm vụ ngày 1.</p>' : ''}
        </div>
        <div class="growth-hero-garden">
          ${renderGarden(summary)}
        </div>
      </section>
      ${next ? `
        <section class="growth-today">
          <div>
            <p class="growth-eyebrow">NHIỆM VỤ TIẾP THEO</p>
            <h3>Ngày ${next.day} · ${next.domain ? DOMAINS.find((d) => d.id === next.domain)?.icon : ''} ${esc(next.title)}</h3>
            <p>${esc(next.lead)}</p>
          </div>
          <button class="btn btn-growth" data-growth-mission="${next.id}" type="button">Bắt đầu ngay →</button>
        </section>` : `
        <section class="growth-today growth-complete">
          <div>
            <p class="growth-eyebrow">HOÀN THÀNH</p>
            <h3>Con đã đi hết ${track.days} ngày của lộ trình này!</h3>
            <p>Mình có thể chọn nhóm tuổi khác hoặc ôn lại những nhiệm vụ con thích.</p>
          </div>
        </section>`}
      <section class="growth-badge-section">
        <p class="growth-eyebrow">HUY HIỆU</p>
        ${renderBadges(summary)}
      </section>
      ${weekNumbers.map((week) => {
        const weekMissions = missions.filter((mission) => getWeek(mission.day) === week);
        if (!weekMissions.length) return '';
        const theme = getWeekTheme(week);
        const weekDone = weekMissions.filter((mission) => completed.has(mission.id)).length;
        return `
          <section class="growth-week">
            <div class="growth-week-head">
              <div>
                <p class="growth-eyebrow">TUẦN ${week} · ${esc(theme.title)}</p>
                <p class="growth-week-note">${esc(theme.note)}</p>
              </div>
              <span class="growth-week-count">${weekDone}/${weekMissions.length}</span>
            </div>
            <div class="growth-days">
              ${weekMissions.map((mission) => {
                const done = completed.has(mission.id);
                const domain = DOMAINS.find((item) => item.id === mission.domain);
                return `
                  <button class="growth-day ${done ? 'done' : ''} ${next && next.id === mission.id ? 'next' : ''}"
                    data-growth-mission="${mission.id}" type="button"
                    aria-label="Ngày ${mission.day}: ${esc(mission.title)}${done ? ' – đã hoàn thành' : ''}">
                    <span class="growth-day-top">
                      <span class="growth-day-num">Ngày ${mission.day}</span>
                      <span class="growth-day-domain" style="--g:${domain?.color || '#0369a1'};--gs:${domain?.soft || '#e0f2fe'}">${domain?.icon || '🌱'} ${esc(domain?.shortName || '')}</span>
                    </span>
                    <strong>${esc(mission.title)}</strong>
                    <span class="growth-day-meta">${done ? '✓ Đã xong' : `${mission.minutes} phút`}</span>
                  </button>`;
              }).join('')}
            </div>
          </section>`;
      }).join('')}
    `;
  }

  function renderMission() {
    const mission = getMission(currentMissionId);
    if (!mission) {
      view = 'overview';
      renderOverview();
      return;
    }
    const domain = DOMAINS.find((item) => item.id === mission.domain);
    const done = progress.completedMissionIds.includes(mission.id);
    const theme = getWeekTheme(getWeek(mission.day));
    const isCorrect = !mission.parentLed && selectedOption !== null && selectedOption === mission.answer;
    const appInfo = mission.appId ? getAppInfo?.(mission.appId) : null;
    const appHidden = mission.appId && isAppHidden?.(mission.appId);
    const next = getNextMission(progress, currentBand());

    const quizHtml = mission.parentLed ? '' : `
      <div class="mission-quiz">
        <p class="mission-question">${esc(mission.question)}</p>
        <div class="mission-options" role="group" aria-label="Chọn câu trả lời">
          ${mission.options.map((option, index) => {
            const chosen = selectedOption === index;
            const className = chosen ? (isCorrect ? 'correct' : 'wrong') : '';
            const disabled = isCorrect ? 'disabled' : '';
            return `
              <button class="mission-option ${className}" data-growth-option="${index}" type="button" ${disabled}>
                <span class="mission-option-letter">${String.fromCharCode(65 + index)}</span>
                <span>${esc(option)}</span>
              </button>`;
          }).join('')}
        </div>
        ${selectedOption !== null ? `
          <div class="mission-feedback ${isCorrect ? 'ok' : 'retry'}" role="status" aria-live="polite">
            <strong>${isCorrect ? '✅ Chính xác!' : '🌱 Chưa đúng rồi.'}</strong>
            <span>${esc(mission.explain)}</span>
            ${isCorrect ? '' : '<button class="mission-retry" data-growth-retry type="button">Thử lại nhé</button>'}
          </div>` : ''}
      </div>`;

    content.innerHTML = `
      <article class="growth-mission">
        <button class="growth-mission-back" data-growth-overview type="button">← Tất cả nhiệm vụ</button>
        <div class="mission-head">
          <span class="mission-day">Ngày ${mission.day} · Tuần ${getWeek(mission.day)} · ${esc(theme.title)}</span>
          <span class="mission-domain" style="--g:${domain?.color || '#0369a1'};--gs:${domain?.soft || '#e0f2fe'}">${domain?.icon || '🌱'} ${esc(domain?.name || '')}</span>
        </div>
        <h2>${esc(mission.title)}</h2>
        <p class="mission-lead">${esc(mission.lead)}</p>
        <button class="mission-read" data-growth-read type="button">🔊 Nghe đọc</button>
        ${quizHtml}
        <section class="mission-do">
          <p class="growth-eyebrow">${mission.parentLed ? 'BA MẸ CHƠI CÙNG CON' : 'CHƠI THẬT HÔM NAY'}</p>
          <p>${esc(mission.doNow)}</p>
        </section>
        <details class="mission-parent">
          <summary>💡 Gợi ý cho ba mẹ</summary>
          <p>${esc(mission.parentTip)}</p>
        </details>
        ${appInfo && !appHidden ? `
          <button class="mission-app-link" data-growth-app="${esc(mission.appId)}" type="button">
            ${appInfo.icon} Luyện thêm trong ${esc(appInfo.name)} →
          </button>` : ''}
        ${justCompletedId === mission.id ? `
          <div class="mission-reward" role="status" aria-live="polite">
            <span aria-hidden="true">🌸🌟</span>
            <strong>Con vừa trồng thêm một bông hoa!</strong>
            <span>Khu vườn của con lớn thêm một chút rồi.</span>
          </div>` : ''}
        <div class="mission-complete-row">
          <button class="btn btn-growth" data-growth-complete="${mission.id}" type="button" ${done ? 'disabled' : ''}>
            ${done ? '✓ Đã hoàn thành' : (mission.parentLed ? 'Ba mẹ đã chơi cùng con' : 'Con đã làm xong')}
          </button>
          ${done && next ? `<button class="btn btn-soft" data-growth-mission="${next.id}" type="button">Nhiệm vụ tiếp theo →</button>` : ''}
        </div>
        ${done ? '<p class="mission-done-note">Nhiệm vụ này đã được ghi vào khu vườn. Con có thể mở lại để ôn bất cứ lúc nào.</p>' : ''}
      </article>`;
  }

  function renderOverlay() {
    renderBandPills();
    backBtn.textContent = view === 'mission' ? '← Vườn' : '← Đóng';
    if (view === 'mission') renderMission();
    else renderOverview();
  }

  function renderParentPanel() {
    const root = $('#growthParentPanel');
    if (!root) return;
    const track = getTrack(currentBand());
    const summary = getGrowthSummary(progress, track.id);
    const weakest = getWeakestDomains(progress, track.id);
    root.hidden = false;
    root.innerHTML = `
      <div class="panel-head-row">
        <div>
          <h3>🌱 Cân bằng 7 miền phát triển</h3>
          <p class="panel-desc">Tiến độ chương trình Vườn Lớn Khôn cho nhóm ${esc(track.label)} (${esc(track.title)}).</p>
        </div>
        <button class="btn btn-soft" data-open-growth type="button">Mở chương trình</button>
      </div>
      <div class="growth-parent-grid">
        ${summary.domains.map((item) => `
          <div class="growth-parent-row">
            <div class="growth-parent-label">
              <span>${item.domain.icon} ${esc(item.domain.shortName)}</span>
              <small>${item.stageLabel} · ${item.done}/${item.total}</small>
            </div>
            <div class="growth-parent-bar"><span style="width:${item.percent}%;background:${item.domain.color}"></span></div>
          </div>`).join('')}
      </div>
      <p class="growth-parent-advice">
        ${weakest.length
          ? `Gợi ý tuần này: ưu tiên <strong>${esc(weakest[0].domain.name)}</strong> và chọn một nhiệm vụ ngắn mỗi ngày thay vì học dồn.`
          : 'Hãy chọn một nhóm tuổi khác nếu con đã đi hết lộ trình hiện tại.'}
      </p>`;
  }

  function render() {
    renderCard();
    renderOverlay();
    renderParentPanel();
  }

  function open() {
    if (!isOpen()) {
      view = 'overview';
      currentMissionId = null;
      selectedOption = null;
      justCompletedId = null;
      overlay.hidden = false;
      setBodyModal();
    }
    renderOverlay();
  }

  function openMission(missionId) {
    const mission = getMission(missionId);
    if (!mission) {
      open();
      return;
    }
    view = 'mission';
    currentMissionId = mission.id;
    selectedOption = null;
    justCompletedId = null;
    overlay.hidden = false;
    setBodyModal();
    renderOverlay();
    content.scrollTop = 0;
  }

  function close() {
    if (!isOpen()) return;
    stopSpeaking();
    overlay.hidden = true;
    view = 'overview';
    currentMissionId = null;
    selectedOption = null;
    justCompletedId = null;
    setBodyModal();
  }

  function back() {
    if (view === 'mission') {
      view = 'overview';
      currentMissionId = null;
      selectedOption = null;
      justCompletedId = null;
      stopSpeaking();
      renderOverlay();
      content.scrollTop = 0;
    } else {
      close();
    }
  }

  function syncAgeFilter(filter) {
    if (!validBand(filter)) return;
    const next = setGrowthBand(progress, filter);
    if (next.band !== currentBand()) {
      progress = next;
      band = next.band;
      view = 'overview';
      currentMissionId = null;
      render();
      onProgressChange?.();
    }
  }

  function getDailyPlan() {
    const trackBand = currentBand();
    const summary = getGrowthSummary(progress, trackBand);
    const plan = [];
    if (summary.nextMission) {
      const domain = DOMAINS.find((item) => item.id === summary.nextMission.domain);
      plan.push({ type: 'mission', mission: summary.nextMission, domain });
    }
    const weakest = getWeakestDomains(progress, trackBand);
    const excludedDomain = summary.nextMission?.domain || null;
    const pickedApps = new Set();
    for (const item of weakest) {
      if (item.domain.id === excludedDomain) continue;
      const appId = item.domain.apps.find(
        (id) => !pickedApps.has(id) && !isAppHidden?.(id) && getAppInfo?.(id),
      );
      if (appId) {
        pickedApps.add(appId);
        plan.push({ type: 'app', app: getAppInfo(appId), domain: item.domain });
      }
      if (pickedApps.size >= 2) break;
    }
    return plan;
  }

  function bindEvents() {
    overlay.addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target || !overlay.contains(target)) return;
      if (target.matches('[data-growth-band]')) {
        const nextBand = target.dataset.growthBand;
        if (!validBand(nextBand)) return;
        progress = setGrowthBand(progress, nextBand);
        band = nextBand;
        view = 'overview';
        currentMissionId = null;
        selectedOption = null;
        render();
        onProgressChange?.();
        return;
      }
      if (target.matches('[data-growth-mission]')) {
        openMission(target.dataset.growthMission);
        return;
      }
      if (target.matches('[data-growth-overview]')) {
        view = 'overview';
        currentMissionId = null;
        selectedOption = null;
        justCompletedId = null;
        stopSpeaking();
        renderOverlay();
        content.scrollTop = 0;
        return;
      }
      if (target.matches('[data-growth-option]')) {
        selectedOption = Number(target.dataset.growthOption);
        justCompletedId = null;
        renderOverlay();
        return;
      }
      if (target.matches('[data-growth-retry]')) {
        selectedOption = null;
        renderOverlay();
        return;
      }
      if (target.matches('[data-growth-read]')) {
        const mission = getMission(currentMissionId);
        if (!mission) return;
        const text = mission.parentLed
          ? `${mission.title}. ${mission.lead}. ${mission.doNow} Ba mẹ lưu ý: ${mission.parentTip}`
          : `${mission.title}. ${mission.lead}. Câu hỏi: ${mission.question}. ${mission.options.map((option, i) => `${String.fromCharCode(65 + i)}: ${option}`).join('. ')}`;
        speak(text);
        return;
      }
      if (target.matches('[data-growth-complete]')) {
        const result = completeGrowthMission(progress, target.dataset.growthComplete);
        if (!result.mission) return;
        progress = result.progress;
        justCompletedId = result.newlyCompleted ? result.mission.id : null;
        if (result.newlyCompleted) {
          speak('Giỏi quá! Con vừa trồng thêm một bông hoa cho khu vườn của mình.');
        }
        render();
        onProgressChange?.();
        return;
      }
      if (target.matches('[data-growth-app]')) {
        const appId = target.dataset.growthApp;
        close();
        onOpenApp?.(appId);
      }
    });

    backBtn.addEventListener('click', back);
  }

  bindEvents();
  render();

  return {
    render,
    open,
    openMission,
    close,
    back,
    isOpen,
    getDailyPlan,
    syncAgeFilter,
    getBand: currentBand,
    getProgress: () => progress,
  };
}
