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

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    notify();
  }
  function notify() {
    var snap = clone(state);
    listeners.forEach(function (fn) { try { fn(snap); } catch (e) {} });
    try { document.dispatchEvent(new CustomEvent('uzio:wallet', { detail: snap })); } catch (e) {}
  }

  /* other tabs: keep this one in sync */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { state = load(); notify(); }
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

    var xp = Math.min(num(o.xp, 1e4) || 0, 1e4);
    state.coins += earned; state.xp += xp;
    g.plays += 1; g.coins += earned; g.last = Date.now(); if (newBest) g.best = score;
    state.games[id] = g;
    state.log.unshift({ id: id, name: String(o.name || id).slice(0, 40), score: score, coins: earned, at: g.last });
    state.log = state.log.slice(0, 50);
    save();
    return { id: id, score: score, coins: earned, xp: xp, balance: state.coins, bestBefore: bestBefore, best: g.best, newBest: newBest, capped: earned === 0 && score > 0 };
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
    state.coins += earned; g.coins += earned; g.tasks = (g.tasks || 0) + (earned > 0 ? 1 : 0); g.last = Date.now();
    state.games[id] = g;
    save();
    return { id: id, coins: earned, balance: state.coins, capped: earned === 0 && num(o.coins, 1e6) > 0 };
  }

  function spend(n) {
    n = num(n, 1e9);
    if (!n || n > state.coins) return false;
    state.coins -= n; save(); return true;
  }

  window.UzioWallet = {
    get: function () { return clone(state); },
    coins: function () { return state.coins; },
    recordGame: recordGame,
    award: award,
    spend: spend,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };
})();
