import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { LANGS } from './src/i18n';
import { renderPage } from './src/seo';

function languagePages(): Plugin {
  return {
    name: 'language-pages',
    enforce: 'post',
    transformIndexHtml: (html, ctx) => (ctx.server ? renderPage(html, 'en') : html),
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') throw new Error('index.html missing from the bundle');
      const template = String(index.source);
      for (const lang of LANGS) {
        const source = renderPage(template, lang);
        if (lang === 'en') index.source = source;
        else this.emitFile({ type: 'asset', fileName: `${lang}/index.html`, source });
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), languagePages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
