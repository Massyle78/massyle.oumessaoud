import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collectStrings, translatePage } from './i18n.js';
import { renderPortfolioContent } from './portfolio-content.js';
import { KPIS } from '../src/data/kpis.js';
import * as SKILLS from '../src/data/skills.js';

const SITE = 'https://example.com/';

const doc = (body, head = '') => `<!DOCTYPE html>
<html lang="en"><head>${head}<link rel="canonical" href="${SITE}" /></head>
<body>${body}</body></html>`;

test('translates whole sentences including inline markup, and attributes', () => {
  const html = doc('<p class="x"><strong>Problem:</strong> Data is slow.</p><img alt="A photo" src="a.jpg" />');
  const { html: out } = translatePage(html, {
    lang: 'fr',
    siteUrl: SITE,
    dictionary: {
      '<strong>Problem:</strong> Data is slow.': '<strong>Problème :</strong> Lent.',
      'A photo': 'Une photo',
    },
  });
  assert.match(out, /<p class="x"><strong>Problème :<\/strong> Lent\.<\/p>/);
  assert.match(out, /alt="Une photo"/);
  assert.match(out, /<html lang="fr"/);
  assert.match(out, /rel="canonical" href="https:\/\/example\.com\/fr\/"/);
});

test('leaves translate="no" content and letter-free strings alone', () => {
  const html = doc('<h1 translate="no">Massyle</h1><span>2023 — 2026</span><ul translate="no"><li>PyTorch</li></ul>');
  assert.deepEqual(collectStrings(html), []);
});

test('points the language switch back to English', () => {
  const html = doc('<a data-lang-switch href="/fr/" hreflang="fr" lang="fr" aria-label="In French">FR</a>');
  const { html: out } = translatePage(html, {
    lang: 'fr',
    siteUrl: SITE,
    dictionary: { 'In French': 'En anglais', FR: 'EN' },
  });
  assert.match(out, /href="\/" hreflang="en" lang="en"/);
  assert.match(out, />EN<\/a>/);
});

test('a missing translation fails the build and names the string', () => {
  assert.throws(
    () => translatePage(doc('<p>New feature</p>'), { lang: 'fr', siteUrl: SITE, dictionary: {} }),
    /"New feature"/,
  );
});

test('the real page is fully translated to French, with no stale entries', () => {
  const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const english = renderPortfolioContent(source, { kpis: KPIS, skills: SKILLS });
  const dictionary = JSON.parse(readFileSync(new URL('../src/i18n/fr.json', import.meta.url), 'utf8'));
  const { unused } = translatePage(english, { lang: 'fr', siteUrl: SITE, dictionary });
  assert.deepEqual(unused, [], 'remove unused entries from src/i18n/fr.json');
});
