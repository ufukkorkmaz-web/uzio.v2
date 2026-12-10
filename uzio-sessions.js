/* Uzio Session: what the player just did in a game, so Uzio can talk about it like a friend who was watching.

   Games report moments with   UzioGame.event('sapling-grown', { fact: 'watched a sapling they planted grow into a tree' })
   (see games/uzio-game-sdk.js). uzio-games.js feeds those moments, quests and the final result in here.
   When the player closes the game, this file wraps everything up and announces it ('uzio:session-end').
   uzio-ai.js then asks a follow-up question about it. Everything stays in this browser (only the last session is kept). */
(function (win) {
  'use strict';
  var KEY = 'uzio-last-session', cur = null;

  function cleanData(d) {
    var o = {}, n = 0, k, v;
    if (d && typeof d === 'object') for (k in d) {
      if (n >= 5) break;
      v = d[k];
      if (typeof v === 'number' && isFinite(v)) { o[k.slice(0, 20)] = Math.round(v * 100) / 100; n++; }
      else if (typeof v === 'string') { o[k.slice(0, 20)] = v.slice(0, 120); n++; }
      else if (typeof v === 'boolean') { o[k.slice(0, 20)] = v; n++; }
    }
    return o;
  }

  function start(g) { cur = { id: g.id, name: g.name, t0: Date.now(), ev: [], seen: {}, result: null }; }

  function event(key, data) {
    if (!cur) return;
    key = String(key || '').slice(0, 40); if (!key) return;
    if (cur.seen[key] || cur.ev.length >= 40) return;          /* each kind of moment counts once, so Uzio talks about what is new */
    cur.seen[key] = 1;
    var d = cleanData(data);
    cur.ev.push({ t: Math.round((Date.now() - cur.t0) / 1000), k: key, f: d.fact || '', d: d });
  }

  function task(id, label) { event('task:' + id, { fact: 'finished the quest "' + label + '"' }); }

  function finish(r) {
    if (!cur) return;
    cur.result = { score: r.score, coins: r.coins, newBest: !!r.newBest, won: r.won, levelUp: !!r.levelUp };
    if (r.newBest) event('new-best', { fact: 'beat their personal best score', score: r.score });
  }

  function summarize(s) {
    var secs = Math.round((Date.now() - s.t0) / 1000);
    return { id: s.id, name: s.name, seconds: secs, at: Date.now(), events: s.ev.slice(), result: s.result,
             meaningful: secs >= 25 || !!s.result || s.ev.length > 0 };
  }

  function end() {
    if (!cur) return null;
    var s = summarize(cur); cur = null;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('uzio:session-end', { detail: s })); } catch (e) {}
    return s;
  }

  function last() { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : null; } catch (e) { return null; } }

  /* a short plain-English description for the LLM (facts only) */
  function mmss(t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function promptText(s) {
    if (!s) return '';
    var evs = s.events.filter(function (e) { return e.f; });
    if (evs.length > 14) evs = evs.slice(0, 3).concat(evs.slice(-11));
    var out = 'Game: ' + s.name + '. Played for about ' + (s.seconds < 90 ? s.seconds + ' seconds' : Math.round(s.seconds / 60) + ' minutes') + '.';
    if (evs.length) out += ' What they did: ' + evs.map(function (e) { return mmss(e.t) + ' ' + e.f; }).join('; ') + '.';
    var r = s.result;
    if (r && typeof r.score === 'number') out += ' Final score: ' + r.score + (r.newBest ? ' (a new personal best)' : '') + '.';
    return out.slice(0, 700);
  }

  /* what Uzio knows right now: the game being played, or the one that just ended (within 3 hours) */
  function context() {
    if (cur) return 'Playing right now. ' + promptText(summarize(cur));
    var s = last();
    if (s && Date.now() - s.at < 3 * 3600 * 1000) return 'Just finished playing. ' + promptText(s);
    return '';
  }

  /* friend-style follow-up questions for when the LLM is off or slow: [en, tr, fr, de] */
  var Q = {
    'sapling-grown': ['Wait, you planted a sapling and actually watched it grow into a tree! How did that feel?',
                      'Dur bir dakika, bir fidan dikip ağaca dönüşmesini izledin! Nasıl hissettirdi?',
                      'Attends, tu as planté une pousse et tu l’as vraiment vue devenir un arbre ! Ça t’a fait quoi ?',
                      'Moment mal, du hast einen Setzling gepflanzt und ihm wirklich beim Wachsen zugesehen! Wie hat sich das angefühlt?'],
    'sapling-planted': ['You planted a sapling! Did you wait around to see it grow, or were you off exploring?',
                        'Bir fidan diktin! Büyümesini bekledin mi, yoksa keşfe mi çıktın?',
                        'Tu as planté une pousse ! Tu as attendu qu’elle pousse, ou tu es parti explorer ?',
                        'Du hast einen Setzling gepflanzt! Hast du gewartet, bis er wächst, oder bist du losgezogen?'],
    'swam':           ['You went swimming in the sea, nice! Was it relaxing or a little bit scary out there?',
                       'Denizde yüzdün, harika! Rahatlatıcı mıydı, yoksa biraz korkutucu muydu?',
                       'Tu as nagé dans la mer, trop bien ! C’était relaxant ou un peu flippant ?',
                       'Du bist im Meer geschwommen, mega! War es entspannend oder ein bisschen gruselig?'],
    'chopped-log':    ['You chopped a log like a real lumberjack! What would you build with it first?',
                       'Gerçek bir oduncu gibi kütük kestin! Onunla önce ne yapardın?',
                       'Tu as coupé une bûche comme un vrai bûcheron ! Tu construirais quoi en premier ?',
                       'Du hast einen Stamm gehackt wie ein echter Holzfäller! Was würdest du damit zuerst bauen?'],
    'task:quest-2':   ['You built a tower! How high do you think you could go next time?',
                       'Bir kule yaptın! Bir dahaki sefere ne kadar yükseğe çıkabilirsin sence?',
                       'Tu as construit une tour ! Tu penses monter jusqu’où la prochaine fois ?',
                       'Du hast einen Turm gebaut! Wie hoch kommst du wohl beim nächsten Mal?'],
    'new-best':       ['New personal best, dude! What was your secret this time?',
                       'Yeni rekor, kanka! Bu sefer sırrın neydi?',
                       'Nouveau record, mon pote ! C’était quoi ton secret cette fois ?',
                       'Neuer Rekord, Alter! Was war dein Geheimnis diesmal?'],
    'round':          ['{n} targets in 20 seconds, wow! Were your fingers on fire, or did they get tired?',
                       '20 saniyede {n} hedef, vay be! Parmakların alev aldı mı, yoksa yoruldu mu?',
                       '{n} cibles en 20 secondes, waouh ! Tes doigts étaient en feu, ou ils ont fatigué ?',
                       '{n} Ziele in 20 Sekunden, wow! Waren deine Finger auf Feuer, oder wurden sie müde?'],
    'any':            ['Okay, that was a good one! What was the best part for you?',
                       'Tamam, bu güzeldi! Senin için en iyi kısmı neydi?',
                       'Bon, c’était une belle partie ! C’était quoi le meilleur moment pour toi ?',
                       'Okay, das war eine gute Runde! Was war für dich der beste Teil?']
  };
  var ORDER = ['new-best', 'sapling-grown', 'sapling-planted', 'swam', 'task:quest-2', 'chopped-log', 'round'];

  function debrief(s, li) {
    li = li || 0;
    var have = {}; (s.events || []).forEach(function (e) { have[e.k] = e; });
    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i];
      if (have[k]) {
        var n = have[k].d && have[k].d.hits != null ? have[k].d.hits : (s.result && s.result.score != null ? s.result.score : '');
        return Q[k][li].replace('{n}', n);
      }
    }
    return Q.any[li];
  }

  win.UzioSession = { start: start, event: event, task: task, finish: finish, end: end, last: last, context: context, promptText: promptText, debrief: debrief };
})(window);
