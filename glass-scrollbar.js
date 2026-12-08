/* Uzio liquid-glass scrollbar: transparent track, only a frosted-glass thumb is visible.
   Hides the native scrollbar and draws its own (draggable, click-to-jump, fades when idle). */
(function () {
  if (matchMedia('(pointer: coarse)').matches) return;           /* touch devices keep their native overlay bars */

  var css = '\
html{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}\
.gsb{position:fixed;top:0;right:0;bottom:0;width:22px;z-index:9998;pointer-events:none}\
.gsb-thumb{position:absolute;right:5px;top:0;width:9px;min-height:44px;border-radius:999px;pointer-events:auto;cursor:grab;\
 opacity:0;transition:opacity .35s ease,width .25s cubic-bezier(.32,1.25,.45,1),right .25s cubic-bezier(.32,1.25,.45,1);\
 background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.14) 55%,rgba(255,255,255,.3));\
 -webkit-backdrop-filter:blur(14px) saturate(2);backdrop-filter:blur(14px) saturate(2);\
 box-shadow:inset 0 0 0 .5px rgba(255,255,255,.65),inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 1px rgba(255,255,255,.25),0 0 0 .5px rgba(0,0,0,.14),0 3px 10px rgba(20,20,50,.18);\
 touch-action:none}\
.gsb-thumb::before{content:"";position:absolute;inset:0 -8px 0 -8px}\
.gsb.on .gsb-thumb{opacity:.85}\
.gsb-thumb:hover,.gsb.drag .gsb-thumb{opacity:1;width:13px;right:3px}\
.gsb.drag .gsb-thumb{cursor:grabbing}\
.gsb.hide{display:none}\
:root[data-theme="dark"] .gsb-thumb{background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.07) 55%,rgba(255,255,255,.18));\
 box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3),inset 0 1px 0 rgba(255,255,255,.5),0 0 0 .5px rgba(0,0,0,.5),0 3px 10px rgba(0,0,0,.5)}\
@media(prefers-color-scheme:dark){:root:not([data-theme="light"]) .gsb-thumb{background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.07) 55%,rgba(255,255,255,.18));\
 box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3),inset 0 1px 0 rgba(255,255,255,.5),0 0 0 .5px rgba(0,0,0,.5),0 3px 10px rgba(0,0,0,.5)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var root = document.documentElement;
  var bar = document.createElement('div'); bar.className = 'gsb';
  var thumb = document.createElement('div'); thumb.className = 'gsb-thumb';
  bar.appendChild(thumb); document.body.appendChild(bar);

  var idleT = 0, dragging = false, grab = 0;
  function metrics() {
    var vh = window.innerHeight, sh = root.scrollHeight, max = sh - vh;
    var h = Math.max(44, vh * vh / sh), room = vh - h - 12;
    return { vh: vh, max: max, h: h, room: room };
  }
  function update() {
    var m = metrics();
    if (m.max <= 1) { bar.classList.add('hide'); return; }
    bar.classList.remove('hide');
    thumb.style.height = m.h + 'px';
    thumb.style.transform = 'translateY(' + (6 + (window.scrollY / m.max) * m.room) + 'px)';
  }
  function wake() {
    bar.classList.add('on'); clearTimeout(idleT);
    idleT = setTimeout(function () { if (!dragging) bar.classList.remove('on'); }, 1100);
  }

  window.addEventListener('scroll', function () { update(); wake(); }, { passive: true });
  window.addEventListener('resize', update);
  setInterval(update, 800);                                     /* catches content height changes (tab swaps, images) */

  thumb.addEventListener('pointerdown', function (e) {
    dragging = true; bar.classList.add('drag', 'on');
    grab = e.clientY - thumb.getBoundingClientRect().top;
    thumb.setPointerCapture(e.pointerId); e.preventDefault();
  });
  thumb.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var m = metrics();
    var y = Math.min(m.room, Math.max(0, e.clientY - grab - 6));
    window.scrollTo({ top: (y / m.room) * m.max, behavior: 'instant' });
  });
  function end() { dragging = false; bar.classList.remove('drag'); wake(); }
  thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);

  update();
})();
