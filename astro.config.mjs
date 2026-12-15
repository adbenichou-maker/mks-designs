import { defineConfig } from 'astro/config';

// Locally the site is served from "/". GitHub Pages serves it from "/<repo>/",
// so the deploy workflow sets SITE_URL and BASE_PATH. With a custom domain,
// set SITE_URL to that domain and leave BASE_PATH unset.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
