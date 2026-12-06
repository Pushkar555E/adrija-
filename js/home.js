/* home.js — Adrija Paul Home Page */
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';

injectScrollProgress();
injectNav('home');
injectFooter();
initReveal();

/* ── Counter animation ── */
(function initCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix ?? '+';
      const start = performance.now();
      const step = now => {
        const p = Math.min((now - start) / 450, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = eased * target;
        el.textContent = (decimals > 0
          ? val.toFixed(decimals)
          : Math.round(val).toLocaleString('en-US')) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(el => obs.observe(el));
})();
