/**
 * Runtime guard (dev) cho shape n?i dung t?i thi?u.
 * M?c ti?u: b?t d? li?u h?ng s?m, kh?ng thay ??i h?nh vi n?i dung h?p l?.
 */
function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

export function validateScene(scene, ctx = '') {
  const where = ctx ? ` (${ctx})` : '';
  if (!scene || typeof scene !== 'object') throw new Error(`[content] scene invalid${where}`);
  if (!isNonEmptyString(scene.id)) throw new Error(`[content] scene.id missing${where}`);
  if (!isNonEmptyString(scene.prompt)) throw new Error(`[content] scene.prompt missing${where}: ${scene.id}`);
  if (!isNonEmptyString(scene.hazard)) throw new Error(`[content] scene.hazard missing${where}: ${scene.id}`);
  if (!Array.isArray(scene.choices) || scene.choices.length < 2) {
    throw new Error(`[content] scene.choices invalid${where}: ${scene.id}`);
  }
  const safeCount = scene.choices.filter((c) => c && c.safe === true).length;
  if (safeCount !== 1) {
    throw new Error(`[content] scene must have exactly 1 safe choice${where}: ${scene.id} (got ${safeCount})`);
  }
  for (const [i, c] of scene.choices.entries()) {
    if (!c || typeof c !== 'object') throw new Error(`[content] choice invalid${where}: ${scene.id} [${i}]`);
    if (!isNonEmptyString(c.id)) throw new Error(`[content] choice.id missing${where}: ${scene.id} [${i}]`);
    if (!isNonEmptyString(c.text)) throw new Error(`[content] choice.text missing${where}: ${scene.id}/${c.id}`);
    if (!isNonEmptyString(c.feedback)) throw new Error(`[content] choice.feedback missing${where}: ${scene.id}/${c.id}`);
    if (typeof c.safe !== 'boolean') throw new Error(`[content] choice.safe must be boolean${where}: ${scene.id}/${c.id}`);
  }
  return scene;
}

export function validateLesson(lesson, ctx = '') {
  const where = ctx ? ` (${ctx})` : '';
  if (!lesson || typeof lesson !== 'object') throw new Error(`[content] lesson invalid${where}`);
  if (!isNonEmptyString(lesson.id)) throw new Error(`[content] lesson.id missing${where}`);
  if (!isNonEmptyString(lesson.moduleId)) throw new Error(`[content] lesson.moduleId missing${where}: ${lesson.id}`);
  if (!isNonEmptyString(lesson.title)) throw new Error(`[content] lesson.title missing${where}: ${lesson.id}`);
  if (!isNonEmptyString(lesson.objective)) throw new Error(`[content] lesson.objective missing${where}: ${lesson.id}`);
  if (!Array.isArray(lesson.situations) || lesson.situations.length !== 5) {
    throw new Error(`[content] lesson.situations must have 5 items${where}: ${lesson.id}`);
  }
  lesson.situations.forEach((s, i) => validateScene(s, `${lesson.id}#${i + 1}`));
  return lesson;
}

export function validateSeriesShape(series, modules) {
  if (!series || typeof series !== 'object') throw new Error('[content] series missing');
  if (!Number.isInteger(series.totalLessons) || series.totalLessons <= 0) throw new Error('[content] series.totalLessons invalid');
  if (!Number.isInteger(series.totalSituations) || series.totalSituations <= 0) throw new Error('[content] series.totalSituations invalid');
  if (!Array.isArray(modules) || modules.length === 0) throw new Error('[content] modules missing');
  const lessonIds = new Set();
  let lessonCount = 0;
  let situationCount = 0;
  for (const mod of modules) {
    if (!mod || typeof mod !== 'object') throw new Error('[content] module invalid');
    if (!isNonEmptyString(mod.id)) throw new Error('[content] module.id missing');
    if (!isNonEmptyString(mod.title)) throw new Error(`[content] module.title missing: ${mod.id}`);
    if (!Array.isArray(mod.tracks) || mod.tracks.length === 0) throw new Error(`[content] module.tracks missing: ${mod.id}`);
    if (!Array.isArray(mod.lessons)) throw new Error(`[content] module.lessons missing: ${mod.id}`);
    for (const lesson of mod.lessons) {
      validateLesson(lesson, mod.id);
      if (lessonIds.has(lesson.id)) throw new Error(`[content] duplicate lesson id: ${lesson.id}`);
      lessonIds.add(lesson.id);
      lessonCount += 1;
      situationCount += lesson.situations.length;
    }
    if (mod.lessonCount !== mod.lessons.length) throw new Error(`[content] module.lessonCount mismatch: ${mod.id}`);
    const actualSituations = mod.lessons.reduce((s, l) => s + l.situations.length, 0);
    if (mod.situationCount !== actualSituations) throw new Error(`[content] module.situationCount mismatch: ${mod.id}`);
  }
  if (series.totalLessons !== lessonCount) throw new Error(`[content] series.totalLessons mismatch: series=${series.totalLessons} actual=${lessonCount}`);
  if (series.totalSituations !== situationCount) throw new Error(`[content] series.totalSituations mismatch: series=${series.totalSituations} actual=${situationCount}`);
  if (series.moduleCount !== modules.length) throw new Error(`[content] series.moduleCount mismatch: series=${series.moduleCount} actual=${modules.length}`);
  return { lessonCount, situationCount, moduleCount: modules.length };
}
