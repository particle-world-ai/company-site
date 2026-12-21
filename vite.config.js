import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const tagManagerContainerId = 'GTM-WHDT7P59';
const productionHostname = readFileSync(new URL('./CNAME', import.meta.url), 'utf8').trim();

const origin = `https://${productionHostname}`;
const pages = [
  'index.html',
  'updates/index.html',
  'updates/force-2026/index.html',
  'updates/newton-force-guided-rl/index.html',
];

function canonicalUrl(page) {
  return new URL(page.replace(/index\.html$/, ''), origin).href;
}

// Relative assets support both a custom domain and GitHub Pages project URLs.
export default defineConfig({
  base: './',
  html: {
    additionalAssetSources: {
      a: {
        srcAttributes: ['href'],
        filter: ({ attributes }) => attributes.class === 'report-figure-link',
      },
    },
  },
  build: {
    rolldownOptions: {
      input: pages.map(page => fileURLToPath(new URL(page, import.meta.url))),
    },
  },
  plugins: [{
    name: 'site-tag-manager',
    apply: 'build',
    transformIndexHtml() {
      return [{
        tag: 'script',
        injectTo: 'head-prepend',
        children: `
(() => {
  if (location.hostname !== ${JSON.stringify(productionHostname)}) return;
  const id = ${JSON.stringify(tagManagerContainerId)};
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  document.head.append(tag);
})();
`,
      }];
    },
  }, {
    name: 'site-distribution-files',
    transformIndexHtml(html, context) {
      return [{
        tag: 'link',
        attrs: { rel: 'canonical', href: canonicalUrl(context.path) },
        injectTo: 'head',
      }];
    },
    generateBundle() {
      const urls = pages.map(page => `  <url><loc>${canonicalUrl(page)}</loc></url>`);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
      });
      for (const fileName of [
        'CNAME',
        'assets/fonts/OFL-NotoSerifSC.txt',
        'assets/fonts/OFL-SourceSerif4.txt',
        'assets/fonts/OFL-IBMPlexMono.txt',
      ]) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: readFileSync(new URL(fileName, import.meta.url)),
        });
      }
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
    },
  }],
});
