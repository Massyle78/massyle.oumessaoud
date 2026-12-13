import { prefersReducedMotion } from './motion.js';
import { currentTheme } from './theme.js';

const AREA_PER_NODE = 12000;
const MAX_NODES = 80;
const LINK_DISTANCE = 160;
const MOUSE_RADIUS = 100;
const MOUSE_FORCE = 0.0005;
const ACCENT_RGB = { light: '0, 120, 105', dark: '0, 229, 199' };
const LINK_ALPHA = { light: 0.7, dark: 0.45 };

/**
 * "Neural network" background: drifting nodes linked when close.
 * Pauses when off-screen or the tab is hidden, draws one still frame under reduced motion.
 */
export function initHeroCanvas() {
  const canvas = document.querySelector('.hero__canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  let nodes = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let onScreen = true;

  const createNodes = () => {
    const count = Math.min(Math.floor((width * height) / AREA_PER_NODE), MAX_NODES);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
    }));
  };

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
  };

  const draw = (move) => {
    const theme = currentTheme() === 'dark' ? 'dark' : 'light';
    const rgb = ACCENT_RGB[theme];
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = `rgba(${rgb}, 0.85)`;
    for (const n of nodes) {
      if (move) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 0.8;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist >= LINK_DISTANCE) continue;
        ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / LINK_DISTANCE) * LINK_ALPHA[theme]})`;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  };

  const loop = () => {
    draw(true);
    frame = requestAnimationFrame(loop);
  };

  const start = () => {
    if (frame || prefersReducedMotion() || !onScreen || document.hidden) return;
    frame = requestAnimationFrame(loop);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  resize();
  draw(false);
  start();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      draw(false);
    }, 150);
  });

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) start();
    else stop();
  }).observe(canvas);

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  // Redraw the still frame in the new colours when the theme changes.
  new MutationObserver(() => {
    if (!frame) draw(false);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Nudge nearby nodes away from the pointer.
  canvas.parentElement.addEventListener(
    'pointermove',
    (event) => {
      const rect = canvas.getBoundingClientRect();
      const mx = event.clientX - rect.left;
      const my = event.clientY - rect.top;
      for (const n of nodes) {
        const dx = mx - n.x;
        const dy = my - n.y;
        if (Math.hypot(dx, dy) < MOUSE_RADIUS) {
          n.vx -= dx * MOUSE_FORCE;
          n.vy -= dy * MOUSE_FORCE;
        }
      }
    },
    { passive: true },
  );
}
