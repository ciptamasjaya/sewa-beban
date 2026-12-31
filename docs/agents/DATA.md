# Data contract
Canonical authored site content: standalone `.yml` documents under `src/content/`, including a shared site entry and collection entries. Do not use `.md` entries, Markdown bodies, or frontmatter delimiters in content files. Use YAML 1.2-compatible syntax, quote ambiguous strings, and keep stable IDs. Markdown files under `docs/` remain documentation only.
Example `.yml` entry shape (illustrative only, not business facts):
```yaml
title: "Example page"
seo:
  title: "Example page"
  description: "Example description"
sections:
  - type: hero
    heading: "Example heading"
    cta:
      label: "Example action"
      href: "/example"
```
Define typed schemas for site settings, pages and service records. Use discriminated section types, validate required fields, unique IDs/slugs, references, safe URLs, image paths and alt text. Keep optional fields explicit. Validate cross-entry references separately where schemas cannot enforce them. Do not put arbitrary HTML or executable code in YAML. Resolve shared navigation, contacts and branding from a canonical site entry. Store assets separately and reference them by validated paths. UI messages and accessibility labels are content too. Numeric calculations and technical constants may live in code, but business inputs must come from content.

## Structured records
Services, variants, vendors and rates are split between authored text (YAML) and structured records (JSON). IDs, slugs and SKUs are the join keys and must match on both sides.

| Data | File |
|---|---|
| Service text, SEO, FAQ, process, glossary, blocks | `src/content/services/<slug>.yml` |
| Article: lead, sections and cards | `src/content/articles/<slug>.yml` |
| Equipment page: facts, lead, sections and cards | `src/content/applications/<slug>.yml` |
| Service record: path, draft, vendor, relations, pricing reference, footer | `src/data/services.json` |
| Variant text, SEO, image, specifications | `src/content/service-variants/variants.yml` |
| Variant record: service, vendor, offer mode, capacity, pricing reference | `src/data/variants.json` |
| Rates | `src/data/pricing.json` |
| Vendors | `src/data/vendors.json` |
| Derived lookup index; regenerate, never edit by hand | `src/data/indexes.json` |

Pages read these records through `src/lib/data-repository.mjs`. For additions and changes, follow `.claude/skills/kelola-layanan/SKILL.md`; its script regenerates the index (`sync`) and runs extra consistency checks (`check`).

## Counterweight pricing
The owner-confirmed rate is the `counterweight` entry in `src/data/pricing.json`, the canonical source for all rates. Compute rental cost as total weight in kg / 1000 × `rate_per_ton` × rental days. Enforce the configured minimum duration and do not duplicate derived capacity prices. Standard operator/technician cost is included; transport and applicable overnight charges are separate. Late return after 17:00 incurs one additional rental day. Tax treatment and overnight billing unit remain unconfirmed; do not assume them. The base calculation is implemented in `src/lib/rental-price.mjs` and is used to display rates on the site.

## Articles
One file per article in `src/content/articles/`, rendered at `/artikel/<slug>/` and listed on `/artikel/`. The owner's structure: an h1 followed by one paragraph, then at least eight sections; each section is one h2, one paragraph and one bento grid of h3 cards. Do not add other h2 blocks to the article template. Verify legal references against the regulation and link the official text. Run `npm run og` after adding an article.

## Equipment pages
One file per machine in `src/content/applications/`, rendered at `/aplikasi/<slug>/` and listed on `/aplikasi/` by id. They share the article structure through `src/components/articles/ArticlePage.astro` and add two `facts` for the hero. Describe the machine itself (how it works, parts, types, specifications, operation, wear, maintenance) before its load test. Publishing order and status live in `docs/rencana-konten.md`. Photos are named `aplikasi-<slug>`. Owner's wording: the title is "Uji Beban pada <alat>"; the image alt and the SEO description both start with "Uji beban pada <alat> adalah", short and long respectively.

## Industry pages
One file per industry in `src/content/industries/`, rendered at `/industri/<slug>/` and listed on `/industri/` and `/aplikasi/`. They use the equipment page schema. Title: "Uji Beban di <industri>"; alt and SEO description start with "Uji beban di <industri> adalah". Photos are named `industri-<slug>`.

## Page sections
A page may carry optional `sections` in the article section format (heading, one paragraph, bento cards), rendered after `blocks`; on pages the cards are optional. Tentang Kami uses them.

## Publication times
Every page carries `publishedAt` and `updatedAt` in UTC to the second, unique across the site: the home and menu pages, services, variants, articles and equipment pages. Leave both out of a new entry and run `npm run stamp`: it dates new entries and moves `updatedAt` only when the content changed (hashes in `src/data/content-hashes.json`). A price or record change counts for the service and variant that show it, and a listing page (`aplikasi`, `artikel`, `layanan`) counts its entries. The validator `npm run check:dates` (also part of `check` and `build`) rejects missing, non-UTC, future, duplicate or reversed times and content changed without a stamp; the build fails when an indexed page has no time. The times feed the sitemap `lastmod` and the article JSON-LD; visible dates use `timeZone` from `site.yml`. The sitemap is served at `/sitemap.xml` and announced in `/robots.txt`; both follow `SITE_URL`.
