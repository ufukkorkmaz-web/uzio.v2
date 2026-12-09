/* Uzio Voice: the LLM call and the spoken reply.
   uzio-ai.js does the listening and the conversation loop; this file only does two jobs:
     1. UzioVoice.ask()   sends the student's words (as TEXT) to your tiny server (the Worker) and returns Uzio's answer
     2. UzioVoice.speak() reads an answer out loud with the browser's own text-to-speech (free)
   If UZIO_LLM_ENDPOINT is not set, the LLM is simply switched off and Uzio behaves exactly as before.
   Set it in the page, BEFORE this file loads:  <script>window.UZIO_LLM_ENDPOINT = 'https://uzio-llm.YOURNAME.workers.dev';</script> */
(function (win) {
  'use strict';

  var ENDPOINT = win.UZIO_LLM_ENDPOINT || '';
  var TTS = win.speechSynthesis || null;
  var LANG_TAG = { en: 'en-US', tr: 'tr-TR', fr: 'fr-FR', de: 'de-DE' };
  var RATE = 1.0, PITCH = 1.3;              /* change these two to tune Uzio's voice */
  var ASK_TIMEOUT_MS = 15000;

  /* ---------- the LLM ---------- */
  var lastFlag = null;   /* set when the Worker's safe zone answered (selfharm, abuse, private, adult, danger, jailbreak) */
  function ask(text, lang, history, opts) {
    opts = opts || {};
    if (!ENDPOINT) return Promise.reject(new Error('no endpoint'));
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ASK_TIMEOUT_MS);
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text, lang: lang, history: history || [], mode: opts.mode || 'chat', session: opts.session || '' }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      clearTimeout(timer);
      if (!j || typeof j.reply !== 'string' || !j.reply.trim()) throw new Error('empty reply');
      lastFlag = j.flag || null;
      return j.reply.trim();
    }, function (e) { clearTimeout(timer); throw e; });
  }

  /* ---------- the voice ---------- */
  var voices = [];
  function loadVoices() { try { voices = TTS.getVoices() || []; } catch (e) {} }
  if (TTS) { loadVoices(); if (TTS.addEventListener) TTS.addEventListener('voiceschanged', loadVoices); }

  /* Browsers don't say whether a voice is male or female, so we go by well-known voice names */
  var FEMALE = /female|zira|aria|jenny|michelle|sara\b|samantha|karen|moira|tessa|serena|susan|hazel|libby|sonia|emma|ava\b|allison|joanna|salli|kimberly|ivy|zoe|emel|filiz|seda|yelda|julie|hortense|denise|eloise|brigitte|amelie|marie|audrey|katja|hedda|amala|vicki|anna|petra|marlene|nicole|google (us english|deutsch|fran\u00e7ais|t\u00fcrk)/i;
  var MALE = /\bmale\b|david|mark\b|george|james|guy\b|ryan|christopher|eric\b|roger|steffan|brian|davis|jason|tony|daniel|alex\b|fred\b|tolga|ahmet|jean-?claude|paul\b|henri|claude|guillaume|stefan|conrad|killian|bernd|hans\b|markus|thomas|aaron/i;

  function ranked(lang) {
    var tag = (LANG_TAG[lang] || 'en-US').toLowerCase(), pre = tag.slice(0, 2), out = [];
    voices.forEach(function (v) {
      var l = (v.lang || '').replace('_', '-').toLowerCase();
      if (l.slice(0, 2) !== pre) return;
      var fem = FEMALE.test(v.name), s = 0;
      if (l === tag) s += 2;
      if (/natural|enhanced|premium|neural|online/i.test(v.name)) s += 3;
      if (/google/i.test(v.name)) s += 1;
      if (fem) s += 4; else if (MALE.test(v.name)) s -= 6;
      if (v['default']) s += 1;
      out.push({ voice: v, score: s });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }

  function saved(lang) { try { return win.localStorage.getItem('uzio-voice-' + lang) || ''; } catch (e) { return ''; } }

  function pickVoice(lang) {
    var want = saved(lang), list = ranked(lang), i;
    if (want) for (i = 0; i < list.length; i++) if (list[i].voice.name === want) return list[i].voice;
    return list.length ? list[0].voice : null;
  }

  /* long text is spoken sentence by sentence (some browsers cut off a single long utterance) */
  function split(text) {
    var out = [];
    (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).forEach(function (s) {
      s = s.trim(); if (!s) return;
      while (s.length > 200) {
        var cut = s.lastIndexOf(',', 200); if (cut < 40) cut = s.lastIndexOf(' ', 200); if (cut < 40) cut = 200;
        out.push(s.slice(0, cut + 1).trim()); s = s.slice(cut + 1).trim();
      }
      if (s) out.push(s);
    });
    return out;
  }

  var talking = false, mouthLvl = 0, mouthT = 0, shapeNow = 0, shapeGoal = 0, shapeAt = 0;
  var gen = 0;   /* every speak()/cancel() bumps this, so callbacks from an old speech are ignored */
  function cancel() {
    gen++; talking = false;
    if (TTS) { try { TTS.cancel(); } catch (e) {} }
  }

  function speak(text, lang, onend) {
    if (!TTS || !win.SpeechSynthesisUtterance) return false;
    cancel();
    var my = gen, parts = split(String(text || '')), i = 0, finished = false;
    if (!parts.length) return false;
    function finish() { if (finished) return; finished = true; if (my === gen && onend) onend(); }
    function next() {
      if (my !== gen) return;
      if (i >= parts.length) { finish(); return; }
      var txt = parts[i++], fired = false, wd = 0;
      function adv() { if (fired) return; fired = true; clearTimeout(wd); talking = false; next(); }
      var u = new win.SpeechSynthesisUtterance(txt);
      u.lang = LANG_TAG[lang] || 'en-US';
      var v = pickVoice(lang); if (v) u.voice = v;
      u.rate = RATE; u.pitch = PITCH;
      u.onend = adv;
      u.onerror = function (e) {
        if (e && (e.error === 'canceled' || e.error === 'interrupted')) { fired = true; clearTimeout(wd); talking = false; return; }
        adv();
      };
      wd = setTimeout(adv, 5000 + txt.length * 110);   /* safety net: some browsers never fire "end" */
      try { TTS.resume(); talking = true; TTS.speak(u); } catch (e) { adv(); }
    }
    next();
    return true;
  }

  /* iOS/Safari only allow speech after a tap: call this inside the tap that starts the conversation */
  function unlock() {
    if (!TTS || !win.SpeechSynthesisUtterance) return;
    try { var u = new win.SpeechSynthesisUtterance(' '); u.volume = 0; TTS.speak(u); } catch (e) {}
  }

  /* testing helpers, used from the browser console (F12):
       UzioVoice.listVoices('en')            shows the voices on this device, best first
       UzioVoice.setVoice('en', 'Voice name') keeps your choice for that language and plays a sample
       UzioVoice.setVoice('en', '')           goes back to automatic */
  function listVoices(lang) {
    var rows = ranked(lang || 'en').map(function (r) { return { name: r.voice.name, lang: r.voice.lang, score: r.score, chosen: r.voice === pickVoice(lang || 'en') }; });
    try { console.table(rows); } catch (e) {}
    return rows;
  }
  var SAMPLE = { en: 'Hi! I am Uzio. Do you want to play a game with me?', tr: 'Merhaba! Ben Uzio. Benimle bir oyun oynamak ister misin?', fr: 'Salut ! Je suis Uzio. Tu veux jouer avec moi ?', de: 'Hallo! Ich bin Uzio. Möchtest du mit mir spielen?' };
  function setVoice(lang, name) {
    try { if (name) win.localStorage.setItem('uzio-voice-' + lang, name); else win.localStorage.removeItem('uzio-voice-' + lang); } catch (e) {}
    return speak(SAMPLE[lang] || SAMPLE.en, lang);
  }

  /* mouth(): 0..1, read by the orb every frame. A browser voice gives us no audio to measure, so while a sentence is
     being spoken the mouth moves in a speech-like rhythm; between sentences it closes. */
  function mouth(nowMs) {
    var dt = Math.min(0.1, Math.max(0, (nowMs - mouthT) / 1000)); mouthT = nowMs;
    var t = nowMs / 1000, want = 0;
    if (talking) want = 0.3 + 0.5 * Math.abs(Math.sin(t * 9.3)) * (0.55 + 0.45 * Math.abs(Math.sin(t * 3.7 + 1.3)));
    /* every 120-260 ms the mouth picks a new shape: 0 = round "O", 1 = open "D" (like a laugh), in between = a mix */
    if (talking && nowMs > shapeAt) { shapeGoal = [0, 0.35, 0.7, 1, 1][Math.floor(Math.random() * 5)]; shapeAt = nowMs + 120 + Math.random() * 140; }
    shapeNow += (shapeGoal - shapeNow) * (1 - Math.exp(-dt * 16));
    win.UzioVoice.shape = shapeNow;
    mouthLvl += (want - mouthLvl) * (1 - Math.exp(-dt * (want > mouthLvl ? 28 : 16)));
    return mouthLvl < 0.02 ? 0 : mouthLvl;
  }

  win.UzioVoice = {
    mouth: mouth,
    lastFlag: function () { return lastFlag; },
    listVoices: listVoices, setVoice: setVoice,
    llmReady: function () { return !!ENDPOINT; },
    ttsReady: function () { return !!(TTS && win.SpeechSynthesisUtterance); },
    ask: ask, speak: speak, cancel: cancel, unlock: unlock
  };
})(window);
