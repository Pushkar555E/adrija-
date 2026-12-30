import '../evidence.css';
import profile from './profile.js';
import badges from './credentials.json';

const groups = [
  ['ai', 'Applied AI', 'Model evaluation', 'What happens when a classifier becomes more selective?',
    'threshold', 'Tune the alert model', ['17646778', '18006101', '17661029']],
  ['data', 'Data', 'Streaming analytics', 'What happens when events arrive faster than a pipeline can process them?',
    'demo', 'Simulate a pipeline', ['17829925', '17641355', '18009526']],
  ['compute', 'Compute', 'Cloud deployment', 'Where does an incoming request go after reaching a cloud service?',
    'services', 'Follow a cloud event', ['17799493', '17804038']],
  ['access', 'Security', 'Identity and access', 'Which permissions does a service account need to do its job?',
    'credentials', 'Explore all credentials', ['17955859', '17647265', '17994551']],
];

function show(group) {
  const [, , title, question, anchor, action, ids] = group;
  const detail = el('div', '', 'proof-detail');
  const link = el('a', action + ' →');
  link.href = '/pages/lab.html#' + anchor;
  detail.append(el('span', 'Focus question', 'proof-label'), el('h3', title), el('p', question), link);
  const path = el('div', '', 'proof-path');
  path.append(el('span', 'Google Skills badges', 'proof-label'));
  for (const id of ids) {
    const badge = badges.find(item => item.id === id);
    if (!badge) continue;
    const entry = el('a', badge.title);
    entry.href = profile.profile + '/badges/' + id;
    const arrow = el('span', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    entry.append(arrow);
    path.append(entry);
  }
  view.replaceChildren(detail, path);
  return group[0];
}

const view = document.getElementById('proof-view');
function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

export function setupEvidence() {
  const section = document.getElementById('evidence');
  const options = document.getElementById('proof-options');
  const copy = document.getElementById('proof-copy');
  const fallback = document.getElementById('proof-url');
  const url = new URL('/pages/skills.html#evidence', location.origin);
  const requested = new URLSearchParams(location.search).get('skill');
  const initial = groups.find(group => group[0] === requested) || groups[0];
  let timer;

  function select(group, item) {
    clearTimeout(timer);
    copy.textContent = 'Copy link';
    fallback.hidden = true;
    const key = show(group, item, select);
    url.searchParams.set('skill', key);
    for (const [index, button] of [...options.children].entries()) {
      button.setAttribute('aria-pressed', String(groups[index] === group));
    }
  }

  for (const group of groups) {
    const button = el('button', group[1]);
    button.onclick = () => select(group);
    options.append(button);
  }
  copy.onclick = async () => {
    const href = url.href;
    try {
      await navigator.clipboard.writeText(href);
      if (url.href !== href) return;
      copy.textContent = 'Copied ✓';
      clearTimeout(timer);
      timer = setTimeout(() => copy.textContent = 'Copy link', 2200);
    } catch {
      fallback.hidden = false;
      fallback.value = href;
      fallback.select();
    }
  };
  select(initial, requested);
  section.hidden = false;
  if (location.hash === '#evidence') section.scrollIntoView({behavior:'instant'});
}
