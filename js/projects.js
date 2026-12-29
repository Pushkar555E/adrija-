/* projects.js */
import {
  injectNav,
  injectFooter,
  injectScrollProgress,
  initReveal,
  initSpecDialog,
  PROFILE_LINKS,
} from './shared.js';

injectScrollProgress();
injectNav('projects');
injectFooter();
initReveal();

initSpecDialog({
  portfolio: {
    kicker: 'PRODUCTION ARCHITECTURE · LIVE SITE',
    title: 'Developer Portfolio & Credential System',
    stack: 'Vite 8 Multi-Page Rollup, Vanilla ES Modules, Tokenized CSS (Dark/Light), JSON-LD @graph',
    security: 'First-party page counts, rel="noopener noreferrer" outbound isolation, ARIA controls',
    notes: [
      'Dual-theme Zinc Dark & Slate Light engine initialized pre-paint to prevent theme flash.',
      'Modular shared navigation, native <dialog> spec inspector, and domain-filtered GCP credentials.',
      'Full WebSite, ProfilePage, and Person structured data paired with PNG/ICO favicons and OG sharing image.',
    ],
    href: 'https://github.com/Pushkar555E/adrija-',
    cta: 'View source \u2197',
  },
  skincare: {
    kicker: 'INTERACTIVE WEB APP · LIVE DEMO',
    title: 'Skincare Active Checker & Routine Scheduler',
    stack: 'Modular ES6+ Rule Engine, AM/PM Split State, Conflict Matrix, Responsive Mobile Chips',
    security: '100% client-side execution with zero PII collection and accessible ARIA state reporting',
    notes: [
      'Evaluates 12 dermatology-standard actives across separate AM and PM routine layers.',
      'Flags high-risk barrier conflicts (e.g., Retinol + AHA/BHA or Benzoyl Peroxide) and synergistic pairings.',
      'Auto-sorts selected steps into proper application order with one-click clipboard export.',
    ],
    href: './active-checker.html',
    cta: 'Open Live App \u2192',
  },
  cloudnotes: {
    kicker: 'TECHNICAL WRITING & INFRA · LIVE',
    title: 'Cloud & Architecture Study Notes',
    stack: 'OpenAPI 3.0 YAML, GCP API Gateway, Pub/Sub -> BigQuery Pipelines, Dual-Theme CSS System',
    security: 'Least-privilege IAM service accounts, schema validation, and gateway edge key scoping',
    notes: [
      'Concise engineering notes translated directly from GCP Silver League labs and site architecture.',
      'Filterable topic reader covering Cloud Infra, Data Pipelines, and Frontend Design Systems.',
      'Includes production configuration snippets for OpenAPI gateways and streaming SQL queries.',
    ],
    href: './notes.html',
    cta: 'Read Cloud Notes \u2192',
  },
});
function openStudy() {
  const study = document.getElementById(location.hash.slice(1));
  if (study?.matches('details.case')) study.open = true;
}
openStudy();
window.addEventListener('hashchange', openStudy);
