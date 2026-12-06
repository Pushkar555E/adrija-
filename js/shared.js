/* =====================================================================
   SHARED — Adrija Paul Portfolio (Nav, Footer, Skip Link, Reveal)
   ===================================================================== */

export const PROFILE_LINKS = {
  github: 'https://github.com/Adrija05D',
  linkedin: 'https://www.linkedin.com/in/adrija-paul-714851339',
  googleSkills: 'https://www.skills.google/public_profiles/a8cc2329-cd2c-4673-8fc8-70bd6c557032',
};

export function injectNav(activePage = '') {
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.id = 'nav';
  const isRoot = !window.location.pathname.includes('/pages/');

  const pages = [
    { key: 'home',     label: 'Home' },
    { key: 'about',    label: 'About' },
    { key: 'skills',   label: 'Skills' },
    { key: 'badges',   label: 'Cloud Badges' },
    { key: 'projects', label: 'Projects' },
    { key: 'journey',  label: 'Journey' },
    { key: 'contact',  label: 'Contact', cta: true },
  ];

  const link = (key) => isRoot
    ? (key === 'home' ? './' : `./pages/${key}.html`)
    : (key === 'home' ? '../index.html' : `./${key}.html`);

  const linksHTML = pages.map(p =>
    `<li><a href="${link(p.key)}" class="${[activePage === p.key ? 'active' : '', p.cta ? 'nav-cta' : ''].join(' ').trim()}">${p.label}</a></li>`
  ).join('');

  const logoSVG = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="nav-ap-g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#F43F8E"/><stop offset="55%" stop-color="#C084FC"/><stop offset="100%" stop-color="#4285F4"/></linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="#07090e" stroke="url(#nav-ap-g)" stroke-width="3"/>
    <path d="M18 44 L29 18 H35 L46 44 H39.6 L32 24.8 L24.4 44 Z" fill="#ffffff"/>
    <path d="M25.5 34.5 H38.5" stroke="#F43F8E" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;

  nav.innerHTML = `
    <div class="nav-inner">
      <a href="${isRoot ? './' : '../index.html'}" class="nav-logo" aria-label="Adrija Paul Home">
        ${logoSVG}
        <span>Adrija</span>
      </a>
      <ul class="nav-links" id="navLinks">${linksHTML}</ul>
      <button class="hamburger" id="hamburger" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobileMenu">
        <span></span><span></span><span></span>
      </button>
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

  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobileMenu');
  const setOpen = (open) => {
    ham?.classList.toggle('open', open);
    mob?.classList.toggle('open', open);
    ham?.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  ham?.addEventListener('click', () => setOpen(!ham.classList.contains('open')));
  mob?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
}

export function injectFooter() {
  const isRoot = !window.location.pathname.includes('/pages/');
  const contactHref = isRoot ? './pages/contact.html' : './contact.html';

  const footer = document.createElement('footer');
  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-logo">Adrija Paul</div>
      <div style="display:flex;gap:1rem;align-items:center;margin:0.25rem 0" aria-hidden="true">
        <div class="ms-squares" style="width:18px;height:18px"><span></span><span></span><span></span><span></span></div>
        <span style="font-size:0.78rem;color:var(--text-dim)">&times;</span>
        <div class="google-dots"><span style="width:8px;height:8px"></span><span style="width:8px;height:8px"></span><span style="width:8px;height:8px"></span><span style="width:8px;height:8px"></span></div>
      </div>
      <p class="footer-tagline">CST Diploma Student &middot; Cloud, AI &amp; Software Developer &middot; <span style="color:var(--ms-blue)">Microsoft</span> &amp; <strong style="color:#4285F4">G</strong><strong style="color:#EA4335">o</strong><strong style="color:#FBBC05">o</strong><strong style="color:#4285F4">g</strong><strong style="color:#34A853">l</strong><strong style="color:#EA4335">e</strong> Learner</p>
      <p class="footer-meta">&copy; 2026 Adrija Paul &middot; JIS School of Polytechnic, Kalyani</p>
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
