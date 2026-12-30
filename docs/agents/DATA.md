# Data contract
Canonical authored content: YAML frontmatter in .md entries under src/content/. Markdown bodies are not a second source of authored content unless the owner approves a policy change. Use YAML 1.2-compatible syntax, quote ambiguous strings, and keep stable IDs.
Example schema shape (illustrative only, not business facts):
```yaml
---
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
---
```
Define typed schemas for site settings, pages and service records. Use discriminated section types, validate required fields, unique IDs/slugs, references, safe URLs, image paths and alt text. Keep optional fields explicit. Validate cross-entry references separately where schemas cannot enforce them. Do not put arbitrary HTML or executable code in YAML. Resolve shared navigation, contacts and branding from a canonical site entry. Store assets separately and reference them by validated paths. UI messages and accessibility labels are content too. Numeric calculations and technical constants may live in code, but business inputs must come from content.
