import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const measurementId = process.env.GA4_MEASUREMENT_ID?.trim();
if (measurementId && !/^G-[A-Z0-9]+$/.test(measurementId)) {
  throw new Error('GA4_MEASUREMENT_ID must be a GA4 web measurement ID (G-…).');
}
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
        newtonForceGuidedRl: fileURLToPath(new URL('./updates/newton-force-guided-rl/index.html', import.meta.url)),
      },
    },
  },
  plugins: [measurementId && {
    name: 'site-analytics',
    apply: 'build',
    transformIndexHtml() {
      return [{
        tag: 'script',
        injectTo: 'head',
        children: `
(() => {
  if (location.hostname !== ${JSON.stringify(productionHostname)}) return;
  const id = ${JSON.stringify(measurementId)};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', id);

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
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
        'updates/newton-force-guided-rl/model-based-rl-force-guided-in-newton.pdf',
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
