/* badges.js — Cloud & AI Badges Filter */
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';

injectScrollProgress();
injectNav('badges');
injectFooter();
initReveal();

const pills = document.querySelectorAll('.filter-pill');
const cards = document.querySelectorAll('.badge-card');

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter || 'all';
    pills.forEach(p => {
      const active = p === pill;
      p.classList.toggle('active', active);
      p.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.hidden = !match;
    });
  });
});
