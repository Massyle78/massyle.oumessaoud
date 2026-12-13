/**
 * Portfolio entry point: wires up each interactive feature.
 * Every module is a no-op when its elements are missing.
 */
import { initCursor } from './modules/cursor.js';
import { initThemeToggle } from './modules/theme.js';
import { initNavigation } from './modules/navigation.js';
import { initReveal } from './modules/reveal.js';
import { initCounters } from './modules/counters.js';
import { initProjectFilters } from './modules/filters.js';
import { initHeroCanvas } from './modules/hero-canvas.js';
import { initTerminal } from './modules/terminal.js';

initThemeToggle();
initNavigation();
initReveal();
initCounters();
initProjectFilters();
initHeroCanvas();
initCursor();
initTerminal();
