/* Uzio smooth wheel scrolling: eases mouse-wheel / trackpad scrolling with inertia.
   Tweak the two numbers below:
   SPEED  - how far each wheel tick travels (lower = slower, 1 = browser default distance)
   SMOOTH - glide length (lower = longer, floatier glide; higher = snappier). Try 0.06 - 0.15 */
(function () {
  var SPEED = 0.95, SMOOTH = 0.085;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (matchMedia('(pointer: coarse)').matches) return;          /* leave touch scrolling native */

  var root = document.documentElement;
  var target = window.scrollY, current = window.scrollY, raf = 0, last = 0;

  function maxScroll() { return Math.max(0, root.scrollHeight - window.innerHeight); }
  function clamp(v) { return Math.max(0, Math.min(maxScroll(), v)); }

  /* Is there an inner scroller (chat log, menu, etc.) under the cursor that should handle this wheel itself? */
  function innerScroller(el, dy) {
    while (el && el !== document.body && el !== root) {
      var s = getComputedStyle(el), oy = s.overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function frame(t) {
    var dt = Math.min(48, t - last || 16); last = t;
    var k = 1 - Math.pow(1 - SMOOTH, dt / 16.67);              /* frame-rate independent easing */
    current += (target - current) * k;
    if (Math.abs(target - current) < 0.4) current = target;
    window.scrollTo({ top: current, behavior: 'instant' });    /* 'instant' so CSS scroll-behavior doesn't fight us */
    raf = current === target ? 0 : requestAnimationFrame(frame);
  }

  window.addEventListener('wheel', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;       /* pinch-zoom, horizontal */
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (getComputedStyle(root).overflow === 'hidden' || getComputedStyle(document.body).overflow === 'hidden') return; /* modal open */
    if (innerScroller(e.target, e.deltaY)) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
    e.preventDefault();
    if (!raf) { current = target = window.scrollY; last = 0; }  /* resync if the page moved by other means */
    target = clamp(target + dy * SPEED);
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: false });

  /* keep in sync when something else scrolls the page (keyboard, scrollbar drag, anchors, scrollTo) */
  window.addEventListener('scroll', function () {
    if (!raf) { current = target = window.scrollY; }
  }, { passive: true });
})();
