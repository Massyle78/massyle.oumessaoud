/**
 * Vite plugin: generates translated static pages (e.g. /fr/) from the English index.html.
 *
 * English is the source and the default page (/). For each extra language, every piece of
 * visible text and every translatable attribute is looked up in a dictionary
 * (src/i18n/<lang>.json) keyed by the English text, so no ids are needed in the HTML.
 *
 *   - A "text unit" is the innermost element that has text directly inside it; its whole
 *     inner HTML (inline tags included) is translated as one sentence.
 *   - Elements marked translate="no" (names, tech tags, brands) are left untouched.
 *   - Strings without letters (dates like "2023 — 2026", numbers) are left untouched.
 *   - A missing translation fails the build and lists the exact English strings to add,
 *     so the French page can never silently fall out of date.
 */
import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';

const SKIP_TAGS = new Set(['script', 'style', 'svg', 'noscript']);
const TRANSLATABLE_ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
const TRANSLATABLE_META = new Set(['description', 'og:title', 'og:description', 'og:site_name']);
const HAS_LETTER = /\p{L}/u;

const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const isTextNode = (node) => node.nodeType === 3;

/** Walk the document and call `onText(key, element)` / `onAttr(key, element, attr)` for translatable content. */
function walk(root, { onText, onAttr }) {
  const visit = (el) => {
    const tag = el.rawTagName?.toLowerCase();
    if (SKIP_TAGS.has(tag) || el.getAttribute?.('translate') === 'no') return;

    if (tag === 'meta') {
      const name = el.getAttribute('name') ?? el.getAttribute('property');
      if (TRANSLATABLE_META.has(name)) onAttr(normalize(el.getAttribute('content') ?? ''), el, 'content');
      return;
    }

    for (const attr of TRANSLATABLE_ATTRS) {
      const value = el.getAttribute?.(attr);
      if (value && HAS_LETTER.test(value)) onAttr(normalize(value), el, attr);
    }

    const hasDirectText = el.childNodes.some((n) => isTextNode(n) && n.rawText.trim());
    if (hasDirectText && tag) {
      const key = normalize(el.innerHTML);
      if (HAS_LETTER.test(key)) onText(key, el);
      return;
    }

    for (const child of el.childNodes) if (!isTextNode(child)) visit(child);
  };
  visit(root);
}

/** Every English string the page needs translated (useful to bootstrap a new language file). */
export function collectStrings(html) {
  const strings = new Set();
  walk(parse(html, { comment: false }), {
    onText: (key) => strings.add(key),
    onAttr: (key) => strings.add(key),
  });
  return [...strings];
}

/**
 * Translate an English page.
 * @param {string} html        English HTML
 * @param {object} options
 * @param {string} options.lang         target language code, e.g. 'fr'
 * @param {object} options.dictionary   { "English text": "Translation" }
 * @param {string} options.siteUrl      absolute site URL with trailing slash
 * @returns {{ html: string, unused: string[] }}
 */
export function translatePage(html, { lang, dictionary, siteUrl }) {
  const root = parse(html, { comment: false });
  const missing = new Set();
  const used = new Set();

  const lookup = (key) => {
    if (!(key in dictionary)) {
      missing.add(key);
      return null;
    }
    used.add(key);
    return dictionary[key];
  };

  walk(root, {
    onText: (key, el) => {
      const value = lookup(key);
      if (value !== null) el.set_content(value);
    },
    onAttr: (key, el, attr) => {
      const value = lookup(key);
      if (value !== null) el.setAttribute(attr, value);
    },
  });

  if (missing.size) {
    const list = [...missing].map((k) => `    ${JSON.stringify(k)}: ""`).join(',\n');
    throw new Error(
      `[i18n] ${missing.size} string(s) have no "${lang}" translation. Add them to src/i18n/${lang}.json:\n${list}`,
    );
  }

  // Language-specific page metadata.
  const pageUrl = `${siteUrl}${lang}/`;
  root.querySelector('html')?.setAttribute('lang', lang);
  root.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl);
  root.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl);
  root.querySelector('meta[property="og:locale"]')?.setAttribute('content', `${lang}_${lang.toUpperCase()}`);
  root.querySelector('meta[property="og:locale:alternate"]')?.setAttribute('content', 'en_US');

  // The switch on the translated page points back to English.
  const langSwitch = root.querySelector('[data-lang-switch]');
  if (langSwitch) {
    langSwitch.setAttribute('href', '/');
    langSwitch.setAttribute('hreflang', 'en');
    langSwitch.setAttribute('lang', 'en');
  }

  const unused = Object.keys(dictionary).filter((k) => !used.has(k));
  return { html: `<!DOCTYPE html>\n${root.toString().replace(/^<!DOCTYPE html>\s*/i, '')}`, unused };
}

const loadDictionary = (file) => JSON.parse(readFileSync(file, 'utf8'));

/**
 * @param {object} options
 * @param {Record<string, string>} options.languages  { fr: 'src/i18n/fr.json' }
 * @param {string} options.siteUrl
 */
export default function i18n({ languages, siteUrl }) {
  const render = (html, lang, warn) => {
    const { html: out, unused } = translatePage(html, { lang, dictionary: loadDictionary(languages[lang]), siteUrl });
    if (unused.length)
      warn(`[i18n] ${unused.length} unused "${lang}" translation(s) (safe to delete):\n  ${unused.join('\n  ')}`);
    return out;
  };

  return {
    name: 'portfolio-i18n',
    enforce: 'post',

    // Dev server: serve /<lang>/ by translating the freshly transformed English page.
    configureServer(server) {
      for (const file of Object.values(languages)) server.watcher.add(file);
      server.middlewares.use(async (req, res, next) => {
        const lang = Object.keys(languages).find((l) => req.url === `/${l}/` || req.url === `/${l}`);
        if (!lang) return next();
        try {
          const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
          const english = await server.transformIndexHtml(`/${lang}/`, source);
          res.setHeader('Content-Type', 'text/html');
          res.end(render(english, lang, (msg) => server.config.logger.warn(msg)));
        } catch (error) {
          next(error);
        }
      });
    },

    // Build: translate the final English page (asset URLs already hashed) into <lang>/index.html.
    generateBundle(_options, bundle) {
      const english = bundle['index.html'];
      if (!english) this.error('[i18n] index.html not found in the bundle');
      for (const lang of Object.keys(languages)) {
        this.emitFile({
          type: 'asset',
          fileName: `${lang}/index.html`,
          source: render(String(english.source), lang, (msg) => this.warn(msg)),
        });
      }
    },
  };
}
