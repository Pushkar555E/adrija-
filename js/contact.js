import { injectNav, injectFooter, injectScrollProgress, initReveal, PROFILE_LINKS } from './shared.js';
injectNav('contact');
injectFooter();
injectScrollProgress();
initReveal();

const $ = (id) => document.getElementById(id);
const form = $('contactForm');
const submit = $('contact-submit');
const status = $('formSuccess');
const formId = import.meta.env.VITE_FORMSPREE_ID;
const email = import.meta.env.VITE_CONTACT_EMAIL;
$('networkLink').href = PROFILE_LINKS.linkedin;
$('contactHint').textContent = formId
  ? 'Send a note about your project or opportunity.'
  : 'Copy your note, then paste it into a LinkedIn message.';
if (formId) submit.textContent = 'Send message';
if (email) {
  const a = document.createElement('a');
  a.href = 'mailto:' + email;
  a.textContent = email;
  $('contactHint').append(' ', a);
}
function report(message) {
  status.textContent = message;
  status.style.display = 'block';
}
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copied';
      setTimeout(() => (btn.textContent = 'Copy'), 1800);
    } catch {
      report('Copy the link manually: ' + btn.dataset.copy);
    }
  };
});
form.onsubmit = async (e) => {
  e.preventDefault();
  if (submit.disabled || form.elements.website.value) return;
  const [name, email, subject, message] = ['name', 'email', 'subject', 'msg'].map((id) =>
    $('cf-' + id).value.trim(),
  );
  if (!name || !message) return report('Please enter your name and message.');
  submit.disabled = true;
  const draft = [name + ' (' + email + ')', subject, message].filter(Boolean).join('\n\n');
  try {
    if (formId) {
      report('Sending…');
      const response = await fetch('https://formspree.io/f/' + encodeURIComponent(formId), {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, _gotcha: form.elements.website.value }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error();
      report('Thank you. Your message was accepted.');
    } else {
      await navigator.clipboard.writeText(draft);
      report('Copied. Open LinkedIn and paste your note to send it.');
    }
  } catch {
    report(
      formId
        ? 'Could not confirm delivery. Your draft is below for LinkedIn.'
        : 'Clipboard unavailable. Select and copy your note below.',
    );
    const copy = document.createElement('textarea');
    copy.readOnly = true;
    copy.setAttribute('aria-label', 'Your draft');
    copy.value = draft;
    status.append(copy);
    copy.select();
  } finally {
    submit.disabled = false;
  }
};
