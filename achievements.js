/* Uzio Achievements: badge wall on the Perks page (glass medals, holographic rare badges)
   plus a detail / unlock-reveal modal. Self-contained: it watches #panel and adds its section
   when the Perks view renders, so script.js needs no changes.

   Hooking up real game logic later:
     UzioBadges.unlock('flawless')   -> mid-game: unlocks the badge and shows the glowing "Badge unlocked" pill;
                                        tapping the pill opens the medal reveal. Several unlocks queue up.
     UzioBadges.unlock('flawless', true) -> same, even if that badge was already opened (preview/testing)
     UzioBadges.reveal('flawless')   -> plays the unlock animation for that badge
     UzioBadges.reset()              -> makes the NEW badge sealed again (preview/testing)           */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover: hover)').matches;
  var LI = { en: 0, tr: 1, fr: 2, de: 3 };
  function lang() { var l = document.documentElement.getAttribute('data-lang') || 'en'; return LI[l] != null ? LI[l] : 0; }

  /* ---------- UI strings [en, tr, fr, de] ---------- */
  var UI = {
    title:    ['Achievements', 'Başarılarım', 'Succès', 'Erfolge'],
    unlocked: ['unlocked', 'açıldı', 'débloqués', 'freigeschaltet'],
    of:       ['of', '/', 'sur', 'von'],
    common:   ['Common', 'Yaygın', 'Commun', 'Gewöhnlich'],
    rare:     ['Rare', 'Nadir', 'Rare', 'Selten'],
    legendary:['Legendary', 'Efsanevi', 'Légendaire', 'Legendär'],
    isNew:    ['NEW', 'YENİ', 'NOUVEAU', 'NEU'],
    mystery:  ['New badge!', 'Yeni rozet!', 'Nouveau badge !', 'Neues Abzeichen!'],
    tap:      ['Tap to reveal', 'Açmak için dokun', 'Touche pour révéler', 'Zum Aufdecken tippen'],
    kRare:    ['Rare badge unlocked!', 'Nadir rozet açıldı!', 'Badge rare débloqué !', 'Seltenes Abzeichen freigeschaltet!'],
    kLeg:     ['Legendary badge unlocked!', 'Efsanevi rozet açıldı!', 'Badge légendaire débloqué !', 'Legendäres Abzeichen freigeschaltet!'],
    kBadge:   ['Badge unlocked!', 'Rozet açıldı!', 'Badge débloqué !', 'Abzeichen freigeschaltet!'],
    kUnl:     ['Unlocked', 'Açıldı', 'Débloqué', 'Freigeschaltet'],
    kLock:    ['Locked', 'Kilitli', 'Verrouillé', 'Gesperrt'],
    ok:       ['Awesome!', 'Harika!', 'Génial !', 'Super!'],
    close:    ['Close', 'Kapat', 'Fermer', 'Schließen'],
    toast:    ['Badge unlocked', 'Rozet açıldı', 'Badge débloqué', 'Abzeichen freigeschaltet'],
    replay:   ['Replay animation', 'Animasyonu tekrarla', 'Rejouer l’animation', 'Animation wiederholen']
  };
  function T(k) { return UI[k][lang()]; }

  /* ---------- Icons (24x24). f = filled shape ---------- */
  var ICON = {
    star:    { f: 1, d: 'M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
    bolt:    { f: 1, d: 'M13.2 2.5 5 13.2h5.8l-1 8.3 8.2-10.9h-5.8z' },
    flame:   { f: 1, d: 'M12.4 2.2c.4 3.1-1.3 4.6-2.9 6.3C7.8 10.3 6 12.1 6 15.2 6 18.9 8.7 22 12.2 22c3.6 0 6.3-2.7 6.3-6.5 0-2.4-1.1-4.2-2.4-5.6-.2 1.1-.8 2-1.7 2.4.4-3.9-.4-7.9-2-10.1z' },
    moon:    { f: 1, d: 'M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z' },
    crown:   { f: 1, d: 'M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 10H5.3z' },
    heart:   { f: 1, d: 'M12 20.3S3.7 15.2 3.7 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.3 2.6c0 5.9-8.3 11-8.3 11z' },
    flag:    { d: 'M5.5 21V3.8M5.5 4.5h11.2l-2.2 3.8 2.2 3.8H5.5' },
    book:    { d: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15.5H6.5A1.5 1.5 0 0 0 5 20zM5 20a1.5 1.5 0 0 0 1.5 1.5H19v-3M9 7.5h6' },
    target:  { d: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z' },
    chat:    { d: 'M4.5 5.5h15v10.5H10l-4 3.5V16H4.5zM8.5 10.7h.01M12 10.7h.01M15.5 10.7h.01' },
    compass: { d: 'M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6zM15.8 8.2l-2 5.6-5.6 2 2-5.6z' },
    clock:   { d: 'M12 3.2a8.8 8.8 0 1 0 0 17.6 8.8 8.8 0 0 0 0-17.6zM12 7.5V12l3 2' },
    gem:     { d: 'M7 3.5h10l4 5.5-9 11.5L3 9zM3 9h18M9.5 3.5 8 9l4 11.5L16 9l-1.5-5.5' },
    trophy:  { d: 'M7.5 4h9v5.2a4.5 4.5 0 0 1-9 0zM7.5 6H4v1a3.2 3.2 0 0 0 3.8 3.1M16.5 6H20v1a3.2 3.2 0 0 1-3.8 3.1M12 13.7V17M8.5 20h7M9.8 17h4.4' },
    sun:     { d: 'M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2zM12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4' },
    shield:  { d: 'M12 3 4.8 5.8v5.6c0 4.4 3 8 7.2 9.4 4.2-1.4 7.2-5 7.2-9.4V5.8zM9 12l2.2 2.2L15.2 10' }
  };

  /* ---------- Badges. id, icon, colour, rarity (c/r/l), unlocked, progress [label, fraction], names[4], descs[4] ---------- */
  var BADGES = [
    { id: 'first',  i: 'flag',    c: '#1ea7ff', r: 'c', u: 1, isNew: 1, n: ['First Steps', 'İlk Adımlar', 'Premiers pas', 'Erste Schritte'], d: ['Finish your first activity.', 'İlk etkinliğini tamamla.', 'Termine ta première activité.', 'Schließe deine erste Aktivität ab.'] },
    { id: 'fire',   i: 'flame',   c: '#ff9500', r: 'c', u: 1, isNew: 1, n: ['On Fire', 'Alev Alev', 'En feu', 'Heiß gelaufen'], d: ['Reach a 4-day streak.', '4 günlük seriye ulaş.', 'Atteins une série de 4 jours.', 'Erreiche eine 4-Tage-Serie.'] },
    { id: 'quick',  i: 'bolt',    c: '#b44dff', r: 'c', u: 1, isNew: 1, n: ['Quick Thinker', 'Hızlı Düşünür', 'Esprit vif', 'Schnelldenker'], d: ['Answer 10 questions in a row.', 'Üst üste 10 soruyu yanıtla.', 'Réponds à 10 questions d’affilée.', 'Beantworte 10 Fragen am Stück.'] },
    { id: 'words',  i: 'book',    c: '#25b8c9', r: 'c', u: 1, isNew: 1, n: ['Word Wizard', 'Kelime Sihirbazı', 'Magicien des mots', 'Wortzauberer'], d: ['Learn 100 new words.', '100 yeni kelime öğren.', 'Apprends 100 nouveaux mots.', 'Lerne 100 neue Wörter.'] },
    { id: 'bull',   i: 'target',  c: '#ff2d75', r: 'c', u: 1, isNew: 1, n: ['Bullseye', 'Tam İsabet', 'En plein dans le mille', 'Volltreffer'], d: ['Get 5 perfect scores.', '5 kez tam puan al.', 'Obtiens 5 scores parfaits.', 'Erziele 5 perfekte Ergebnisse.'] },
    { id: 'owl',    i: 'moon',    c: '#5e5ce6', r: 'c', u: 1, isNew: 1, n: ['Night Owl', 'Gece Kuşu', 'Oiseau de nuit', 'Nachteule'], d: ['Play after 9 PM.', 'Saat 21:00’den sonra oyna.', 'Joue après 21 h.', 'Spiele nach 21 Uhr.'] },
    { id: 'chat',   i: 'chat',    c: '#30b85c', r: 'c', u: 1, isNew: 1, n: ['Chatterbox', 'Sohbet Kuşu', 'Moulin à paroles', 'Quasselstrippe'], d: ['Chat with Uzio 20 times.', 'Uzio ile 20 kez sohbet et.', 'Discute 20 fois avec Uzio.', 'Chatte 20-mal mit Uzio.'] },
    { id: 'trail',  i: 'compass', c: '#0a9bd6', r: 'c', u: 1, isNew: 1, n: ['Trailblazer', 'Öncü', 'Pionnier', 'Wegbereiter'], d: ['Try every game category.', 'Her oyun kategorisini dene.', 'Essaie chaque catégorie de jeu.', 'Probiere jede Spielkategorie aus.'] },
    { id: 'dozen',  i: 'clock',   c: '#ff7a1a', r: 'c', u: 1, isNew: 1, n: ['Daily Dozen', 'Günlük 12', 'Douze par jour', 'Tägliches Dutzend'], d: ['Complete 12 daily challenges.', '12 günlük meydan okumayı tamamla.', 'Termine 12 défis quotidiens.', 'Schließe 12 Tagesaufgaben ab.'] },
    { id: 'flawless', i: 'crown', c: '#ff2d75', r: 'r', u: 1, isNew: 1, n: ['Flawless', 'Kusursuz', 'Sans faute', 'Makellos'], d: ['Finish a round without a single mistake.', 'Tek hata yapmadan bir tur bitir.', 'Termine une manche sans une seule erreur.', 'Beende eine Runde ohne einen einzigen Fehler.'] },
    { id: 'gems',   i: 'gem',     c: '#30b0c7', r: 'r', u: 1, isNew: 1, n: ['Gem Hunter', 'Mücevher Avcısı', 'Chasseur de gemmes', 'Edelsteinjäger'], d: ['Win 3 Rare Drops.', '3 Nadir Ödül kazan.', 'Gagne 3 Drops rares.', 'Gewinne 3 seltene Drops.'] },
    { id: 'chart',  i: 'trophy',  c: '#b44dff', r: 'r', u: 1, isNew: 1, n: ['Chart Topper', 'Liste Lideri', 'En tête du classement', 'Tabellenführer'], d: ['Finish first on the weekly leaderboard.', 'Haftalık sıralamada birinci ol.', 'Termine premier au classement hebdo.', 'Werde Erster in der Wochenrangliste.'] },
    { id: 'unstop', i: 'flame',   c: '#ff9500', r: 'c', u: 0, p: ['4 / 7', 4 / 7], n: ['Unstoppable', 'Durdurulamaz', 'Inarrêtable', 'Unaufhaltsam'], d: ['Reach a 7-day streak.', '7 günlük seriye ulaş.', 'Atteins une série de 7 jours.', 'Erreiche eine 7-Tage-Serie.'] },
    { id: 'rising', i: 'star',    c: '#ffb800', r: 'c', u: 0, p: (function () { var w = window.UzioWallet, r = w ? Math.min(1, w.xp() / 2800) : .78; return [Math.round(r * 100) + '%', r]; })(), n: ['Rising Star', 'Yükselen Yıldız', 'Étoile montante', 'Aufsteiger'], d: ['Reach Level 8.', '8. seviyeye ulaş.', 'Atteins le niveau 8.', 'Erreiche Level 8.'] },
    { id: 'cent',   i: 'heart',   c: '#ff375f', r: 'c', u: 0, p: ['64 / 100', .64], n: ['Century Club', 'Yüzler Kulübü', 'Club des 100', 'Hunderter-Club'], d: ['Finish 100 activities.', '100 etkinlik tamamla.', 'Termine 100 activités.', 'Schließe 100 Aktivitäten ab.'] },
    { id: 'early',  i: 'sun',     c: '#ffa11a', r: 'c', u: 0, p: ['0 / 1', 0], n: ['Early Bird', 'Erkenci Kuş', 'Lève-tôt', 'Frühaufsteher'], d: ['Play before 8 AM.', 'Saat 08:00’den önce oyna.', 'Joue avant 8 h.', 'Spiele vor 8 Uhr.'] },
    { id: 'boss',   i: 'shield',  c: '#5e5ce6', r: 'r', u: 0, p: ['0 / 1', 0], n: ['Boss Slayer', 'Boss Avcısı', 'Tueur de boss', 'Bossbezwinger'], d: ['Beat a boss challenge.', 'Bir boss mücadelesini yen.', 'Bats un défi de boss.', 'Besiege einen Boss.'] },
    { id: 'legend', i: 'trophy',  c: '#ffb800', r: 'l', u: 0, p: ['7 / 20', .35], n: ['Legend', 'Efsane', 'Légende', 'Legende'], d: ['Reach Level 20.', '20. seviyeye ulaş.', 'Atteins le niveau 20.', 'Erreiche Level 20.'] }
  ];
  /* Badges unlocked during play are remembered, so the wall shows them on the next visit */
  function stored(id) { try { return localStorage.getItem('uzio-badge-unlocked-' + id) === '1'; } catch (e) { return false; } }
  BADGES.forEach(function (b) { if (!b.u && stored(b.id)) { b.u = 1; b.isNew = 1; } });
  var RAR = { c: 'common', r: 'rare', l: 'legendary' };
  var RC = { c: '#8e8e93', r: '#b44dff', l: '#ffa11a' };

  /* ---------- Seen state (only the NEW badge needs it) ---------- */
  function seen(id) { try { return localStorage.getItem('uzio-badge-seen-' + id) === '1'; } catch (e) { return false; } }
  function markSeen(id) { try { localStorage.setItem('uzio-badge-seen-' + id, '1'); } catch (e) {} }
  function sealed(b) { return !!b.isNew && !seen(b.id); }
  function byId(id) { for (var i = 0; i < BADGES.length; i++) if (BADGES[i].id === id) return BADGES[i]; return null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Markup ---------- */
  function iconSvg(name) {
    var ic = ICON[name]; return '<svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true"><path' + (ic.f ? ' class="f"' : '') + ' d="' + ic.d + '"/></svg>';
  }
  var LOCK = '<span class="m-lock"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z"/></svg></span>';

  /* mode: 'open' (unlocked) | 'sealed' | 'locked' */
  function wrapHTML(b, mode) {
    var rar = RAR[b.r], col = mode === 'sealed' ? '#ff2d75' : b.c, h;
    h = '<span class="m-wrap r-' + rar + ' is-' + mode + '" style="--c:' + col + (mode === 'locked' ? ';--off:' + (295.31 * (1 - b.p[1])).toFixed(1) : '') + '">';
    if (mode === 'locked') h += '<svg class="m-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="47"/><circle class="pr" cx="50" cy="50" r="47"/></svg>';
    h += '<span class="m-disc"><span class="m-holo"></span>' + (mode === 'sealed' ? '<span class="m-q">?</span>' : iconSvg(b.i)) + '<span class="m-gloss"></span><span class="m-shine"></span></span>';
    if (mode === 'open' && b.r !== 'c') h += '<span class="m-spark"><i></i><i></i><i></i><i></i></span>';
    if (mode === 'locked') h += LOCK;
    return h + '</span>';
  }
  function tagHTML(b, locked) {
    if (locked) return '<span class="m-tag t-' + b.r + '" style="--rc:' + RC[b.r] + '">' + (b.r !== 'c' ? T(RAR[b.r]) + ' · ' : '') + esc(b.p[0]) + '</span>';
    return '<span class="m-tag t-' + b.r + '" style="--rc:' + RC[b.r] + '">' + T(RAR[b.r]) + '</span>';
  }
  function cardHTML(b, i) {
    var L = lang(), s = sealed(b), locked = !b.u, mode = s ? 'sealed' : locked ? 'locked' : 'open';
    var name = s ? T('mystery') : b.n[L], desc = s ? T('tap') : b.d[L];
    var state = s ? T('mystery') : locked ? T('kLock') : T('kUnl');
    return '<button type="button" class="badge medal rar-' + RAR[b.r] + ' ' + (locked ? 'is-locked' : 'is-unlocked') + (s ? ' is-sealed' : '') + '" data-id="' + b.id + '" style="--c:' + (s ? '#ff2d75' : b.c) + ';--d:' + ((i % 6) * 70) + 'ms" aria-label="' + esc(name + ' — ' + T(RAR[b.r]) + ', ' + state) + '">' +
      wrapHTML(b, mode) + '<b>' + esc(name) + '</b><small>' + esc(desc) + '</small>' +
      (s ? '' : tagHTML(b, locked)) + (s ? '<span class="m-new">' + T('isNew') + '</span>' : '') + '</button>';
  }

  /* ---------- Inject into the Perks view ---------- */
  var io = null;
  function inject() {
    var panel = document.getElementById('panel');
    if (!panel || !panel.querySelector('.perk-item') || panel.querySelector('.medals')) return;
    var shop = panel.querySelector('.dash > .sec'); if (!shop) return;
    var have = BADGES.filter(function (b) { return b.u; }).length;
    var tmp = document.createElement('div');
    tmp.innerHTML = '<div class="sec s12 ach-sec">' + T('title') + ' <small>' + have + ' ' + T('of') + ' ' + BADGES.length + ' ' + T('unlocked') + '</small></div>' +
      '<section class="s12 medals" aria-label="' + esc(T('title')) + '">' + BADGES.map(cardHTML).join('') + '</section>';
    while (tmp.firstChild) shop.parentNode.appendChild(tmp.firstChild);   /* after Shop and Up next */
    watch(panel.querySelectorAll('.medal'));
  }
  function watch(list) {
    var arr = Array.prototype.slice.call(list);
    if (!('IntersectionObserver' in window)) { arr.forEach(appear); return; }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); appear(e.target); } });
    }, { threshold: .2 });
    arr.forEach(function (m) { io.observe(m); });
  }
  function appear(m) {
    m.classList.add('in');
    var sh = m.querySelector('.m-shine');
    if (sh && m.classList.contains('is-unlocked')) setTimeout(function () { sh.classList.add('sweep'); }, 380 + parseInt(m.style.getPropertyValue('--d'), 10 || 0));
  }

  var panelEl = document.getElementById('panel');
  if (panelEl) { new MutationObserver(inject).observe(panelEl, { childList: true }); inject(); }

  /* ---------- Wall interactions: tilt, shine cleanup, open ---------- */
  document.addEventListener('animationend', function (e) { if (e.target.classList && e.target.classList.contains('sweep')) e.target.classList.remove('sweep'); }, true);
  function tilt(wrap, rect, x, y) {
    wrap.style.setProperty('--ry', (((x - rect.left) / rect.width - .5) * 16).toFixed(1) + 'deg');
    wrap.style.setProperty('--rx', (((y - rect.top) / rect.height - .5) * -16).toFixed(1) + 'deg');
  }
  function untilt(wrap) { wrap.style.setProperty('--rx', '0deg'); wrap.style.setProperty('--ry', '0deg'); }
  if (canHover && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var m = e.target.closest && e.target.closest('.medal.is-unlocked'); if (!m) return;
      tilt(m.querySelector('.m-wrap'), m.getBoundingClientRect(), e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var m = e.target.closest && e.target.closest('.medal'); if (!m || m.contains(e.relatedTarget)) return;
      untilt(m.querySelector('.m-wrap'));
    });
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('.medal'); if (!m) return;
    var b = byId(m.getAttribute('data-id')); if (b) openModal(b, sealed(b), m);
  });

  /* ---------- Modal ---------- */
  var M, hero, kicker, ttl, desc, tagBox, prog, txt, actions, okBtn, replayBtn, fx, cur = null, lastFocus = null, timers = [], busy = false, htmlOverflow = '';
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function build() {
    if (M) return;
    M = document.createElement('div'); M.className = 'bdg-modal'; M.setAttribute('inert', '');
    M.innerHTML = '<div class="bdg-back"></div><div class="bdg-fx"></div>' +
      '<div class="bdg-card glass" role="dialog" aria-modal="true" aria-labelledby="bdgTitle"><div class="bdg-aura"><span class="au-glow"></span><i class="au-r1"></i><i class="au-r2"></i><i class="au-r3"></i><span class="au-embers"></span></div>' +
      '<div class="bdg-hero"></div>' +
      '<div class="bdg-txt hold"><div class="bdg-kicker"></div><h3 id="bdgTitle"></h3><p class="bdg-desc"></p><div class="bdg-tag"></div><div class="bdg-prog" hidden><i></i></div></div>' +
      '<div class="bdg-actions hold"><button type="button" class="bdg-btn"></button><button type="button" class="bdg-ghost" hidden></button></div></div>';
    /* embers for legendary badges: fixed random spread so they look natural */
    var em = M.querySelector('.au-embers');
    for (var k = 0; k < 24; k++) {
      var e = document.createElement('i');
      e.style.cssText = '--x:' + (4 + Math.random() * 92).toFixed(1) + '%;--s:' + (3 + Math.random() * 5).toFixed(1) + 'px;--d:' + (3.6 + Math.random() * 3.4).toFixed(2) + 's;--dl:-' + (Math.random() * 6).toFixed(2) + 's;--dx:' + ((Math.random() - .5) * 60).toFixed(0) + 'px';
      em.appendChild(e);
    }
    document.body.appendChild(M);
    hero = M.querySelector('.bdg-hero'); kicker = M.querySelector('.bdg-kicker'); ttl = M.querySelector('h3'); desc = M.querySelector('.bdg-desc');
    tagBox = M.querySelector('.bdg-tag'); prog = M.querySelector('.bdg-prog'); txt = M.querySelector('.bdg-txt'); actions = M.querySelector('.bdg-actions');
    okBtn = M.querySelector('.bdg-btn'); replayBtn = M.querySelector('.bdg-ghost'); fx = M.querySelector('.bdg-fx');
    okBtn.addEventListener('click', closeModal);
    replayBtn.addEventListener('click', function () { if (cur && !busy) { lead = 0; start(cur, true); } });
    M.querySelector('.bdg-back').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (!M.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      if (e.key === 'Tab') {
        var f = [okBtn, replayBtn].filter(function (b) { return !b.hidden && !actions.classList.contains('hold'); });
        if (!f.length) { e.preventDefault(); return; }
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    if (canHover && !reduce) {
      hero.addEventListener('pointermove', function (e) { var w = hero.querySelector('.m-wrap'); if (w && !busy && !w.classList.contains('is-locked')) tilt(w, hero.getBoundingClientRect(), e.clientX, e.clientY); });
      hero.addEventListener('pointerleave', function () { var w = hero.querySelector('.m-wrap'); if (w) untilt(w); });
    }
  }

  function fillText(b, mode) { /* mode: 'reveal' | 'detail' */
    var L = lang(), locked = !b.u, rare = b.r !== 'c';
    M.style.setProperty('--c', b.c);
    kicker.className = 'bdg-kicker' + (mode === 'reveal' && rare ? ' rare' : '');
    kicker.textContent = mode === 'reveal' ? (b.r === 'l' ? T('kLeg') : rare ? T('kRare') : T('kBadge')) : locked ? T('kLock') : T('kUnl');
    ttl.textContent = b.n[L]; desc.textContent = b.d[L];
    tagBox.innerHTML = tagHTML(b, locked);
    prog.hidden = !locked;
    if (locked) { prog.firstElementChild.style.width = '0'; setTimeout(function () { prog.firstElementChild.style.width = Math.round(b.p[1] * 100) + '%'; }, 60); }
    okBtn.textContent = mode === 'reveal' ? T('ok') : T('close');
    replayBtn.textContent = T('replay');
    replayBtn.hidden = !(b.u && b.r !== 'c');
  }
  function showUI() { txt.classList.remove('hold'); actions.classList.remove('hold'); }

  /* How long each rarity's show lasts (ms): when the sealed medal shakes, when it bursts open, when the text arrives */
  var SHOW = {
    c: { shake: 280,  big: 650,  ui: 1150, flip: 700,  parts: 16 },
    r: { shake: 650,  big: 1250, ui: 1950, flip: 950,  parts: 38 },
    l: { shake: 0,    big: 2000, ui: 3700, flip: 1500, parts: 84 }
  };
  var lead = 0, fromCard = false;   /* lead: extra wait while the card grows out of the wall */

  function boxOf(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect();
    return (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) ? null : r;
  }
  /* transform that makes the modal card sit exactly on top of `fr` (a wall card scales to its size; anything else starts small) */
  function flipFrom(fr, to, cardLike) {
    var sc = cardLike ? Math.min(1, fr.width / to.width) : .34;
    var dx = (fr.left + fr.width / 2) - (to.left + to.width / 2), dy = (fr.top + fr.height / 2) - (to.top + to.height / 2);
    return 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
  }

  function openModal(b, reveal, origin, rect) {
    build(); clearTimers(); cur = b; lastFocus = origin || document.activeElement;
    var wall = origin && origin.classList && origin.classList.contains('medal') ? origin : null;
    var fr = rect || boxOf(wall);                       /* measure before the page scroll is locked */
    var grow = !!fr && !reduce;
    fromCard = grow && !!wall && !rect; lead = grow ? 380 : 0;
    document.querySelectorAll('.medal.away').forEach(function (m) { m.classList.remove('away'); });
    htmlOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    if (grow) M.classList.add('flip');                  /* the card is laid out in its final place straight away */
    M.removeAttribute('inert'); M.classList.add('open'); M.setAttribute('aria-hidden', 'false');
    start(b, reveal);
    if (grow) {
      var card = M.querySelector('.bdg-card'), to = card.getBoundingClientRect(), from = flipFrom(fr, to, fromCard);
      if (fromCard) wall.classList.add('away');         /* the wall card "becomes" the modal */
      card.animate([
        { transform: from, opacity: 0 },
        { transform: from, opacity: 1, offset: .14 },
        { transform: 'none', opacity: 1 }
      ], { duration: 540, easing: 'cubic-bezier(.2,.85,.25,1.04)' }).onfinish = function () { M.classList.remove('flip'); };
    }
    setTimeout(function () { if (!actions.classList.contains('hold')) okBtn.focus({ preventScroll: true }); }, 60);
  }

  /* Legendary build-up: the sealed medal trembles harder and harder while a glow swells behind it */
  function charge(w) {
    if (!w) return;
    var r = w.getBoundingClientRect(), mr = M.getBoundingClientRect(), x = r.left + r.width / 2 - mr.left, y = r.top + r.height / 2 - mr.top, d = r.width * 3.2;
    var g = document.createElement('i'); g.className = 'bdg-glow';
    g.style.cssText = 'left:' + (x - d / 2) + 'px;top:' + (y - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
    fx.appendChild(g);
    g.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: .9 }], { duration: SHOW.l.big - 100, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' });
    var N = 28, fr = [];
    for (var i = 0; i <= N; i++) {
      var k = i / N, a = 1 + k * k * 11, sg = i % 2 ? 1 : -1;
      fr.push({ offset: k, transform: 'translate(' + (sg * a * (.6 + Math.random() * .6)).toFixed(1) + 'px,' + ((Math.random() - .5) * a * .6).toFixed(1) + 'px) rotate(' + (sg * a * .5).toFixed(1) + 'deg) scale(' + (1 + k * .08).toFixed(3) + ')' });
    }
    w.animate(fr, { duration: SHOW.l.big - 80, easing: 'linear', fill: 'forwards' });
  }
  function beam(x) {
    var e = document.createElement('i'); e.className = 'bdg-beam'; e.style.left = (x - 70) + 'px'; fx.appendChild(e);
    e.animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 1, offset: .25 }, { transform: 'scaleX(.3)', opacity: 0 }], { duration: 1400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { e.remove(); };
  }
  function kick() {   /* the whole card jolts when a legendary lands */
    M.querySelector('.bdg-card').animate([
      { transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(7px,-5px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }
    ], { duration: 560, easing: 'ease-out' });
  }

  function start(b, reveal) {
    clearTimers(); fx.innerHTML = ''; M.classList.remove('reveal'); busy = false;
    M.setAttribute('data-rar', b.r);
    txt.classList.add('hold'); actions.classList.add('hold');
    if (!reveal) {
      hero.innerHTML = wrapHTML(b, b.u ? 'open' : 'locked'); fillText(b, 'detail');
      later(showUI, 250 + lead); later(function () { okBtn.focus({ preventScroll: true }); }, 300 + lead);
      return;
    }
    if (reduce) { hero.innerHTML = wrapHTML(b, 'open'); fillText(b, 'reveal'); M.classList.add('reveal'); markSeen(b.id); refreshCard(b); showUI(); okBtn.focus({ preventScroll: true }); return; }
    busy = true;
    var S = SHOW[b.r] || SHOW.r;
    fillText(b, 'reveal');                              /* still hidden (.hold), but the card gets its final size now */
    hero.innerHTML = wrapHTML(b, 'sealed');
    if (b.r === 'l') later(function () { charge(hero.querySelector('.m-wrap')); }, lead);
    else later(function () { var w = hero.querySelector('.m-wrap'); if (w) w.classList.add('shake'); }, S.shake + lead);
    later(function () { /* the big moment */
      hero.innerHTML = wrapHTML(b, 'open');
      var w = hero.querySelector('.m-wrap'); w.style.setProperty('--flip', S.flip + 'ms'); w.classList.add('flipin');
      var r = w.getBoundingClientRect(), mr = M.getBoundingClientRect(), x = r.left + r.width / 2 - mr.left, y = r.top + r.height / 2 - mr.top;
      fx.querySelectorAll('.bdg-glow').forEach(function (g) { g.animate([{ opacity: .9 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }); });
      M.classList.add('reveal'); flash(x, y, r.width, b); burst(x, y, b);
      if (b.r === 'l') { beam(x); kick(); }
      fillText(b, 'reveal'); markSeen(b.id); refreshCard(b);
    }, S.big + lead);
    later(function () { showUI(); busy = false; okBtn.focus({ preventScroll: true }); }, S.ui + lead);
  }

  function closeModal() {
    if (!M || !M.classList.contains('open')) return;
    if (cur && cur.isNew && busy) { markSeen(cur.id); refreshCard(cur); }
    /* shrink back into the wall card it came from */
    var home = fromCard && !reduce && cur ? document.querySelector('.medal[data-id="' + cur.id + '"]') : null, hb = boxOf(home);
    if (hb) {
      var card = M.querySelector('.bdg-card'), tf = flipFrom(hb, card.getBoundingClientRect(), true);
      card.animate([{ transform: 'none', opacity: 1 }, { transform: tf, opacity: 1, offset: .86 }, { transform: tf, opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.4,0,.15,1)' });
      setTimeout(function () { home.classList.remove('away'); }, 330);
    } else {
      document.querySelectorAll('.medal.away').forEach(function (m) { m.classList.remove('away'); });
    }
    clearTimers(); busy = false; fromCard = false; M.classList.remove('open', 'reveal', 'flip'); M.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = htmlOverflow;
    setTimeout(function () { if (!M.classList.contains('open')) { M.setAttribute('inert', ''); fx.innerHTML = ''; } }, 480);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    pillAfterModal();
  }

  /* Re-render one wall card (e.g. after the sealed badge is opened) */
  function refreshCard(b) {
    var old = document.querySelector('.medal[data-id="' + b.id + '"]'); if (!old) return;
    var idx = BADGES.indexOf(b), t = document.createElement('div'); t.innerHTML = cardHTML(b, idx);
    var nu = t.firstChild; nu.classList.add('in'); if (fromCard && M && M.classList.contains('open') && cur === b) nu.classList.add('away'); old.parentNode.replaceChild(nu, old);
    setTimeout(function () { var sh = nu.querySelector('.m-shine'); if (sh) sh.classList.add('sweep'); }, 500);
  }

  /* ---------- Reveal effects ---------- */
  function flash(x, y, size, b) {
    var leg = b && b.r === 'l', com = b && b.r === 'c';
    var f = document.createElement('i'); f.className = 'bdg-flash'; var s = size * (leg ? 2.4 : 1.6);
    f.style.cssText = 'left:' + (x - s / 2) + 'px;top:' + (y - s / 2) + 'px;width:' + s + 'px;height:' + s + 'px';
    fx.appendChild(f);
    f.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(' + (leg ? 4.2 : 2.6) + ')', opacity: 0 }], { duration: leg ? 1100 : 700, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { f.remove(); };
    (leg ? [0, 160, 340] : com ? [0] : [0, 140]).forEach(function (delay) {
      var r = document.createElement('i'); r.className = 'bdg-ring'; var d = size * .9;
      r.style.cssText = 'left:' + (x - d / 2) + 'px;top:' + (y - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px';
      fx.appendChild(r);
      r.animate([{ transform: 'scale(.6)', opacity: .9 }, { transform: 'scale(3.2)', opacity: 0 }], { duration: 900, delay: delay, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'backwards' }).onfinish = function () { r.remove(); };
    });
  }
  function burst(x, y, b) {
    var rare = b.r !== 'c', leg = b.r === 'l', n = (SHOW[b.r] || SHOW.r).parts;
    var pal = leg ? ['#fff7d6', '#ffd56e', '#ffb800', '#ffa11a', '#ffffff', '#ffe9a8'] : rare ? ['#ff7ad9', '#ffd56e', '#8dffb8', '#6fd0ff', '#b88cff', '#ffffff'] : ['#ffffff', '#ffe08a', b.c, b.c];
    var shapes = ['star', 'star', 'dot', 'bar'];
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i'), sh = shapes[i % shapes.length], sz = 7 + Math.random() * (rare ? 11 : 8);
      p.className = 'bdg-p ' + sh;
      p.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + (sh === 'bar' ? sz * .45 : sz) + 'px;background:' + pal[i % pal.length];
      fx.appendChild(p);
      var a = Math.random() * Math.PI * 2, dist = (leg ? 150 : rare ? 110 : 80) + Math.random() * (leg ? 280 : rare ? 190 : 110), dx = Math.cos(a) * dist, dy = Math.sin(a) * dist - 30, rot = (Math.random() - .5) * 720;
      p.animate([
        { transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(1) rotate(' + rot * .6 + 'deg)', opacity: 1, offset: .55 },
        { transform: 'translate(calc(-50% + ' + dx * 1.1 + 'px),calc(-50% + ' + (dy + 110) + 'px)) scale(.4) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: (leg ? 2200 : 1100) + Math.random() * (leg ? 1600 : 900), easing: 'cubic-bezier(.12,.7,.3,1)', delay: Math.random() * 120, fill: 'backwards' }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

  /* ---------- "Badge unlocked" pill: a glowing glass pill that appears mid-game; tap it for the reveal ---------- */
  var PILL_MS = 6500, P, pillBtn, pillMedal, pillLbl, pillName, pillHint, pq = [], pCur = null, pTimer = 0, pGap = 0, pOverBy = 0;
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';

  function pillBuild() {
    if (P) return;
    P = document.createElement('div'); P.className = 'bdgt-wrap'; P.setAttribute('aria-live', 'polite'); P.setAttribute('aria-atomic', 'true');
    P.innerHTML = '<button type="button" class="bdgt glass" inert><span class="bdgt-medal"></span>' +
      '<span class="bdgt-txt"><span class="bdgt-l1"><span class="bdgt-lbl"></span><b class="bdgt-name"></b></span><small class="bdgt-hint"></small></span>' +
      '<span class="bdgt-go">' + CHEV + '</span></button>';
    document.body.appendChild(P);
    pillBtn = P.firstChild; pillMedal = pillBtn.querySelector('.bdgt-medal'); pillLbl = pillBtn.querySelector('.bdgt-lbl');
    pillName = pillBtn.querySelector('.bdgt-name'); pillHint = pillBtn.querySelector('.bdgt-hint');
    pillBtn.addEventListener('click', pillOpen);
    /* hovering or focusing the pill keeps it on screen */
    function hold() { clearTimeout(pTimer); }
    function release() { if (pCur) { clearTimeout(pTimer); pTimer = setTimeout(pillHide, 2500); } }
    pillBtn.addEventListener('pointerenter', hold); pillBtn.addEventListener('pointerleave', release);
    pillBtn.addEventListener('focus', hold); pillBtn.addEventListener('blur', release);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && pCur && !(M && M.classList.contains('open'))) pillHide();
    });
  }

  function pillShow(b) { pq.push(b); if (!pCur && !(M && M.classList.contains('open'))) pillNext(); }

  function pillNext() {
    var b = pq.shift(); if (!b) { pCur = null; return; }
    pillBuild(); pCur = b; clearTimeout(pTimer); clearTimeout(pGap);
    pillBtn.style.setProperty('--c', b.c);
    pillBtn.className = 'bdgt glass' + (b.r !== 'c' ? ' is-rare' : '');
    pillMedal.innerHTML = wrapHTML(b, 'open');
    pillLbl.textContent = T('toast') + ': '; pillName.textContent = b.n[lang()]; pillHint.textContent = T('tap');
    pillBtn.setAttribute('aria-label', T('toast') + ': ' + b.n[lang()] + '. ' + T('tap'));
    pillBtn.removeAttribute('inert');
    void pillBtn.offsetWidth;                         /* commit the hidden state so the entrance animates */
    pillBtn.classList.add('on');
    pTimer = setTimeout(pillHide, PILL_MS);
  }

  function pillHide(next) {
    if (!pCur || !P) return;
    clearTimeout(pTimer); pCur = null;
    pillBtn.classList.remove('on'); pillBtn.setAttribute('inert', '');
    if (next !== false) pGap = setTimeout(pillNext, 450);   /* small breather before the next queued badge */
  }

  function pillOpen() {
    var b = pCur; if (!b) return;
    var box = pillBtn.getBoundingClientRect();
    pillHide(false);
    openModal(b, sealed(b), null, box);                    /* the sealed medal plays the full reveal */
  }
  function pillAfterModal() { if (pq.length && !pCur) { clearTimeout(pGap); pGap = setTimeout(pillNext, 600); } }

  function updateCount() {
    var small = document.querySelector('.ach-sec small'); if (!small) return;
    small.textContent = BADGES.filter(function (b) { return b.u; }).length + ' ' + T('of') + ' ' + BADGES.length + ' ' + T('unlocked');
  }
  function unlock(id, force) {
    var b = byId(id); if (!b) return;
    if (b.u && !sealed(b) && !force) return;          /* already unlocked and opened: nothing new to announce */
    if (!b.u) { b.u = 1; b.isNew = 1; try { localStorage.setItem('uzio-badge-unlocked-' + id, '1'); } catch (e) {} }
    if (force) { b.isNew = 1; try { localStorage.removeItem('uzio-badge-seen-' + id); } catch (e) {} }
    refreshCard(b); updateCount();
    if (pCur === b || pq.indexOf(b) !== -1) return;   /* already announcing it */
    pillShow(b);
  }

  /* ---------- Public API ---------- */
  window.UzioBadges = {
    unlock: unlock,
    reveal: function (id) { var b = byId(id); if (b) { b.u = 1; openModal(b, true); } },
    reset: function () { BADGES.forEach(function (b) { if (b.isNew) { try { localStorage.removeItem('uzio-badge-seen-' + b.id); } catch (e) {} refreshCard(b); } }); }
  };
})();
