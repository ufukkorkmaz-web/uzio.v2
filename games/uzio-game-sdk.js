/* Uzio Game SDK: the only thing a game needs to talk to Uzio.
   Include it in your game's HTML:   <script src="uzio-game-sdk.js"></script>

     UzioGame.finish(score)                  call when a round ends. Uzio turns the score into coins and records it.
     UzioGame.finish(score, { won: false })  optional: tell Uzio the player lost (Uzio may react)
     UzioGame.task(taskId)                   call when the player completes a task/quest. Uzio pays the coins set for that game
                                             (once per taskId per time the game is opened).
     UzioGame.event(key, { fact: '...' })    call when something fun or notable happens (planted a tree, beat a boss, found a secret).
                                             'key' is a short id, 'fact' is one plain sentence about what the player did, e.g.
                                             'watched a sapling they planted grow into a tree'. Uzio uses these to ask the player
                                             friendly follow-up questions after the game. Each key counts once per play session.
     UzioGame.onRestart(fn)                  fn() runs when the player taps "Play again" in Uzio's result card

   Works when the game is shown inside Uzio's window, or opened from Uzio in a new tab.
   Opened on its own, these calls do nothing, so the game still works stand-alone. */
(function () {
  'use strict';
  var restart = null;
  /* opened from a file (double-click) the page has no real origin, so the browser needs '*' there */
  var target = location.protocol === 'file:' || location.origin === 'null' ? '*' : location.origin;
  function host() {
    if (window.parent && window.parent !== window) return window.parent;           /* inside Uzio's window */
    try { if (window.opener && !window.opener.closed) return window.opener; } catch (e) {}   /* opened in a new tab */
    return null;
  }
  function send(msg) { var h = host(); if (h) { try { h.postMessage(Object.assign({ source: 'uzio-game' }, msg), target); } catch (e) {} } }
  window.addEventListener('message', function (e) {
    if (e.source !== host()) return;
    var d = e.data;
    if (d && d.source === 'uzio' && d.type === 'restart' && restart) restart();
  });
  window.UzioGame = {
    finish: function (score, opts) { send({ type: 'finish', score: Math.max(0, Math.floor(+score) || 0), won: opts && opts.won }); },
    task: function (taskId) { send({ type: 'task', task: String(taskId).slice(0, 60) }); },
    event: function (key, data) { send({ type: 'event', name: String(key).slice(0, 40), data: data && typeof data === 'object' ? data : {} }); },
    onRestart: function (fn) { restart = fn; }
  };
  send({ type: 'hello' });     /* tells Uzio the game loaded */
})();
