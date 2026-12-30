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
