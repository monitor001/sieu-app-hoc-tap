import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafeLocalAssetPath, filterSafeLocalAssetPaths } from '../src/safe-path.mjs';
import { validateLesson, validateSeriesShape } from '../src/validate-content.mjs';

test('isSafeLocalAssetPath allows local relative assets only', () => {
  assert.equal(isSafeLocalAssetPath('./assets/art/a.png'), true);
  assert.equal(isSafeLocalAssetPath('assets/audio/a.mp3'), true);
  assert.equal(isSafeLocalAssetPath('../x.png'), true);
  assert.equal(isSafeLocalAssetPath('https://evil.com/x.js'), false);
  assert.equal(isSafeLocalAssetPath('http://evil.com/x.js'), false);
  assert.equal(isSafeLocalAssetPath('//evil.com/x.js'), false);
  assert.equal(isSafeLocalAssetPath('data:text/html,<h1>x</h1>'), false);
  assert.equal(isSafeLocalAssetPath('javascript:alert(1)'), false);
  assert.equal(isSafeLocalAssetPath('/etc/passwd'), false);
  assert.equal(isSafeLocalAssetPath('\\\\server\\share\\a.png'), false);
  assert.equal(isSafeLocalAssetPath(''), false);
  assert.equal(isSafeLocalAssetPath(null), false);
});

test('filterSafeLocalAssetPaths drops unsafe entries', () => {
  const out = filterSafeLocalAssetPaths(['./ok.png', 'https://x/y.png', 'bad://x', 'also/ok.webp']);
  assert.deepEqual(out, ['./ok.png', 'also/ok.webp']);
});

function makeLesson() {
  return {
    id: 'l1', moduleId: 'nuoc', gradeBand: '3-4', title: 'T', objective: 'O', teacherPrompt: 'TP',
    situations: [1,2,3,4,5].map((n) => ({
      id: 's'+n, prompt: 'p', hazard: 'h',
      choices: [
        { id: 'safe', text: 'ok', safe: true, feedback: 'good' },
        { id: 'w1', text: 'no', safe: false, feedback: 'bad' },
        { id: 'w2', text: 'no2', safe: false, feedback: 'bad2' },
      ],
    })),
  };
}

test('validateLesson accepts valid minimal shape', () => {
  assert.ok(validateLesson(makeLesson()));
});

test('validateLesson rejects malformed shapes', () => {
  const bad1 = makeLesson(); bad1.situations[0].choices[0].safe = false;
  assert.throws(() => validateLesson(bad1), /exactly 1 safe/);
  const bad2 = makeLesson(); bad2.situations.pop();
  assert.throws(() => validateLesson(bad2), /must have 5/);
  const bad3 = makeLesson(); delete bad3.situations[0].hazard;
  assert.throws(() => validateLesson(bad3), /hazard missing/);
});

test('validateSeriesShape catches count mismatch', () => {
  const lesson = makeLesson();
  const modules = [{ id:'nuoc', title:'N??c', tracks:['mam-non'], lessonCount:1, situationCount:5, lessons:[lesson] }];
  const series = { totalLessons:1, totalSituations:5, moduleCount:1 };
  assert.deepEqual(validateSeriesShape(series, modules), { lessonCount:1, situationCount:5, moduleCount:1 });
  assert.throws(() => validateSeriesShape({ ...series, totalLessons:2 }, modules), /totalLessons mismatch/);
});
