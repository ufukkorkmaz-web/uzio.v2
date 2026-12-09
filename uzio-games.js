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
      rate: 2, max: 80, dailyCap: 300, xp: 20,
      /* what Uzio knows about the game (en, tr, fr, de) */
      alias: ['tap rush', 'taprush', 'tap game'],
      about: ['**Tap Rush** is a 20-second reflex game. Red targets pop up around the screen and vanish after about a second. Your score is how many you tap.',
              '**Tap Rush**, 20 saniyelik bir refleks oyunu. Ekranda kırmızı hedefler çıkıyor ve yaklaşık bir saniye sonra kayboluyor. Skorun, dokunduğun hedef sayısı.',
              '**Tap Rush** est un jeu de réflexes de 20 secondes. Des cibles rouges apparaissent à l’écran et disparaissent après environ une seconde. Ton score est le nombre de cibles touchées.',
              '**Tap Rush** ist ein 20-Sekunden-Reaktionsspiel. Rote Ziele erscheinen auf dem Bildschirm und verschwinden nach etwa einer Sekunde. Deine Punktzahl ist die Zahl der getroffenen Ziele.'],
      how: ['Press **Start**, then tap or click each target before it disappears. The round ends after 20 seconds.',
            '**Start**’a bas, sonra hedefler kaybolmadan üzerlerine dokun veya tıkla. Tur 20 saniye sonra biter.',
            'Appuie sur **Start**, puis touche ou clique chaque cible avant qu’elle disparaisse. La manche se termine après 20 secondes.',
            'Drück auf **Start** und tippe oder klicke jedes Ziel an, bevor es verschwindet. Die Runde endet nach 20 Sekunden.'],
      tips: ['Keep your eyes on the middle of the screen and tap the nearest target first. Don’t chase the far-away ones. Around 35 hits is close to the ceiling for one round.',
             'Gözünü ekranın ortasında tut ve önce en yakın hedefe dokun. Uzaktakilerin peşinden koşma. Bir turda 35 civarı isabet tavana yakındır.',
             'Garde les yeux au centre de l’écran et touche d’abord la cible la plus proche. Ne cours pas après les cibles lointaines. Environ 35 touches, c’est proche du maximum pour une manche.',
             'Behalte die Bildschirmmitte im Blick und tippe zuerst das nächste Ziel an. Jage nicht den weit entfernten hinterher. Rund 35 Treffer sind in einer Runde nahe am Maximum.'] },
    { id: 'blokz-up', name: 'Blokz Up', icon: '🧱', color: 'var(--green)',
      desc: 'Build, mine and explore a block world. Finish the quests to earn coins and XP.', time: '6 quests', tag: '+20 🪙 +30 XP',
      url: 'games/blokz-up/index.html',
      taskCoins: 20, taskXp: 30, dailyCap: 120,
      alias: ['blokz up', 'blokzup', 'blokz', 'blockz'],
      about: ['**Blokz Up** is a relaxed 3D block world. You wake up on an island where you can mine, build, plant saplings, chop trees and swim. Six quests guide you through it.',
              '**Blokz Up**, rahat bir 3D blok dünyası. Kazabileceğin, inşa edebileceğin, fidan dikebileceğin, ağaç kesebileceğin ve yüzebileceğin bir adada uyanıyorsun. Altı görev sana yol gösteriyor.',
              '**Blokz Up** est un monde de blocs en 3D, tout en douceur. Tu te réveilles sur une île où tu peux miner, construire, planter des pousses, couper des arbres et nager. Six quêtes te guident.',
              '**Blokz Up** ist eine entspannte 3D-Blockwelt. Du wachst auf einer Insel auf, auf der du abbauen, bauen, Setzlinge pflanzen, Bäume fällen und schwimmen kannst. Sechs Quests führen dich durch das Spiel.'],
      how: ['Press **Play** on the start screen. Controls: **W A S D** walk, **Space** jump (swim up in water), **Shift** dive, **mouse** look around, **hold left click** mine a block, **right click** place a block, **1–8** or the mouse wheel pick a block, **M** sound, **Esc** pause. If it feels slow, pick a lower **Quality**.',
            'Başlangıç ekranında **Play**’e bas. Kontroller: **W A S D** yürü, **Space** zıpla (suda yukarı yüz), **Shift** dalış, **fare** etrafa bak, **sol tıkı basılı tut** blok kaz, **sağ tık** blok koy, **1–8** veya fare tekerleği blok seç, **M** ses, **Esc** duraklat. Yavaş çalışırsa daha düşük **Quality** seç.',
            'Appuie sur **Play** sur l’écran de départ. Commandes : **W A S D** marcher, **Espace** sauter (nager vers le haut dans l’eau), **Maj** plonger, **souris** regarder, **clic gauche maintenu** miner, **clic droit** poser, **1–8** ou molette pour choisir un bloc, **M** son, **Échap** pause. Si ça rame, choisis une **Quality** plus basse.',
            'Drück auf dem Startbildschirm auf **Play**. Steuerung: **W A S D** laufen, **Leertaste** springen (im Wasser nach oben schwimmen), **Shift** tauchen, **Maus** umschauen, **linke Maustaste halten** abbauen, **Rechtsklick** setzen, **1–8** oder Mausrad Block wählen, **M** Ton, **Esc** Pause. Wenn es ruckelt, wähle eine niedrigere **Quality**.'],
      tips: ['Start with the quests in order. You begin with 10 planks and 3 saplings, so “Place 10 blocks” is quick. For the tower, stack 4 blocks in one column. Plant saplings on top of a grass or dirt block, and they grow into a tree in about 20–30 seconds. Leaves sometimes drop extra saplings. Careful: if you mine the block under your feet, you fall into the water.',
             'Görevleri sırayla yap. 10 kalas ve 3 fidanla başlıyorsun, o yüzden “10 blok yerleştir” hızlı biter. Kule için 4 bloğu üst üste diz. Fidanı çim veya toprak bloğunun üstüne dik; yaklaşık 20–30 saniyede ağaca dönüşür. Yapraklar bazen fazladan fidan düşürür. Dikkat: ayağının altındaki bloğu kazarsan suya düşersin.',
             'Fais les quêtes dans l’ordre. Tu commences avec 10 planches et 3 pousses, donc « Pose 10 blocs » va vite. Pour la tour, empile 4 blocs dans une même colonne. Plante les pousses sur un bloc d’herbe ou de terre : elles deviennent un arbre en 20 à 30 secondes environ. Les feuilles laissent parfois tomber une pousse. Attention : si tu mines le bloc sous tes pieds, tu tombes dans l’eau.',
             'Mach die Quests der Reihe nach. Du startest mit 10 Brettern und 3 Setzlingen, „10 Blöcke platzieren“ ist also schnell erledigt. Für den Turm stapelst du 4 Blöcke in einer Säule. Pflanze Setzlinge auf einen Gras- oder Erdblock, sie werden in etwa 20–30 Sekunden zum Baum. Aus Blättern fallen manchmal Setzlinge. Vorsicht: Baust du den Block unter deinen Füßen ab, fällst du ins Wasser.'],
      tasks: [
        { id: 'quest-0', n: ['Mine grass, dirt, sand and stone', 'Çim, toprak, kum ve taş kaz', 'Mine de l’herbe, de la terre, du sable et de la pierre', 'Baue Gras, Erde, Sand und Stein ab'] },
        { id: 'quest-1', n: ['Place 10 blocks', '10 blok yerleştir', 'Pose 10 blocs', 'Platziere 10 Blöcke'] },
        { id: 'quest-2', n: ['Build a tower 4 blocks high', '4 blok yüksekliğinde kule yap', 'Construis une tour de 4 blocs de haut', 'Baue einen Turm, 4 Blöcke hoch'] },
        { id: 'quest-3', n: ['Chop a log from a tree', 'Ağaçtan kütük kes', 'Coupe une bûche d’un arbre', 'Hacke einen Stamm von einem Baum'] },
        { id: 'quest-4', n: ['Plant a sapling and watch it grow into a tree', 'Fidan dik ve ağaca dönüşmesini izle', 'Plante une pousse et regarde-la devenir un arbre', 'Pflanze einen Setzling und sieh ihm beim Wachsen zu'] },
        { id: 'quest-5', n: ['Swim in the sea', 'Denizde yüz', 'Nage dans la mer', 'Schwimme im Meer'] }] }
    /* , { id: 'my-game', name: 'My Game', icon: '🚀', color: 'var(--blue)', desc: '…', time: '2 min', tag: '+ Coins',
           url: 'games/my-game.html', rate: 1, max: 100, dailyCap: 300, xp: 20,
           alias: ['my game'], about: [en, tr, fr, de], how: [en, tr, fr, de], tips: [en, tr, fr, de] } */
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
    if (window.UzioSession) window.UzioSession.start(g);   /* Uzio starts taking notes on this play session */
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
    if (cur && window.UzioSession) window.UzioSession.end();   /* wraps up the notes; Uzio then asks how it went */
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
    if (d.type === 'event') { if (window.UzioSession && typeof d.name === 'string') window.UzioSession.event(d.name, d.data); return; }
    if (d.type === 'task') {
      var tg = cur;
      if (!tg.taskCoins || typeof d.task !== 'string' || doneTasks[d.task]) return;       /* each task pays once per opening */
      doneTasks[d.task] = 1;
      if (window.UzioSession) { var tn = (tg.tasks || []).filter(function (x) { return x.id === d.task; })[0]; window.UzioSession.task(d.task, tn ? tn.n[0] : d.task); }
      var ta = window.UzioWallet.award({ id: tg.id, task: d.task, coins: tg.taskCoins, xp: tg.taskXp, dailyCap: tg.dailyCap });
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
    if (window.UzioSession) window.UzioSession.finish({ score: score, coins: res.coins, newBest: res.newBest && res.bestBefore > 0, won: d.won, levelUp: res.levelUp });
    showResult(g, res);
    try { document.dispatchEvent(new CustomEvent('uzio:game-result', { detail: { id: g.id, score: score, coins: res.coins, newHighScore: res.newBest && res.bestBefore > 0, won: d.won } })); } catch (er) {}
  });

  /* ---------- Uzio AI: knows the games, and what this player has done in them ---------- */
  function norm(s) { return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function kw(list) { return new RegExp(' (?:' + list + ')'); }       /* word-start match, so "quests" matches "quest" */
  var R = {
    coin:   kw('coins?|jeton\\w*|pieces?|munzen?|balance|bakiye|solde|guthaben'),
    mine:   kw('my|mine|i have|i got|i earned|how many|how much|kac|benim|mes|mon|ai je|wie viele|wieviel|meine|mein|habe ich|combien'),
    stat:   kw('score|scores|high ?score|best|record|rekor|skor|played|plays|last game|did i play|have i played|oynadim|oynadigim|kac kez|joue|meilleur|combien de fois|gespielt|punkte|wie oft|bestleistung'),
    tips:   kw('tips?|tricks?|advice|strateg\\w*|how to win|how to get better|ipucu|taktik|puan kas|astuces?|conseils?|tipps?'),
    quests: kw('quests?|tasks?|missions?|objectives?|gorev\\w*|quetes?|taches?|aufgaben?|aufgabe'),
    how:    kw('how|controls?|keys|keyboard|tutorial|instructions?|learn|nasil|kontrol\\w*|tuslar|ogren\\w*|comment|touches|commandes?|wie|steuerung|tasten|lernen'),
    me:     kw('my|mine|did i|have i|done|completed|finished|left|remaining|kaldi|tamamla\\w*|bitir\\w*|benim|mes|termine\\w*|restantes?|erledigt|meine|noch'),
    rec:    kw('recommend\\w*|suggest\\w*|should i play|something to play|something fun|bored|what to play|oner\\w*|ne oynayayim|ne oynasam|que jouer|recommande|propose|was soll ich spielen|empfiehl\\w*|vorschlag|langweil\\w*'),
    list:   kw('games?|oyun\\w*|jeux|jeu|spiele\\w*'),
    listQ:  kw('which|what|list|available|have|offer|there|hangi|var mi|quels|quelles|welche|gibt|disponibles?|show'),
    modes:  kw('modes?|modlar\\w*|modus|modi')
  };
  var A = {
    coins:  ['You have **{n} coins** right now.', 'Şu an **{n} jetonun** var.', 'Tu as **{n} pièces** en ce moment.', 'Du hast gerade **{n} Münzen**.'],
    last:   ['Your last round: **{g}**, score **{s}** ({c} coins).', 'Son turun: **{g}**, skor **{s}** ({c} jeton).', 'Ta dernière partie : **{g}**, score **{s}** ({c} pièces).', 'Deine letzte Runde: **{g}**, **{s}** Punkte ({c} Münzen).'],
    best:   ['Your best in **{g}** is **{b}**, over {p} round(s). It has earned you {c} coins so far.', '**{g}** rekorun **{b}**, {p} tur oynadın. Şimdiye kadar {c} jeton kazandırdı.', 'Ton record à **{g}** : **{b}**, en {p} partie(s). Ça t’a rapporté {c} pièces.', 'Dein Rekord bei **{g}**: **{b}** in {p} Runde(n). Das hat dir bisher {c} Münzen gebracht.'],
    qprog:  ['Quests in **{g}**: **{d} of {t}** done.', '**{g}** görevleri: **{t}** görevden **{d}** tanesi tamam.', 'Quêtes dans **{g}** : **{d} sur {t}** terminées.', 'Quests in **{g}**: **{d} von {t}** erledigt.'],
    qdone:  ['Done: {l}', 'Tamamlanan: {l}', 'Terminées : {l}', 'Erledigt: {l}'],
    qleft:  ['Still to do: {l}', 'Kalan: {l}', 'Reste à faire : {l}', 'Noch offen: {l}'],
    qall:   ['You’ve finished every quest. Nice work!', 'Tüm görevleri bitirdin. Harika iş!', 'Tu as terminé toutes les quêtes. Bien joué !', 'Du hast alle Quests geschafft. Starke Leistung!'],
    never:  ['You haven’t played **{g}** yet.', '**{g}** oyununu henüz oynamadın.', 'Tu n’as pas encore joué à **{g}**.', 'Du hast **{g}** noch nicht gespielt.'],
    none:   ['You haven’t played a game yet. Play one and I’ll keep track!', 'Henüz bir oyun oynamadın. Bir tane oyna, ben takip ederim!', 'Tu n’as pas encore joué. Lance une partie et je tiens les comptes !', 'Du hast noch kein Spiel gespielt. Spiel eins, ich zähle mit!'],
    rewS:   ['Rewards: **{r} coins per point** (up to {m} per round, +10 for a new best, {c} a day) and **{x} XP** per round.', 'Ödüller: **puan başına {r} jeton** (tur başına en fazla {m}, yeni rekora +10, günde {c}) ve tur başına **{x} XP**.', 'Récompenses : **{r} pièces par point** (jusqu’à {m} par manche, +10 pour un record, {c} par jour) et **{x} XP** par manche.', 'Belohnungen: **{r} Münzen pro Punkt** (bis zu {m} pro Runde, +10 für einen neuen Rekord, {c} pro Tag) und **{x} XP** pro Runde.'],
    rewT:   ['Rewards: each quest pays **{r} coins and {x} XP**, up to {c} coins a day.', 'Ödüller: her görev **{r} jeton ve {x} XP** verir, günde en fazla {c} jeton.', 'Récompenses : chaque quête rapporte **{r} pièces et {x} XP**, jusqu’à {c} pièces par jour.', 'Belohnungen: jede Quest bringt **{r} Münzen und {x} XP**, bis zu {c} Münzen pro Tag.'],
    listH:  ['Here’s what you can play on Uzio right now:', 'Şu an Uzio’da oynayabileceklerin:', 'Voici ce que tu peux jouer sur Uzio en ce moment :', 'Das kannst du gerade auf Uzio spielen:'],
    openG:  ['Open **Play** and pick one.', '**Oyna** sekmesini aç ve birini seç.', 'Ouvre **Jouer** et choisis-en un.', 'Öffne **Spielen** und wähle eins.'],
    recNew: ['Try **{g}**. You haven’t played it yet.', '**{g}** oyununu dene. Henüz oynamadın.', 'Essaie **{g}**. Tu n’y as pas encore joué.', 'Probier **{g}**. Du hast es noch nicht gespielt.'],
    recQ:   ['Pick up where you left off in **{g}**: {n} quest(s) left, like “{q}”.', '**{g}** oyununda kaldığın yerden devam et: {n} görev kaldı, örneğin “{q}”.', 'Reprends **{g}** là où tu t’étais arrêté : il reste {n} quête(s), par exemple « {q} ».', 'Mach bei **{g}** weiter: noch {n} Quest(s) offen, zum Beispiel „{q}“.'],
    recBest:['Beat your best in **{g}** ({b}). A quick round takes 20 seconds.', '**{g}** rekorunu ({b}) geç. Bir tur sadece 20 saniye.', 'Bats ton record à **{g}** ({b}). Une manche dure 20 secondes.', 'Schlag deinen Rekord bei **{g}** ({b}). Eine Runde dauert nur 20 Sekunden.'],
    recFirst:['New here? **Tap Rush** is a quick 20-second warm-up, and **Blokz Up** is a relaxed world with quests that pay coins and XP.', 'Yeni misin? **Tap Rush** 20 saniyelik hızlı bir ısınma, **Blokz Up** ise jeton ve XP veren görevleri olan rahat bir dünya.', 'Nouveau ? **Tap Rush** est un échauffement de 20 secondes, et **Blokz Up** un monde tranquille avec des quêtes qui rapportent pièces et XP.', 'Neu hier? **Tap Rush** ist ein schnelles 20-Sekunden-Warm-up, **Blokz Up** eine entspannte Welt mit Quests, die Münzen und XP bringen.'],
    recap:  ['Last time you played **{g}**{x}. Want another round?', 'En son **{g}** oynadın{x}. Bir tur daha?', 'La dernière fois, tu as joué à **{g}**{x}. Une autre partie ?', 'Zuletzt hast du **{g}** gespielt{x}. Noch eine Runde?']
  };
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function gameIn(q) {
    var best = null;
    GAMES.forEach(function (g) { (g.alias || [g.name.toLowerCase()]).forEach(function (a) { if (q.indexOf(' ' + a + ' ') > -1 || q.indexOf(' ' + a) > -1 && a.length > 5) best = best || g; }); });
    return best;
  }
  function stateOf(g, s) { return s.games[g.id] || { plays: 0, best: 0, coins: 0, tasks: 0, done: {}, last: 0 }; }
  function questLines(g, s, i) {
    var st = stateOf(g, s), done = [], left = [];
    (g.tasks || []).forEach(function (t) { (st.done && st.done[t.id] ? done : left).push(t.n[i]); });
    var out = [fill(A.qprog[i], { g: g.name, d: done.length, t: g.tasks.length })];
    if (done.length) out.push(fill(A.qdone[i], { l: done.join('; ') }));
    if (left.length) out.push(fill(A.qleft[i], { l: left.join('; ') })); else out.push(A.qall[i]);
    return { lines: out, left: left };
  }
  function myLines(g, s, i) {
    var st = stateOf(g, s), out = [];
    if (g.tasks) { if (!st.tasks && !st.plays) out.push(fill(A.never[i], { g: g.name })); else out = out.concat(questLines(g, s, i).lines); }
    else if (!st.plays) out.push(fill(A.never[i], { g: g.name }));
    else out.push(fill(A.best[i], { g: g.name, b: fmt(st.best), p: st.plays, c: fmt(st.coins) }));
    return out;
  }
  function rewardLine(g, i) {
    return g.tasks ? fill(A.rewT[i], { r: g.taskCoins, x: g.taskXp, c: g.dailyCap }) : fill(A.rewS[i], { r: g.rate, m: g.max, x: g.xp, c: g.dailyCap });
  }
  function lastGame(s) {
    var best = null; GAMES.forEach(function (g) { var st = s.games[g.id]; if (st && st.last && (!best || st.last > s.games[best.id].last)) best = g; }); return best;
  }
  /* one line for Uzio's greeting: what you were doing last */
  function recap(l) {
    var w = window.UzioWallet; if (!w) return '';
    var i = LI[l] != null ? LI[l] : 0, s = w.get(), g = lastGame(s); if (!g) return '';
    var st = stateOf(g, s), x = '';
    if (g.tasks) x = ' (' + Object.keys(st.done || {}).length + '/' + g.tasks.length + ')'; else if (st.best) x = ' (' + ['best', 'rekor', 'record', 'Rekord'][i] + ': ' + fmt(st.best) + ')';
    return fill(A.recap[i], { g: g.name, x: x });
  }

  function answer(text, l) {
    var q = norm(text), w = window.UzioWallet;
    if (!w) return null;
    var i = LI[l] != null ? LI[l] : 0, s = w.get(), g = gameIn(q), out = [];

    /* ---- a game is named: tell what it is, how to play, tips, quests, or how the player is doing ---- */
    if (g) {
      var personal = R.mine.test(q) && (R.stat.test(q) || R.quests.test(q) || R.me.test(q));
      if (personal || (R.stat.test(q) && !R.how.test(q))) {
        if (R.coin.test(q) && R.mine.test(q)) out.push(fill(A.coins[i], { n: fmt(s.coins) }));
        return out.concat(myLines(g, s, i)).join('\n');
      }
      if (R.tips.test(q)) return g.tips[i];
      if (R.quests.test(q)) {
        if (!g.tasks) return g.about[i] + '\n' + rewardLine(g, i);
        return questLines(g, s, i).lines.join('\n') + '\n' + rewardLine(g, i);
      }
      if (R.how.test(q)) return g.how[i] + '\n' + rewardLine(g, i);
      out.push(g.about[i], rewardLine(g, i));
      var mine = myLines(g, s, i); if (stateOf(g, s).plays || stateOf(g, s).tasks) out = out.concat(mine);
      return out.join('\n');
    }

    /* ---- coins and scores ---- */
    var asksCoin = R.coin.test(q) && R.mine.test(q);
    var asksStat = R.stat.test(q) && !R.how.test(q);
    var asksQuestProgress = R.quests.test(q) && R.me.test(q);
    if (asksCoin || asksStat || asksQuestProgress) {
      if (asksCoin) out.push(fill(A.coins[i], { n: fmt(s.coins) }));
      if (asksStat || asksQuestProgress) {
        var any = false;
        if (s.log.length && asksStat) {
          var last = s.log[0]; any = true;
          out.push(fill(A.last[i], { g: last.name, s: fmt(last.score), c: fmt(last.coins) }));
        }
        GAMES.forEach(function (gm) {
          var st = stateOf(gm, s);
          if (!(st.plays || st.tasks)) return;
          if (gm.tasks && (asksQuestProgress || asksStat)) { any = true; out = out.concat(questLines(gm, s, i).lines); }
          else if (!gm.tasks && asksStat && st.plays) { any = true; out.push(fill(A.best[i], { g: gm.name, b: fmt(st.best), p: st.plays, c: fmt(st.coins) })); }
        });
        if (!any) out.push(A.none[i]);
      }
      return out.join('\n');
    }

    /* ---- "what should I play?" ---- */
    if (R.rec.test(q)) {
      var played = GAMES.filter(function (gm) { var st = stateOf(gm, s); return st.plays || st.tasks; });
      if (!played.length) return A.recFirst[i];
      var fresh = GAMES.filter(function (gm) { return played.indexOf(gm) < 0; })[0];
      if (fresh) return fill(A.recNew[i], { g: fresh.name });
      var withQuests = GAMES.filter(function (gm) { return gm.tasks && questLines(gm, s, i).left.length; })[0];
      var lastG = lastGame(s);
      if (withQuests && lastG !== GAMES.filter(function (gm) { return !gm.tasks; })[0]) { var ql = questLines(withQuests, s, i).left; return fill(A.recQ[i], { g: withQuests.name, n: ql.length, q: ql[0] }); }
      var sg = GAMES.filter(function (gm) { return !gm.tasks; })[0];
      return sg ? fill(A.recBest[i], { g: sg.name, b: fmt(stateOf(sg, s).best) }) : A.recFirst[i];
    }

    /* ---- "what games do you have?" ---- */
    if (R.list.test(q) && R.listQ.test(q) && !R.modes.test(q) && !R.how.test(q)) {
      out.push(A.listH[i]);
      GAMES.forEach(function (gm) { out.push('• **' + gm.name + '**: ' + gm.desc); });
      out.push(A.openG[i]);
      return out.join('\n');
    }
    return null;
  }

  window.UzioGames = { list: function () { return GAMES.slice(); }, find: find, open: open, close: close, answer: answer, recap: recap, paintCoins: paintCoins };
})();
