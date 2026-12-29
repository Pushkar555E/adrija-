import { onCLS, onINP, onLCP } from 'web-vitals';
function send(key, value) {
  fetch('/api/health', {
    method: 'POST',
    body: key + '=' + value,
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    keepalive: true,
  }).catch(() => {});
}
export function observe() {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const report = ({ name, value }) =>
    send(name, Math.min(60000, Math.round(value * (name === 'CLS' ? 1000 : 1))));
  [onCLS, onINP, onLCP].forEach((register) => register(report));
  for (const name of ['error', 'unhandledrejection'])
    window.addEventListener(name, () => send(name, 1), { once: true });
}
