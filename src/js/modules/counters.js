import { prefersReducedMotion } from './motion.js';

const DURATION_MS = 1500;
const easeOutQuart = (t) => 1 - (1 - t) ** 4;

/**
 * Count metrics up from 0 when they come into view.
 * The final value is already in the HTML, so nothing is lost without JS.
 */
export function initCounters() {
  const numbers = document.querySelectorAll('[data-count]');
  if (!numbers.length || prefersReducedMotion()) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        countUp(entry.target);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.5 },
  );

  numbers.forEach((el) => observer.observe(el));
}

function countUp(el) {
  const target = Number.parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix ?? '';
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / DURATION_MS, 1);
    el.textContent = `${Math.round(target * easeOutQuart(progress))}${suffix}`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
