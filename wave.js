'use strict';
(() => {
const c = document.getElementById('wave');
const motion = document.getElementById('motion');
if (!c || !motion) return;
const hero = c.parentElement;
const ctx = c.getContext('2d');
const selectors = [...document.querySelectorAll('[data-mode]')];
if (!ctx) {
  motion.hidden = true;
  selectors.forEach(b => b.hidden = true);
  return;
}
const {sin, cos, PI} = Math;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let pause = reduced.matches, visible = true, mode = 'wave';
let w = 0, h = 0, W, H, left, mobile, dpr, gradient, mask, edge, grid;
let t = 0, last = null, raf = 0, tx = 0, ty = 0, mx = 0, my = 0, pointer = null;

// Cache the spatial part of each harmonic at the control points of cubic
// Hermite segments. Time and pointer movement only affect the row weights.
function buildGrid(from, to) {
  const n = mobile ? 20 : 22;
  const step = (to - from) / n;
  const dz = (mobile ? .715 : 1) * step;
  const freq = [13.1, 23, 11.2, 15, 9];
  const basis = new Float64Array((3*n+1) * 10);
  function point(index, x, sign) {
    const z = mobile ? .31 + .715*x : x;
    let k = index * 10;
    for (const f of freq) {
      const s = sin(f*z), q = cos(f*z), tangent = sign * f * dz / 3;
      basis[k++] = s + q*tangent;
      basis[k++] = q - s*tangent;
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = from + i*step;
    if (i > 0) point(i*3-1, x, -1);
    point(i*3, x, 0);
    if (i < n) point(i*3+1, x, 1);
  }
  return {n, from, step, basis, y:new Float64Array(3*n+1)};
}

function waves() {
  const {n, from, step, basis, y} = grid;
  const lines = mobile ? 32 : 52, scale = mobile ? .76*H : H;
  const x0 = left + from*W, dx = step*W, third = dx/3;
  ctx.strokeStyle = ctx.fillStyle = gradient;
  ctx.lineWidth = mobile ? .65 : .82;
  for (let j = 0; j < lines; j++) {
    const v = j/(lines-1), u = v-.5, phase = t*.36 + u*.73;
    const p = -.495*13.1 - 1.69 + sin(phase)*.56;
    const q = 1.7 + phase, r = u*1.9 + phase*.56;
    const s = v*4.1 + phase*1.42;
    const a = .176*scale*cos(p), b = .176*scale*sin(p);
    const d = .076*scale*cos(q), e = .076*scale*sin(q);
    const f = -.3*u*scale*sin(r), g = .3*u*scale*cos(r);
    const k = .058*scale*cos(s), l = .058*scale*sin(s);
    const m = -.14*my*scale*sin(phase), o = .14*my*scale*cos(phase);
    const cy = (.57 + .20*u + mx*.07)*scale + (mobile ? .073*H : 0);
    for (let i=0, z=0; i < y.length; i++, z+=10) {
      y[i] = cy + a*basis[z] + b*basis[z+1] + d*basis[z+2] + e*basis[z+3]
        + f*basis[z+4] + g*basis[z+5] + k*basis[z+6] + l*basis[z+7]
        + m*basis[z+8] + o*basis[z+9];
    }
    ctx.globalAlpha = .33 + .49*sin(v*7.7 + t*.15)**2;
    ctx.beginPath();
    ctx.moveTo(x0, y[0]);
    for (let i=0, x=x0; i < 3*n; i+=3, x+=dx)
      ctx.bezierCurveTo(x+third,y[i+1], x+2*third,y[i+2], x+dx,y[i+3]);
    ctx.stroke();

    // Follow the exact drawn curve between knots, including on narrow screens.
    if (j%7 !== 1) continue;
    const pos = (j*.774 + .038*t) % 1;
    const x = mobile ? pos : .325 + .696*pos;
    const section = (x - from) / step;
    if (section < 0 || section >= n) continue;
    const i = Math.floor(section), z = section-i, a0 = 1-z, off = i*3;
    const py = a0**3*y[off] + 3*a0*a0*z*y[off+1]
      + 3*a0*z*z*y[off+2] + z**3*y[off+3];
    ctx.globalAlpha = .95;
    ctx.beginPath();
    ctx.arc(left+x*W, py, 2.8, 0, 2*PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function shade() {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = mask;
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle = edge;
  ctx.fillRect(0,0,w,h);
  ctx.restore();
}

function paint() {
  if (!w || !h) return;
  if (mode === 'wave') {
    ctx.clearRect(Math.floor(left+grid.from*W)-4,0,W+8,h);
    waves();
    return;
  }
  ctx.clearRect(0,0,w,h);
  if(mode==='orbit'){
   ctx.save();ctx.translate(left+W*((mobile?.52:.735)+mx*.055),H*(.46+my*.075));
   const rx=Math.min(W*(mobile?.47:.269),H*.71);
   for(let n=0;n<39;n++){
    const u=n/38,angle=.52*sin(.48*t+u*1.75)-.41+u*.48;
    const a=rx*(.81+u*.28),b=H*(.14+u*.19+.075*cos(u*4+t*.6));
    ctx.save();ctx.rotate(angle);ctx.strokeStyle='rgba(204,255,98,'+(.16+.4*u)+')';
    ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(0,0,a,b,0,0,Math.PI*2);ctx.stroke();
    if(n%6===0){const phase=t*.41+n*3.42;ctx.beginPath();ctx.arc(a*cos(phase),b*sin(phase),2+u*2,0,Math.PI*2);ctx.fillStyle='#ceff62';ctx.fill()}
    ctx.restore()
   }
   ctx.restore();shade();return
  }
  if(mode==='gaze'){
   const marks=[[.415,.54],[.51,.29],[.54,.65],[.62,.75],[.485,.84],[.76,.69],[.9,.8],[.86,.57],[.944,.3],[.84,.155],[.594,.13],[.51,.36]];
   ctx.save();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(201,255,94,.8)';
   const pts=marks.map(([x,y],i)=>[(mobile?(x-.421)*1.84:x)*W+left+12*sin(t*.86+i)+mx*41,y*H+11*cos(t*.92+i)+my*45]);
   ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
   pts.forEach(([x,y],i)=>{const a=(t*1.87+pts.length-i)%pts.length,glow=Math.exp(-a*2),r=(mobile?4:6)+(i*5)%8+9*glow;
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle='rgba(204,255,98,'+(.43+.5*glow)+')';ctx.fill();
   ctx.beginPath();ctx.arc(x,y,r*1.74+7*sin(a),0,Math.PI*2);ctx.stroke()});ctx.restore();shade();return
  }
}

function size() {
  const width = c.offsetWidth, height = c.offsetHeight;
  // Keep full 2x detail on phones. On wide Retina screens limit the
  // backing store to about 2.6 MP, without undersampling CSS pixels.
  const maxDpr = Math.max(1, Math.sqrt(2600000 / Math.max(1,width*height)));
  const ratio = Math.min(devicePixelRatio || 1, 2, maxDpr);
  if (width === w && height === h && ratio === dpr) return;
  w = width;
  h = height;
  dpr = ratio;
  if (!w || !h) return;
  c.width = Math.round(w*dpr);
  c.height = Math.round(h*dpr);
  ctx.setTransform(c.width/w,0,0,c.height/h,0,0);
  mobile = matchMedia('(max-width:670px)').matches;
  W = Math.min(w,1750);
  H = mobile ? Math.min(510,Math.max(335,w)) : h;
  left = (w-W)/2;
  const fade = Math.max(.39,Math.min(.51,405/w));
  grid = buildGrid(mobile ? 0 : fade-4/W, mobile ? 1 : 1.021);
  gradient = ctx.createLinearGradient(left,0,left+W,0);
  const stops = mobile
    ? [[0,.89],[.21,.84],[.36,.27],[.45,0],[.65,0],[.83,.72],[1,1]]
    : [[0,0],[fade,0],[Math.max(.445,Math.min(.535,460/w)),.38],
       [.56,.9],[.61,.4],[.68,0],[.795,0],[.885,.8],[1,.99]];
  for (const [x,a] of stops) gradient.addColorStop(x,'rgba(202,255,94,'+a+')');
  // Centre the existing cutout on the portrait when the frame changes size.
  const frame = hero.querySelector('.portrait img').getBoundingClientRect();
  const origin = c.getBoundingClientRect();
  const x = frame.left - origin.left + frame.width*.43;
  const y = frame.top - origin.top + frame.width*.29, radius = frame.width*.25;
  mask = ctx.createRadialGradient(x,y,radius*.34,x,y,radius);
  mask.addColorStop(0,'rgba(0,0,0,.97)');
  mask.addColorStop(1,'transparent');
  edge = mobile ? ctx.createLinearGradient(0,H*.61,0,H*.79)
                : ctx.createLinearGradient(left+W*.39,0,left+W*.53,0);
  edge.addColorStop(0,mobile ? 'transparent' : '#000');
  edge.addColorStop(1,mobile ? '#000' : 'transparent');
  paint();
}

function draw(now) {
  raf = requestAnimationFrame(draw);
  if (last === null) {last = now; return;}
  const elapsed = now-last;
  const steering = pointer || Math.abs(tx-mx)+Math.abs(ty-my) > .005;
  // About 20 fps at rest, 30 while interacting. Motion uses elapsed time.
  if (elapsed < (steering ? 32 : 48)) return;
  if (pointer && w && h) {
    const rect = c.getBoundingClientRect();
    tx = (pointer.clientX-rect.left)/w - .5;
    ty = (pointer.clientY-rect.top)/h - .5;
    pointer = null;
  }
  last = now;
  const dt = Math.min(elapsed*.001,.1), blend = 1-Math.exp(-dt*2.6);
  t += dt;
  mx += (tx-mx)*blend;
  my += (ty-my)*blend;
  paint();
}

function sync() {
  document.documentElement.classList.toggle('still',pause);
  const name = pause ? 'Play animation' : 'Pause animation';
  motion.title = name;
  motion.setAttribute('aria-label',name);
  motion.querySelector('use')?.setAttribute('href',pause ? '#i-play' : '#i-pause');
  cancelAnimationFrame(raf);
  last = null;
  if (visible && !pause && !document.hidden) raf = requestAnimationFrame(draw);
  else release();
}

selectors.forEach(btn => btn.onclick = () => {
  mode = btn.dataset.mode;
  selectors.forEach(b => b.setAttribute('aria-pressed',String(b === btn)));
  ctx.clearRect(0,0,w,h);
  t = 0;
  paint();
});
motion.onclick = () => {pause = !pause; sync();};
const preference = () => {pause = reduced.matches; sync();};
if (reduced.addEventListener) reduced.addEventListener('change',preference);
else reduced.addListener(preference);
hero.addEventListener('pointermove',e => {
  if (visible && !pause && !document.hidden) pointer = e;
}, {passive:true});
function release() {pointer = null; tx = ty = 0;}
hero.addEventListener('pointerleave',release);
hero.addEventListener('pointercancel',release);
document.addEventListener('visibilitychange',sync);
if (typeof IntersectionObserver !== 'undefined') {
  new IntersectionObserver(entries => {
    visible = entries[entries.length-1].isIntersecting;
    sync();
  }).observe(hero);
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(size).observe(hero);
window.addEventListener('resize',size,{passive:true});
size();
sync();
})();
