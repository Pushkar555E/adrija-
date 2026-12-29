import { motion } from './motion.js';
import { mountTools } from './tools.js';
export const PROFILE_LINKS = {
  github: 'https://github.com/Adrija05D',
  linkedin: 'https://www.linkedin.com/in/adrija-paul-714851339',
  googleSkills: 'https://www.skills.google/public_profiles/a8cc2329-cd2c-4673-8fc8-70bd6c557032',
};

const reduce = motion;

const sections = [
  ['home', 'Home'],
  ['lab', 'Cloud studio'],
  ['projects', 'Projects'],
  ['badges', 'Cloud'],
  ['about', 'About'],
  ['contact', 'Contact'],
];
const extra = [
  ['workspace', 'Cloud Universe'], ['recruiter','Recruiter'],
  ['skills', 'Skills'],
  ['notes', 'Notes'],
  ['badges', 'Cloud'],
  ['journey', 'Education'],
];
const pathFor = (key) => (key === 'home' ? '/' : '/pages/' + key + '.html');
const link = ([key, label], active) =>
  `<a href="${pathFor(key)}" ${active === key ? 'aria-current="page"' : ''}>${label}</a>`;
const resume =
  '<a class="resume" href="/Adrija-Paul.pdf" download>Résumé <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg></a>';
export function injectNav(active) {
  const email = import.meta.env.VITE_CONTACT_EMAIL?.trim();
  if (email) document.querySelectorAll('[data-email]').forEach(link => {
    link.href = 'mailto:' + email;
    link.textContent = email;
  });
  const header = document.createElement('header');
  header.className = 'mast';
  header.innerHTML = `<a class="jump" href="#main-content">Skip to content</a>
    <div class="shell mast-row">
      <a class="signature" href="/"><img width="36" height="36" src="/mark.svg" alt="">Adrija<span>Paul</span></a>
      <nav id="primary" aria-label="Main">${sections.map((s) => link(s, active)).join('')}</nav>
      <div class="utilities">
        <button class="scheme" aria-label="Switch color theme">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">
            <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3M17.7 17.7 20 20M4 20l2.3-2.3M17.7 6.3 20 4"/></g>
            <path class="moon" d="M20.8 14A9 9 0 0110 3a9.2 9.2 0 1010.8 11Z"/>
          </svg>
        </button>${resume}
        <button class="menu-trigger" aria-label="Navigation menu" aria-expanded="false" aria-controls="primary"><span></span><span></span></button>
      </div>
    </div>`;
  document.body.prepend(header);
  mountTools(header);
  const menu = header.querySelector('.menu-trigger');
  function expand(value) {
    header.classList.toggle('expanded', value);
    menu.setAttribute('aria-expanded', String(value));
  }
  menu.onclick = () => expand(!header.classList.contains('expanded'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) {
      expand(false);
      menu.focus();
    }
  });
  for (const event of ['click', 'focusin'])
    document.addEventListener(event, (e) => {
      if (!header.contains(e.target) || (e.target.closest('#primary a') && event === 'click')) expand(false);
    });
  const root = document.documentElement;
  header.querySelector('.scheme').onclick = (e) => {
    const toggle = () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try {
        localStorage.setItem('adrija-theme', next);
      } catch {}
    };
    if (reduce.matches || !document.startViewTransition) return toggle();
    root.style.setProperty('--origin', e.clientX + 'px ' + e.clientY + 'px');
    const transition = document.startViewTransition(toggle);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {}).finally(() => root.style.removeProperty('--origin'));
  };
}
export function injectFooter() {
  const footer = document.createElement('footer');
  footer.className = 'end';
  footer.innerHTML = `<div class="shell"><strong>© ${new Date().getFullYear()} Adrija Paul</strong>
    <nav aria-label="More pages">${[...extra, ['projects', 'Projects'], ['contact', 'Contact']].map((s) => link(s)).join('')}</nav>
    ${resume}</div>`;
  document.body.append(footer);
}
export function injectScrollProgress() {
  const el = document.createElement('div');
  el.className = 'read-progress';
  document.body.prepend(el);
}
export function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        if (isIntersecting) {
          target.classList.add('visible');
          observer.unobserve(target);
        }
    },
    { rootMargin: '0px 0px 45px' },
  );
  document.querySelectorAll('.reveal,.reveal-left,.tl-item,.study').forEach((el) => {
    if (reduce.matches) el.classList.add('visible');
    else observer.observe(el);
  });
}

