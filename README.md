# sewa-beban

Situs Astro statis dengan konten dari dokumen YAML di `src/content/` dan palet dari `src/data/theme.yml`.

## Perintah

```sh
npm ci
npm run dev
npm run check:content
npm run audit:copy
npm run check
npm test
npm run build
```

`npm run check` memvalidasi YAML, tautan, relasi layanan, aset, palet, copy tertanam, dan tipe Astro. `npm run build` juga menjalankan pemeriksaan tersebut sebelum menulis berkas statis ke `dist/`. Audit copy otomatis memeriksa string literal dan teks HTML yang menyalin YAML persis; nama variabel, kelas CSS, dan sintaks teknis dikecualikan. Tetap lakukan review manual untuk parafrasa atau teks baru.

Atur document root vhost ke direktori `dist/` setelah build. Saat origin publik diketahui, isi `SITE_URL` dalam lingkungan build, misalnya `SITE_URL=https://example.com npm run build` setelah mengganti domain contoh dengan domain yang disetujui. Nilai tersebut mengaktifkan canonical URL dan sitemap. Tanpa `SITE_URL`, build tetap berjalan untuk pratinjau lokal dan tidak menerbitkan canonical atau sitemap.

`src/lib/footer-data.mjs` memilih layanan terbit berdasarkan layanan halaman, relasi YAML, layanan unggulan, lalu sisanya. Fungsi itu hanya menyiapkan data; bentuk visual footer akan ditentukan saat desain komponen dikerjakan. Jika katalog layanan masih kosong, daftar layanan footer juga kosong.

Beranda saat ini hanya menampilkan identitas dan kontak yang telah diberikan pemilik. Katalog layanan, rincian penawaran, logo, dan copy pemasaran menunggu data yang disetujui.

Struktur hero slide teks dijelaskan di `docs/hero-slides.md`. Usulan lima slide ada di `docs/hero-slide-copy-draft.md` dan belum dimuat ke beranda sampai copy disetujui.
