import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const tagManagerContainerId = 'GTM-WHDT7P59';
const productionHostname = readFileSync(new URL('./CNAME', import.meta.url), 'utf8').trim();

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
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        updates: fileURLToPath(new URL('./updates/index.html', import.meta.url)),
        forceConference: fileURLToPath(new URL('./updates/force-2026/index.html', import.meta.url)),
        newtonForceGuidedRl: fileURLToPath(new URL('./updates/newton-force-guided-rl/index.html', import.meta.url)),
      },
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
    generateBundle() {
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
