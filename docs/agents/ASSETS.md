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

## Indexable illustrations
Content images must be rendered with `<img src>` and authored alt text so search engines can index them. Until real photos exist, use the schematic files in `public/images/illustrations/` (1200x900 WebP, `placeholder: false`). Their alt text starts with "Ilustrasi"; never describe them as photos. Edit `src/lib/equipment-shapes.mjs` and run `npm run illustrations` to redraw them; the build does not. Inline SVG (`EquipmentArt.astro`) is only for decoration.

## Photo import
Name photos after `docs/daftar-foto.md` and run `npm run photos -- /path/to/folder`, then build. The script crops to 4:3 (16:9 for `panorama` and `hero-beranda`, which also gets a portrait `-mobile` crop), compresses to WebP in `public/images/photos/`, and updates the matching YAML image. It keeps the authored alt text, so rewrite the "Ilustrasi" prefix by hand when a genuine company photo is installed.

## Logo
`src/assets/logo/logo.webp` (512 px, transparent) is the only logo on the site, exported from the master drawing `src/assets/logo/logo.svg`: set any backing color on the wrapping element, never in the file. The favicon stays in `public/` because browsers request it at a fixed address: `public/favicon.svg` is the same drawing with a light weight on dark browser tabs; `public/favicon.ico` (16, 32, 48 px) and `src/assets/logo/logo-180.png` (phone home screen, opaque because iOS fills transparency with black) are exported from it. Keep its colors equal to `src/data/theme.yml`, and run `npm run og` after changing it.
