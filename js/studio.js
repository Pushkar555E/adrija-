import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';
import profile from './profile.js';
injectNav(
  document.getElementById('demo') ? 'lab' : document.getElementById('share') ? 'recruiter' : 'projects',
);
injectFooter();
injectScrollProgress();
initReveal();
const share = document.getElementById('share');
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
