const preference = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = {
  get matches() {
    return preference.matches || document.documentElement.dataset.motion === 'minimal';
  },
  addEventListener(...args) {
    preference.addEventListener(...args);
  },
};
