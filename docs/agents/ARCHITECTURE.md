# Architecture
Proposed initial structure (not yet scaffolded):
```
src/
  content.config.ts
  content/
    site/
    pages/
    services/
  components/
  layouts/
  pages/
  lib/
  styles/
  assets/
```
Use the installed Astro version's supported content collections API and schema validation. For modern Astro, prefer glob loaders for Markdown entries and getEntry/getCollection to read validated data. Keep route files responsible for lookup and composition, layouts for shared structure, components for rendering, and lib for typed transformations. Use getStaticPaths for data-driven dynamic routes when static generation applies. Start with static output unless a confirmed requirement needs SSR. Avoid client hydration unless interaction requires it. Never duplicate content across routes. Keep deployment choices open until confirmed.
