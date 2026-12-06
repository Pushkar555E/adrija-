/* contact.js */
import { injectNav, injectFooter, injectCursor, injectScrollProgress, initReveal, initGlassCardGlow, injectPreloader } from './shared.js';
injectPreloader(); injectCursor(); injectScrollProgress();
injectNav('contact'); injectFooter(); initReveal(); initGlassCardGlow();
const form = document.getElementById('contactForm'), success = document.getElementById('formSuccess');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const btn = document.getElementById('contact-submit');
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
      setTimeout(() => { success.style.display = 'none'; }, 5000);
    }
    if (btn?.querySelector('span')) btn.querySelector('span').textContent = 'Copy Message & Open LinkedIn';
  });
}
