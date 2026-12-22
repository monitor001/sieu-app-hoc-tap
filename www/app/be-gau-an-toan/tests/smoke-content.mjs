/**
 * Smoke nh?: ??c HTML + import curriculum qua node (kh?ng browser automation).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERIES, MODULES } from '../src/curriculum.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert.match(html, /B\u00E9 G\u1EA5u An To\u00E0n/);
assert.match(html, /startCourseButton/);
assert.match(html, /moduleGrid/);
assert.match(html, /ch\u01B0a/);
assert.match(html, /Content-Security-Policy/);
assert.match(html, /default-src 'self'/);
assert.match(html, /script-src 'self'/);
assert.match(html, /object-src 'none'/);
assert.match(html, /base-uri 'self'/);
assert.doesNotMatch(html, /<script[^>]+src=["']https?:/i);
assert.doesNotMatch(html, /<img[^>]+src=["']https?:/i);
assert.doesNotMatch(html, /<link[^>]+href=["']https?:/i);

const lessonCount = MODULES.reduce((n, m) => n + m.lessons.length, 0);
const situationCount = MODULES.reduce((n, m) => n + m.situationCount, 0);
assert.equal(SERIES.totalLessons, lessonCount);
assert.equal(SERIES.totalSituations, situationCount);
assert.ok(SERIES.totalLessons >= 75); // floor an to?n
assert.ok(MODULES.some((m) => m.id === 'dao-pho'));

console.log('smoke-content OK:', SERIES.totalLessons, 'b?i,', SERIES.totalSituations, 't?nh hu?ng,', SERIES.moduleCount, 'module');
