/* projects.js */
import { injectNav, injectFooter, injectScrollProgress, initReveal, initSpecDialog, PROFILE_LINKS } from './shared.js';

injectScrollProgress();
injectNav('projects');
injectFooter();
initReveal();

initSpecDialog({
  portfolio: {
    kicker: 'PRODUCTION ARCHITECTURE · LIVE',
    title: 'Developer Portfolio & Credential System',
    stack: 'Vite 8 Multi-Page Rollup, Vanilla ES Modules, Tokenized CSS (Dark/Light), JSON-LD Schema',
    security: 'Zero third-party trackers, rel="noopener noreferrer" outbound isolation, ARIA live controls',
    notes: [
      'Dual-theme system (Obsidian Silk-Rose & Warm Pearl) initialized pre-paint to prevent theme flash.',
      'Modular shared navigation, native <dialog> spec inspector, and filterable cloud credentials.',
      'Complete @graph WebSite + ProfilePage + Person schema plus custom SVG brand identity.'
    ],
    href: PROFILE_LINKS.github,
    cta: 'View GitHub Profile \u2197'
  },
  skincare: {
    kicker: 'CONSUMER TECH · IN DEVELOPMENT',
    title: 'Skincare Active Checker & Routine Scheduler',
    stack: 'TypeScript, Client-Side Rule Matrix, Accessible AM/PM Cards, Gemini API Integration',
    security: 'Local-first state persistence with zero unnecessary user PII storage',
    notes: [
      'Flags high-risk active ingredient conflicts (retinoids + AHA/BHA acids, benzoyl peroxide overlaps).',
      'Designed around calm spacing and fast 360px single-thumb mobile scanning.',
      'Architecture spec finalized; upcoming public TypeScript repository on GitHub.'
    ],
    href: PROFILE_LINKS.github,
    cta: 'Follow Updates on GitHub \u2197'
  },
  cloudapi: {
    kicker: 'CLOUD & INFRASTRUCTURE · UPCOMING REPO',
    title: 'Serverless Study Notes & API Gateway Demo',
    stack: 'Terraform IaC Modules, GCP Cloud Run, API Gateway OpenAPI Spec, REST Endpoints',
    security: 'API key scoping, least-privilege runtime service account, CORS boundary enforcement',
    notes: [
      'Applies Level 3 Terraform Essentials & API Gateway credentials directly into an open repo.',
      'Reproducible infrastructure-as-code scripts cleanly separating dev and production variables.',
      'Designed as an extensible backend companion for frontend study tools.'
    ],
    href: PROFILE_LINKS.github,
    cta: 'Follow Updates on GitHub \u2197'
  }
});
