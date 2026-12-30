import '../brief.css';

export function setupBrief(profile) {
  const root = document.getElementById('brief');
  const get = selector => root.querySelector(selector);
  const list = get('#brief-list');
  const copy = get('#brief-copy');
  const print = get('#brief-print');
  const clear = get('#brief-clear');
  const input = get('input[readonly]');
  const status = get('output');
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  const projects = profile.projects.map(([title, path]) => ({
    title, path, key: path.split('/').pop().replace(/^case-|\.html$/g, ''),
  }));
  const requested = new URLSearchParams(location.search).get('work')?.split(',') || [];
  const initial = projects.filter(p => requested.includes(p.key)).slice(0, 3);
  const selected = new Set(initial.length ? initial : projects.filter(p =>
    profile.work.some(item => item.url === p.path)).slice(0, 3));
  const options = new Map();
  for (const project of projects) {
    const option = make('button', project.title);
    option.onclick = () => {
      if (selected.has(project)) selected.delete(project);
      else if (selected.size < 3) selected.add(project);
      render();
    };
    options.set(project, option);
    get('#brief-options').append(option);
  }

  get('#brief-preview header').append(make('h2', profile.name),
    make('p', profile.role + ' · ' + profile.mail), make('p', profile.bio));
  function render() {
    input.hidden = true;
    status.textContent = selected.size ? '' : 'Choose a project to start your brief.';
    copy.disabled = print.disabled = clear.disabled = !selected.size;
    get('#brief-count').textContent = selected.size + ' / 3';
    list.replaceChildren();
    for (const [project, option] of options) {
      const active = selected.has(project);
      option.setAttribute('aria-pressed', String(active));
      option.disabled = !active && selected.size === 3;
      if (!active) continue;
      const item = document.createElement('article');
      const link = make('a', project.title + ' ↗');
      link.href = project.path;
      const description = profile.descriptions[project.title] || '';
      const parts = description.split(' · ');
      const summary = parts.pop();
      item.append(make('small', parts.join(' · ')), link, make('p', summary),
        make('address', new URL(project.path, location.origin).href));
      list.append(item);
    }
  }
  clear.onclick = () => {
    selected.clear();
    render();
    options.values().next().value?.focus();
  };
  copy.onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('work', [...selected].map(p => p.key).join(','));
    url.hash = 'brief';
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Brief link copied';
    } catch {
      input.hidden = false;
      input.value = url.href;
      input.select();
      status.textContent = 'Copy this link to share your selection.';
    }
  };
  print.onclick = () => {
    document.body.classList.add('printing-brief');
    window.print();
  };
  window.addEventListener('afterprint', () => document.body.classList.remove('printing-brief'));
  render();
  root.hidden = false;
  const jump = make('a', 'Create project brief ↓');
  jump.className = 'chip-link';
  jump.href = '#brief';
  document.querySelector('.studio .split .rail').append(jump);
  if (location.hash === '#brief') root.scrollIntoView({behavior:'instant'});
}
