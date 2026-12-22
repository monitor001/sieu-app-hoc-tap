import { createGame, chooseOption, advanceScene } from '../src/game.mjs';
import { MODULES, SERIES, createCurriculumState, selectLesson, completeLesson, getCurriculumProgress } from '../src/curriculum.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

test('series counts match actual curriculum data', () => {
  const lessonCount = MODULES.reduce((n, m) => n + m.lessons.length, 0);
  const situationCount = MODULES.reduce((n, m) => n + m.situationCount, 0);
  assert.equal(SERIES.totalLessons, lessonCount);
  assert.equal(SERIES.totalSituations, situationCount);
  assert.equal(SERIES.moduleCount, MODULES.length);
  // Snapshot hi?n t?i (c?p nh?t khi th?m/b?t n?i dung c? ch? ??ch)
  assert.equal(SERIES.totalLessons, 100);
  assert.equal(SERIES.totalSituations, 500);
  assert.equal(SERIES.moduleCount, 12);
});

test('module totals are internally consistent', () => {
  for (const mod of MODULES) {
    assert.equal(mod.lessonCount, mod.lessons.length, mod.id);
    const situations = mod.lessons.reduce((sum, lesson) => sum + lesson.situations.length, 0);
    assert.equal(mod.situationCount, situations, mod.id);
    assert.ok(Array.isArray(mod.tracks) && mod.tracks.length > 0, mod.id);
  }
});

test('every lesson has 5 situations and 3 choices with one safe', () => {
  for (const mod of MODULES) {
    for (const lesson of mod.lessons) {
      assert.equal(lesson.situations.length, 5, lesson.id);
      for (const scene of lesson.situations) {
        assert.equal(scene.choices.length, 3, scene.id);
        assert.equal(scene.choices.filter((c) => c.safe).length, 1, scene.id);
        assert.equal(scene.adultPresent, true);
        assert.ok(scene.hazard && scene.prompt);
      }
    }
  }
});

test('game engine advances after correct choice', () => {
  const lesson = MODULES[0].lessons[0];
  let state = createGame(lesson.situations);
  const safe = state.scenes[0].choices.find((c) => c.safe);
  state = chooseOption(state, safe.id);
  assert.equal(state.verdict, 'correct');
  assert.equal(state.awaitingNext, true);
  state = advanceScene(state);
  assert.equal(state.sceneIndex, 1);
});

test('curriculum progress tracks completed lessons (visible by track)', () => {
  let curriculum = createCurriculumState(); // default track: mam-non
  const lessonId = MODULES[0].lessons[0].id;
  curriculum = selectLesson(curriculum, lessonId);
  assert.ok(curriculum.currentGame);
  curriculum = completeLesson({ ...curriculum, currentLessonId: lessonId });
  const progress = getCurriculumProgress(curriculum);
  assert.equal(progress.completed, 1);
  // total ph? thu?c track ?ang hi?n th? (m?c ??nh mam-non)
  const expectedTotal = MODULES.filter((m) => m.tracks.includes(curriculum.track ?? 'all'))
    .flatMap((m) => m.lessons).length;
  assert.equal(progress.total, expectedTotal);
});
