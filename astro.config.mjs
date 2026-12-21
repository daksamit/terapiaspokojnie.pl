import solid from '@solidjs/vite-plugin';
// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Strona statyczna. Adresy URL zachowują dokładny format, pod jakim obecna witryna
// jest zaindeksowana (bez końcowego ukośnika, jeden plik .html na trasę).
export default defineConfig({
  site: 'https://terapiaspokojnie.pl',
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  vite: {
    // Solid 2 jest podpięty jako zwykły plugin Vite (bez @astrojs/solid-js: jego
    // wydanie na npm to nadal Solid 1). Wyspy montuje src/islands/main.ts.
    plugins: [tailwindcss(), solid()],
  },
});
