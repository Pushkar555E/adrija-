/* badges.js — Cloud & AI Badges Filter + Technical Inspector Dialog */
import { injectNav, injectFooter, injectScrollProgress, initReveal, initSpecDialog, PROFILE_LINKS } from './shared.js';

injectScrollProgress();
injectNav('badges');
injectFooter();
initReveal();

const BADGE_SPECS = {
  gke: {
    kicker: 'CONTAINERS & ORCHESTRATION · GCP',
    title: 'Deploy Kubernetes Applications on Google Cloud',
    stack: 'Docker, Artifact Registry, Google Kubernetes Engine (GKE), kubectl, Cloud Load Balancing',
    security: 'Scoped service accounts, declarative Kubernetes Deployment manifests, controlled rolling updates',
    notes: [
      'Containerized workload images pushed cleanly to Artifact Registry.',
      'Configured multi-replica deployments and exposed services via LoadBalancer.',
      'Practiced zero-downtime rolling updates and pod health verification.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  },
  apigw: {
    kicker: 'SERVERLESS & API SECURITY · GCP',
    title: 'Deploy and Secure Serverless APIs with API Gateway',
    stack: 'OpenAPI 2.0/3.0 Specifications, Cloud Functions, API Gateway, Cloud IAM',
    security: 'API key validation, backend invoker isolation, request routing rules',
    notes: [
      'Defined clean REST paths in OpenAPI YAML routed to serverless Cloud Functions.',
      'Enforced API key authentication at the gateway edge.',
      'Decoupled public gateway routing from private serverless compute.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  },
  vision: {
    kicker: 'ARTIFICIAL INTELLIGENCE · VISION',
    title: 'Analyze Images with the Cloud Vision API',
    stack: 'Cloud Vision API, REST / JSON Payloads, Service Account Auth, Cloud Storage',
    security: 'Principle-of-least-privilege IAM credentials scoped to Vision inference',
    notes: [
      'Executed automated label detection, OCR text extraction, and landmark recognition.',
      'Parsed confidence-scored JSON responses cleanly for downstream apps.',
      'Integrated Cloud Storage URIs directly for batch visual inference.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  },
  speech: {
    kicker: 'AI & NATURAL LANGUAGE · GCP',
    title: 'Implement Speech and Language Solutions',
    stack: 'Cloud Speech-to-Text API, Natural Language API, Translation & Entity Parsing',
    security: 'Authenticated API requests with managed credential JSON isolation',
    notes: [
      'Transcribed spoken audio files into structured text transcripts.',
      'Extracted named entities, syntax structures, and sentiment polarity scores.',
      'Chained Speech recognition outputs into Natural Language classification.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  },
  datalake: {
    kicker: 'STREAMING ANALYTICS · DATA',
    title: 'Create a Streaming Data Lake on Cloud Storage',
    stack: 'Cloud Pub/Sub, Dataflow, Cloud Storage Data Lake, BigQuery SQL',
    security: 'Structured bucket lifecycle controls and schema-enforced warehouse ingestion',
    notes: [
      'Streamed continuous JSON event messages via Cloud Pub/Sub topics.',
      'Transformed streaming payloads through Dataflow into partitioned Cloud Storage zones.',
      'Queried ingested event streams cleanly in BigQuery.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  },
  secops: {
    kicker: 'CLOUD SECURITY & DEVSECOPS · GCP',
    title: 'Secure Software Delivery & Cloud Networking',
    stack: 'VPC Firewalls, Identity-Aware Proxy (IAP), Cloud Build, Binary Authorization',
    security: 'Private subnet isolation, bastion-free IAP tunneling, signed image attestation',
    notes: [
      'Configured private VPC routing with strict ingress/egress firewall rules.',
      'Replaced exposed public SSH ports with IAP-authenticated tunneling.',
      'Verified container vulnerability scanning and attestor checks before deploy.'
    ],
    href: PROFILE_LINKS.googleSkills,
    cta: 'Verify on Google Skills \u2197'
  }
};

initSpecDialog(BADGE_SPECS);

const pills = document.querySelectorAll('.filter-pill');
const cards = document.querySelectorAll('.badge-card');

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter || 'all';
    pills.forEach(p => {
      const active = p === pill;
      p.classList.toggle('active', active);
      p.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const before=new Map([...cards].map(card=>[card,card.getBoundingClientRect()]));
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.hidden = !match;
    });
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cards.forEach(card=>{
      if(card.hidden) return;
      const old=before.get(card), now=card.getBoundingClientRect();
      const from=old.width?{transform:'translate('+(old.left-now.left)+'px,'+(old.top-now.top)+'px)'}:{opacity:0};
      card.animate([from,{transform:'none',opacity:1}],{duration:350,easing:'ease-out'});
    });
  });
});
