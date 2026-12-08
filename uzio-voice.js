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
  var RATE = 0.95, PITCH = 1.05;           /* change these two to tune Uzio's voice */
  var ASK_TIMEOUT_MS = 15000;

  /* ---------- the LLM ---------- */
  function ask(text, lang, history) {
    if (!ENDPOINT) return Promise.reject(new Error('no endpoint'));
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ASK_TIMEOUT_MS);
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text, lang: lang, history: history || [] }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      clearTimeout(timer);
      if (!j || typeof j.reply !== 'string' || !j.reply.trim()) throw new Error('empty reply');
      return j.reply.trim();
    }, function (e) { clearTimeout(timer); throw e; });
  }

  /* ---------- the voice ---------- */
  var voices = [];
  function loadVoices() { try { voices = TTS.getVoices() || []; } catch (e) {} }
  if (TTS) { loadVoices(); if (TTS.addEventListener) TTS.addEventListener('voiceschanged', loadVoices); }

  function pickVoice(lang) {
    var tag = (LANG_TAG[lang] || 'en-US').toLowerCase(), pre = tag.slice(0, 2), best = null, top = -1;
    voices.forEach(function (v) {
      var l = (v.lang || '').replace('_', '-').toLowerCase();
      if (l.slice(0, 2) !== pre) return;
      var s = 0;
      if (l === tag) s += 2;
      if (/natural|enhanced|premium|neural|google/i.test(v.name)) s += 3;
      if (v['default']) s += 1;
      if (s > top) { top = s; best = v; }
    });
    return best;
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

  var gen = 0;   /* every speak()/cancel() bumps this, so callbacks from an old speech are ignored */
  function cancel() {
    gen++;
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
      function adv() { if (fired) return; fired = true; clearTimeout(wd); next(); }
      var u = new win.SpeechSynthesisUtterance(txt);
      u.lang = LANG_TAG[lang] || 'en-US';
      var v = pickVoice(lang); if (v) u.voice = v;
      u.rate = RATE; u.pitch = PITCH;
      u.onend = adv;
      u.onerror = function (e) {
        if (e && (e.error === 'canceled' || e.error === 'interrupted')) { fired = true; clearTimeout(wd); return; }
        adv();
      };
      wd = setTimeout(adv, 5000 + txt.length * 110);   /* safety net: some browsers never fire "end" */
      try { TTS.resume(); TTS.speak(u); } catch (e) { adv(); }
    }
    next();
    return true;
  }

  /* iOS/Safari only allow speech after a tap: call this inside the tap that starts the conversation */
  function unlock() {
    if (!TTS || !win.SpeechSynthesisUtterance) return;
    try { var u = new win.SpeechSynthesisUtterance(' '); u.volume = 0; TTS.speak(u); } catch (e) {}
  }

  win.UzioVoice = {
    llmReady: function () { return !!ENDPOINT; },
    ttsReady: function () { return !!(TTS && win.SpeechSynthesisUtterance); },
    ask: ask, speak: speak, cancel: cancel, unlock: unlock
  };
})(window);
