import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import type { Locale } from './src/content/locale';
import { renderPage } from './src/page/render-page';

function prerender(): Plugin {
  return {
    name: 'prerender',
    transformIndexHtml: {
      order: 'pre',
      handler: (html, { path: page }) => {
        const locale: Locale = page.startsWith('/uk/') ? 'uk' : 'en';
        const { head, body } = renderPage(locale);
        // Replacement functions keep "$" in the content from being read as a pattern.
        return html.replace('<!--head-->', () => head).replace('<!--body-->', () => body);
      },
    },
  };
}

const root = import.meta.dirname;

export default defineConfig({
  base: './',
  plugins: [prerender()],
  build: { rolldownOptions: { input: [path.join(root, 'index.html'), path.join(root, 'uk/index.html')] } },
});
