(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var paths = {
    '⏱️':'<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m6 1 2-2M10 11v6m4-6v6"/>', 
    '⚡':'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>', '🎯':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', '🏆':'<path d="M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v5m-4 3h8m-6-3h4"/>', '🎮':'<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h6m-3-3v6m7-4h.01m3 2h.01"/>', '🎁':'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C3 8 5 1 9 4l3 4c9 0 7-7 3-4z"/>', '🎬':'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="m3 7 16-4 1 4M8 6l2 4m4-5 2 4M3 12h18"/>', '✨':'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>', '👾':'<rect x="4" y="7" width="16" height="11" rx="3"/><path d="m8 7-2-4m10 4 2-4M8 12h.01M16 12h.01M8 18v3m8-3v3M4 12H2m18 0h2"/>', '🧩':'<path d="M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4z"/>', '🏁':'<path d="M4 22V3m0 1c6-5 10 5 16 0v11c-6 5-10-5-16 0m5-12v11m5-10v11M4 9c6-5 10 5 16 0"/>', '💥':'<path d="m12 2 2 6 6-3-3 6 5 3-6 2 1 6-5-4-5 4 1-6-6-2 5-3-3-6 6 3z"/>', '🗺️':'<path d="m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17"/>', '🎲':'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.01M17 7h.01M12 12h.01M7 17h.01M17 17h.01"/>', '🤖':'<rect x="4" y="7" width="16" height="14" rx="4"/><path d="M12 7V3m-2 0h4M8 12h.01m8 0h.01M9 17h6M2 11v5m20-5v5"/>', '🛡️':'<path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM8 12l3 3 5-6"/>', '💎':'<path d="m2 8 5-5h10l5 5-10 13zM2 8h20M7 3l2 5 3 13 3-13 2-5"/>', '🔥':'<path d="M12 22C5 22 3 17 5 12c1-3 4-5 4-8 4 2 5 5 5 8 2-1 3-3 3-5 4 5 6 15-5 15z"/>', '🪙':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 9v6"/>', '🌱':'<path d="M12 22v-9M12 15C4 15 3 9 3 5c7 0 9 4 9 10zm0-4c0-6 4-8 9-8 0 6-3 9-9 9"/>', '🚀':'<path d="M8 16 4 20m4-4-3-3 3-5 3 1c3-5 7-6 10-6 0 3-1 7-6 10l1 3-5 3z"/><circle cx="16" cy="8" r="2"/>', '⭐':'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>', '🎤':'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>', '⚠️':'<path d="M12 3 2 21h20zM12 9v5m0 3h.01"/>'
  };
  var rx = new RegExp(Object.keys(paths).sort(function(a,b){return b.length-a.length;}).join('|'), 'g');
  function svg(symbol) { return '<svg class="uz-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[symbol]+'</svg>'; }
  function iconize(scope) {
    var selector = '.app-icon,.emo,.coin,.chip,.big,.opt .e,.pick,#proof1,#proof2,#proof3';
    var els = scope.querySelectorAll(selector);
    els.forEach(function(el){
      Array.from(el.childNodes).forEach(function(n){
        if(n.nodeType!==3) return;
        var m = n.nodeValue.match(rx); if(!m) return;
        var old = el.querySelector('.uz-icon');
        if(!old) { var temp=doc.createElement('span'); temp.innerHTML=svg(m[0]); el.insertBefore(temp.firstChild,n); }
        n.nodeValue=n.nodeValue.replace(rx,'').replace(/^\s+/, '');
      });
    });
  }
  var copy = {
    en:{first:"Hey, I'm Uzio.",back:"Oh, you're back!",record:"Okay, that was good.",loss:"We don't have to talk about that.",idle:'Still there?',poke:'Hey. Hey! HEY.',hard:"Don't say I didn't warn you.",night:'One last game?',daily:['What are we playing today?','Up for a quick round?','Good day for a game.','Anything you feel like playing?','Ready when you are.','A fresh start.','One more round?']},
    tr:{first:'Selam, ben Uzio.',back:'Aa, geri geldin!',record:'İşte bu iyiydi.',loss:'Bu konuyu hiç açmayalım.',idle:'Hâlâ orada mısın?',poke:'Hey. Hey! HEY!',hard:'Uyarmadı deme.',night:'Son bir oyun?',daily:['Bugün ne oynasak?','Kısa bir tur atalım mı?','Oyun oynamak için güzel bir gün.','Canın ne oynamak istiyor?','Hazırsan başlayalım.','Bugün yeni bir gün.','Bir tur daha?']},
    fr:{first:'Salut, moi c’est Uzio.',back:'Ah, te revoilà !',record:'OK, joli score.',loss:'On n’en parle pas.',idle:'Tu es toujours là ?',poke:'Hé. Hé ! HÉ !',hard:'Je t’aurai prévenu.',night:'Une dernière partie ?',daily:['On joue à quoi aujourd’hui ?','Partant pour une petite partie ?','Une belle journée pour jouer.','Tu as envie de jouer à quoi ?','Quand tu veux.','C’est reparti pour une journée.','Encore une partie ?']},
    de:{first:'Hey, ich bin Uzio.',back:'Oh, da bist du ja wieder!',record:'Okay, das war stark.',loss:'Darüber reden wir lieber nicht.',idle:'Noch da?',poke:'Hey. Hey! HEY!',hard:'Sag nicht, ich hätte dich nicht gewarnt.',night:'Noch eine letzte Runde?',daily:['Was spielen wir heute?','Lust auf eine schnelle Runde?','Ein guter Tag zum Spielen.','Worauf hast du Lust?','Bin bereit, wenn du es bist.','Neuer Tag, neues Spiel.','Noch eine Runde?']}
  };
  function lang(){return copy[root.lang] || copy.en;}
  function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  function dateKey(d){return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');}
  function season(d){var m=d.getMonth();return m===11||m<2?'winter':m<5?'spring':m<8?'summer':'autumn';}
  var now=new Date(), day=dateKey(now), first=!get('uzio-personality-seen');
  // A visit is shared by both pages; a daily greeting is stable for the local calendar day.
  var initial=first?'first':(now.getHours()>=22||now.getHours()<5)?'night':'back';
  try { if(sessionStorage.getItem('uzio-greeted')) initial=''; } catch(e) {}
  set('uzio-personality-seen','1'); set('uzio-personality-day',day);
  var bubble, hideT, idleT, key='', lastPoke=0, pokes=0, idleShown=false;
  function text(k){return k==='daily'?lang().daily[new Date().getDay()]:lang()[k]||'';}
  function blocked(){return doc.hidden || !!doc.querySelector('.onb.show');}
  function say(k){
    if(blocked() || !lang()[k] && k!=='daily') return false;
    var host=doc.querySelector('.room-orb.has-orb,.uai.open .uai-av.has-orb')||doc.querySelector('.uzio-orb');
    if(!host||!host.getClientRects().length||(host.classList.contains('uai-active'))) return false;
    if(!bubble){bubble=doc.createElement('span');bubble.className='uz-speech';bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');}
    if(bubble.parentNode!==host) host.appendChild(bubble);
    key=k; bubble.textContent=text(k); bubble.classList.add('visible'); clearTimeout(hideT);
    hideT=setTimeout(function(){bubble.classList.remove('visible');bubble.textContent='';key='';},k==='hard'?6500:4800);return true;
  }
  function refresh(){
    root.dataset.season=season(new Date());
    var el=doc.querySelector('[data-view=home][aria-current=page]') && doc.getElementById('blurb'); if(el && el.textContent!==text('daily')) el.textContent=text('daily');
    if(key&&bubble) bubble.textContent=text(key);
  }
  function scheduleIdle(){clearTimeout(idleT);idleT=setTimeout(function(){if(!idleShown && say('idle'))idleShown=true;},60000);}
  function activity(){idleShown=false;scheduleIdle();}
  doc.addEventListener('pointerdown',activity,{passive:true});doc.addEventListener('keydown',activity);doc.addEventListener('pointermove',activity,{passive:true});
  doc.addEventListener('visibilitychange',function(){if(!doc.hidden){refresh();activity();}});
  doc.addEventListener('click',function(e){if(!e.target.closest('.uzio-orb,.room-orb,.uai-av.has-orb'))return;var t=Date.now();pokes=t-lastPoke<1400?pokes+1:1;lastPoke=t;if(pokes>=3){pokes=0;setTimeout(function(){say('poke');},50);}});
  // Real game implementations call reportGameResult only after an actual result.
  function reportGameResult(result){if(!result||typeof result!=='object')return false;if(result.newHighScore===true)return say('record');if(result.won===false)return say('loss');return false;}
  window.UzioPersonality={say:say,iconize:iconize,iconMarkup:function(s){return s.replace(rx,svg);},refresh:refresh,reportGameResult:reportGameResult};
  doc.addEventListener('uzio:game-result',function(e){reportGameResult(e.detail);});
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']});
  doc.addEventListener('DOMContentLoaded',function(){refresh();iconize(doc);scheduleIdle();var attempts=0;function greet(){if(!initial)return;if(say(initial)){try{sessionStorage.setItem('uzio-greeted','1');}catch(e){} initial='';return;}if(++attempts<12)setTimeout(greet,1500);}setTimeout(greet,1800);var onb=doc.getElementById('onb');if(onb)new MutationObserver(function(){if(!onb.classList.contains('show')&&initial)setTimeout(greet,800);}).observe(onb,{attributes:true,attributeFilter:['class']});});
  setInterval(refresh,60000);
  root.dataset.season=season(now);
})();
