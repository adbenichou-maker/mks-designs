# MKS

Online shop for MKS: original artwork printed on t-shirts. Static site built with [Astro](https://astro.build).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Local server on http://localhost:4321 |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the built site |

## Structure

```
src/
  content/products/   One JSON file per product (the file name is its URL)
  content.config.ts   Product schema, checked at build time
  assets/             Source images, resized and converted to WebP at build
  lib/                Site settings, cart state, product and price helpers
  scripts/            Browser code for the cart drawer and size form
  components/         Page sections and UI pieces, each with its own styles
  layouts/            Page shell (head, header, footer, cart)
  pages/              Routes
  styles/global.css   Design tokens and shared styles
```

## Common changes

- **Add a t-shirt:** put a square transparent PNG in `src/assets/products/`, then copy a JSON file in `src/content/products/`.
- **Change a price:** edit `price` (euros) in the product's JSON file. `null` hides it.
- **Owner, email, search indexing:** `src/lib/site.ts`.

## Before launch

- Replace the invented details in `src/lib/product-info.ts` and `edition` in each product file, then set `isPlaceholder` to `false`. The build fails if `indexable` is switched on before that.
- Complete the address, registration number and host in `src/pages/mentions-legales.astro`.
- Write the terms of sale.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes to GitHub Pages (Settings > Pages > Source: GitHub Actions).
For another host, upload `dist/` after building with `SITE_URL=https://your-domain npm run build`.
