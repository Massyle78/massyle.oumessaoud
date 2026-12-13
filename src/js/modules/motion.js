const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/** True when the visitor asked the OS to minimise animations. */
export const prefersReducedMotion = () => reducedMotionQuery.matches;
