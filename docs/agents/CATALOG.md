# Catalog and structured data

Canonical catalog: src/content/catalog/items.yml. Each SKU identifies a capacity variant, not an individual asset. Format SB-{CW|WB|LC|LB|MC}-{six-digit kilograms}. Fleet capacity is a nominal class, not a verified payload or lifting chart. Reuse the existing transparent 1200x900 landscape WebP; never advertise it as actual equipment photography. Replace image metadata when genuine photos arrive.

Pricing references resolve to src/content/pricing/*.yml; do not duplicate prices in catalog. Do not publish prices or Offer availability until approved; rental is not a sale. No invented manufacturer, model, stock, ratings, certificates or specifications.

## SEO and JSON-LD implementation contract
Every applicable node must be emitted as its own application/ld+json script with its own @context and @type, never wrapped inside WebPage or a single @graph. Use stable absolute @id values derived from confirmed SITE_URL and references containing only @id. Omit production structured data until canonical origin is configured. Escape script-breaking characters when serializing JSON. Render only facts visible on the page; do not use placeholders as Product images or social previews.
- Home: WebSite, WebPage, Organization and relevant Service nodes.
- Catalog: WebPage (or CollectionPage), ItemList, BreadcrumbList, relevant DefinedTerm nodes.
- Equipment detail: WebPage, Product (SKU and capacity), Service (rental), BreadcrumbList.
- Fleet detail: WebPage, Service (transport), BreadcrumbList; Product only if describing an actual equipment product, not merely a transport service.
- FAQPage: separate node only when visible authored questions and answers exist; no promise of Google FAQ rich results.
- HowTo: separate node only when visible, accurate procedural steps exist; no promise of Google HowTo rich results.
- DefinedTerm: separate node for visible glossary definitions, not invented definitions.
- ItemList: ordered ListItem entries referencing canonical detail URLs; BreadcrumbList: visible hierarchy.
- Use SEO title, meta description, canonical, Open Graph title/description/type/url and Twitter card metadata. Add real social images only when available.

## Acceptance
Register typed catalog and pricing collections, validate unique SKUs/slugs, capacity and pricing references, image dimensions, render catalog and detail routes without changing six primary navigation items. Validate each JSON-LD script independently and check references, visible content, canonical URLs and escaping. Run npm run check, npm test and npm run build; inspect mobile and desktop. This commit establishes data and implementation requirements only; UI, schema rendering and validation are not yet implemented.

## Pilot SKU
The first detail route is `/produk/water-bag-25000-kg/`, driven by `items.yml` and `detail-water-bag.yml`. ProductDetail and IndependentJsonLd are reusable. Only entries with authored detail data receive routes. Prices remain private. Build and browser verification are pending; catalog index integration and full pricing validation remain pending.

## Follow-up implementation
Catalog index and service grids render the 22 catalog variants. Only authored detail entries link to detail routes; other variants remain visible as cards. Internal base rental calculation supports weight-based, daily capacity and round-trip rates. Build, full tests and browser verification remain pending.
