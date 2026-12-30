import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';
import profile from './profile.js';
import { setupBrief } from './brief.js';
injectNav(
  document.getElementById('demo') ? 'lab' : document.getElementById('share') ? 'recruiter' : 'projects',
);
injectFooter();
injectScrollProgress();
initReveal();
const share = document.getElementById('share');
if (share) {
  setupBrief(profile);
  const card = document.querySelector('.studio .split');
  card.querySelector('h2').textContent = profile.role;
  card.querySelector('p').textContent = profile.bio;
  card.querySelector('.available').parentNode.lastChild.textContent = profile.goal;
  card.querySelector('aside p').textContent = profile.skills;
  card.querySelector('aside p:last-of-type').textContent =
    'Diploma in ' + profile.degree + ' · In progress · JIS School of Polytechnic';
}
if (share)
  share.onclick = async () => {
    const url = new URL(profile.resume, location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      share.textContent = 'Résumé link copied';
    } catch {
      share.textContent = url;
    }
  };
if (document.getElementById('demo')) import('./lab.js');

document.getElementById('printOverview')?.addEventListener('click', () => window.print());
