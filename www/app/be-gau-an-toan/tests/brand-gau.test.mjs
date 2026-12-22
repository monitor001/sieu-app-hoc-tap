import test from 'node:test';
import assert from 'node:assert/strict';
import { MODULES, SERIES } from '../src/curriculum.mjs';
import { readFileSync, existsSync } from 'node:fs';

test('brand and spoken content use B? G?u, not M?t', () => {
  assert.match(SERIES.title, /B\u00E9 G\u1EA5u/);
  assert.doesNotMatch(SERIES.title, /M\u00EDt/);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /B\u00E9 G\u1EA5u An To\u00E0n/);
  assert.doesNotMatch(html, /B\u00E9 M\u00EDt/);
  assert.doesNotMatch(html, /M\u00CDT/);
  assert.doesNotMatch(html, /\bM\u00EDt\b/);
  for (const mod of MODULES) {
    for (const lesson of mod.lessons) {
      for (const scene of lesson.situations) {
        const blob = [scene.prompt, scene.hazard, ...scene.choices.flatMap((c) => [c.text, c.feedback])].join('\n');
        assert.doesNotMatch(blob, /\bM\u00EDt\b/, scene.id);
      }
    }
  }
});

test('tts dump texts match B? G?u character lines (when dump exists)', (t) => {
  const dumpPath = new URL('../scripts/tts-texts.json', import.meta.url);
  if (!existsSync(dumpPath)) {
    t.skip('scripts/tts-texts.json not present in this workspace');
    return;
  }
  const texts = JSON.parse(readFileSync(dumpPath, 'utf8'));
  assert.ok(texts.length > 2000);
  const mit = texts.filter((row) => /\bM\u00EDt\b/.test(row.text));
  assert.equal(mit.length, 0, mit.slice(0, 3).map((r) => r.key).join(','));
  assert.ok(texts.some((row) => /B\u00E9 G\u1EA5u/.test(row.text)));
});
