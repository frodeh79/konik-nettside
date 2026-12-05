// @ts-check
import { defineConfig } from 'astro/config';

// Ren statisk side: ingen server-kode i produksjon.
export default defineConfig({
  site: 'https://www.konik.no',
  output: 'static',
  // Samme URL-format som dagens side (/tjenester/ osv.), så gamle lenker fortsatt virker.
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // All CSS i egne filer, så CSP kan forby inline-stiler (se public/_headers).
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
});
