import '../workspace.css';
import { injectNav, injectFooter, injectScrollProgress } from './shared.js';
import profile from './profile.js';
import { createScene } from './scene.js';
import career from '../content/career.json';
import { initGuide } from './guide.js';
import { motion } from './motion.js';
injectNav('workspace');
injectFooter();
injectScrollProgress();
const $ = (id) => document.getElementById(id);
const cloud = profile.first === 'Adrija';
const h = (tag, text, cls) => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const link = (text, url) => {
  const a = h('a', text, 'chip-link');
  a.href = url;
  return a;
};
function section(id, title, content) {
  const panel = h('section', '', 'module');
  panel.id = id;
  panel.innerHTML = `<h2>${title}</h2>${content}`;
  $('panels').append(panel);
  return panel;
}
const context = { profile, $, h, link, section, motion };
createScene(context);
section(
  'match',
  'Job match',
  `<p>Paste a role description to compare its keywords with published skills and case studies. Your text stays on this device.</p>
<label for="job">Role description</label>
<textarea id="job" rows="4" maxlength="16000" placeholder="${cloud ? 'Google Cloud, BigQuery, JavaScript' : 'TypeScript, React, REST APIs'}"></textarea>
<button class="chip-link" id="analyze">Find evidence →</button>
<div id="matches" role="status"></div>
<article class="panel" id="tailored" hidden></article>
<button class="chip-link" id="printMatch" hidden>Print or save tailored résumé</button>`,
);
const terms = [
  ...new Set([
    ...profile.skills.split(/, | and /),
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Kubernetes',
    'SQL',
    'Python',
    'Java',
    'C#',
    'C++',
    'AWS',
    'Azure',
    'Docker',
    'Terraform',
    'BigQuery',
    'Dataflow',
    'Google Cloud',
    'Pub/Sub',
    'Git',
    'Linux',
    'Rust',
    'Go',
    'GraphQL',
    'Figma',
    'TensorFlow',
    'HTML',
    'CSS',
    'REST APIs',
    'Vercel',
    'MongoDB',
    'PostgreSQL',
    'Redis',
    'Vue',
    'Angular',
    'Next.js',
    'Django',
    'Swift',
    'Kotlin',
    'Java',
    'Machine Learning',
  ]),
];
const contains = (s, t) =>
  (
    ' ' +
    s
      .toLowerCase()
      .replace(/[^a-z0-9+#./]+/g, ' ')
      .replace(/\.(?= |$)/g, '')
      .trim() +
    ' '
  ).includes(' ' + t.toLowerCase() + ' ');
$('analyze').onclick = () => {
  const raw = $('job')
    .value.trim()
    .replace(/\bgcp\b/gi, 'Google Cloud')
    .replace(/\bnodejs\b/gi, 'Node.js')
    .replace(/\brest api\b/gi, 'REST APIs');
  const found = terms.filter((t) => contains(raw, t));
  const projects = profile.projects
    .map(([title, url]) => ({
      title,
      url,
      description: profile.descriptions[title],
      terms: found.filter((t) => contains(profile.descriptions[title], t)),
    }))
    .sort((a, b) => b.terms.length - a.terms.length);
  const result = $('matches');
  result.replaceChildren();
  $('tailored').hidden = $('printMatch').hidden = true;
  if (!found.length) {
    result.textContent = 'No recognized skills. Include specific technologies to compare.';
    return;
  }
  const supported = found.filter(
    (t) => contains(profile.skills, t) || projects.some((p) => p.terms.includes(t)),
  );
  for (const term of found) {
    const row = h('p', term + ' · ');
    const proof = projects.find((p) => p.terms.includes(term));
    row.append(
      proof
        ? link(proof.title + ' ↗', proof.url)
        : supported.includes(term)
          ? link('Skills profile ↗', '/pages/recruiter.html')
          : 'No published evidence',
    );
    result.append(row);
  }
  if (!supported.length) return;
  const resume = $('tailored');
  resume.hidden = $('printMatch').hidden = false;
  resume.replaceChildren(
    h('h2', profile.name),
    h('p', profile.role + ' · ' + profile.mail),
    h('h3', 'Relevant skills'),
    h('p', supported.join(' · ')),
  );
  for (const p of projects.filter((p) => p.terms.length).slice(0, 3))
    resume.append(h('h3', p.title), h('p', p.description), link('Case study ↗', p.url));
  resume.append(
    h('h3', 'Education'),
    h('p', 'Diploma in ' + profile.degree + ' · JIS School of Polytechnic · In progress'),
    h('p', location.origin),
  );
};
$('printMatch').onclick = () => window.print();
$('job').oninput = () => {
  $('matches').replaceChildren();
  $('tailored').hidden = $('printMatch').hidden = true;
};
initGuide(context);
section(
  'journal',
  cloud ? 'Experiment journal' : 'Engineering changelog',
  '<div class="journal"></div>',
);
const entries = $('journal').querySelector('.journal');
function publish(item) {
  const article = h('article', '', 'panel');
  article.append(
    h('small', [item.date, item.category].filter(Boolean).join(' · ')),
    h('h3', item.title),
    h('p', item.description),
  );
  if (/^https:\/\/|^\/(?!\/)/.test(item.url)) article.append(link('Source ↗', item.url));
  entries.append(article);
}
career.entries.forEach(publish);
profile.work.forEach((w) =>
  publish({ category: w.stack, title: w.title, url: w.url, description: profile.descriptions[w.title] }),
);
const changes = h('details', '');
changes.append(h('summary', 'Recent public contributions'));
$('journal').append(changes);
changes.ontoggle = async () => {
  if (!changes.open || changes.childElementCount > 1) return;
  const box = h('div', 'Checking GitHub…');
  changes.append(box);
  try {
    const r = await fetch(
      'https://api.github.com/users/' + profile.user + '/events/public?per_page=100',
      { signal: AbortSignal.timeout(8000) },
    );
    if (!r.ok) throw Error();
    const events = (await r.json()).filter((e) =>
      ['PullRequestEvent', 'PushEvent', 'IssuesEvent', 'PullRequestReviewEvent'].includes(e.type),
    );
    box.textContent = events.length ? '' : 'No recent public activity returned.';
    for (const e of events.slice(0, 8)) {
      const row = h('p', e.created_at.slice(0, 10) + ' · ' + e.type.replace('Event', '') + ' ');
      row.append(link(e.repo.name, 'https://github.com/' + e.repo.name));
      box.append(row);
    }
  } catch {
    box.textContent = 'Live activity unavailable. ';
  }
  box.append(link('GitHub profile ↗', 'https://github.com/' + profile.user));
};
section(
  'motion',
  'Motion settings',
  `<p>Balanced adapts to your device. Cinematic adds depth and ambient movement. Minimal removes decorative motion. Your device’s reduced-motion setting always takes priority.</p><div class="rail" id="modes"></div><p id="preference" role="status"></p>`,
);
function paint() {
  for (const node of $('modes').children)
    node.setAttribute(
      'aria-pressed',
      String(node.value === (document.documentElement.dataset.motion || 'balanced')),
    );
}
for (const name of ['Balanced', 'Cinematic', 'Minimal']) {
  const btn = h('button', name, 'chip-link');
  btn.value = name.toLowerCase();
  btn.onclick = () => {
    document.documentElement.dataset.motion = btn.value;
    document.documentElement.classList.toggle(
      'economy',
      btn.value === 'minimal' ||
        (btn.value === 'balanced' &&
          (navigator.connection?.saveData ||
            navigator.deviceMemory <= 2 ||
            navigator.hardwareConcurrency <= 2)),
    );
    paint();
    try {
      localStorage.setItem('motion', btn.value);
      $('preference').textContent = name + ' saved on this device.';
    } catch {
      $('preference').textContent = 'Applied for this page.';
    }
  };
  $('modes').append(btn);
}
paint();
function jump() {
  const node = $(location.hash.slice(1));
  if (node) node.scrollIntoView({ behavior: 'instant' });
}
if (location.hash) requestAnimationFrame(jump);
window.addEventListener('hashchange', jump);
