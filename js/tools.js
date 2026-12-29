import '../studio.css';
import profile from './profile.js';

const savedMode = document.documentElement.dataset.motion;
const economy =
  savedMode === 'minimal' ||
  (savedMode !== 'cinematic' &&
    (navigator.connection?.saveData ||
      navigator.deviceMemory <= 2 ||
      navigator.hardwareConcurrency <= 2));
document.documentElement.classList.toggle('economy', Boolean(economy));

export function mountTools(header) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (document.querySelector('.intro')) {
      const schedule = () => setTimeout(register, 2000);
      if (document.readyState === 'complete') schedule();
      else window.addEventListener('load', schedule, { once: true });
    } else register();
  }
  if (import.meta.env.PROD && location.hostname === profile.host + '.vercel.app')
    import('./metrics.js').then((m) => m.observe()).catch(() => {});
  if (
    document.referrer.startsWith(location.origin + '/') &&
    performance.getEntriesByType('navigation')[0]?.type === 'navigate'
  ) {
    document.documentElement.classList.add('arriving');
  }
  const available = document.querySelector('.availability, .available');
  if (available) available.lastChild.textContent = profile.availability;
  const trigger = document.createElement('button');
  trigger.className = 'find-trigger';
  trigger.setAttribute('aria-label', 'Search portfolio (Ctrl or Command + K)');
  trigger.title = 'Search · Ctrl K';
  trigger.innerHTML =
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>';
  header.querySelector('.utilities').prepend(trigger);
  const palette = document.createElement('dialog');
  palette.className = 'finder';
  palette.setAttribute('aria-label', 'Search portfolio');
  palette.innerHTML = `<div><input type="search" placeholder="Find a project or page…" aria-label="Search commands" autofocus>
    <button aria-label="Close search">×</button></div><nav aria-label="Results"></nav>`;
  document.body.append(palette);
  const input = palette.querySelector('input');
  const items = palette.querySelector('nav');
  const actions = [
    ['Cloud Universe', '/pages/workspace.html'],
    ['Job matcher and tailored résumé', '/pages/workspace.html#match'],
    ['Career journal', '/pages/workspace.html#journal'],
    ['Motion settings', '/pages/workspace.html#motion'],
    ['Voice and language', '/pages/workspace.html#guide'],
    ['Recruiter overview', '/pages/recruiter.html'],
    [profile.lab, '/pages/lab.html'],
    ['Ask the portfolio guide', '/pages/workspace.html#guide'],
    ['Explore the text classifier', '/pages/lab.html#assistant'],
    ['Preview résumé', profile.resume],
    ['Download résumé', profile.pdf],
    ['Contact', '/pages/contact.html'],
    ['Projects', '/pages/projects.html'],
    ['Google Skills badges', '/pages/lab.html#credentials'],
    ['GitHub activity', '/pages/lab.html#activity'],
    ['Skills', '/pages/skills.html'],
    ['About', '/pages/about.html'],
    ['Education & experience', '/pages/journey.html'],
    ['Home', '/'],
    ...(profile.first === 'Adrija'
      ? [
          ['Cloud notes', '/pages/notes.html'],
          ['Cloud badges', '/pages/badges.html'],
          ['Routine checker', '/pages/active-checker.html'],
        ]
      : [['Blog', '/pages/blog.html']]),
    ['Switch theme', null],
    ...profile.projects,
  ];
  const normalize = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  function search() {
    items.replaceChildren();
    for (const [name, target] of actions) {
      if (!normalize(name).includes(normalize(input.value))) continue;
      const option = document.createElement(target ? 'a' : 'button');
      option.textContent = name;
      if (target) option.href = target;
      if (target === profile.pdf) option.download = '';
      option.onclick = () => {
        palette.close();
        if (!target) header.querySelector('.scheme').click();
      };
      items.append(option);
    }
    if (!items.childElementCount) items.textContent = 'No matches. Try a different search.';
  }
  trigger.onclick = () => {
    if (header.classList.contains('expanded')) header.querySelector('.menu-trigger').click();
    input.value = '';
    search();
    palette.showModal();
    input.focus();
  };
  input.oninput = search;
  palette.querySelector('button').onclick = () => palette.close();
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (palette.open) palette.close();
      else if (!document.querySelector('dialog[open]')) trigger.click();
    }
  });
  palette.onkeydown = (event) => {
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      items.firstElementChild?.click();
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const nodes = [input, ...items.children];
    const delta = event.key === 'ArrowUp' ? -1 : 1;
    nodes[(nodes.indexOf(event.target) + delta + nodes.length) % nodes.length].focus();
  };

  if (
    import.meta.env.PROD &&
    location.hostname === profile.host + '.vercel.app' &&
    !navigator.globalPrivacyControl &&
    navigator.doNotTrack !== '1'
  ) {
    if (import.meta.env.VITE_WEB_ANALYTICS === 'enabled') {
      import('@vercel/analytics').then(({ inject }) =>
        inject({
          beforeSend(event) {
            event.url = new URL(event.url).origin + location.pathname;
            return event;
          },
        }),
      );
    } else {
      // Record just the page in Vercel function logs. Never include form data or query strings.
      const page =
        location.pathname
          .split('/')
          .pop()
          .replace(/\.html$/, '') || 'home';
      fetch('/api/visit', {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: page,
      }).catch(() => {});
    }
  }
}
