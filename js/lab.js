import profile from './profile.js';
import { setupExperiment } from './experiment.js';
import { setupIdShare } from './id-share.js';
import badges from './credentials.json';
import { setupDemo } from './demo.js';
import { setupCloudID } from './cloud-id.js';
const $ = (id) => document.getElementById(id);
const el = (tag, text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
function link(title, href) {
  const a = el('a', title);
  a.href = href;
  return a;
}
setupDemo();
setupExperiment();
setupIdShare();
setupCloudID(profile);
let size = 6;
function renderBadges() {
  const query = $('findBadge').value.toLowerCase().trim();
  const matches = badges.filter((b) => (b.title + ' ' + b.date).toLowerCase().includes(query));
  const cards = matches.slice(0, size).map((badge, index) => {
    const card = link('', profile.profile + '/badges/' + badge.id);
    card.className = 'credential';
    card.style.setProperty('--hue', ((index * 39) % 140) + 175);
    const emblem = el('span', '');
    emblem.setAttribute('aria-hidden', 'true');
    card.append(emblem, el('b', badge.title), el('small', badge.date + ' ↗'));
    return card;
  });
  $('collection').replaceChildren(...cards);
  $('count').textContent = `Showing ${cards.length} of ${matches.length} badges`;
  $('more').hidden = size >= matches.length;
}
$('findBadge').oninput = () => {
  size = 6;
  renderBadges();
};
$('more').onclick = () => {
  size += 12;
  renderBadges();
};
renderBadges();

// Small, inspectable nearest-neighbor model. Only curated responses are returned.
const records = [
  ['about background who introduction developer', profile.bio, '/pages/about.html'],
  [
    'internship internships hiring available availability location roles job internships based live work location',
    profile.goal + ' · ' + profile.availability + ' in West Bengal, India.',
    '/pages/contact.html',
  ],
  [
    'education college school study studying studies student degree diploma university',
    'Diploma in ' + profile.degree + ' at JIS School of Polytechnic, in progress.',
    '/pages/journey.html',
  ],
  [
    'skills technologies languages tech stack tools programming frameworks ' + profile.skills,
    profile.skills,
    '/pages/skills.html',
  ],
  ['contact email reach hire', profile.mail, '/pages/contact.html'],
  ['resume cv download pdf', profile.name + ' · Résumé', profile.resume],
  [
    'badges credentials certifications training labs google skills',
    profile.count + ' badges in the Google Skills gallery.',
    '#credentials',
  ],
  [
    'work projects portfolio examples built',
    profile.work.map((w) => w.title).join(' · '),
    '/pages/projects.html',
  ],
  ['aspiration goal dreams google career', profile.first + ' hopes to work at Google.', '/'],
  ...profile.projects.map(([title, url]) => [
    title + ' ' + (profile.work.find((w) => w.url === url)?.stack || ''),
    title + ' — ' + profile.descriptions[title],
    url,
  ]),
];
const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];
const docs = records.map(([text]) => new Set(words(text)));
const weights = new Map(
  [...new Set(docs.flatMap((d) => [...d]))].map((word) => {
    const frequency = docs.filter((d) => d.has(word)).length;
    return [word, (1 + Math.log((docs.length + 1) / (frequency + 1))) ** 2];
  }),
);
const norm = (doc) => Math.sqrt([...doc].reduce((n, w) => n + (weights.get(w) || 0), 0)) || 1;
$('ask').onsubmit = (event) => {
  event.preventDefault();
  const query = new Set(words($('question').value));
  const ranked = docs
    .map((doc, i) => {
      const dot = [...doc].reduce((n, w) => n + (query.has(w) ? weights.get(w) : 0), 0);
      return { record: records[i], score: dot / norm(doc) / norm(query) };
    })
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const matches = profile.projects.filter(([title]) =>
    words(profile.descriptions[title]).some(
      (word) =>
        query.has(word) &&
        !['a', 'an', 'the', 'and', 'in', 'of', 'with', 'which', 'do', 'use', 'for', 'to', 'i'].includes(
          word,
        ),
    ),
  );
  if (query.has('projects') && matches.length) {
    $('answer').replaceChildren(...matches.map(([title, url]) => link(title + ' ↗', url)));
  } else if (best.score > 0) {
    $('answer').replaceChildren(el('p', best.record[1]), link('Explore →', best.record[2]));
  } else $('answer').textContent = 'I couldn’t match that. Try “projects”, “education” or “contact”.';
  $('scores').replaceChildren(
    ...ranked.slice(0, 3).map(({ record, score }) => {
      const row = el('p', record[0].split(' ').slice(0, 2).join(' ') + ' · ' + score.toFixed(2));
      const meter = el('meter', '');
      meter.value = score;
      row.append(meter);
      return row;
    }),
  );
};
async function repositories() {
  let repos,
    source = 'Live · ';
  try {
    const response = await fetch(
      'https://api.github.com/users/' + profile.user + '/repos?sort=pushed&per_page=100',
      { signal: AbortSignal.timeout(8500) },
    );
    if (!response.ok) throw Error();
    repos = await response.json();
    if (!Array.isArray(repos)) throw Error();
  } catch {
    const { default: cache } = await import('./repositories.json');
    repos = cache.repos;
    source = 'Snapshot · ' + cache.date + ' · ';
  }

  const languages = new Map();
  for (const r of repos) if (r.language) languages.set(r.language, (languages.get(r.language) || 0) + 1);
  $('repo-status').textContent =
    source +
    repos.length +
    ' public repositories · ' +
    repos.reduce((n, r) => n + r.stargazers_count, 0) +
    ' stars · Primary languages by repository';
  const bars = el('div', '');
  for (const [name, count] of [...languages].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    const bar = el('meter', '');
    bar.max = repos.length;
    bar.value = count;
    const row = el('p', name + ' · ' + count);
    row.append(bar);
    bars.append(row);
  }
  const recent = el('div', '');
  recent.append(el('h3', 'Recent pushes'));
  for (const repo of repos.filter((r) => r.pushed_at).slice(0, 5)) {
    recent.append(link(repo.name + ' ↗', repo.html_url), el('small', repo.pushed_at.slice(0, 10)));
  }
  $('repos').replaceChildren(bars, recent);
}
repositories();
