// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import { rowsPlugin } from './src/lib/rehype-rows.mjs';

// https://astro.build/config
export default defineConfig({
  // Dominio público: las imágenes para compartir necesitan URLs absolutas.
  // En Vercel toma solo el dominio de producción; en otro lado, define SITE_URL.
  site:
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://aldama.com'), // TODO(aldama): dominio real
  markdown: {
    // Astro 7 usa Sätteri: los plugins de hast van aquí y MDX los hereda.
    processor: satteri({ hastPlugins: [rowsPlugin] }),
  },
  integrations: [react(), mdx()],

  vite: {
    plugins: [tailwindcss()]
  }
});
