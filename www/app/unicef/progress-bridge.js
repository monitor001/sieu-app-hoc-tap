/**
 * progress-bridge.js — safe read-only bridge for "Không Ai Hoàn Hảo" (UNICEF)
 * Reads localStorage key khong_ai_hoan_hao_unicef_v1 and exposes progress to
 * the parent/sieu-app shell. Does not mutate app state.
 */
(function () {
  'use strict';

  var APP_ID = 'khong-ai-hoan-hao-unicef';
  var STORAGE_KEY = 'khong_ai_hoan_hao_unicef_v1';
  var TOTAL_LESSONS = 12;

  function safeRead() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function toArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function toObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }

  function buildSnapshot(state) {
    var s = state || {};
    var completedLessonIds = toArray(s.completedLessonIds);
    var earnedLessonStars = toObject(s.earnedLessonStars);
    var scenarioResults = toObject(s.scenarioResults);
    var checkedSafetyIds = toArray(s.checkedSafetyIds);
    var dailyHabitsByDate = toObject(s.dailyHabitsByDate);
    var journalEntries = toArray(s.journalEntries);

    var stars = 0;
    for (var k in earnedLessonStars) {
      if (Object.prototype.hasOwnProperty.call(earnedLessonStars, k)) {
        var v = Number(earnedLessonStars[k]);
        if (isFinite(v) && v > 0) stars += v;
      }
    }

    var lastPlayed = null;
    if (typeof s.lastPlayed === 'string' && s.lastPlayed) {
      lastPlayed = s.lastPlayed;
    } else if (journalEntries.length > 0) {
      // fallback: latest journal entry date if present
      for (var i = 0; i < journalEntries.length; i++) {
        var je = journalEntries[i];
        if (je && typeof je.date === 'string' && je.date) {
          if (!lastPlayed || je.date > lastPlayed) lastPlayed = je.date;
        }
      }
    }
    if (!lastPlayed) {
      var habitDates = Object.keys(dailyHabitsByDate);
      for (var j = 0; j < habitDates.length; j++) {
        var hd = habitDates[j];
        if (typeof hd === 'string' && hd) {
          if (!lastPlayed || hd > lastPlayed) lastPlayed = hd;
        }
      }
    }

    return {
      appId: APP_ID,
      done: completedLessonIds.length,
      total: TOTAL_LESSONS,
      stars: stars,
      journals: journalEntries.length,
      lastPlayed: lastPlayed,
      // extra fields (handy, harmless)
      completedLessonIds: completedLessonIds,
      scenarioResultsCount: Object.keys(scenarioResults).length,
      checkedSafetyCount: checkedSafetyIds.length,
      dailyHabitsDates: Object.keys(dailyHabitsByDate).length,
      updatedAt: new Date().toISOString()
    };
  }

  function readProgress() {
    return buildSnapshot(safeRead());
  }

  function postProgress(reason) {
    var snapshot = readProgress();
    snapshot.reason = reason || 'update';
    try {
      window.__sieuAppProgress = snapshot;
    } catch (e) {
      // ignore exposure errors
    }
    try {
      var target = window.parent && window.parent !== window ? window.parent : window;
      target.postMessage({ type: 'sieu-app-progress', payload: snapshot }, '*');
    } catch (e) {
      // ignore postMessage errors
    }
    try {
      window.dispatchEvent(new CustomEvent('sieu-app-progress', { detail: snapshot }));
    } catch (e) {
      // ignore event errors
    }
    return snapshot;
  }

  function emitSoon(reason) {
    // app may write localStorage just before/after route changes; emit a few times
    postProgress(reason);
    setTimeout(function () { postProgress(reason + ':deferred-150'); }, 150);
    setTimeout(function () { postProgress(reason + ':deferred-600'); }, 600);
  }

  // Public API
  window.__sieuAppProgressBridge = {
    appId: APP_ID,
    storageKey: STORAGE_KEY,
    total: TOTAL_LESSONS,
    read: readProgress,
    notify: postProgress
  };

  // Initial emit
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { emitSoon('domcontentloaded'); }, { once: true });
  } else {
    emitSoon('init');
  }
  window.addEventListener('load', function () { emitSoon('load'); }, { once: true });

  // React app writes to localStorage on state changes; listen for storage + same-tab hooks.
  window.addEventListener('storage', function (e) {
    if (!e || e.key === STORAGE_KEY) emitSoon('storage');
  });

  // Some browsers/tabs don't fire storage in same tab; observe common user interactions.
  ['click', 'touchend', 'keyup', 'change'].forEach(function (evt) {
    window.addEventListener(evt, function () {
      // lightweight throttle via timestamp
      var now = Date.now();
      if (window.__sieuAppProgressLastEmit && now - window.__sieuAppProgressLastEmit < 800) return;
      window.__sieuAppProgressLastEmit = now;
      postProgress('interaction');
    }, { passive: true });
  });

  window.addEventListener('hashchange', function () { emitSoon('hashchange'); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') postProgress('hidden');
  });
})();
