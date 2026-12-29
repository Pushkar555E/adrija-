import { motion as preference } from './motion.js';
const canvas = document.querySelector('.model-stage canvas');
const ctx = canvas.getContext('2d');
const info = document.getElementById('model-caption');
const intro = info.textContent;
const buttons = [...document.querySelectorAll('.layers button')];
const reduced = preference;
const coarse = matchMedia('(pointer: coarse)');
const tau = 2 * Math.PI;
const initial = -0.62;
let yaw = initial, target = initial, pitch = 0.4, tilt = pitch;
let selected = -1, focus = 0, phase = 0;
let visible = false, frame = 0, lastTime = 0, drag = null, paused = document.documentElement.classList.contains("economy");


function rotate([x, y, z]) {
  const a = x * Math.cos(yaw) + z * Math.sin(yaw);
  const b = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [a, y * Math.cos(pitch) - b * Math.sin(pitch), b * Math.cos(pitch) + y * Math.sin(pitch)];
}

function requestDraw() {
  if (visible && !frame && !document.hidden) frame = requestAnimationFrame(paint);
}
function paint(now) {
  frame = 0;
  if (!visible || document.hidden) return;
  const elapsed = Math.min(50, now - lastTime);
  const auto = !reduced.matches && !paused && !drag;
  if (auto && elapsed < (coarse.matches ? 32 : 22)) return requestDraw();
  lastTime = now;
  if (auto) {
    phase += elapsed * .00048;
    target += elapsed * .00016;
  }
  const amount = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 95);
  const goal = selected < 0 ? 0 : 1;
  yaw += (target - yaw) * amount;
  pitch += (tilt - pitch) * amount;
  focus += (goal - focus) * amount;
  ctx.clearRect(-220, -180, 440, 360);
  draw();
  if (auto || Math.abs(target-yaw) + Math.abs(tilt-pitch) + Math.abs(goal-focus) > .001) requestDraw();
}
function choose(index) {
  selected = index;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  info.textContent = buttons[index]?.dataset.description || intro;
  requestDraw();
}
function turn(direction) {
  target += direction * Math.PI / 4;
  requestDraw();
}
buttons.forEach((button, i) => {
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => choose(i === selected ? -1 : i);
});
document.querySelectorAll('[data-turn]').forEach(button => button.onclick = () => turn(Number(button.dataset.turn)));
document.querySelector('[data-reset]').onclick = () => {
  target = yaw + Math.atan2(Math.sin(initial-yaw), Math.cos(initial-yaw));
  tilt = .4;
  phase = 0;
  choose(-1);
};
const pause = document.createElement('button');
pause.className = 'spin-toggle';
pause.onclick = () => {
  paused = !paused;
  pause.textContent = paused ? 'Play' : 'Pause';
  requestDraw();
};
pause.textContent = paused ? 'Play' : 'Pause';
document.querySelector('.model-tools').append(pause);
function motion() {
  pause.hidden = reduced.matches;
  requestDraw();
}
motion();
reduced.addEventListener('change', motion);
canvas.onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  turn(e.key === 'ArrowLeft' ? -1 : 1);
};
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, yaw, pitch };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = e => {
  if (!drag || !e.isPrimary) return;
  target = drag.yaw + (e.clientX - drag.x) * .014;
  tilt = Math.max(-.65, Math.min(.72, drag.pitch + (e.clientY - drag.y) * .009));
  requestDraw();
};
canvas.onlostpointercapture = e => {
  if (e.isPrimary) drag = null;
  requestDraw();
};
new ResizeObserver(([entry]) => {
  const scale = Math.min(2, entry.contentRect.width * Math.min(devicePixelRatio, 2) / 440);
  canvas.width = Math.round(440 * scale);
  canvas.height = Math.round(360 * scale);
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  requestDraw();
}).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) requestDraw();
}).observe(canvas);

document.addEventListener('visibilitychange', requestDraw);

// Split the orbital tracks at the equator of the camera view so the
// back arcs pass behind the sphere and the front arcs cross its face.
const rings = [-1.05, .12, 1.04];
const colors = ['#684cf0','#008ca7','#cf5198'];
function orbit(i, t) {
  const x = 161*Math.cos(t), z = 161*Math.sin(t), a = rings[i];
  return rotate([x*Math.cos(a), x*Math.sin(a), z]);
}
function arc(points, front, color, width) {
  ctx.beginPath();
  let drawing = false;
  for (const [x,y,z] of points) {
    if (front ? z < -5 : z > 5) { drawing = false; continue; }
    if (drawing) ctx.lineTo(x,y);
    else ctx.moveTo(x,y);
    drawing = true;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function sphere(x,y,r,colors) {
  const shade = ctx.createRadialGradient(x-r*.4,y-r*.52,r*.04,x,y,r);
  colors.forEach((color,i) => shade.addColorStop(i/(colors.length-1),color));
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(x,y,r,0,tau);
  ctx.fill();
}
const points = Array.from({length:360}, (_,i) => {
  const y = 1-(i+.5)/180;
  const d = Math.sqrt(1-y*y), a = i * 2.399963;
  return [d*Math.cos(a)*88, y*88, d*Math.sin(a)*88];
});
function draw() {
  const tracks = rings.map((_,i)=>Array.from({length:121},(_,j)=>orbit(i,j*tau/120)));
  function satellites(front) {
    tracks.forEach((track,i) => {
      const active = selected === i;
      const color = colors[i];
      ctx.globalAlpha = selected >= 0 && !active ? .27 : 1;
      arc(track,front,color+(front?'cb':'79'),active?3:1.5);
      const t = phase * (1+i*.23) + i*2.1 + .8;
      for (let j=8;j>=0;j--) {
        const [x,y,z]=orbit(i,t-j*.044);
        if ((z>=0)!==front) continue;
        if (j) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x,y,(9-j)*.36,0,tau);
          ctx.fill();
        } else {
          sphere(x,y,(active?17:11)+z*.017,['white',color,color]);
          ctx.strokeStyle = '#ffffffbe';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
  }
  satellites(false);
  sphere(0,0,88,['#ffffff','#d4ebff','#acacfa','#7264e6','#c9bfff']);
  for(const p of points) {
    const [x,y,z]=rotate(p);
    if(z<0) continue;
    ctx.beginPath();
    ctx.arc(x,y,.7+z*.012,0,tau);
    ctx.fillStyle = y < -28 ? '#655ada90' : '#ffffffd9';
    ctx.fill();
  }
  satellites(true);
}
