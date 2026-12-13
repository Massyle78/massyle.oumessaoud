/**
 * KPIs shown under "Core Stack" in the About section, in this order.
 *
 * Each KPI has either:
 *   - `selector`: counted from index.html at build time, so it updates by itself
 *   - `value`:    a fixed number you update by hand (for facts the page can't show)
 * and an optional `suffix` (e.g. '+').
 *
 * Counted automatically:
 *   - Publications     -> <article class="pub-entry" data-kind="peer-reviewed">
 *   - Hackathon Finals -> project cards with data-award="finalist" (or "winner")
 */
export const KPIS = [
  {
    label: 'Peer-reviewed Publication',
    selector: '.pub-entry[data-kind="peer-reviewed"]',
    suffix: '+',
  },
  {
    label: 'Hackathon Finals',
    selector: '.project-card[data-category="hackathon"][data-award]',
  },
  {
    label: 'Production Data Platforms',
    value: 3,
  },
  {
    label: 'Countries Worked In',
    value: 4,
  },
];
