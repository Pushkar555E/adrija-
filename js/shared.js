/* =====================================================================
   SHARED — Adrija Paul Portfolio (Nav, Theme Switcher, Footer, Reveal, Dialog)
   ===================================================================== */

export const PROFILE_LINKS = {
  github: 'https://github.com/Adrija05D',
  linkedin: 'https://www.linkedin.com/in/adrija-paul-714851339',
  googleSkills: 'https://www.skills.google/public_profiles/a8cc2329-cd2c-4673-8fc8-70bd6c557032',
};

const THEME_KEY = 'adrija-theme';

function setThemeAttr(theme) {
  const next = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  return next;
}
setThemeAttr(localStorage.getItem(THEME_KEY) || 'dark');

export function injectNav(activePage = '') {
  const initial = document.documentElement.dataset.theme || 'dark';
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.id = 'nav';
  const isRoot = !window.location.pathname.includes('/pages/');

  const pages = [
    { key: 'home',     label: 'Home',         section: 'home-hero' },
    { key: 'about',    label: 'About',        section: 'about-section' },
    { key: 'skills',   label: 'Skills',       section: 'skills-section' },
    { key: 'badges',   label: 'Cloud Badges', section: 'experience-section' },
    { key: 'projects', label: 'Projects',     section: 'work-section' },
    { key: 'journey',  label: 'Journey',      section: '' },
    { key: 'contact',  label: 'Contact',      section: 'contact-section', cta: true },
  ];

  const link = (key) => isRoot
    ? (key === 'home' ? './' : `./pages/${key}.html`)
    : (key === 'home' ? '../index.html' : `./${key}.html`);

  const linksHTML = pages.map(p =>
    `<li><a href="${link(p.key)}" data-nav-key="${p.key}" class="${[activePage === p.key ? 'active' : '', p.cta ? 'nav-cta' : ''].join(' ').trim()}">${p.label}</a></li>`
  ).join('');

  const logoSVG = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#06070a" stroke="#4285F4" stroke-width="2.5"/>
    <path d="M18 44 L29 18 H35 L46 44 H39.6 L32 24.8 L24.4 44 Z" fill="#ffffff"/>
    <path d="M25.5 34.5 H38.5" stroke="#4285F4" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`;

  nav.innerHTML = `
    <div class="nav-inner">
      <a href="${isRoot ? './' : '../index.html'}" class="nav-logo" aria-label="Adrija Paul Home">
        ${logoSVG}
        <span>Adrija</span>
      </a>
      <ul class="nav-links" id="navLinks">${linksHTML}</ul>
      <div class="nav-controls">
        <button type="button" class="theme-toggle" id="themeToggle" aria-label="Switch light and dark theme" aria-pressed="${initial === 'light' ? 'true' : 'false'}" title="Switch light / dark theme">
          <svg class="icon-moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          <svg class="icon-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
        </button>
        <button class="hamburger" id="hamburger" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobileMenu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
    <div class="mobile-menu" id="mobileMenu"><ul>${linksHTML}</ul></div>
  `;

  const mainTarget = document.querySelector('main, .page-wrap');
  if (mainTarget && !mainTarget.id) mainTarget.id = 'main-content';
  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = `#${mainTarget?.id || 'main-content'}`;
  skip.textContent = 'Skip to content';

  document.body.prepend(nav);
  document.body.prepend(skip);

  const themeBtn = document.getElementById('themeToggle');
  let themeTimer = null;
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    themeBtn.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setThemeAttr(next);
      return;
    }

    const activeIcon = themeBtn.querySelector(next === 'light' ? '.icon-sun' : '.icon-moon');
    activeIcon?.animate?.(
      [{ transform: 'rotate(-90deg) scale(0.7)' }, { transform: 'rotate(0deg) scale(1)' }],
      { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    if (typeof document.startViewTransition === 'function') {
      const r = themeBtn.getBoundingClientRect();
      const x = Math.round(r.left + r.width * 0.5);
      const y = Math.round(r.top + r.height * 0.5);
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const vt = document.startViewTransition(() => setThemeAttr(next));
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.ceil(endRadius)}px at ${x}px ${y}px)`] },
          { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
      return;
    }

    clearTimeout(themeTimer);
    document.documentElement.classList.add('theme-transitioning');
    setThemeAttr(next);
    themeTimer = setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 420);
  });

  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobileMenu');
  const setOpen = (open) => {
    ham?.classList.toggle('open', open);
    mob?.classList.toggle('open', open);
    ham?.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  ham?.addEventListener('click', () => setOpen(!ham.classList.contains('open')));
  mob?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));

  if (activePage === 'home') {
    const sectionMap = pages.filter(p => p.section && document.getElementById(p.section));
    if (sectionMap.length) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const match = sectionMap.find(p => p.section === entry.target.id);
          if (!match) return;
          document.querySelectorAll('#navLinks a, #mobileMenu a').forEach(a => {
            a.classList.toggle('active', a.dataset.navKey === match.key);
          });
        });
      }, { rootMargin: '-38% 0px -52% 0px' });
      sectionMap.forEach(p => obs.observe(document.getElementById(p.section)));
    }
  }
}

export function injectFooter() {
  const isRoot = !window.location.pathname.includes('/pages/');
  const contactHref = isRoot ? './pages/contact.html' : './contact.html';

  const footer = document.createElement('footer');
  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-logo">
        <img src="/favicon-48x48.png" alt="Adrija Paul Logo" width="26" height="26" style="border-radius:6px;display:block" />
        <span>Adrija Paul</span>
      </div>
      <div style="display:flex;gap:0.9rem;align-items:center;margin:0.15rem 0" aria-hidden="true">
        <div class="ms-squares" style="width:15px;height:15px"><span></span><span></span><span></span><span></span></div>
        <span style="font-size:0.75rem;color:var(--text-dim)">&times;</span>
        <div class="google-dots"><span></span><span></span><span></span><span></span></div>
      </div>
      <p class="footer-tagline">Code. Cloud. Craft. Consistency.</p>
      <p class="footer-meta">&copy; 2026 Adrija Paul &middot; Software &amp; Cloud Portfolio</p>
      <div class="footer-links">
        <a href="${PROFILE_LINKS.googleSkills}" target="_blank" rel="noopener noreferrer">Google Skills</a>
        <a href="${PROFILE_LINKS.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="${PROFILE_LINKS.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="${contactHref}">Contact</a>
      </div>
      <div class="footer-brand-bar" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
    </div>
    <div class="footer-giant-name" aria-hidden="true">ADRIJA PAUL</div>
  `;
  document.body.appendChild(footer);
}

