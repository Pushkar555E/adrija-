import '../contact-success.css';
import { injectNav, injectFooter, injectScrollProgress, initReveal, PROFILE_LINKS } from './shared.js';
injectNav('contact');
injectFooter();
injectScrollProgress();
initReveal();

const $ = (id) => document.getElementById(id);
const form = $('contactForm');
const submit = $('contact-submit');
const status = $('formSuccess');
$('networkLink').href = PROFILE_LINKS.linkedin;
function report(message) {
  status.classList.remove('sent');
  status.textContent = message;
  status.style.display = 'block';
}

form.addEventListener('input', () => {
  if (!status.classList.contains('sent')) return;
  status.classList.remove('sent');
  status.replaceChildren();
});

function showSuccess() {
  const start = submit.getBoundingClientRect();
  status.style.removeProperty('display');
  status.classList.add('sent');
  status.replaceChildren($('sentArtwork').content.cloneNode(true));
  status.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !status.animate) return;

  // Measure after scrolling so the card grows from the button even near the viewport edge.
  const end = status.getBoundingClientRect();
  const shift = start.top + start.height / 2 - end.top - end.height / 2;
  const inset = Math.max(0, (end.height - start.height) / 2);
  status.animate([
    {
      transform: `translateY(${shift}px)`,
      clipPath: `inset(${inset}px 0 round var(--button))`,
      backgroundColor: 'var(--solid)',
    },
    { transform: 'none', clipPath: 'inset(0 round var(--radius))', backgroundColor: 'transparent' },
  ], { duration: 360, easing: 'cubic-bezier(.18,.78,.22,1)' });
  for (const child of status.children) {
    child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 60, fill: 'backwards' });
  }
  submit.animate([{ opacity: 0 }, { opacity: 1 }], {
    delay: 180, duration: 230, fill: 'backwards',
  });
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
form.onsubmit = async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const data = new FormData(form);
  if (data.get('_gotcha')) return;
  for (const [key, value] of data) {
    data.set(key, value.trim());
    const field = form.elements.namedItem(key);
    if (field.required && !value.trim()) {
      field.focus();
      return report('Please complete the required fields.');
    }
  }

  submit.disabled = true;
  submit.setAttribute('aria-busy', 'true');
  status.classList.remove('sent');
  status.style.removeProperty('display');
  status.replaceChildren();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
      signal: controller.signal,
    });
    if (!response.ok || !(await response.json()).ok) throw new Error('Submission unconfirmed');
  } catch {
    return report('We couldn’t confirm delivery. Your message is still here. Please try again or use the email address above.');
  } finally {
    clearTimeout(timer);
    submit.removeAttribute('aria-busy');
    submit.disabled = false;
  }
  form.reset();
  showSuccess();
};
