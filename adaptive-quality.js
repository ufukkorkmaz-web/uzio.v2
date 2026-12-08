/* Local-only quality selection. Frame timing is sampled during interaction. */
(() => {
  const root = document.documentElement;
  const levels = ['performance','balanced','high'];
  const cores = navigator.hardwareConcurrency || 0;
  const ram = navigator.deviceMemory || 0;
  const initial = (ram && ram <= 2) || (cores && cores <= 2) ? 0 :
    (ram >= 8 && cores >= 8 ? 2 : 1);
  let level = initial, frame = 0, last = 0, samples = [], activeUntil = 0, changed = 0, good = 0, bad = 0;
  function apply() {
    root.dataset.quality = levels[level];
  }
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; samples = []; }
  function tick(now) {
    frame = 0;
    if (document.hidden || now > activeUntil) { stop(); return; }
    if (last) samples.push(now-last);
    last = now;
    if (samples.length >= 45) {
      const sorted = samples.slice().sort((a,b) => a-b);
      const median = sorted[Math.floor(sorted.length*.5)];
      const slow = sorted.filter(x => x > 25).length / sorted.length;
      bad = median > 23 || slow > .25 ? bad+1 : 0;
      good = median < 19 && slow < .08 ? good+1 : 0;
      samples = [];
      if (now-changed > 5000 && ((bad >= 2 && level > 0) || (good >= 5 && level < 2))) {
        level += bad >= 2 ? -1 : 1; changed = now; good = bad = 0; apply();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function engage() {
    if (document.hidden) return;
    activeUntil = performance.now()+2200;
    if (!frame) { last = 0; frame = requestAnimationFrame(tick); }
  }
  apply();
  document.addEventListener('DOMContentLoaded', engage);
  ['scroll','pointerdown','hashchange','resize'].forEach(name => window.addEventListener(name, engage, {passive:true}));
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : engage());
})();
/* Touch feedback is cancelled when a gesture becomes a scroll. Navbar tabs are excluded. */
(() => {
  let pressed = null, pointer = null, x = 0, y = 0;
  function clear() { if (pressed) pressed.classList.remove('uzio-touch-pressed'); pressed = null; pointer = null; }
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    clear();
    const el = e.target.closest('button, a[href], [data-act], .tile, .thumb');
    if (!el || el.closest('#tabs, .switch') || el.matches(':disabled,[aria-disabled="true"]')) return;
    pressed = el; pointer = e.pointerId; x = e.clientX; y = e.clientY;
    el.classList.add('uzio-touch-pressed');
  }, {passive:true});
  document.addEventListener('pointermove', e => { if (e.pointerId === pointer && Math.hypot(e.clientX-x,e.clientY-y)>10) clear(); }, {passive:true});
  ['pointerup','pointercancel','lostpointercapture'].forEach(name => document.addEventListener(name, e => { if (e.pointerId === pointer) clear(); }, {passive:true}));
  window.addEventListener('blur',clear);
  window.addEventListener('scroll',clear,{passive:true});
})();