export function injectScrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.prepend(bar);
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = max > 0 ? (scrollY / max * 100) + '%' : '0%';
  }, { passive: true });
}

export function initReveal() {
  const els = Array.from(document.querySelectorAll('.reveal, .reveal-left'));
  if (!els.length) return;

  const checkVisible = () => {
    const triggerY = window.innerHeight + 60;
    for (let i = els.length - 1; i >= 0; i--) {
      if (els[i].getBoundingClientRect().top <= triggerY) {
        els[i].classList.add('visible');
        els.splice(i, 1);
      }
    }
    if (!els.length) window.removeEventListener('scroll', checkVisible);
  };

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
    checkVisible();
  }, { threshold: 0, rootMargin: '60px 0px 60px 0px' });

  els.forEach(el => obs.observe(el));
  window.addEventListener('scroll', checkVisible, { passive: true });
  requestAnimationFrame(checkVisible);
}

export function initSpecDialog(specsMap) {
  const triggers = document.querySelectorAll('[data-spec]');
  if (!triggers.length || !specsMap) return;

  const dlg = document.createElement('dialog');
  dlg.className = 'arch-dialog';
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
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  triggers.forEach(btn => {
    btn.addEventListener('click', () => {
      const data = specsMap[btn.dataset.spec];
      if (!data) return;
      dlg.querySelector('#dlgKicker').textContent = data.kicker;
      dlg.querySelector('#dlgTitle').textContent = data.title;
      dlg.querySelector('#dlgStack').textContent = data.stack;
      dlg.querySelector('#dlgSec').textContent = data.security;
      const listEl = dlg.querySelector('#dlgNotes');
      listEl.replaceChildren(...data.notes.map(n => {
        const li = document.createElement('li');
        li.textContent = n;
        return li;
      }));
      const a = dlg.querySelector('#dlgLink');
      a.href = data.href;
      a.textContent = data.cta || 'Verify Source \u2197';
      dlg.showModal();
    });
  });
}
