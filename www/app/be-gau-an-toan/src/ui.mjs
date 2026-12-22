import { chooseOption, advanceScene, VERDICT } from './game.mjs';
import { createAudioController } from './audio.mjs';
import { createSpeechController } from './speech.mjs';
import { artUrlForSituation } from './art.mjs';
import { drawSafetyScene } from './scene-art.mjs';
import {
  MODULES,
  SERIES,
  createCurriculumState,
  selectLesson,
  completeLesson,
  returnToModuleHub,
  getCurriculumProgress,
  findModule,
  findLesson,
  modulesForTrack,
  setTrack,
} from './curriculum.mjs';

const $ = (selector) => document.querySelector(selector);
const coverPanel = $('#coverPanel');
const modulePanel = $('#modulePanel');
const lessonPanel = $('#lessonPanel');
const gamePanel = $('#gamePanel');
const finishPanel = $('#finishPanel');
const moduleGrid = $('#moduleGrid');
const lessonGrid = $('#lessonGrid');
const choiceGrid = $('#choiceGrid');

const saved = loadSavedProgress();
let curriculum = createCurriculumState();
if (saved) {
  curriculum = {
    ...curriculum,
    completedLessonIds: saved.completedLessonIds,
    track: saved.track,
  };
}
let activeModule = null;
let activeLesson = null;
let game = null;
let lastScene = null;
let lastCueKey = null;
let queueNextCue = false;
let audioState = 'idle';
/** Đáp án đang được chọn (chưa xác nhận) — chỉ đọc text, chưa chấm đúng/sai. */
let pendingChoice = null;

const audio = createAudioController();
const speech = createSpeechController({ muted: () => audio.isMuted() });

function announceAudioStatus(text, { busy = false } = {}) {
  const status = $('#audioStatus');
  if (!status) return;
  status.textContent = text;
  status.setAttribute('aria-busy', busy ? 'true' : 'false');
}

function playCue(kind) {
  try { audio.play(kind); } catch { /* bỏ qua */ }
}

function say(text, options) {
  try { return speech.speak(text, options); } catch { return false; }
}

function runSpeech(text, options) {
  if (audio.isMuted()) {
    announceAudioStatus('Âm thanh đang tắt.');
    return false;
  }
  announceAudioStatus('Đang phát âm thanh…', { busy: true });
  audioState = 'speaking';
  const result = say(text, options);
  if (!result) {
    audioState = 'idle';
    announceAudioStatus('Máy chưa phát được âm. Bé vẫn bấm chọn được nhé.');
    return false;
  }
  window.setTimeout(() => {
    if (audioState === 'speaking') {
      audioState = 'idle';
      announceAudioStatus(audio.isMuted() ? 'Âm thanh đang tắt.' : 'Sẵn sàng nghe.');
    }
  }, 1800);
  return result;
}

function stopSpeaking() {
  try { speech.cancel(); } catch { /* bỏ qua */ }
  if (audioState === 'speaking') audioState = 'idle';
  announceAudioStatus(audio.isMuted() ? 'Âm thanh đang tắt.' : 'Sẵn sàng nghe.');
}

function setScreen(screen) {
  coverPanel.hidden = screen !== 'cover';
  modulePanel.hidden = screen !== 'modules';
  lessonPanel.hidden = screen !== 'lessons';
  gamePanel.hidden = screen !== 'game';
  finishPanel.hidden = screen !== 'finish';
}

function renderProgress() {
  const progress = getCurriculumProgress(curriculum);
  $('#curriculumProgress').textContent = `${progress.completed} / ${progress.total}`;
  $('#curriculumProgressFill').style.width = `${(progress.completed / Math.max(progress.total, 1)) * 100}%`;
}


const STORAGE_KEY = 'be-gau-an-toan-v1';

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const completedLessonIds = Array.isArray(data.completedLessonIds)
      ? data.completedLessonIds.filter((id) => typeof id === 'string' && findLesson(id))
      : [];
    const lastLessonId = typeof data.lastLessonId === 'string' && findLesson(data.lastLessonId)
      ? data.lastLessonId
      : null;
    const track = ['mam-non', 'tieu-hoc', 'all'].includes(data.track) ? data.track : 'mam-non';
    return { completedLessonIds, lastLessonId, track };
  } catch {
    return null;
  }
}

