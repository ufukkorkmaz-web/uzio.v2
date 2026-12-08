/* Uzio Games: the game list, the in-site player, and the bridge between a game and the wallet.

   HOW TO ADD A GAME
   1. Put the game's HTML in /games/ (for example games/my-game.html).
   2. Add one line to the GAMES list below.
   3. In the game, load  <script src="uzio-game-sdk.js"></script>  and call  UzioGame.finish(score)  when a round ends.
   Uzio then opens it from the Play tab, gives the player coins for the score, and remembers plays and high scores
   (the Perks tab and Uzio AI read the same data).

   Reward rule per game:  coins = min(max, score * rate)  (+10 for a new personal best), and no more than dailyCap per day. */
(function () {
  'use strict';

  var GAMES = [
    { id: 'tap-rush', name: 'Tap Rush', icon: '🎯', color: 'var(--pink)',
      desc: 'Tap the targets as fast as you can for 20 seconds.', time: '20 sec', tag: '+ Coins',
      url: 'games/tap-rush.html',
      rate: 2, max: 80, dailyCap: 300, xp: 20 }
    ,{ id: 'blokz-up', name: 'Blokz Up', icon: '🧱', color: 'var(--green)',
      desc: 'Build, mine and explore a block world. Finish the quests to earn coins and XP.', time: '6 quests', tag: '+20 🪙 +30 XP',
      url: 'games/blokz-up/index.html',
      taskCoins: 20, taskXp: 30, dailyCap: 120 }
    /* , { id: 'my-game', name: 'My Game', icon: '🚀', color: 'var(--blue)', desc: '…', time: '2 min', tag: '+ Coins',
           url: 'games/my-game.html', rate: 1, max: 100, dailyCap: 300, xp: 20 } */
  ];

  var LI = { en: 0, tr: 1, fr: 2, de: 3 };
  function lang() { var l = document.documentElement.getAttribute('data-lang') || 'en'; return LI[l] != null ? LI[l] : 0; }
  var UI = {
    close:   ['Close game', 'Oyunu kapat', 'Fermer le jeu', 'Spiel schließen'],
    earned:  ['coins earned', 'jeton kazandın', 'pièces gagnées', 'Münzen verdient'],
    none:    ['No coins this time', 'Bu sefer jeton yok', 'Pas de pièces cette fois', 'Diesmal keine Münzen'],
    capped:  ['Daily coin limit reached for this game. Come back tomorrow!', 'Bu oyun için günlük jeton sınırına ulaştın. Yarın tekrar gel!', 'Limite quotidienne de pièces atteinte pour ce jeu. Reviens demain !', 'Tageslimit für dieses Spiel erreicht. Komm morgen wieder!'],
    score:   ['Score', 'Skor', 'Score', 'Punkte'],
    best:    ['New best!', 'Yeni rekor!', 'Nouveau record !', 'Neuer Rekord!'],
    balance: ['Your coins', 'Jetonların', 'Tes pièces', 'Deine Münzen'],
    again:   ['Play again', 'Tekrar oyna', 'Rejouer', 'Nochmal spielen'],
    done:    ['Done', 'Tamam', 'Terminé', 'Fertig'],
    lvUp:    ['Level up! You reached Level {n}', 'Seviye atladın! {n}. seviyeye ulaştın', 'Niveau supérieur ! Tu as atteint le niveau {n}', 'Level-up! Du hast Level {n} erreicht'],
    lvShort: ['Lv', 'Sv', 'Niv.', 'Lv'],
    quest:   ['Task complete!', 'Görev tamam!', 'Tâche terminée !', 'Aufgabe erledigt!'],
    failT:   ['This game didn’t load in the window', 'Oyun pencerede yüklenemedi', 'Le jeu ne s’est pas chargé dans la fenêtre', 'Das Spiel wurde im Fenster nicht geladen'],
    failP:   ['Your preview tool may not allow games inside a window, or the game files are missing. Tried to load:', 'Önizleme aracın pencere içinde oyunlara izin vermiyor olabilir ya da oyun dosyaları eksik. Yüklenmeye çalışılan adres:', 'Ton outil d’aperçu n’autorise peut-être pas les jeux dans une fenêtre, ou les fichiers du jeu manquent. Adresse essayée :', 'Dein Vorschau-Tool erlaubt vielleicht keine Spiele im Fenster, oder die Spieldateien fehlen. Versuchte Adresse:'],
    newtab:  ['Open game in a new tab', 'Oyunu yeni sekmede aç', 'Ouvrir le jeu dans un nouvel onglet', 'Spiel in neuem Tab öffnen'],
    newtabOn:['Playing in a new tab. Your coins will still be added here.', 'Yeni sekmede oynuyorsun. Jetonların yine buraya eklenecek.', 'Tu joues dans un nouvel onglet. Tes pièces seront quand même ajoutées ici.', 'Du spielst in einem neuen Tab. Deine Münzen werden trotzdem hier gutgeschrieben.'],
    loading: ['Loading…', 'Yükleniyor…', 'Chargement…', 'Wird geladen…']
  };
  function T(k) { return UI[k][lang()]; }
  function fmt(n) { try { return Number(n).toLocaleString(document.documentElement.lang || 'en'); } catch (e) { return String(n); } }
  function find(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- live coin counters (anything with data-uz-coins) ---------- */
  function paintCoins() {
    var v = fmt(window.UzioWallet ? window.UzioWallet.coins() : 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-uz-coins]'), function (el) {
      if (el.textContent !== v) el.textContent = v;
    });
  }
  function paintLevel() {
    if (!window.UzioWallet) return;
    var i = window.UzioWallet.level();
    Array.prototype.forEach.call(document.querySelectorAll('.ug-lvl'), function (el) {
      var v = T('lvShort') + ' ' + i.level + ' · ' + i.pct + '%';
      if (el.textContent !== v) el.textContent = v;
    });
  }
  if (window.UzioWallet) window.UzioWallet.onChange(function () { paintCoins(); paintLevel(); });
  /* reaching Level 8 unlocks the Rising Star badge */
  document.addEventListener('uzio:level-up', function (e) { if (e.detail && e.detail.level >= 8 && window.UzioBadges) window.UzioBadges.unlock('rising'); });
  new MutationObserver(function () { paintCoins(); paintLevel(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* ---------- the player overlay ---------- */
  var box = null, frame = null, cur = null, returnFocus = null, lastResultAt = 0, doneTasks = {}, popT = 0, readyT = 0, helloT = 0, gotHello = false, popup = null;

  function build() {
    box = document.createElement('div');
    box.className = 'ug';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.inert = true;
    box.innerHTML =
      '<div class="ug-card">' +
        '<div class="ug-top"><b class="ug-title"></b><span class="ug-lv"><span class="ug-lvl"></span></span><span class="ug-coins">🪙 <span data-uz-coins></span></span>' +
        '<button class="ug-x" type="button" data-ug="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/></svg></button></div>' +
        '<div class="ug-stage"><div class="ug-load"></div><iframe class="ug-frame" title="Game" allow="fullscreen; autoplay" referrerpolicy="no-referrer"></iframe>' +
        '<div class="ug-result" hidden></div></div>' +
      '</div>';
    document.body.appendChild(box);
    frame = box.querySelector('iframe');
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-ug]');
      if (a) { var k = a.getAttribute('data-ug'); if (k === 'close') close(); else if (k === 'again') again(); else if (k === 'newtab') openTab(); }
      else if (e.target === box) close();
    });
    frame.addEventListener('load', function () { box.classList.add('ready'); });   /* ready hides the "Loading…" text */
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  }

  function open(id) {
    var g = find(id);
    if (!g) return false;
    if (!box) build();
    cur = g;
    returnFocus = document.activeElement;
    box.querySelector('.ug-title').textContent = g.name;
    box.querySelector('.ug-x').setAttribute('aria-label', T('close'));
    box.querySelector('.ug-load').textContent = T('loading');
    box.classList.remove('ready');
    hideResult();
    doneTasks = {};
    frame.src = g.url;
    gotHello = false; popup = null; hideFail();
    clearTimeout(helloT); helloT = setTimeout(function () { if (!gotHello && cur === g && g.sdk !== false) showFail(g); }, 4500);
    clearTimeout(readyT); readyT = setTimeout(function () { if (box) box.classList.add('ready'); }, 1500);   /* never get stuck on "Loading…" */
    paintCoins(); paintLevel();
    box.inert = false;
    box.classList.add('open');
    document.documentElement.classList.add('ug-lock');
    setTimeout(function () { var x = box.querySelector('.ug-x'); if (x) x.focus(); }, 60);
    return true;
  }

  function close() {
    if (!box) return;
    box.classList.remove('open', 'ready');
    box.inert = true;
    document.documentElement.classList.remove('ug-lock');
    setTimeout(function () { if (!box.classList.contains('open')) frame.src = 'about:blank'; }, 250);   /* stops the game's loops and sounds */
    cur = null; clearTimeout(helloT); hideFail();
    if (returnFocus && returnFocus.focus) { try { returnFocus.focus(); } catch (e) {} }
  }

  function again() { if (cur) { hideResult(); var w = popup && !popup.closed ? popup : frame.contentWindow; if (w) w.postMessage({ source: 'uzio', type: 'restart' }, '*'); } }
  function pop(text) {
    var p = box.querySelector('.ug-pop');
    if (!p) { p = document.createElement('div'); p.className = 'ug-pop'; p.setAttribute('role', 'status'); box.querySelector('.ug-stage').appendChild(p); }
    p.textContent = text; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
    clearTimeout(popT); popT = setTimeout(function () { p.classList.remove('show'); }, 2600);
  }
  function hideFail() { var f = box && box.querySelector('.ug-fail'); if (f) f.remove(); }
  function showFail(g, opened) {
    hideFail();
    var f = document.createElement('div'); f.className = 'ug-fail';
    var abs = ''; try { abs = new URL(g.url, location.href).href; } catch (e) { abs = g.url; }
    f.innerHTML = opened ? '<p><b>' + esc(T('newtabOn')) + '</b></p>' :
      '<h3>' + esc(T('failT')) + '</h3><p>' + esc(T('failP')) + '</p><code>' + esc(abs) + '</code><button type="button" class="ug-b main" data-ug="newtab">' + esc(T('newtab')) + '</button>';
    box.querySelector('.ug-stage').appendChild(f);
  }
  function openTab() { if (!cur) return; popup = window.open(cur.url, '_blank'); gotHello = true; showFail(cur, true); }
  function hideResult() { var r = box && box.querySelector('.ug-result'); if (r) { r.hidden = true; r.innerHTML = ''; } }

  function showResult(g, res) {
    var r = box.querySelector('.ug-result');
    var line = res.coins > 0 ? '+' + fmt(res.coins) + ' 🪙 ' + T('earned') : (res.capped ? T('capped') : T('none'));
    r.innerHTML =
      '<div class="ug-res">' +
        (res.newBest ? '<div class="ug-best">🏆 ' + T('best') + '</div>' : '') +
        '<div class="ug-score"><small>' + T('score') + '</small><b>' + fmt(res.score) + '</b></div>' +
        '<div class="ug-earn' + (res.coins > 0 ? ' pos' : '') + '">' + esc(line) + '</div>' +
        (res.xp ? '<div class="ug-xp">+' + fmt(res.xp) + ' XP</div>' : '') +
        (res.levelUp ? '<div class="ug-up">⬆️ ' + esc(T('lvUp').replace('{n}', res.level)) + '</div>' : '') +
        '<div class="ug-bal">' + T('balance') + ': 🪙 <b>' + fmt(res.balance) + '</b></div>' +
        '<div class="ug-btns"><button type="button" class="ug-b main" data-ug="again">' + T('again') + '</button>' +
        '<button type="button" class="ug-b" data-ug="close">' + T('done') + '</button></div>' +
      '</div>';
    r.hidden = false;
    var b = r.querySelector('.main'); if (b) b.focus();
  }

  /* ---------- messages from the game (see games/uzio-game-sdk.js) ---------- */
  window.addEventListener('message', function (e) {
    if (!box || !cur || !frame || !(e.source === frame.contentWindow || (popup && e.source === popup))) return;   /* only our own open game */
    if (location.protocol !== 'file:' && e.origin !== location.origin && location.origin !== 'null') return;       /* only games from this site */
    var d = e.data;
    if (!d || d.source !== 'uzio-game') return;
    if (d.type === 'hello') { gotHello = true; hideFail(); return; }
    if (d.type === 'task') {
      var tg = cur;
      if (!tg.taskCoins || typeof d.task !== 'string' || doneTasks[d.task]) return;       /* each task pays once per opening */
      doneTasks[d.task] = 1;
      var ta = window.UzioWallet.award({ id: tg.id, coins: tg.taskCoins, xp: tg.taskXp, dailyCap: tg.dailyCap });
      paintCoins(); paintLevel();
      pop(ta.coins > 0 ? '+' + fmt(ta.coins) + ' 🪙' + (ta.xp ? ' +' + fmt(ta.xp) + ' XP' : '') + '  ' + T('quest') + (ta.levelUp ? ' · ' + T('lvUp').replace('{n}', ta.level) : '') : T('capped'));
      return;
    }
    if (d.type !== 'finish') return;
    var now = Date.now();
    if (now - lastResultAt < 2500) return;                                          /* ignore result spam */
    lastResultAt = now;
    var score = Math.max(0, Math.floor(+d.score) || 0);
    var g = cur;
    var res = window.UzioWallet.recordGame({ id: g.id, name: g.name, score: score, rate: g.rate, max: g.max, dailyCap: g.dailyCap, xp: g.xp });
    paintCoins(); paintLevel();
    showResult(g, res);
    try { document.dispatchEvent(new CustomEvent('uzio:game-result', { detail: { id: g.id, score: score, coins: res.coins, newHighScore: res.newBest && res.bestBefore > 0, won: d.won } })); } catch (er) {}
  });

  /* ---------- Uzio AI: answers about the player's real coins and scores ---------- */
  var Q = {
    ask: / (my|mine|i have|i got|i earned|how many|how much|kac|kaç|benim|jetonum|jetonlarim|combien|mes|mon|ai je|wie viele|wieviel|meine|mein|habe ich) /,
    coin: / (coins?|jetons?|jeton\w*|pieces?|pièces|munzen|münzen|balance|bakiye|solde|guthaben) /,
    stat: / (score|scores|high ?score|record|rekor|skor|played|plays|last game|games? did i|oynadim|oynadığım|joue|jouee|gespielt|punkte) /
  };
  function norm(s) { return ' ' + String(s).toLowerCase().replace(/[^a-z0-9çğıöşüéèêàâîôûùäß ]+/gi, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  var A = {
    coins: ['You have **{n} coins** right now.', 'Şu an **{n} jetonun** var.', 'Tu as **{n} pièces** en ce moment.', 'Du hast gerade **{n} Münzen**.'],
    last:  ['Your last game: **{g}**, score **{s}** ({c}).', 'Son oyunun: **{g}**, skor **{s}** ({c}).', 'Ton dernier jeu : **{g}**, score **{s}** ({c}).', 'Dein letztes Spiel: **{g}**, **{s}** Punkte ({c}).'],
    best:  ['Your best in **{g}** is **{b}** over {p} play(s).', '**{g}** rekorun **{b}**, {p} kez oynadın.', 'Ton record à **{g}** : **{b}** en {p} partie(s).', 'Dein Rekord bei **{g}**: **{b}** in {p} Runde(n).'],
    tasks: ['In **{g}** you’ve completed **{t}** tasks ({c} coins).', '**{g}** oyununda **{t}** görev tamamladın ({c} jeton).', 'Dans **{g}**, tu as terminé **{t}** tâches ({c} pièces).', 'In **{g}** hast du **{t}** Aufgaben erledigt ({c} Münzen).'],
    none:  ['You haven’t finished a game yet. Play one and I’ll keep track!', 'Henüz bir oyun bitirmedin. Bir tane oyna, ben takip ederim!', 'Tu n’as pas encore terminé de jeu. Joue, et je compte tes points !', 'Du hast noch kein Spiel beendet. Spiel eins, ich zähle mit!']
  };
  function answer(text, l) {
    var q = norm(text), w = window.UzioWallet;
    if (!w) return null;
    var i = LI[l] != null ? LI[l] : 0, s = w.get();
    var asksCoin = Q.coin.test(q) && Q.ask.test(q);
    var asksStat = Q.stat.test(q);
    if (!asksCoin && !asksStat) return null;
    var out = [];
    if (asksCoin) out.push(A.coins[i].replace('{n}', fmt(s.coins)));
    if (asksStat) {
      var taskLines = [];
      Object.keys(s.games).forEach(function (k) { var gm = s.games[k], def = find(k); if (gm.tasks && def) taskLines.push(A.tasks[i].replace('{g}', def.name).replace('{t}', gm.tasks).replace('{c}', fmt(gm.coins))); });
      if (!s.log.length && !taskLines.length) out.push(A.none[i]);
      else if (!s.log.length) out = out.concat(taskLines);
      else {
        var last = s.log[0];
        out.push(A.last[i].replace('{g}', last.name).replace('{s}', fmt(last.score)).replace('{c}', fmt(last.coins)));
        var g = s.games[last.id];
        if (g) out.push(A.best[i].replace('{g}', last.name).replace('{b}', fmt(g.best)).replace('{p}', g.plays));
        out = out.concat(taskLines);
      }
    }
    return out.join('\n');
  }

  window.UzioGames = { list: function () { return GAMES.slice(); }, find: find, open: open, close: close, answer: answer, paintCoins: paintCoins };
})();