export function initSpecDialog(specsMap) {
  const triggers = document.querySelectorAll('[data-spec]');
  if (!triggers.length || !specsMap) return;

  const dlg = document.createElement('dialog');
  dlg.className = 'arch-dialog';
  dlg.setAttribute('aria-labelledby', 'dlgTitle');
  dlg.innerHTML = `
    <div class="dialog-inner">
      <div class="dialog-head">
        <div>
          <div class="dialog-kicker" id="dlgKicker"></div>
          <h3 class="dialog-title" id="dlgTitle"></h3>
        </div>
        <button type="button" class="dialog-close" id="dlgClose" aria-label="Close modal">&times;</button>
      </div>
      <div class="dialog-grid">
        <div class="dialog-box"><h4>Architecture &amp; Stack</h4><p id="dlgStack"></p></div>
        <div class="dialog-box"><h4>Security &amp; Boundaries</h4><p id="dlgSec"></p></div>
      </div>
      <ul class="dialog-list" id="dlgNotes"></ul>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:flex-end">
        <a class="btn btn-primary" id="dlgLink" target="_blank" rel="noopener noreferrer">Verify Source &nearr;</a>
      </div>
    </div>
  `;
  document.body.appendChild(dlg);

  const closeBtn = dlg.querySelector('#dlgClose');
  closeBtn.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = specsMap[btn.dataset.spec];
      if (!data) return;
      dlg.querySelector('#dlgKicker').textContent = data.kicker;
      dlg.querySelector('#dlgTitle').textContent = data.title;
      dlg.querySelector('#dlgStack').textContent = data.stack;
      dlg.querySelector('#dlgSec').textContent = data.security;
      const listEl = dlg.querySelector('#dlgNotes');
      listEl.replaceChildren(
        ...data.notes.map((n) => {
          const li = document.createElement('li');
          li.textContent = n;
          return li;
        }),
      );
      const a = dlg.querySelector('#dlgLink');
      a.href = data.href;
      a.textContent = data.cta || 'Verify Source \u2197';
      dlg.showModal();
    });
  });
}

// Track the reflection locally so moving across a card never shifts its contents.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let frame;
  const surfaces = '.mast, .editor, .study, .glass-card, .invitation, .lab, .main-action';
  document.addEventListener('pointermove', (event) => {
    if (reduce.matches) return;
    const surface = event.target.closest(surfaces);
    if (!surface) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty('--gleam-x', Math.round(event.clientX - bounds.left) + 'px');
      surface.style.setProperty('--gleam-y', Math.round(event.clientY - bounds.top) + 'px');
    });
  }, { passive: true });
}

// Keep the operating-system cursor and text selection behavior intact.
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const trail = document.createElement('div');
trail.className = 'pointer-trail';
trail.setAttribute('aria-hidden', 'true');
trail.innerHTML = '<span></span>';
document.body.append(trail);
let lastSpark = 0;
let pointerFrame = 0;
function leave() {
  cancelAnimationFrame(pointerFrame);
  trail.hidden = true;
}
function spark(x, y, angle, size) {
  if (document.querySelectorAll('.pointer-spark').length >= 10) return;
  const el = document.createElement('i');
  el.className = 'pointer-spark';
  el.setAttribute('aria-hidden', 'true');
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.setProperty('--fly-x', Math.cos(angle) * size + 'px');
  el.style.setProperty('--fly-y', Math.sin(angle) * size + 'px');
  document.body.append(el);
  el.onanimationend = el.onanimationcancel = () => el.remove();
  setTimeout(() => el.remove(), 850);
}
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !fine.matches || reduce.matches ||
    e.target.closest('input, textarea, select, [contenteditable], dialog, .blog-modal, .boot')) return leave();
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    trail.hidden = false;
    trail.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    trail.classList.toggle('over', Boolean(e.target.closest('a, button, summary, canvas')));
    if (!e.buttons && performance.now() - lastSpark > 90) {
      lastSpark = performance.now();
      spark(e.clientX, e.clientY, lastSpark / 130, 12);
    }
  });
}, { passive: true });
document.addEventListener('pointerdown', e => {
  if (reduce.matches || e.button !== 0 || !e.target.closest('button, .main-action, .model-link')) return;
  if (e.pointerType === 'mouse' && !fine.matches) return;
  for (let i = 0; i < 4; i++) spark(e.clientX, e.clientY, i*Math.PI/2+.6, 26);
}, { passive: true });
document.addEventListener('pointerleave', leave);
document.addEventListener('keydown', leave);
window.addEventListener('blur', leave);
reduce.addEventListener('change', leave);
fine.addEventListener('change', leave);
leave();
