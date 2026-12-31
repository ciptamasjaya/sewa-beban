# Catalog and structured data

Offers live at `/layanan/`, grouped by service, with one detail page per variant. See `docs/online-store-direction.txt` for the product direction and `DATA.md` for the file layout.

Each SKU identifies a capacity variant, not an individual asset. Format SB-{CW|WB|LC|LB|MC}-{six-digit kilograms}. Structured variant records are in `src/data/variants.json`; names, descriptions, SEO, images and specifications are in `src/content/service-variants/variants.yml`, joined by SKU and slug. Fleet capacity is a nominal class, not a verified payload or lifting chart. Reuse the existing transparent 1200x900 landscape WebP; never advertise it as actual equipment photography. Replace image metadata when genuine photos arrive.

Prices come only from `src/data/pricing.json` through `pricingRef`; do not duplicate them elsewhere. The owner approved public price display on 2026-12-31. Recorded rates are displayed on `/layanan/`, service pages and variant pages. A variant or service without a recorded rate shows no price and still offers a quote request. Rental is not a sale: do not emit Offer nodes or availability until the owner approves them. No invented manufacturer, model, stock, ratings, certificates or specifications.

## SEO and JSON-LD implementation contract
Every applicable node must be emitted as its own application/ld+json script with its own @context and @type, never wrapped inside WebPage or a single @graph. Use stable absolute @id values derived from confirmed SITE_URL and references containing only @id. Omit production structured data until canonical origin is configured. Escape script-breaking characters when serializing JSON. Render only facts visible on the page; do not use placeholders as Product images or social previews.
- Home: WebSite, WebPage, Organization and relevant Service nodes.
- Storefront (`/layanan/`): WebPage (or CollectionPage), ItemList, BreadcrumbList, relevant DefinedTerm nodes.
- Equipment variant detail: WebPage, Product (SKU and capacity), Service (rental), BreadcrumbList.
- Fleet variant detail: WebPage, Service (transport), BreadcrumbList; Product only if describing an actual equipment product, not merely a transport service.
- FAQPage: separate node only when visible authored questions and answers exist; no promise of Google FAQ rich results.
- HowTo: separate node only when visible, accurate procedural steps exist; no promise of Google HowTo rich results.
- DefinedTerm: separate node for visible glossary definitions, not invented definitions.
- ItemList: ordered ListItem entries referencing canonical detail URLs; BreadcrumbList: visible hierarchy.
- Use SEO title, meta description, canonical, Open Graph title/description/type/url and Twitter card metadata. Add real social images only when available.

## Routes
- `/layanan/`: storefront with every variant, plus services that have no variants.
- `/services/<service>/`: service detail, rates, rules and related variants.
- `/services/<service>/<capacity>-kg/`: variant detail, for example `/services/water-bag/25000-kg/`.
- `/produk/` redirects to `/layanan/`; `/produk/<variant-slug>/` redirects to the variant detail page.

## Acceptance
Keep SKUs and slugs unique, capacity and pricing references valid, image dimensions correct and `src/data/indexes.json` in step with its source records, without changing the primary navigation. Validate each JSON-LD script independently and check references, visible content, canonical URLs and escaping. Run npm run check, npm test and npm run build; inspect mobile and desktop.

## Known gaps
The JSON-LD contract above is only partly implemented: the home and service pages emit nodes, while `/layanan/` and variant pages emit none yet.
