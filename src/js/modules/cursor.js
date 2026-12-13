const INTERACTIVE = 'a, button, input, textarea, label, .project-card, .skill-domain';
const RING_EASING = 0.15;

/**
 * Custom dot + trailing ring cursor, for fine pointers (mouse/trackpad) only.
 * JS sets `translate`; CSS centres each element on the pointer with `transform`.
 */
export function initCursor() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring || !window.matchMedia('(pointer: fine)').matches) return;

  const target = { x: 0, y: 0 };
  const ringPos = { x: 0, y: 0 };

  document.addEventListener(
    'pointermove',
    (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      dot.style.translate = `${target.x}px ${target.y}px`;
    },
    { passive: true },
  );

  // Event delegation: one listener instead of one per interactive element.
  document.addEventListener('pointerover', (event) => {
    ring.classList.toggle('is-hovering', Boolean(event.target.closest?.(INTERACTIVE)));
  });

  const follow = () => {
    ringPos.x += (target.x - ringPos.x) * RING_EASING;
    ringPos.y += (target.y - ringPos.y) * RING_EASING;
    ring.style.translate = `${ringPos.x}px ${ringPos.y}px`;
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}
