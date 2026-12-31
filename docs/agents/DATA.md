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
