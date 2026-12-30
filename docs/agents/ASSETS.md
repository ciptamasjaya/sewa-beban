# Asset policy

## Placeholder images
Use real, lossless WebP files with fully transparent pixels, not zero-byte files. No text, watermark, or stock imagery. Shared placeholders live under public/images/placeholders/.

| File | Width | Height | Ratio |
|---|---:|---:|---|
| hero.webp | 1920 | 1080 | 16:9 |
| landscape.webp | 1200 | 900 | 4:3 |
| square.webp | 800 | 800 | 1:1 |
| portrait.webp | 800 | 1000 | 4:5 |
| ultrawide.webp | 1920 | 640 | 3:1 |

## Data contract
All authored image paths and metadata belong in standalone .yml content, never Markdown frontmatter or hardcoded rendering code.

```yaml
image:
  src: "/images/placeholders/hero.webp"
  alt: ""
  width: 1920
  height: 1080
  placeholder: true
```

Use typed reusable image components. Reserve space with width/height or aspect-ratio. Use CSS design tokens for neutral backgrounds; development-only indicators may be decorative and aria-hidden. Empty alt is appropriate for decorative placeholders; real informative photos require accurate alt text from YAML. Do not present stock or generated images as actual company assets. Use public-root paths without the public/ prefix; account for Astro base configuration if deployed under a subpath.

## Replacement and validation
Replace YAML src, dimensions, alt and placeholder flag when genuine photos arrive; do not overwrite shared placeholder files with real photos. Store real images in appropriate company, products, services or projects folders as needed. Validate local paths, file existence, positive integer dimensions, actual image dimensions, and consistency of placeholder flag/path during build. Audit remaining placeholders before release; obtain owner approval for any visible empty image areas or omit optional sections. Never claim these checks exist until implemented and executed.
