/* contact.js */
import { injectNav, injectFooter, injectScrollProgress, initReveal } from './shared.js';

injectScrollProgress();
injectNav('contact');
injectFooter();
initReveal();

document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.copy;
    if (!val) return;
    navigator.clipboard?.writeText(val).catch(() => {});
    const prev = btn.textContent;
    btn.textContent = 'Copied';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = prev;
      btn.classList.remove('copied');
    }, 1800);
  });
});

const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const name = document.getElementById('cf-name')?.value.trim() || '';
    const email = document.getElementById('cf-email')?.value.trim() || '';
    const subject = document.getElementById('cf-subject')?.value.trim() || '';
    const msg = document.getElementById('cf-msg')?.value.trim() || '';
    const formatted = `Hi Adrija,\n\nFrom: ${name} (${email})\nSubject: ${subject}\n\n${msg}`;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }

    window.open('https://www.linkedin.com/in/adrija-paul-714851339', '_blank', 'noopener,noreferrer');

    form.reset();
    if (success) {
      success.style.display = 'block';
      setTimeout(() => { success.style.display = 'none'; }, 6000);
    }
  });
}
