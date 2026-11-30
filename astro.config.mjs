// @ts-check
import { defineConfig } from 'astro/config';

// A user site served from the domain root, so no `base` is needed.
// https://astro.build/config
export default defineConfig({
  site: 'https://nivag8899.github.io',
  trailingSlash: 'never',
  build: { format: 'file' },
});
