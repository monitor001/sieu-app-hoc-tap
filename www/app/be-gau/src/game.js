/** Engine chọn đáp án đúng – dùng chung logic kiểu game Bé Gấu. */
export const VERDICT = {
  correct: 'Hay lắm!',
  wrong: 'Chưa hay lắm – thử cách khác nhé.',
};

export function createGame(scenes) {
  return {
    scenes,
    sceneIndex: 0,
    stars: 0,
    attempts: 0,
    wrong: 0,
    completed: false,
    verdict: null,
    awaitingNext: false,
    feedback: 'Chọn cách giúp Bé Gấu nhé!',
    feedbackKind: 'hint',
  };
}

export function chooseOption(state, optionId) {
  if (state.completed) throw new Error('Hành trình đã hoàn thành.');
  if (state.awaitingNext) throw new Error('Đang chờ bấm "Tình huống tiếp".');
  const scene = state.scenes[state.sceneIndex];
  const choice = scene?.choices.find((item) => item.id === optionId);
  if (!choice) throw new Error('Không tìm thấy lựa chọn trong tình huống này.');

  if (!choice.safe) {
    return {
      ...state,
      attempts: (state.attempts || 0) + 1,
      wrong: (state.wrong || 0) + 1,
      verdict: 'wrong',
      awaitingNext: false,
      feedback: choice.feedback,
      feedbackKind: 'gentle',
    };
  }

  return {
    ...state,
    attempts: (state.attempts || 0) + 1,
    stars: state.stars + 1,
    verdict: 'correct',
    awaitingNext: true,
    feedback: choice.feedback,
    feedbackKind: 'success',
  };
}

export function advanceScene(state) {
  if (!state.awaitingNext) return state;
  const sceneIndex = state.sceneIndex + 1;
  const completed = sceneIndex >= state.scenes.length;
  return {
    ...state,
    sceneIndex,
    completed,
    verdict: null,
    awaitingNext: false,
    feedback: completed ? state.feedback : 'Chọn cách giúp Bé Gấu nhé!',
    feedbackKind: completed ? state.feedbackKind : 'hint',
  };
}

export function getGameResume(state, lessonId) {
  if (!state || !lessonId || state.completed) return null;
  const sceneIndex = state.awaitingNext ? (state.sceneIndex || 0) + 1 : (state.sceneIndex || 0);
  if (sceneIndex >= (state.scenes?.length || 0)) return null;
  return {
    lessonId,
    sceneIndex,
    stars: state.stars || 0,
    attempts: state.attempts || 0,
    wrong: state.wrong || 0,
  };
}
