/* Size-aware optical displacement maps for the two chrome surfaces. */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;pointer-events:none';
  document.body.append(svg);
  const defs = document.createElementNS(ns, 'defs'); svg.append(defs);
  const surfaces = [
    ['uzio-nav-optics', document.querySelector('.tabs'), false, 24],
    ['uzio-top-optics', document.querySelector('.back-top'), false, 20]
  ];
  for (const [id, el, sheet, strength] of surfaces) {
    if (!el) continue;
    const filter = document.createElementNS(ns, 'filter');
    for (const [k,v] of Object.entries({id,x:'0',y:'0',width:'100%',height:'100%', 'color-interpolation-filters':'sRGB'})) filter.setAttribute(k,v);
    const map = document.createElementNS(ns, 'feImage');
    map.setAttribute('preserveAspectRatio','none'); map.setAttribute('result','map');
    const displace = document.createElementNS(ns,'feDisplacementMap');
    for (const [k,v] of Object.entries({in:'SourceGraphic',in2:'map',scale:strength,xChannelSelector:'R',yChannelSelector:'G'})) displace.setAttribute(k,v);
    filter.append(map,displace); defs.append(filter);
    let previous = '';
    function update() {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight + (sheet ? 26 : 0));
      if (!w || !h || previous === `${w}:${h}`) return;
      previous = `${w}:${h}`;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(w, 1600); canvas.height = h;
      const ctx = canvas.getContext('2d'); const pixels = ctx.createImageData(canvas.width,h);
      const radius = h / 2, rim = Math.min(18,h*.38);
      for (let y=0;y<h;y++) for(let x=0;x<canvas.width;x++) {
        const px = (x+.5)*w/canvas.width, py=y+.5;
        let dx=0,dy=0;
        if (sheet) {
          // Broad curved sheet: progressively bends content towards the lower edge.
          const t=py/h;
          dy= -strength*.42*Math.sin(Math.PI*t)*Math.sin(Math.PI*t/2);
          dx= strength*.12*(2*px/w-1)*Math.sin(Math.PI*t);
        } else {
          // Capsule signed distance and inward normal, with a clear central face.
          const cx=Math.max(radius,Math.min(w-radius,px));
          const vx=px-cx, vy=py-radius, len=Math.hypot(vx,vy);
          const depth=radius-len;
          if (depth>=0 && depth<rim && len>0) {
            const bend=strength*.46*Math.pow(1-depth/rim,1.6)*Math.min(1,depth/2);
            dx=-vx/len*bend; dy=-vy/len*bend;
          }
        }
        const i=(y*canvas.width+x)*4;
        pixels.data[i]=Math.round(127.5+255*dx/strength);
        pixels.data[i+1]=Math.round(127.5+255*dy/strength);
        pixels.data[i+2]=128; pixels.data[i+3]=255;
      }
      ctx.putImageData(pixels,0,0);
      map.setAttribute('href',canvas.toDataURL('image/png'));
      el.classList.add('optics-ready');
    }
    function quality() {
      const q = document.documentElement.dataset.quality;
      displace.setAttribute('scale', q === 'balanced' ? strength*.5 : q === 'performance' ? 0 : strength);
    }
    quality();
    new MutationObserver(quality).observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']});
    update();
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(el);
    else window.addEventListener('resize',update);
  }
})();
