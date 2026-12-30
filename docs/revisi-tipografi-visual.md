# Revisi tipografi dan permukaan (2026-12-31)

Keluhan pemilik: tampilan monoton "seperti anak belajar bikin website"; breadcrumb di sekitar section `#katalog` tidak perlu dan jelek; `<a>` tidak perlu underline; typography tidak jelas.

## Sumber yang direview (sesuai docs/agents/SKILLS.md)

- **UI/UX Pro Max** (README, github.com/nextlevelbuilder/ui-ux-pro-max-skill): checklist pra-rilis — kontras teks ≥ 4.5:1, focus terlihat, `prefers-reduced-motion`, target 44px, responsif 375/768/1024/1440. `text-wrap: balance` dipakai sebagai progressive enhancement (bukan jaminan baris tertentu), sesuai catatan resilient-text mereka.
- **Bento grid theme** (README, github.com/rampstackco/bento-grid-theme): prinsip "bento = layout, bukan surface" — memperbolehkan pemisahan treatment antar section tanpa mengubah grid; baris grid wajib terisi penuh (sudah dijaga batch sebelumnya, tidak diubah).
- **Panduan lokal** `docs/industrial-bento-glass.md` + `docs/agents/DESIGN.md`: selective glass, CTA solid primary, palet eksklusif dari `theme.yml`, WCAG 2.2 AA.
- **Verifikasi teknis**: Tailwind v4 preflight terbukti me-reset `h1–h6 { font-size:inherit; font-weight:inherit }` dan `p { margin:0 }` pada CSS output — akar masalah "typography tidak jelas".

## Pola yang diterapkan

1. **Skala tipografi global** (`src/styles/global.css`): ukuran `clamp()` untuk h1–h4, weight 700, `line-height` 1.15, `text-wrap: balance`; paragraf kembali punya jarak (`0.85em`, nol di elemen terakhir); `line-height` body 1.65.
2. **Pasangan font heading/body**: heading memakai stack serif (Georgia/Liberation Serif/Times) melawan body system-ui — hierarki terbaca dari bentuk huruf, bukan hanya ukuran. Tanpa dependensi eksternal (tidak memakai Google Fonts).
3. **Kebijakan link**: `a { text-decoration: none }` global; underline dihapus dari `CatalogGrid`, banner produk, dan `service-grid`. Underline hanya tersisa sebagai state aktif navigasi (`aria-current`/`active`), hover footer, dan `abbr` — itu indikator state, bukan dekorasi.
4. **Breadcrumb visual dihapus** di 4 lokasi (indeks produk, halaman layanan, `ProductDetail`, fallback `basic-detail`). JSON-LD `BreadcrumbList` tetap dikirim — kontrak SEO `CATALOG.md` tetap terpenuhi, dan tidak ada asersi test pada breadcrumb visual.
5. **Pecah monoton** (`TextBlock.astro`): section teks tidak lagi kartu glass generik — permukaan solid dengan border aksen kiri 4px `var(--color-accent)`, radius token bersama, bayangan token bersama; CTA menjadi tombol solid primary (kontras 11:1 terukur, jauh di atas AA); gambar mendapat radius.

## Pola yang ditolak

- **Google Fonts / font pairing eksternal** (dari katalog UI/UX Pro Max): menambah dependensi jaringan; DESIGN.md mewajibkan keputusan brand lewat pemilik. Stack sistem dipilih sebagai gantinya.
- **Underline pada semua link**: diminta pemilik dihapus; digantikan state hover/focus dan tombol solid untuk CTA.
- **Menghapus `BreadcrumbList` JSON-LD** bersama breadcrumb visual: melanggar kontrak `CATALOG.md` (setiap halaman wajib node tersebut); hanya tampilan yang dihapus.
- **Mengubah grid/span katalog**: sudah gap-free dan diverifikasi pada putaran sebelumnya — di luar lingkup.

## Verifikasi

- `npm run build`: lulus — `check:content` (8 halaman, 5 layanan, 22 perangkat, 4 harga), audit hardcode lulus, `astro check` 0 errors / 0 warnings / 0 hints, 37 halaman terbangun.
- `npm test`: 16/16 lulus.
- Inspeksi `dist/`: breadcrumb visual hilang di 4 halaman contoh; `BreadcrumbList` JSON-LD tetap ada; aturan global `h1–h6` + `p` hadir di CSS output; underline hanya tersisa di state aktif navigasi/hover footer/`abbr`; tombol `.action` dirender di 5 halaman layanan; hierarki heading tanpa lompatan (h1→h2→h3).
- Kontras CTA terukur: 11.01:1 (teks `background` pada `primary`).
- **Belum dilakukan**: browser QA visual pada 320/375/768/1024/1440px, keyboard walk-through, dan reduced-motion/reduced-transparency manual — lingkungan CLI tidak menyediakan browser. Wajib dijalankan sebelum rilis.
