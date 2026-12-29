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
