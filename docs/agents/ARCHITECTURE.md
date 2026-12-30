# Architecture
Initial scaffold:
```
src/
  content.config.ts
  content/
    site.yml
    pages/
    services/
  data/
    theme.yml
  components/
  layouts/
  pages/
  lib/
  styles/
scripts/
tests/
public/images/placeholders/
```
The current static routes are the homepage, general YAML pages, and YAML service pages. `src/lib/footer-data.mjs` prepares footer service data separately from presentation; see `docs/footer-dinamis.md`. `astro.config.mjs` builds into `dist/` for a static vhost. Set `SITE_URL` at build time to enable canonical URLs and sitemap after the public origin is confirmed.
Use the installed Astro version's supported content collections API and schema validation. Load standalone `.yml` entries with a supported glob loader and use getEntry/getCollection to read validated data. Exclude `_template.yml` files from collections. Keep route files responsible for lookup and composition, layouts for shared structure, components for rendering, and lib for typed transformations. Use getStaticPaths for data-driven dynamic routes when static generation applies. Start with static output unless a confirmed requirement needs SSR. Avoid client hydration unless interaction requires it. Never duplicate content across routes. Keep deployment choices open until confirmed.

Design configuration lives in `src/data/theme.yml`, separate from authored content in `src/content/`. During scaffolding, load and validate the theme at build time (required keys and six-digit HEX values), then expose semantic CSS custom properties in the shared layout. Do not introduce a second palette source.
