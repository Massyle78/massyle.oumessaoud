/**
 * Vite plugin: fills the generated sections of index.html at build (and dev) time.
 *
 *   <dl data-generated="kpis"></dl>          -> KPI metrics   (src/data/kpis.js)
 *   <div data-generated="core-stack"></div>  -> Core Stack     (src/data/skills.js)
 *
 * The output is plain static HTML, so it works without JavaScript and is crawlable.
 * Invalid configuration or an unknown tech tag fails the build with a clear message.
 */
import { parse } from 'node-html-parser';

const TAG_SELECTOR = '.project-card__stack li, .timeline__stack li';

const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Resolve each KPI: counted from the page (`selector`) or a fixed `value`. */
export function computeKpis(root, kpis) {
  return kpis.map(({ label, selector, value, suffix = '' }) => {
    if ((selector === undefined) === (value === undefined)) {
      throw new Error(`[kpis] "${label}" needs exactly one of \`selector\` or \`value\` (src/data/kpis.js).`);
    }
    return { label, suffix, value: selector === undefined ? value : root.querySelectorAll(selector).length };
  });
}

/** Build the Core Stack: [{ domain, skills: [...] }], in the configured order. */
export function computeCoreStack(root, { DOMAINS, ALWAYS_SHOW, ALIASES, NOT_SKILLS }) {
  const domainOf = new Map();
  for (const [domain, skills] of Object.entries(DOMAINS)) {
    for (const skill of skills) {
      if (domainOf.has(skill)) {
        throw new Error(`[core-stack] "${skill}" is listed in both "${domainOf.get(skill)}" and "${domain}".`);
      }
      domainOf.set(skill, domain);
    }
  }

  const configErrors = [
    ...ALWAYS_SHOW.filter((s) => !domainOf.has(s)).map((s) => `ALWAYS_SHOW entry "${s}" is not in any domain`),
    ...Object.entries(ALIASES)
      .filter(([, target]) => !domainOf.has(target))
      .map(([tag, target]) => `alias "${tag}" -> "${target}" points to a skill that is not in any domain`),
  ];
  if (configErrors.length)
    throw new Error(`[core-stack] Invalid src/data/skills.js:\n  - ${configErrors.join('\n  - ')}`);

  const ignored = new Set(NOT_SKILLS);
  const shown = new Set(ALWAYS_SHOW);
  const unknown = new Set();

  for (const el of root.querySelectorAll(TAG_SELECTOR)) {
    const tag = el.text.trim();
    if (!tag || ignored.has(tag)) continue;
    const skill = ALIASES[tag] ?? tag;
    if (domainOf.has(skill)) shown.add(skill);
    else unknown.add(tag);
  }

  if (unknown.size) {
    const list = [...unknown].map((t) => `"${t}"`).join(', ');
    throw new Error(
      `[core-stack] Unknown tech tag(s): ${list}.\n` +
        '  Add each one to a domain in src/data/skills.js (or to ALIASES / NOT_SKILLS).',
    );
  }

  return Object.entries(DOMAINS)
    .map(([domain, skills]) => ({ domain, skills: skills.filter((s) => shown.has(s)) }))
    .filter(({ skills }) => skills.length > 0);
}

function renderKpis(kpis, indent) {
  return kpis
    .map(
      ({ label, value, suffix }) =>
        `${indent}<div class="metric reveal">\n` +
        `${indent}  <dt class="metric__label">${escapeHtml(label)}</dt>\n` +
        `${indent}  <dd class="metric__number" data-count="${value}"${suffix ? ` data-suffix="${escapeHtml(suffix)}"` : ''}>` +
        `${value}${escapeHtml(suffix)}</dd>\n` +
        `${indent}</div>`,
    )
    .join('\n');
}

function renderCoreStack(stack, indent) {
  return stack
    .map(
      ({ domain, skills }) =>
        `${indent}<div class="skill-domain reveal">\n` +
        `${indent}  <h4 class="skill-domain__title">${escapeHtml(domain)}</h4>\n` +
        `${indent}  <ul class="skill-domain__tags" translate="no">\n` +
        skills.map((s) => `${indent}    <li class="skill-tag">${escapeHtml(s)}</li>`).join('\n') +
        `\n${indent}  </ul>\n` +
        `${indent}</div>`,
    )
    .join('\n');
}

/** Replace the content of the single empty element marked data-generated="<name>". */
function fill(html, name, render) {
  const pattern = new RegExp(`^([ \\t]*)(<(\\w+)\\b[^>]*\\bdata-generated="${name}"[^>]*>)\\s*(</\\3>)`, 'm');
  const match = html.match(pattern);
  if (!match) throw new Error(`[portfolio-content] index.html needs one empty element with data-generated="${name}".`);
  const [whole, indent, open, , close] = match;
  return html.replace(whole, `${indent}${open}\n${render(`${indent}  `)}\n${indent}${close}`);
}

/** Pure transform used by the plugin (and by the tests). */
export function renderPortfolioContent(html, { kpis, skills }) {
  const root = parse(html);
  const kpiValues = computeKpis(root, kpis);
  const coreStack = computeCoreStack(root, skills);
  let out = fill(html, 'kpis', (indent) => renderKpis(kpiValues, indent));
  out = fill(out, 'core-stack', (indent) => renderCoreStack(coreStack, indent));
  return out;
}

export default function portfolioContent({ kpis, skills }) {
  return {
    name: 'portfolio-content',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => renderPortfolioContent(html, { kpis, skills }),
    },
  };
}
