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
