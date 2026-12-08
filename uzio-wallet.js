/* Uzio Wallet: the single place where coins, XP and game history live.
   Stored in localStorage ('uzio-wallet'), so it survives reloads and is shared between tabs.

   API (window.UzioWallet):
     get()                       -> a copy of the whole state { coins, xp, games:{id:{plays,best,coins,last}}, log:[...] }
     coins()                     -> current coin balance
     recordGame(opts)            -> { coins, xp, bestBefore, newBest, ...} Awards coins for a finished game and logs it.
                                    opts: { id, name, score, rate, max, dailyCap, xp }
     spend(n)                    -> true if the player had enough coins (and they were deducted), else false
     onChange(fn)                -> fn(state) runs whenever the wallet changes (also from other tabs)

   Everything runs in the visitor's browser, so a determined player can edit their own coins in DevTools.
   That is fine for a fun in-site currency; if coins ever become real money, move this to a server. */
(function () {
  'use strict';
  var KEY = 'uzio-wallet';
  var START = { coins: 640, xp: 2340, games: {}, log: [], daily: {} };   /* 640 / 2340 = the values the site already showed */
  var listeners = [];

  /* ---------- levels: level L starts at 50 * L * (L - 1) XP  (L2 100, L3 300, ... L7 2,100, L8 2,800) ---------- */
  function xpFor(L) { return 50 * L * (L - 1); }
  function levelOf(xp) { var L = Math.max(1, Math.floor((1 + Math.sqrt(1 + 4 * xp / 50)) / 2)); while (xpFor(L + 1) <= xp) L++; while (L > 1 && xpFor(L) > xp) L--; return L; }
  function levelInfo(xp) {
    var L = levelOf(xp), base = xpFor(L), next = xpFor(L + 1);
    return { level: L, xp: xp, base: base, next: next, into: xp - base, span: next - base, toGo: next - xp, pct: Math.round(100 * (xp - base) / (next - base)) };
  }
  /* titles: [first level, en, tr, fr, de] */
  var TITLES = [[1, 'Rookie', 'Çaylak', 'Débutant', 'Neuling'], [4, 'Challenger', 'Meydan Okuyan', 'Challenger', 'Herausforderer'],
                [7, 'Explorer', 'Kâşif', 'Explorateur', 'Entdecker'], [12, 'Veteran', 'Usta', 'Vétéran', 'Veteran'], [20, 'Legend', 'Efsane', 'Légende', 'Legende']];
  var LANGI = { en: 1, tr: 2, fr: 3, de: 4 };
  function title(level, lang) { var t = TITLES[0]; TITLES.forEach(function (x) { if (level >= x[0]) t = x; }); return t[LANGI[lang] || 1]; }
  function levelLabel(level, lang) { return ({ en: 'Level ', tr: 'Seviye ', fr: 'Niveau ', de: 'Level ' })[LANGI[lang] ? lang : 'en'] + level + ' · ' + title(level, lang); }
  var lastLevel = 0;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function num(n, max) { n = Math.floor(+n); return isFinite(n) && n > 0 ? Math.min(n, max || 1e9) : 0; }

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!s || typeof s !== 'object') return clone(START);
    return {
      coins: num(s.coins, 1e9), xp: num(s.xp, 1e9),
      games: s.games && typeof s.games === 'object' ? s.games : {},
      log: Array.isArray(s.log) ? s.log.slice(0, 50) : [],
      daily: s.daily && typeof s.daily === 'object' ? s.daily : {}
    };
  }
  var state = load();
  lastLevel = levelOf(state.xp);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    notify();
    var L = levelOf(state.xp);
    if (L > lastLevel) { lastLevel = L; try { document.dispatchEvent(new CustomEvent('uzio:level-up', { detail: { level: L, title: title(L, 'en') } })); } catch (e) {} }
  }
  function notify() {
    var snap = clone(state);
    listeners.forEach(function (fn) { try { fn(snap); } catch (e) {} });
    try { document.dispatchEvent(new CustomEvent('uzio:wallet', { detail: snap })); } catch (e) {}
  }

  /* other tabs: keep this one in sync */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { state = load(); lastLevel = levelOf(state.xp); notify(); }
  });

  function recordGame(o) {
    o = o || {};
    var id = String(o.id || 'game').slice(0, 40);
    var score = num(o.score, 1e9);
    var g = state.games[id] || { plays: 0, best: 0, coins: 0, last: 0 };
    var bestBefore = g.best;
    var newBest = score > g.best;

    /* coins: score * rate, capped per play, +10 bonus for a new personal best, and a daily cap per game */
    var rate = +o.rate > 0 ? +o.rate : 1;
    var max = num(o.max, 1e6) || 100;
    var earned = Math.min(max, Math.floor(score * rate));
    if (newBest && score > 0) earned += 10;
    var day = today(), dk = id + '|' + day;
    var cap = num(o.dailyCap, 1e6) || 300;
    var usedToday = num(state.daily[dk], 1e9);
    earned = Math.max(0, Math.min(earned, cap - usedToday));
    var keep = {}; Object.keys(state.daily).forEach(function (k) { if (k.slice(-day.length - 1) === '|' + day) keep[k] = state.daily[k]; });
    state.daily = keep; state.daily[dk] = usedToday + earned;   /* old days are dropped */

    var capped = earned === 0 && score > 0;
    var xp = capped || score === 0 ? 0 : Math.min(num(o.xp, 1e4) || 0, 1e4);   /* no XP for an empty round or once the daily cap is hit */
    var lvBefore = levelOf(state.xp);
    state.coins += earned; state.xp += xp;
    g.plays += 1; g.coins += earned; g.last = Date.now(); if (newBest) g.best = score;
    state.games[id] = g;
    state.log.unshift({ id: id, name: String(o.name || id).slice(0, 40), score: score, coins: earned, at: g.last });
    state.log = state.log.slice(0, 50);
    save();
    return { id: id, score: score, coins: earned, xp: xp, balance: state.coins, bestBefore: bestBefore, best: g.best, newBest: newBest, capped: capped,
             level: levelOf(state.xp), levelUp: levelOf(state.xp) > lvBefore };
  }

  /* a flat reward (e.g. 20 coins for finishing a task). Counts toward the game's daily cap, does not count as a play. */
  function award(o) {
    o = o || {};
    var id = String(o.id || 'game').slice(0, 40);
    var g = state.games[id] || { plays: 0, best: 0, coins: 0, last: 0 };
    var day = today(), dk = id + '|' + day;
    var cap = num(o.dailyCap, 1e6) || 300;
    var used = num(state.daily[dk], 1e9);
    var earned = Math.max(0, Math.min(num(o.coins, 1e6), cap - used));
    var keep = {}; Object.keys(state.daily).forEach(function (k) { if (k.slice(-day.length - 1) === '|' + day) keep[k] = state.daily[k]; });
    state.daily = keep; state.daily[dk] = used + earned;
    var capped = earned === 0 && num(o.coins, 1e6) > 0;
    var xp = capped ? 0 : Math.min(num(o.xp, 1e4) || 0, 1e4), lvBefore = levelOf(state.xp);
    state.coins += earned; state.xp += xp; g.coins += earned; g.tasks = (g.tasks || 0) + (earned > 0 ? 1 : 0); g.last = Date.now();
    if (o.task && earned > 0) { g.done = g.done && typeof g.done === 'object' ? g.done : {}; g.done[String(o.task).slice(0, 60)] = g.last; }   /* which tasks, not just how many */
    state.games[id] = g;
    save();
    return { id: id, coins: earned, xp: xp, balance: state.coins, capped: capped, level: levelOf(state.xp), levelUp: levelOf(state.xp) > lvBefore };
  }

  function spend(n) {
    n = num(n, 1e9);
    if (!n || n > state.coins) return false;
    state.coins -= n; save(); return true;
  }

  window.UzioWallet = {
    get: function () { return clone(state); },
    coins: function () { return state.coins; },
    xp: function () { return state.xp; },
    level: function (xp) { return levelInfo(xp == null ? state.xp : xp); },
    title: title,
    levelLabel: levelLabel,
    recordGame: recordGame,
    award: award,
    spend: spend,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };
})();
