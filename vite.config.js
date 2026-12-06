import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

import {
  METADATA_BY_PATH,
  NOT_FOUND_METADATA,
  SITE,
} from './src/data/route-metadata.ts';

const HOME = METADATA_BY_PATH['/'];
const HOME_URL = `${SITE}/`;
const CANONICAL = `<link rel="canonical" href="${HOME_URL}" />`;
const OG_URL = `<meta property="og:url" content="${HOME_URL}" />`;

const escapeAttribute = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const replaceRequired = (html, from, to) => {
  if (!html.includes(from)) {
    throw new Error(`index.html no longer contains ${from}`);
  }

  return html.replaceAll(from, () => to);
};

// index.html carries the home page's metadata; every other page swaps in its
// own, for crawlers and link previews that do not run JavaScript.
// RouteMetadata keeps it in step in the browser.
const pageHtml = (html, metadata, url) => {
  let page = replaceRequired(html, HOME.title, escapeAttribute(metadata.title));
  page = replaceRequired(
    page,
    HOME.description,
    escapeAttribute(metadata.description),
  );
  page = replaceRequired(
    page,
    '<meta name="robots" content="index, follow" />',
    `<meta name="robots" content="${metadata.index ? 'index, follow' : 'noindex, follow'}" />`,
  );

  if (!url) {
    page = replaceRequired(page, CANONICAL, '');
    return replaceRequired(page, OG_URL, '');
  }

  page = replaceRequired(
    page,
    CANONICAL,
    `<link rel="canonical" href="${url}" />`,
  );
  return replaceRequired(
    page,
    OG_URL,
    `<meta property="og:url" content="${url}" />`,
  );
};

// Cloudflare Pages serves `about.html` at `/about` and `404.html`, with a 404
// status, for every path without a file.
const routePages = () => ({
  enforce: 'post',
  generateBundle(_options, bundle) {
    const index = bundle['index.html'];
    if (index?.type !== 'asset') {
      return;
    }

    const html = String(index.source);
    const pages = Object.entries(METADATA_BY_PATH).map(([route, metadata]) => [
      route === '/' ? 'index.html' : `${route.slice(1)}.html`,
      pageHtml(html, metadata, route === '/' ? HOME_URL : `${SITE}${route}`),
    ]);
    pages.push(['404.html', pageHtml(html, NOT_FOUND_METADATA)]);

    for (const [fileName, source] of pages) {
      if (fileName === 'index.html') {
        index.source = source;
      } else {
        // eslint-disable-next-line unicorn/no-this-outside-of-class -- Rollup passes the plugin context as `this`
        this.emitFile({ fileName, source, type: 'asset' });
      }
    }
  },
  name: 'route-pages',
});

export default defineConfig({
  plugins: [react(), tailwindcss(), routePages()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
