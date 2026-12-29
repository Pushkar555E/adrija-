import { injectNav, injectFooter, injectScrollProgress, initReveal, PROFILE_LINKS } from './shared.js';
injectNav('contact');
injectFooter();
injectScrollProgress();
initReveal();

const $ = (id) => document.getElementById(id);
const form = $('contactForm');
const submit = $('contact-submit');
const status = $('formSuccess');
const formId = (import.meta.env.VITE_FORMSPREE_ID || '').trim().replace(/^https:\/\/formspree\.io\/f\//, '').replace(/\/$/, '');
const recipient = document.querySelector('[data-email]').textContent.trim();
$('networkLink').href = PROFILE_LINKS.linkedin;
if (formId) {
  $('contactHint').textContent = 'Send a note about your project or opportunity.';
  submit.textContent = 'Send message';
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
      const title = encodeURIComponent(subject || 'Portfolio inquiry');
      const body = encodeURIComponent(draft);
      report('Send the draft in your email app. If it did not open, copy the draft below.');
      showDraft(draft);
      const compose = document.createElement('a');
      compose.href = 'mailto:' + recipient + '?subject=' + title + '&body=' + body;
      compose.textContent = 'Reopen draft';
      status.append(compose);
      compose.click();
    }
  } catch {
    report('Could not confirm delivery. Copy your draft below and email it directly.');
    showDraft(draft, true);
  } finally {
    submit.disabled = false;
  }
};

function showDraft(draft, select = false) {
  const copy = document.createElement('textarea');
  copy.readOnly = true;
  copy.setAttribute('aria-label', 'Your draft');
  copy.value = draft;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-ghost';
  button.textContent = 'Copy draft';
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      button.textContent = 'Copied';
    } catch {
      copy.select();
      button.textContent = 'Select and copy manually';
    }
  };
  status.append(copy, button);
  if (select) copy.select();
}
