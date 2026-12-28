/* notes.js — Interactive Cloud & Code Reference Reader */
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';

injectScrollProgress();
injectNav('projects');
injectFooter();
initReveal();

const ARTICLES = {
  gateway: {
    meta: 'CLOUD & INFRASTRUCTURE · API GATEWAY',
    title: 'Securing Serverless APIs Behind GCP API Gateway',
    paragraphs: [
      'Direct Cloud Functions URLs expose serverless handlers unless callers pass IAM tokens. Placing Google Cloud API Gateway in front decouples public client routing from private execution surfaces.',
      'By declaring routes inside an OpenAPI YAML specification, API key requirements, CORS rules, and backend x-google-backend targets remain version-controlled alongside Terraform modules.'
    ],
    code: `paths:
  /notes:
    get:
      summary: Fetch curated study notes
      operationId: getStudyNotes
      x-google-backend:
        address: https://REGION-PROJECT.cloudfunctions.net/notes-api
      security:
        - api_key: []`,
    takeaways: [
      'Bind Gateway runtime to a dedicated least-privilege Invoker service account.',
      'Restrict direct Cloud Functions ingress to internal or authenticated IAM callers.',
      'Version OpenAPI specs cleanly in Git before rolling out Terraform changes.'
    ]
  },
  datalake: {
    meta: 'STREAMING ANALYTICS · BIGQUERY',
    title: 'Pub/Sub to Cloud Storage & BigQuery Streaming Lakes',
    paragraphs: [
      'High-volume event producers should never block on synchronous database inserts. Publishing JSON telemetry into Cloud Pub/Sub decouples producers from analytics consumers.',
      'Dataflow pipelines read continuous Pub/Sub subscriptions, write raw partitioned objects to Cloud Storage buckets for durable cold storage, and stream clean schemas directly into BigQuery tables.'
    ],
    code: `SELECT
  DATE(event_timestamp) AS day,
  service_name,
  COUNT(*) AS total_events
FROM \`analytics_lake.gateway_requests\`
WHERE status_code < 500
GROUP BY day, service_name
ORDER BY day DESC;`,
    takeaways: [
      'Keep raw JSON events in Cloud Storage buckets for replayability if schema rules change.',
      'Partition BigQuery tables by timestamp to bound query scan costs.',
      'Enforce dead-letter topics on Pub/Sub subscriptions for malformed event payloads.'
    ]
  },
  theming: {
    meta: 'FRONTEND SYSTEMS · ACCESSIBILITY',
    title: 'Pre-Paint Dark/Light Theming & Native Dialogs',
    paragraphs: [
      'Toggling CSS custom properties inside a deferred ES module leaves a brief dark flash on initial page load in light mode. Running a 1-line inline head script sets html[data-theme] before first paint.',
      'Combining tokenized CSS variables with semantic native <dialog>.showModal() eliminates custom focus-trap libraries while supporting Escape key handling and top-layer backdrop blurring cleanly.'
    ],
    code: `/* Pre-paint synchronous boot inside <head> */
try {
  var t = localStorage.getItem('adrija-theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}`,
    takeaways: [
      'Always map status tags, borders, and SVG icon strokes to theme CSS tokens.',
      'Use textContent rather than innerHTML when rendering strings that may include angle brackets.',
      'Verify full 360px viewport bounds alongside desktop breakpoints.'
    ]
  }
};

const reader = document.getElementById('noteReader');
const cards = document.querySelectorAll('.note-card');
const topicPills = document.querySelectorAll('[data-topic].filter-pill');

function renderArticle(key) {
  const art = ARTICLES[key];
  if (!art || !reader) return;
  cards.forEach(c => c.classList.toggle('active', c.dataset.note === key));

  const meta = document.createElement('div');
  meta.className = 'note-card-meta';
  meta.textContent = art.meta;

  const h2 = document.createElement('h2');
  h2.textContent = art.title;

  const bodyNodes = art.paragraphs.map(txt => {
    const p = document.createElement('p');
    p.textContent = txt;
    return p;
  });

  const pre = document.createElement('pre');
  pre.className = 'code-block';
  const code = document.createElement('code');
  code.textContent = art.code;
  pre.appendChild(code);

  const label = document.createElement('div');
  label.style.cssText = 'font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-soft);text-transform:uppercase;margin-bottom:0.45rem';
  label.textContent = 'Key Takeaways';

  const ul = document.createElement('ul');
  ul.className = 'dialog-list';
  ul.style.marginBottom = '0';
  art.takeaways.forEach(t => {
    const li = document.createElement('li');
    li.textContent = t;
    ul.appendChild(li);
  });

  reader.replaceChildren(meta, h2, ...bodyNodes, pre, label, ul);
}

cards.forEach(card => {
  card.addEventListener('click', () => renderArticle(card.dataset.note));
});

topicPills.forEach(pill => {
  pill.addEventListener('click', () => {
    const topic = pill.dataset.topic || 'all';
    topicPills.forEach(p => {
      const act = p === pill;
      p.classList.toggle('active', act);
      p.setAttribute('aria-pressed', act ? 'true' : 'false');
    });
    let firstVisible = null;
    cards.forEach(c => {
      const match = (topic === 'all' || c.dataset.topic === topic) && c.textContent.toLowerCase().includes(document.querySelector('.search-notes').value.trim().toLowerCase());
      c.hidden = !match;
      if (match && !firstVisible) firstVisible = c.dataset.note;
    });
    const activeCard = document.querySelector('.note-card.active:not([hidden])');
    if (!firstVisible) reader.textContent='No results. Try a different topic or phrase.'; if (firstVisible && (!activeCard || reader.children.length===0)) renderArticle(firstVisible);
  });
});

renderArticle('gateway');

document.querySelector('.search-notes').oninput=()=>document.querySelector('.filter-pill.active').click();
