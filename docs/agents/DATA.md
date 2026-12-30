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

## Counterweight pricing
The owner-confirmed rate is stored in `src/content/pricing/counterweight.yml` as the canonical source. Compute rental cost as total weight in kg / 1000 × `rate_per_ton` × rental days. Enforce the configured minimum duration and do not duplicate derived capacity prices. Standard operator/technician cost is included; transport and applicable overnight charges are separate. Late return after 17:00 incurs one additional rental day. Tax treatment, overnight billing unit and public price display remain unconfirmed; do not assume them. Before exposing pricing in UI, register and validate the pricing collection, test the calculation and confirm publication policy. Internal base rental calculation is implemented in `src/lib/rental-price.mjs`; publication remains unapproved. Build and integration verification remain pending.