function persistProgress(extra = {}) {
  try {
    const lastLessonId = extra.lastLessonId !== undefined
      ? extra.lastLessonId
      : (curriculum.currentLessonId || activeLesson?.id || loadSavedProgress()?.lastLessonId || null);
    const payload = {
      completedLessonIds: curriculum.completedLessonIds,
      lastLessonId,
      track: curriculum.track ?? 'mam-non',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* bỏ qua: chế độ riêng tư / không có storage */
  }
}

function clearSavedProgress() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* bỏ qua */ }
}

function renderCoverContinue() {
  const btn = document.getElementById('continueLessonButton');
  const note = document.getElementById('continueLessonNote');
  const resetBtn = document.getElementById('resetProgressButton');
  const savedState = loadSavedProgress();
  const last = savedState?.lastLessonId ? findLesson(savedState.lastLessonId) : null;
  const done = savedState?.completedLessonIds?.length ?? 0;
  if (btn) {
    if (last) {
      btn.hidden = false;
      const mod = findModule(last.moduleId);
      btn.textContent = `Tiếp tục: ${last.title}`;
      btn.setAttribute('aria-label', `Tiếp tục bài gần nhất: ${last.title}${mod ? ' - ' + mod.title : ''}`);
    } else {
      btn.hidden = true;
      btn.textContent = 'Tiếp tục bài gần nhất';
      btn.removeAttribute('aria-label');
    }
  }
  if (note) {
    if (last) {
      const mod = findModule(last.moduleId);
      note.hidden = false;
      note.textContent = `Bài gần nhất: ${mod ? mod.title + ' · ' : ''}${last.title}. Tiến độ đã lưu trên máy này (${done}/${SERIES.totalLessons} bài).`;
    } else if (done > 0) {
      note.hidden = false;
      note.textContent = `Đã lưu tiến độ ${done}/${SERIES.totalLessons} bài trên máy này.`;
    } else {
      note.hidden = true;
      note.textContent = '';
    }
  }
  if (resetBtn) resetBtn.hidden = !(done > 0 || last);
}

function continueLastLesson() {
  const savedState = loadSavedProgress();
  const last = savedState?.lastLessonId ? findLesson(savedState.lastLessonId) : null;
  if (last) {
    startLesson(last.id);
    return;
  }
  openModuleCatalogue();
}

