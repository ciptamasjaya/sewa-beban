# Rules
- MUST keep authored site content in standalone `.yml` files, including labels, CTA text, alt text, navigation, footer, SEO, empty states and error copy.
- MUST render content through typed props or validated collections. Do not hide hardcoded content in TS, JS, CSS generated content, JSON or component defaults.
- MAY use structural HTML, CSS classes, technical identifiers, schema keys, route patterns and accessibility roles in rendering code; these are not business data.
- MUST distinguish missing required content (build failure) from optional content (omit section or use an explicitly authored fallback).
- MUST avoid invented prices, claims, testimonials, addresses and contacts.
- MUST protect credentials and personal data; no secrets in public content.
- MUST avoid unrelated changes, destructive actions and dependency additions without justification.
- SHOULD use native Astro and CSS before client frameworks. Obtain owner approval for material architecture changes.

- MUST source brand colors from `src/data/theme.yml`; do not hardcode brand HEX values in rendering components or duplicate them in stylesheets. Use semantic CSS custom properties derived from validated tokens. Palette changes require owner approval.
