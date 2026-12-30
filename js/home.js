import { motion } from './motion.js';
const lazy = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    lazy.disconnect();
    import('./model.js');
  }
}, { rootMargin: '600px' });
lazy.observe(document.querySelector('.model-stage'));
// Native lazy loading can fetch both previews more than a screen before they appear.
const previews = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.src = target.dataset.preview;
    previews.unobserve(target);
  }
}, { rootMargin: '350px 0px' });
document.querySelectorAll('img[data-preview]').forEach(image => previews.observe(image));
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';
injectNav('home');
injectFooter();
injectScrollProgress();
initReveal();

const lab = document.querySelector('.lab');
const nodes = [...lab.querySelectorAll('.node')];
const follow = document.querySelector('#follow');
const enlarge = document.querySelector('#enlarge');
let timer;
function show(step) {
  nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(step === i)));
  document.querySelector('#detail').textContent = nodes[step].dataset.info;
  lab.dataset.step = step;
}
function stop() {
  clearInterval(timer);
  timer = null;
  follow.textContent = '▷  Follow the data';
}
nodes.forEach(
  (node, i) =>
    (node.onclick = () => {
      stop();
      show(i);
    }),
);
follow.onclick = () => {
  if (timer) return stop();
  let step = 0;
  show(step);
  follow.textContent = 'Ⅱ  Pause tour';
  timer = setInterval(() => {
    show(++step);
    if (step === nodes.length - 1) stop();
  }, 3800);
};
const dialog = document.createElement('dialog');
dialog.className = 'expanded-lab';
dialog.setAttribute('aria-label', 'Sample cloud pipeline');
const marker = document.createComment('Cloud explorer');
lab.before(marker);
document.body.append(dialog);
enlarge.onclick = () => {
  if (dialog.open) return dialog.close();
  dialog.append(lab);
  enlarge.textContent = '×';
  enlarge.setAttribute('aria-label', 'Close cloud diagram');
  dialog.showModal();
  enlarge.focus();
};
dialog.onclose = () => {
  stop();
  marker.after(lab);
  enlarge.textContent = '⛶';
  enlarge.setAttribute('aria-label', 'Expand cloud diagram');
  enlarge.focus();
};
new IntersectionObserver(([entry]) => {
  lab.classList.toggle('away', !entry.isIntersecting);
  if (!entry.isIntersecting) stop();
}).observe(lab);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});

// Each pair of lights follows a tilted orbit around the cloud.
const dream = document.getElementById('dream');
const intro = document.getElementById('intro-copy');
const original = intro.textContent;
const sky = lab.querySelector('.network > svg');
const constellation = document.createElementNS(sky.namespaceURI, 'g');
constellation.classList.add('constellation');
constellation.setAttribute('transform', 'translate(290 184)');
['#4285f4', '#ea4335', '#fbbc05', '#34a853'].forEach((color, i) => {
  const group = document.createElementNS(sky.namespaceURI, 'g');
  const tilt = i % 2 ? 24 : -24;
  group.setAttribute('transform', 'rotate(' + tilt + ')');
  group.setAttribute('fill', color);
  if (i < 2) {
    const ring = document.createElementNS(sky.namespaceURI, 'ellipse');
    ring.setAttribute('rx', 162);
    ring.setAttribute('ry', 64);
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', 'currentColor');
    ring.setAttribute('stroke-opacity', .32);
    ring.setAttribute('stroke-width', 1.5);
    group.append(ring);
  }
  for (let j = 0; j < 9; j++) {
    const spark = document.createElementNS(sky.namespaceURI, 'circle');
    spark.setAttribute('r', j === 0 ? 8 : 5 - j * .5);
    spark.setAttribute('opacity', 1 - j * .105);
    spark.style.setProperty('--phase', (i < 2 ? 0 : 180) + (i % 2 ? 25 : -25) - j * 3.8 + 'deg');
    group.append(spark);
  }
  constellation.append(group);
});
sky.append(constellation);
function setDream(on) {
  dream.setAttribute('aria-pressed', String(on));
  document.querySelector('.intro').classList.toggle('dreaming', on);
  lab.classList.toggle('starlit', on);
  intro.textContent = on
    ? 'I’d love to join Google and build cloud tools that make it easier for developers to work with data and AI.'
    : original;
}
dream.onclick = () => setDream(dream.getAttribute('aria-pressed') !== 'true');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !dialog.open && dream.getAttribute('aria-pressed') === 'true') setDream(false);
});

