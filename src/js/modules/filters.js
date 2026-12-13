import { prefersReducedMotion } from './motion.js';

const ENTER_KEYFRAMES = [
  { opacity: 0, transform: 'translateY(20px)' },
  { opacity: 1, transform: 'translateY(0)' },
];

/** Show only the project cards whose data-category matches the pressed filter. */
export function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card[data-category]');
  if (!buttons.length || !cards.length) return;

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));

      for (const card of cards) {
        const show = filter === 'all' || card.dataset.category === filter;
        const wasHidden = card.hidden;
        card.hidden = !show;
        if (show && wasHidden && !prefersReducedMotion()) {
          card.animate(ENTER_KEYFRAMES, { duration: 400, easing: 'ease' });
        }
      }
    });
  }
}
