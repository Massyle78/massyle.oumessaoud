import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderPortfolioContent } from './portfolio-content.js';
import { KPIS } from '../src/data/kpis.js';

const TEST_KPIS = [
  { label: 'Hackathons', selector: '.project-card[data-category="hackathon"]' },
  { label: 'Hackathon Finals', selector: '.project-card[data-category="hackathon"][data-award]', suffix: '+' },
  { label: 'Countries', value: 4 },
];
import * as SKILLS from '../src/data/skills.js';

const SKILL_CONFIG = {
  DOMAINS: { Cloud: ['GCP', 'Kubernetes / GKE'], Dev: ['Python', 'Git'] },
  ALWAYS_SHOW: ['Git'],
  ALIASES: { GKE: 'Kubernetes / GKE' },
  NOT_SKILLS: ['Co-design'],
};

const page = (cards) => `
<dl class="metrics" data-generated="kpis"></dl>
<div class="skills__grid" data-generated="core-stack"></div>
${cards}`;

const card = (category, tags, award = '') =>
  `<article class="project-card" data-category="${category}"${award ? ` data-award="${award}"` : ''}>
     <ul class="project-card__stack">${tags.map((t) => `<li>${t}</li>`).join('')}</ul>
   </article>`;

test('KPIs are counted from the page or taken as fixed values, with an optional suffix', () => {
  const html = page(
    card('hackathon', ['Python'], 'finalist') + card('hackathon', ['Python']) + card('research', ['Python']),
  );
  const out = renderPortfolioContent(html, { kpis: TEST_KPIS, skills: SKILL_CONFIG });
  assert.match(out, /Hackathons<\/dt>\s*<dd class="metric__number" data-count="2">2<\/dd>/);
  assert.match(out, /Hackathon Finals<\/dt>\s*<dd class="metric__number" data-count="1" data-suffix="\+">1\+<\/dd>/);
  assert.match(out, /Countries<\/dt>\s*<dd class="metric__number" data-count="4">4<\/dd>/);
});

test('a KPI must have exactly one of selector or value', () => {
  assert.throws(
    () => renderPortfolioContent(page(''), { kpis: [{ label: 'Bad' }], skills: SKILL_CONFIG }),
    /"Bad" needs exactly one of/,
  );
});

test('Core Stack merges aliases, keeps domain order, skips non-skills and shows ALWAYS_SHOW', () => {
  const html = page(card('product', ['GKE', 'Python', 'Co-design', 'GCP']));
  const out = renderPortfolioContent(html, { kpis: [], skills: SKILL_CONFIG });
  const tags = [...out.matchAll(/<li class="skill-tag">([^<]+)<\/li>/g)].map((m) => m[1]);
  assert.deepEqual(tags, ['GCP', 'Kubernetes / GKE', 'Python', 'Git']);
});

test('an unknown tech tag fails loudly', () => {
  const html = page(card('product', ['Rust']));
  assert.throws(
    () => renderPortfolioContent(html, { kpis: [], skills: SKILL_CONFIG }),
    /Unknown tech tag\(s\): "Rust"/,
  );
});

test('a missing placeholder fails loudly', () => {
  assert.throws(
    () => renderPortfolioContent('<p>no placeholders</p>', { kpis: [], skills: SKILL_CONFIG }),
    /data-generated="kpis"/,
  );
});

test('the real index.html renders with the real configuration', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const out = renderPortfolioContent(html, { kpis: KPIS, skills: SKILLS });
  assert.match(out, /class="skill-domain reveal"/);
  assert.match(out, /class="metric reveal"/);
});