// The path uses three equal-length segments. Sample once, then move only
// the marker and the progress stroke while the strip is on screen.
function initRoute() {
  const route = document.querySelector('.route');
  const path = route.querySelector('#track');
  const marker = route.querySelector('.courier');
  const stops = [...route.querySelectorAll('button')];
  const caption = route.querySelector('.caption');
  const hint = caption.textContent;
  const still = motion;
  const length = path.getTotalLength();
  const samples = Array.from({ length: 301 }, (_, n) => path.getPointAtLength(length * n / 300));
  const stroke = route.querySelector('use');
  stroke.style.strokeDasharray = String(length);
  let selected = -1;
  let frame = 0;

  let last = -1;
  let previousStop = -1;
  let railWidth = 0;
  function draw(index) {
    if (last === index) return;
    last = index;
    const point = samples[index];
    const a = samples[Math.max(index - 1, 0)];
    const b = samples[Math.min(index + 1, 300)];
    const angle = Math.atan2((b.y - a.y) * 0.58, (b.x - a.x) * railWidth / 900);
    const x = point.x * railWidth / 900;
    const y = point.y * 0.58;
    marker.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'rad)';
    stroke.style.strokeDashoffset = String(length * (1 - index / 300));
    const reached = Math.floor((index + 1) / 100);
    if (reached !== previousStop) {
      stops.forEach((button, n) => button.classList.toggle('reached', n <= reached));
      previousStop = reached;
    }
  }
  function update() {
    frame = 0;
    if (selected >= 0) return draw(selected * 100);
    if (still.matches) return draw(300);
    const top = route.getBoundingClientRect().top;
    const fraction = (innerHeight * 0.83 - top) / (innerHeight * 0.68);
    draw(Math.round(Math.min(1, Math.max(0, fraction)) * 300));
  }
  function queue() {
    if (!frame && selected < 0 && !still.matches) frame = requestAnimationFrame(update);
  }
  function select(n) {
    selected = n;
    stops.forEach((button, i) => button.setAttribute('aria-pressed', String(i === n)));
    caption.textContent = n < 0 ? hint : stops[n].dataset.caption;
    update();
  }
  caption.setAttribute('role', 'status');
  stops.forEach((button, n) => {
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => select(selected === n ? -1 : n);
  });
  route.onkeydown = e => { if (e.key === 'Escape') select(-1); };
  new ResizeObserver(([entry]) => {
    railWidth = entry.contentRect.width * .75;
    last = -1;
    update();
  }).observe(route.querySelector('.rail'));
  new IntersectionObserver(([entry]) => {

    if (entry.isIntersecting) {
      update();
      window.addEventListener('scroll', queue, { passive: true });
    } else {
      window.removeEventListener('scroll', queue);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }).observe(route);
  still.addEventListener('change', update);
}
initRoute();


const heroStage = document.querySelector('.network');
const hover = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let tiltFrame;
heroStage.addEventListener('pointermove', event => {
  if (!hover.matches || event.pointerType !== 'mouse') return;
  cancelAnimationFrame(tiltFrame);
  tiltFrame = requestAnimationFrame(() => {
    const rect = heroStage.getBoundingClientRect();
    heroStage.style.setProperty('--tilt-x', (0.5 - (event.clientY - rect.top) / rect.height) * 8 + 'deg');
    heroStage.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - 0.5) * 10 + 'deg');
  });
}, { passive: true });
heroStage.onpointerleave = () => {
  cancelAnimationFrame(tiltFrame);
  heroStage.style.removeProperty('--tilt-x');
  heroStage.style.removeProperty('--tilt-y');
};
