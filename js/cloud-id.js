import { motion } from './motion.js';

export function setupCloudID(profile) {
  const card = document.getElementById('identity');
  const front = card.querySelector('.id-front');
  const back = card.querySelector('.id-back');
  const flipBack = card.querySelector('#id-return');
  const email = card.querySelector('#id-mail');
  const copy = card.querySelector('#id-copy');
  email.href = 'mailto:' + profile.mail;
  email.textContent = profile.mail;
  card.querySelector('#id-role').textContent = profile.role;
  let frame, timer;

  function resetTilt() {
    cancelAnimationFrame(frame);
    card.classList.remove('tracking');
    for (const key of ['--pitch', '--yaw', '--glint']) card.style.removeProperty(key);
  }

  function turn(reversed) {
    resetTilt();
    card.classList.toggle('flipped', reversed);
    front.inert = reversed;
    back.inert = !reversed;
    front.setAttribute('aria-hidden', String(reversed));
    back.setAttribute('aria-hidden', String(!reversed));
    (reversed ? email : front).focus({ preventScroll: true });
  }
  front.onclick = () => turn(true);
  flipBack.onclick = () => turn(false);
  card.onkeydown = (event) => {
    if (event.key === 'Escape' && !back.inert) turn(false);
  };
  copy.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(profile.mail);
      copy.textContent = 'Copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Email selected';
    }
    timer = setTimeout(() => (copy.textContent = 'Copy email'), 2000);
  };

  card.onpointermove = (event) => {
    if (
      event.pointerType !== 'mouse' ||
      motion.matches ||
      front.inert ||
      document.documentElement.classList.contains('economy')
    )
      return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.classList.add('tracking');
      card.style.setProperty('--pitch', (0.5 - y) * 12 + 'deg');
      card.style.setProperty('--yaw', (x - 0.5) * 16 + 'deg');
      card.style.setProperty('--glint', x * 100 + '%');
    });
  };
  card.onpointerleave = resetTilt;
  motion.addEventListener('change', resetTilt);
}
