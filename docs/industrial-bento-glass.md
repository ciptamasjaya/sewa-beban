# Industrial Bento Glass
Owner-approved direction: Bento layout + selective glassmorphism, industrial professional character. Base commit: 996c55256aece35273383b15cbfa12455a68956b.

## Design system
- Brand palette remains exclusively in src/data/theme.yml; derive translucent surfaces with color-mix. No new brand colors.
- Shared CSS tokens: 20px radius, 16px gap and blur, 92% light glass surface; solid fallback, reduced-transparency override. These are implementation defaults, not new brand requirements.
- Use native CSS grid; one column on mobile, three columns from 48rem, wide cards span two columns. Keep DOM order; no masonry or dense reordering.
- Use glass for navigation and selected cards, solid primary CTA, readable technical tables and restrained motion. No extra JS or dependency for glass.
- Desktop header from 64rem; mobile brand and CTA above, six YAML-driven links below. No Beranda menu; brand links home. Keep safe-area clearance and visible active state.
- Preserve existing five-slide hero and its controls. Existing site-summary and text blocks receive shared styles; no invented product content. Product pages remain placeholders until authored YAML is supplied.
- Preserve transparent WebP asset policy. Do not represent reference photos as company assets.

## QA
Run npm run check, npm test, npm run build. Inspect 320/375/768/1024/1440px, keyboard, contrast, fallback, reduced motion/transparency, and carousel. This change was prepared through GitHub API; local build and browser verification were not available. Do not treat this as a release-ready visual audit.

## Catalog and navigation follow-up
Catalog and service cards use shared bento-grid, bento-wide and glass-surface classes. All 22 SKU routes render from catalog YAML; the authored pilot retains its additional content. Navigation has six entries: Produk, Layanan, Aplikasi, Artikel, Tentang Kami, Kontak. The existing /industri/ placeholder remains reachable directly. Runtime verification pending.

## Grouped product catalog
The product index groups catalog YAML by category, using published service YAML for category headings, summaries and full-width banner assets. Five native CSS layouts preserve DOM order and collapse to one column on mobile. Catalog cards use 68% light glass, 24px blur, layered palette-derived backgrounds, solid fallback and reduced-transparency support; global glass defaults remain unchanged. Banners reuse existing transparent placeholders until real photos are supplied. No additional dependencies. Runtime and visual QA pending.

## Primary navigation hero
Every primary navigation destination must define hero.title, hero.description and hero.image in its page YAML. PageHero renders a full-width image with a single H1, gradient and glass overlay, solid fallback and reduced-transparency support. check-content enforces the hero requirement and validates image dimensions. Home carousel remains unchanged. Placeholder images are not real company photos. Runtime QA pending.

## Gap-free catalog layout
No category-nav on the product index. Counterweight uses two separate four-card Bento blocks in catalog order, under one full-width category banner. Desktop layouts must fill every grid row; two remaining cards use equal half-width columns, one uses full width. Unexpected item counts use calculated row spans rather than fixed category patterns. Mobile remains one column. No dense reordering. Runtime visual QA pending.

## Skill-guided catalog refinement
Local glass guidance prioritizes solid technical copy over translucent text. Catalog cards now separate glass image areas from solid copy, use clearer heading/SKU hierarchy, keyboard focus and restrained pointer-only hover with reduced-motion fallback. No dependency added. External project landing pages were reviewed, not full skill execution; the supplied nyblnet/bento is unrelated to UI grid design. Browser/build QA remains pending.

## Visible glass and hero on every page (2026-12-31)
Owner request: Bento and glass were barely noticeable; every page needs a hero. This section supersedes the 92% / 68% glass values, the light PageHero overlay and the "home carousel unchanged" note above.

- **Backdrop first.** Glass only reads when shapes sit behind it. `body::before` and `.hero-scene` draw crisp palette-derived circles; do not add glass over a plain surface.
- **Surfaces.** `.glass-surface` (50–78% light, 22px blur) for content cards, `.glass-dark` (66% primary) inside heroes, `.glass-nav` (74%) for navigation. Price tables and specification values stay on solid surfaces. Solid and reduced-transparency fallbacks remain.
- **Hero.** Every route renders `PageHero` (copy panel, media tile, fact tiles) or, on the home page, `HeroSlides` with service tiles. Service and variant heroes are derived from existing service, variant and pricing data.
- **Layout.** `src/lib/bento-layout.mjs` computes spans: `mosaicSpans` (4 columns, 2x2 lead) and `zigzagSpans` (6 columns). Both are tested as gap-free for 1–24 items; no dense reordering.
- **Illustrations.** `EquipmentArt.astro` draws decorative schematics while `placeholder: true`. They are not product photos. Setting a real image with `placeholder: false` replaces them. Pages and home slides select one through the optional YAML `art` key.
- **Sources applied.** UI/UX Pro Max (blur 10–20px+, light edge, 4.5:1 text), bento-grid-theme (2x2 lead, rows that sum to the column count), awesome-design-skills glassmorphism at f631a09 (contrast before effect, one visual metaphor).
- **Rejected.** The upstream glassmorphism palette and fonts (brand palette is fixed), accent-coloured hero text (insufficient contrast over the scene), neumorphism (low-contrast edges), new dependencies.

## Service bento blocks and panorama photo
The home page places two `services-bento` blocks between the hero and `#panorama`. Each lists `serviceIds`; titles, summaries and starting rates come from the service and pricing data. `layout` is `zigzag` (6 columns) or `mosaic` (4 columns, large lead card).

To use a real parallax photo, save it under `public/images/projects/`, then set `src`, `alt`, the exact `width` and `height`, and `placeholder: false` on the `panorama` block in `home.yml`. Use a landscape photo of about 2400x1350 with the subject away from the lower-left panel; edges are cropped to leave room for movement.

## Typography (2026-12-31)
Owner feedback: the serif headings did not fit the theme. Georgia was missing on many devices and fell back to a Times-like face. The site now uses Archivo (SIL OFL 1.1) for all text, self-hosted at `src/assets/fonts/`; headings use its wide cut through `--font-heading-stretch`. This supersedes the serif/sans pairing in `docs/revisi-tipografi-visual.md`. Barlow and Space Grotesk were compared on the live home page and rejected as too light and too tech-oriented. Social preview images use the static files in `scripts/fonts/`.