function resetProgress() {
  const ok = window.confirm('Xóa tiến độ đã lưu trên máy này? Bài đã học và bài gần nhất sẽ bị xóa.');
  if (!ok) return;
  clearSavedProgress();
  curriculum = { ...createCurriculumState(), track: curriculum.track ?? 'mam-non' };
  activeModule = null;
  activeLesson = null;
  game = null;
  lastScene = null;
  renderProgress();
  renderCoverContinue();
  renderModuleList();
}
function openModuleCatalogue() {
  renderModuleList();
  setScreen('modules');
  $('#hubTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToCover() {
  curriculum = returnToModuleHub(curriculum);
  activeModule = null;
  activeLesson = null;
  game = null;
  lastCueKey = null;
  stopSpeaking();
  setScreen('cover');
  $('#coverTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderModuleList() {
  renderProgress();
  const track = curriculum.track ?? 'mam-non';
  document.querySelectorAll('[data-track-btn]').forEach((btn) => {
    const active = btn.getAttribute('data-track-btn') === track;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.classList.toggle('is-active', active);
  });
  const eyebrow = $('#hubEyebrow');
  if (eyebrow) {
    eyebrow.textContent =
      track === 'mam-non'
        ? 'LỘ TRÌNH MẦM NON · ƯU TIÊN 3–6 TUỔI'
        : track === 'tieu-hoc'
          ? 'LỘ TRÌNH TIỂU HỌC · LỚP 1–5'
          : 'LỘ TRÌNH ĐẦY ĐỦ · MỌI MODULE';
  }
  const list = modulesForTrack(track);
  moduleGrid.replaceChildren(...list.map((mod) => {
    const done = mod.lessons.filter((lesson) => curriculum.completedLessonIds.includes(lesson.id)).length;
    const card = document.createElement('article');
    card.className = `grade-card${done === mod.lessons.length ? ' completed' : ''}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'grade-card-button';
    button.setAttribute('aria-label', `Xem ${mod.lessonCount} bài của ${mod.title}`);

    const icon = document.createElement('span');
    icon.className = 'grade-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = mod.icon;
    const label = document.createElement('span');
    label.className = 'grade-label';
    label.textContent = 'BƯỚC 1 · MODULE';
    const title = document.createElement('strong');
    title.className = 'grade-title';
    title.textContent = mod.title;
    const overview = document.createElement('span');
    overview.className = 'grade-overview';
    overview.textContent = mod.overview;
    const meta = document.createElement('span');
    meta.className = 'grade-meta';
    meta.textContent = `${done} / ${mod.lessonCount} bài · ${mod.situationCount} tình huống`;
    const action = document.createElement('span');
    action.className = 'grade-card-action';
    action.textContent = 'Chọn module này →';

    button.append(icon, label, title, overview, meta, action);
    button.addEventListener('click', () => openModule(mod.id));
    card.append(button);
    return card;
  }));
}

function onSelectTrack(track) {
  curriculum = setTrack(curriculum, track);
  renderModuleList();
}

function openModule(moduleId) {
  activeModule = findModule(moduleId);
  if (!activeModule) return;
  renderLessonList();
  setScreen('lessons');
  $('#lessonPageTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderLessonList() {
  const lessons = activeModule.lessons;
  const done = lessons.filter((lesson) => curriculum.completedLessonIds.includes(lesson.id)).length;
  $('#lessonPageEyebrow').textContent = `BƯỚC 2 · ${activeModule.title.toLocaleUpperCase('vi-VN')}`;
  $('#lessonPageTitle').textContent = `Chọn bài · ${activeModule.title}`;
  $('#lessonPageDescription').textContent = `${activeModule.overview} Mỗi bài có 5 câu. Bấm loa để nghe lại.`;
  $('#gradeLessonProgress').textContent = `${done} / ${lessons.length}`;
  lessonGrid.replaceChildren(...lessons.map((lesson, index) => {
    const completed = curriculum.completedLessonIds.includes(lesson.id);
    const card = document.createElement('article');
    card.className = `lesson-card${completed ? ' is-complete' : ''}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-card-button';
    button.setAttribute('aria-label', `Bắt đầu bài ${index + 1}: ${lesson.title}`);
    const heading = document.createElement('span');
    heading.className = 'lesson-card-heading';
    const number = document.createElement('span');
    number.className = 'lesson-number';
    number.textContent = `BÀI ${index + 1}`;
    const status = document.createElement('span');
    status.className = 'lesson-status';
    status.textContent = completed ? 'ĐÃ HỌC ✓' : '5 TÌNH HUỐNG';
    heading.append(number, status);
    const title = document.createElement('strong');
    title.className = 'lesson-title';
    title.textContent = lesson.title;
    const objective = document.createElement('span');
    objective.className = 'lesson-card-objective';
    objective.textContent = lesson.objective;
    const band = document.createElement('span');
    band.className = 'lesson-card-action';
    band.textContent = completed ? 'Học lại bài →' : `Độ tuổi gợi ý: ${lesson.gradeBand} · Bắt đầu →`;
    button.append(heading, title, objective, band);
    button.addEventListener('click', () => startLesson(lesson.id));
    card.append(button);
    return card;
  }));
}

function startLesson(lessonId) {
  curriculum = selectLesson(curriculum, lessonId);
  activeLesson = findLesson(lessonId);
  activeModule = findModule(activeLesson.moduleId);
  game = curriculum.currentGame;
  lastCueKey = null;
  stopSpeaking();
  persistProgress({ lastLessonId: lessonId });
  renderCoverContinue();
  renderGame();
  $('#sceneTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToLessons() {
  curriculum = returnToModuleHub(curriculum);
  game = null;
  lastCueKey = null;
  stopSpeaking();
  if (!activeModule) {
    returnToModules();
    return;
  }
  renderLessonList();
  setScreen('lessons');
  $('#lessonPageTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToModules() {
  curriculum = returnToModuleHub(curriculum);
  activeModule = null;
  activeLesson = null;
  game = null;
  lastCueKey = null;
  stopSpeaking();
  renderModuleList();
  setScreen('modules');
  $('#hubTitle').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function completeLessonFlow() {
  curriculum = completeLesson({ ...curriculum, currentGame: game });
  renderProgress();
  persistProgress({ lastLessonId: activeLesson?.id ?? null });
  renderCoverContinue();
  const progress = getCurriculumProgress(curriculum);
  const lessonNumber = activeModule.lessons.findIndex((lesson) => lesson.id === activeLesson.id) + 1;
  const total = game.scenes.length;
  const safeCount = game.stars;
  const retryCount = Math.max(0, game.attempts ?? 0);
  $('#finishEyebrow').textContent = `${progress.completed} / ${progress.total} BÀI ĐÃ HỌC`;
  $('#finishTitle').textContent = `Bài ${lessonNumber}: ${activeLesson.title} · Hoàn thành!`;
  $('#finishCopy').textContent = `Bé đã hoàn thành ${total} tình huống trong bài này.`;
  const summary = $('#finishSummary');
  if (summary) {
    summary.hidden = false;
    summary.textContent = `Tóm tắt lần thử: hoàn thành ${total} tình huống · chọn lại ${retryCount} lần · tiến độ ${progress.completed}/${progress.total} bài.`;
  }
  $('#classPrompt').textContent = activeLesson.teacherPrompt;
  const parentBlock = $('#parentNoteBlock');
  const parentText = $('#parentNote');
  if (parentBlock && parentText) {
    if (activeLesson.parentNote) {
      parentBlock.hidden = false;
      parentText.textContent = activeLesson.parentNote;
    } else {
      parentBlock.hidden = true;
      parentText.textContent = '';
    }
  }
  $('#returnHubButton').textContent = `Về danh sách bài · ${activeModule.title}`;
  $('#restartButton').textContent = 'Học lại bài này ↻';
  $('#finishSafetyNote').textContent = 'Ngoài đời, luôn cùng người lớn. Đây là bài luyện tập bổ trợ, không thay giám sát thật và chưa được chuyên gia duyệt.';
  $('#finishStars').textContent = Array(total).fill('★').join(' ');
  $('#finishStars').setAttribute('aria-label', `${total} tình huống đã hoàn thành`);
  lastCueKey = null;
  playCue('finish');
  runSpeech('Bé đã hoàn thành bài này. Hãy cùng người lớn trò chuyện nhé.', { clipKey: 'complete' });
  setScreen('finish');
}

function speakSituation(scene) {
  if (!scene) return;
  const hazard = scene.hazard ? `Nguy cơ: ${scene.hazard}. ` : '';
  const prompt = (scene.prompt ?? '').replace(/[.\s]+$/, '');
  runSpeech(`${hazard}${prompt}`, { clipKey: scene.id });
}

function speakChoiceText(choice, scene = lastScene) {
  if (!choice || !scene) return;
  const answerText = choice.text.replace(/[.\s]+$/, '');
  playCue('start');
  runSpeech(answerText, { clipKey: `${scene.id}__ans-${choice.id}` });
}

/** Bước 1: chạm đáp án → chỉ đánh dấu + đọc nội dung (KHÔNG chấm đúng/sai). */
function onPickChoice(choice) {
  if (!game || game.awaitingNext || game.completed) return;
  // Sau lần chọn sai: cho chọn lại — xóa verdict/khuyến nghị cũ
  if (game.verdict) {
    game = {
      ...game,
      verdict: null,
      feedback: 'Chạm 1 đáp án để nghe.',
      feedbackKind: 'hint',
    };
  }
  pendingChoice = choice;
  // Chỉ đọc đáp án — không đọc đúng/sai, không đọc khuyến nghị
  speakChoiceText(choice);
  highlightPendingChoice();
  renderConfirmAndFeedback();
}

/** Bước 2: bấm “Chọn đáp án” → mới thông báo đúng/sai → rồi khuyến nghị. */
function onConfirmChoice() {
  if (!game || !pendingChoice || game.awaitingNext || game.completed) return;
  const choice = pendingChoice;
  // Giữ highlight đáp án đã xác nhận; xóa pending sau khi chấm
  const confirmedId = choice.id;
  pendingChoice = null;
  const wasSafe = choice.safe;
  game = chooseOption(game, choice.id);
  playCue(wasSafe ? 'correct' : 'wrong');
  runSpeech(VERDICT[game.verdict], {
    clipKey: game.verdict === 'correct' ? 'verdict-correct' : 'verdict-retry',
  });
  runSpeech(choice.feedback, {
    clipKey: `${lastScene?.id ?? ''}__fb-${choice.id}`,
    queue: true,
  });
  queueNextCue = false;
  // Đánh dấu đáp án vừa xác nhận
  choiceGrid.querySelectorAll('[role="radio"]').forEach((button) => {
    const selected = button.dataset.choiceId === confirmedId;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-checked', selected ? 'true' : 'false');
    button.tabIndex = selected ? 0 : -1;
  });
  renderConfirmAndFeedback();
  if (game.verdict === 'correct') {
    $('#nextSceneButton').focus({ preventScroll: true });
  } else {
    const selected = choiceGrid.querySelector(`[data-choice-id="${confirmedId}"]`);
    if (selected) selected.focus({ preventScroll: true });
  }
}

function focusChoiceByIndex(index) {
  const buttons = [...choiceGrid.querySelectorAll('[role="radio"]')];
  if (!buttons.length) return;
  const total = buttons.length;
  const next = ((index % total) + total) % total;
  buttons.forEach((button, i) => {
    button.tabIndex = i === next ? 0 : -1;
  });
  buttons[next].focus({ preventScroll: true });
}

function highlightPendingChoice() {
  const buttons = [...choiceGrid.querySelectorAll('[role="radio"]')];
  buttons.forEach((button) => {
    const selected = Boolean(pendingChoice && button.dataset.choiceId === pendingChoice.id);
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-checked', selected ? 'true' : 'false');
    button.tabIndex = selected ? 0 : -1;
  });
  if (pendingChoice) return;
  buttons.forEach((button, index) => {
    button.tabIndex = index === 0 ? 0 : -1;
  });
}

function renderConfirmAndFeedback() {
  const confirm = $('#confirmChoiceButton');
  const verdict = $('#verdict');
  const next = $('#nextSceneButton');
  const feedback = $('#feedback');
  if (!confirm || !verdict || !next || !feedback) return;

  const waitingNext = Boolean(game?.awaitingNext);
  const canConfirm = Boolean(
    pendingChoice && game && !waitingNext && !game.completed,
  );

  // Nút “Chọn đáp án” luôn hiện khi chưa sang bước kế tiếp; chỉ bật khi đã chạm 1 đáp án
  confirm.hidden = waitingNext;
  confirm.disabled = !canConfirm;
  confirm.setAttribute('aria-disabled', canConfirm ? 'false' : 'true');

  if (game?.verdict) {
    verdict.hidden = false;
    verdict.textContent = VERDICT[game.verdict];
    verdict.className = `verdict verdict-${game.verdict}`;
  } else {
    verdict.hidden = true;
    verdict.textContent = '';
    verdict.className = 'verdict';
  }

  next.hidden = !waitingNext;
  next.textContent = game && game.sceneIndex + 1 >= game.scenes.length
    ? 'Xem kết quả →'
    : 'Câu tiếp theo →';

  // Chỉ hiện khuyến nghị SAU khi đã bấm “Chọn đáp án” (có verdict)
  if (game?.verdict) {
    feedback.textContent = game.feedback;
    feedback.className = `feedback ${game.feedbackKind}`;
  } else if (pendingChoice) {
    feedback.textContent = 'Đã nghe. Bấm “Chọn đáp án” nhé.';
    feedback.className = 'feedback hint';
  } else {
    feedback.textContent = 'Chạm 1 đáp án để nghe.';
    feedback.className = 'feedback hint';
  }
}

function renderGame() {
  if (game.completed) {
    completeLessonFlow();
    return;
  }
  pendingChoice = null;
  setScreen('game');
  const scene = game.scenes[game.sceneIndex];
  lastScene = scene;
  const lessonNumber = activeModule.lessons.findIndex((lesson) => lesson.id === activeLesson.id) + 1;
  $('#activityLabel').textContent = `BƯỚC 3 · ${activeModule.title} · BÀI ${lessonNumber}`.toLocaleUpperCase('vi-VN');
  $('#sceneProgress').textContent = `${game.sceneIndex + 1} / ${game.scenes.length}`;
  $('#sceneKicker').textContent = `TÌNH HUỐNG ${game.sceneIndex + 1} / ${game.scenes.length} · ${activeModule.title} · BÀI ${lessonNumber}`;
  $('#sceneTitle').textContent = scene.title;
  $('#scenePrompt').textContent = scene.prompt;
  $('#lessonObjective').textContent = activeLesson.objective;
  $('#sceneStamp').textContent = `${scene.icon} · ${activeModule.title}`;
  $('#hazardLabel').textContent = `NGUY CƠ: ${scene.hazard || 'Cần chú ý an toàn'}`;
  $('#stars').textContent = `${'★ '.repeat(game.stars)}${'☆ '.repeat(game.scenes.length - game.stars)}`.trim();
  $('#stars').setAttribute('aria-label', `${game.stars} trên ${game.scenes.length} sao`);
  $('#progressFill').style.width = `${(game.stars / game.scenes.length) * 100}%`;
  $('#exitActivityButton').textContent = '← Danh sách bài';
  $('#exitActivityButton').setAttribute('aria-label', 'Quay lại danh sách bài');

  const canvas = $('#sceneArt');
  const artImage = $('#sceneArtImage');
  const artStatus = $('#artStatus');
  const artLabel = `${scene.title}. ${scene.prompt}. Minh họa tình huống.`;
  canvas.setAttribute('aria-label', artLabel);
  artImage.hidden = true;
  artImage.removeAttribute('src');
  artImage.alt = '';
  artImage.classList.remove('is-pending-art');
  canvas.hidden = true;
  if (artStatus) {
    artStatus.hidden = false;
    artStatus.textContent = 'Đang tải hình…';
  }

  const candidates = artUrlForSituation(scene.id) || [];
  // Giữ canvas/img ẩn trong lúc chờ tải để tránh canvas rỗng/ảnh hỏng.
  canvas.hidden = true;
  artImage.hidden = true;
  artImage.removeAttribute('src');
  artImage.alt = '';

  const tryLoad = (index) => new Promise((resolve) => {
    if (index >= candidates.length) {
      resolve(false);
      return;
    }
    const probe = new Image();
    probe.onload = () => {
      artImage.src = candidates[index];
      artImage.alt = artLabel;
      artImage.hidden = false;
      artImage.classList.remove('is-pending-art');
      canvas.hidden = true;
      resolve(true);
    };
    probe.onerror = () => {
      tryLoad(index + 1).then(resolve);
    };
    probe.src = candidates[index];
  });

  tryLoad(0).then((hasImage) => {
    if (artStatus) {
      artStatus.hidden = true;
      artStatus.textContent = '';
    }
    if (hasImage) return;
    // Fallback an toàn: vẽ canvas minh họa (không render <img src=""> hỏng)
    artImage.hidden = true;
    artImage.removeAttribute('src');
    artImage.alt = '';
    canvas.hidden = false;
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) drawSafetyScene(ctx, canvas, scene, activeModule?.id ?? '');
    } catch {
      if (artStatus) {
        artStatus.hidden = false;
        artStatus.textContent = 'Hình minh họa đang cập nhật.';
      }
    }
  });

  const locked = Boolean(game.awaitingNext);
  choiceGrid.setAttribute('role', 'radiogroup');
  choiceGrid.setAttribute('aria-label', 'Chọn 1 đáp án cho Bé Gấu');
  choiceGrid.replaceChildren(...scene.choices.map((choice, index) => {
    const button = document.createElement('button');
    button.className = 'choice-button';
    button.id = `choice-${choice.id}`;
    button.type = 'button';
    button.dataset.choiceId = choice.id;
    button.disabled = locked;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.tabIndex = index === 0 ? 0 : -1;
    button.setAttribute('aria-label', `Đáp án: ${choice.text}`);
    button.title = 'Chạm để nghe đáp án';

    const icon = document.createElement('span');
    icon.className = 'choice-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = choice.icon;

    const text = document.createElement('span');
    text.className = 'choice-text';
    text.textContent = choice.text;

    const audioHint = document.createElement('span');
    audioHint.className = 'choice-audio-hint';
    audioHint.setAttribute('aria-hidden', 'true');
    audioHint.textContent = '🔊';

    button.append(icon, text, audioHint);
    button.addEventListener('click', () => onPickChoice(choice));
    button.addEventListener('keydown', (event) => {
      const buttons = [...choiceGrid.querySelectorAll('[role="radio"]')];
      const currentIndex = buttons.indexOf(button);
      if (currentIndex < 0) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        focusChoiceByIndex(currentIndex + 1);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        focusChoiceByIndex(currentIndex - 1);
      }
    });
    return button;
  }));
  renderConfirmAndFeedback();
  cueCurrentSituation();
}

function cueCurrentSituation() {
  if (!activeLesson || !game) return;
  const scene = game.scenes[game.sceneIndex];
  const cueKey = `${activeLesson.id}:${game.sceneIndex}`;
  if (cueKey === lastCueKey) return;
  lastCueKey = cueKey;
  playCue('start');
  const hazard = scene?.hazard ? `Nguy cơ: ${scene.hazard}. ` : '';
  const prompt = (scene?.prompt ?? '').replace(/[.\s]+$/, '');
  runSpeech(`${hazard}${prompt}`, { clipKey: scene?.id ?? null, queue: queueNextCue });
  queueNextCue = false;
}

function updateSoundLabel() {
  const muted = audio.isMuted();
  const toggle = $('#soundToggle');
  toggle.setAttribute('aria-pressed', muted ? 'false' : 'true');
  toggle.setAttribute('aria-label', muted ? 'Bật âm thanh đọc to' : 'Tắt âm thanh đọc to');
  toggle.setAttribute('title', muted ? 'Bật âm thanh' : 'Tắt âm thanh');
  $('#soundToggleLabel').textContent = muted ? 'Âm thanh: tắt' : 'Âm thanh: bật';
  $('.sound-icon').textContent = muted ? '🔇' : '🔊';
  announceAudioStatus(muted ? 'Âm thanh đang tắt.' : 'Sẵn sàng nghe.');
}

$('#coverFactsLessons').textContent = String(SERIES.totalLessons);
$('#coverFactsSituations').textContent = String(SERIES.totalSituations);
$('#coverFactsModules').textContent = String(SERIES.moduleCount);

document.querySelectorAll('[data-track-btn]').forEach((btn) => {
  btn.addEventListener('click', () => onSelectTrack(btn.getAttribute('data-track-btn')));
});

$('#startCourseButton').addEventListener('click', openModuleCatalogue);
const continueBtn = document.getElementById('continueLessonButton');
if (continueBtn) continueBtn.addEventListener('click', continueLastLesson);
const resetBtn = document.getElementById('resetProgressButton');
if (resetBtn) resetBtn.addEventListener('click', resetProgress);
$('#backToCoverButton').addEventListener('click', returnToCover);
$('#backToModules').addEventListener('click', returnToModules);
$('#exitActivityButton').addEventListener('click', returnToLessons);
$('#confirmChoiceButton').addEventListener('click', onConfirmChoice);
$('#nextSceneButton').addEventListener('click', () => {
  if (!game?.awaitingNext) return;
  stopSpeaking();
  pendingChoice = null;
  const finishing = game.sceneIndex + 1 >= game.scenes.length;
  game = advanceScene(game);
  queueNextCue = true;
  if (finishing || game.completed) {
    completeLessonFlow();
    return;
  }
  renderGame();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const sceneTitle = document.querySelector('#sceneTitle');
  if (sceneTitle) sceneTitle.focus();
});
$('#returnHubButton').addEventListener('click', returnToLessons);
$('#restartButton').addEventListener('click', () => {
  if (!activeLesson) return;
  startLesson(activeLesson.id);
});
$('#speakSceneButton').addEventListener('click', () => {
  playCue('start');
  speakSituation(lastScene);
});
$('#soundToggle').addEventListener('click', () => {
  audio.toggle();
  if (audio.isMuted()) stopSpeaking();
  updateSoundLabel();
  renderCoverContinue();
  renderProgress();
  setScreen('cover');
});

document.querySelector('.brand')?.addEventListener('click', (event) => {
  event.preventDefault();
  returnToCover();
});

updateSoundLabel();
setScreen('cover');






