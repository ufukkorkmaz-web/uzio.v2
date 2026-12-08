(() => {
  const panel = document.getElementById('panel');
  const view = document.getElementById('view');
  const bar = document.getElementById('bar');
  if (!panel || !view || !bar) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '#view > .t, #panel .dash > .card, #panel .dash > .sec, #panel .tiles > .tile, #panel .vgrid > article, #panel .badges > .badge, #panel .medals > .medal';
  let items = [], frame = 0;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x*x*x*(x*(x*6-15)+10);
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  function refresh() {
    items = Array.from(document.querySelectorAll(selector));
    items.forEach(el => el.classList.add('scroll-reveal'));
    schedule();
  }
  function update() {
    frame = 0;
    const height = window.innerHeight;
    const top = Math.max(0, bar.getBoundingClientRect().bottom);
    const band = Math.min(210, Math.max(90, (height-top)*.26));
    const focused = document.activeElement;
    const states = items.map(el => {
      const rect = el.getBoundingClientRect();
      const bypass = motion.matches || el.contains(focused);
      const offset = bypass ? 0 : (parseFloat(el.style.getPropertyValue('--scroll-shift')) || 0);
      const y = rect.top-offset, bottom = rect.bottom-offset;
      // Let the first and last screen settle fully, even at document boundaries.
      const remaining = document.documentElement.scrollHeight-height-window.scrollY;
      const atStart = window.scrollY <= 1;
      const entry = ease(clamp(Math.max((height-y+12)/band, remaining <= 1 && y < height ? 1 : 0)));
      const exit = atStart ? 1 : ease(clamp((bottom-top+12)/Math.min(band, Math.max(65, rect.height*.85))));
      const alpha = bypass ? 1 : Math.min(entry,exit);
      const shift = bypass ? 0 : 34*(1-entry)-24*(1-exit);
      const quality = document.documentElement.dataset.quality;
      const blur = bypass || quality === "performance" ? 0 : (quality === "balanced" ? 3 : 7)*Math.pow(1-alpha,1.4);
      return [el,alpha,shift,blur];
    });
    states.forEach(([el,alpha,shift,blur]) => {
      el.style.setProperty('--scroll-opacity',alpha.toFixed(3));
      el.style.setProperty('--scroll-shift',shift.toFixed(2)+'px');
      el.style.setProperty('--scroll-focus',blur < .08 ? 'none' : `blur(${blur.toFixed(2)}px)`);
      el.classList.toggle('scroll-hidden',alpha < .03);
    });
  }
  new MutationObserver(refresh).observe(panel,{childList:true,subtree:true});
  new MutationObserver(schedule).observe(view,{childList:true,subtree:true,characterData:true});
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(schedule);
    [panel,view,bar].forEach(el => resize.observe(el));
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('uzio-tab-settled',schedule);
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  motion.addEventListener('change',schedule);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:["data-quality"]});
  refresh();
})();
