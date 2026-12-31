---
name: kelola-layanan
description: Tambah, ubah, sembunyikan, atau hapus layanan, varian alat/armada, dan tarif di situs sewa-beban. Gunakan setiap kali pengguna menyebut layanan baru, varian atau kapasitas baru (counterweight, water bag, load cell, los bak, mobile crane, rigger, uji beban), perubahan harga atau rute, spesifikasi, FAQ, deskripsi, atau SEO layanan, juga saat check:content gagal karena "Index ... tidak cocok", walaupun pengguna hanya bilang "tambahin load cell 25 ton" atau "harga water bag naik".
---

# Kelola layanan sewa-beban

Satu layanan tersebar di beberapa file yang harus cocok satu sama lain. Skill ini menunjukkan file mana yang diubah, lalu menyediakan script untuk indeks dan pemeriksaan yang tidak dilakukan `check:content`.

## Peta data

| Isi | File | Kunci |
|---|---|---|
| Teks layanan: judul, ringkasan, SEO, blocks, FAQ, proses, glosarium | `src/content/services/<slug>.yml` | `id`, `slug` |
| Record layanan: path, draft, vendor, relasi, tarif, footer | `src/data/services.json` | `id`, `slug` |
| Teks varian: nama, deskripsi, SEO, gambar, spesifikasi | `src/content/service-variants/variants.yml` | `sku`, `slug` |
| Record varian: layanan, vendor, mode, kapasitas, tarif | `src/data/variants.json` | `sku`, `slug` |
| Tarif, satu-satunya sumber harga | `src/data/pricing.json` | `id` |
| Vendor | `src/data/vendors.json` | `id` |
| Indeks turunan, jangan diedit manual | `src/data/indexes.json` | dibuat script |

Aturan proyek ada di `docs/agents/DATA.md`, `docs/agents/CATALOG.md`, dan `docs/online-store-direction.txt`. Kalau skema di `src/lib/*-schema.mjs` atau `schemas.mjs` berbeda dari skill ini, skema yang benar.

## Alur kerja

1. **Cek kondisi awal.** Jalankan `git status --short` dan `node .claude/skills/kelola-layanan/scripts/layanan.mjs check`, lalu `npm test`. Catat tes yang sudah gagal supaya tidak tercampur dengan akibat perubahanmu. Perubahan yang belum di-commit milik pengguna; jangan dibatalkan.
2. **Tentukan jenis perubahan** dan baca bagian yang sesuai di [references/resep.md](references/resep.md): layanan baru, varian baru, ubah tarif, ubah teks, sembunyikan/hapus, atau ganti slug.
3. **Kumpulkan fakta yang kurang** (lihat bawah) dalam satu kali tanya.
4. **Edit file sumber**, dengan entri sejenis yang sudah ada sebagai pola. Ubah hanya bagian yang perlu; jangan memformat ulang seluruh file.
5. **Perbarui indeks:** `node .claude/skills/kelola-layanan/scripts/layanan.mjs sync`. Bila judul, nama, atau slug berubah atau ada layanan/varian baru, jalankan juga `npm run og`; build gagal kalau gambar pratinjau belum diperbarui. Terakhir jalankan `npm run stamp` supaya `publishedAt` dan `updatedAt` (dipakai sitemap) ikut diperbarui; jangan mengisinya manual.
6. **Verifikasi:** jalankan `layanan.mjs check`, `npm test`, dan `npm run build`. Build sudah mencakup `check:content`, `audit:copy`, dan `astro check`. Setelah build, pastikan halaman terkait ada di `dist/services/...` dan isinya benar.
7. **Laporkan** (format di bawah). Jangan commit kecuali diminta.

## Fakta bisnis

Situs ini dipakai calon pelanggan untuk meminta penawaran, dan spesifikasi beban menyangkut keselamatan. Angka karangan bisa menjadi janji harga atau acuan teknis yang salah. Karena itu harga, kapasitas, dimensi, material, merek, sertifikat, stok, durasi minimum, dan cakupan biaya harus berasal dari pengguna atau data yang sudah ada.

- Jangan menghitung harga baru dari kapasitas lain (interpolasi) kecuali pengguna memberi rumusnya.
- Tarif belum ada: varian memakai `"pricingRef": null`; layanan tanpa `pricingRef`. Halaman tetap tampil dengan tombol minta penawaran, jadi ini bukan penghalang.
- Spesifikasi belum ada: hilangkan `specifications`. Nilai perkiraan dari pengguna diberi label `(estimasi)`.
- Foto belum ada: pakai ilustrasi layanan induknya, `src: /images/illustrations/<slug layanan>.webp` (1200 × 900, `placeholder: false`), dengan alt yang diawali "Ilustrasi". Untuk layanan baru, tambahkan gambarnya di `src/lib/equipment-shapes.mjs` lalu jalankan `npm run illustrations`. Jangan menyebutnya foto alat.
- Teks deskripsi, SEO, dan pertanyaan FAQ boleh kamu susun, selama hanya memakai fakta yang diketahui. Tandai di laporan supaya bisa ditinjau.

Tanyakan hanya yang benar-benar menghalangi. Biasanya: nama dan cakupan (layanan baru), atau kapasitas (varian baru). Selebihnya kerjakan dengan pilihan aman di atas lalu sebutkan apa yang masih kosong.

## Jebakan

- **ID beda antara YAML dan JSON.** ID dari YAML diam-diam menimpa JSON, sehingga relasi putus. `check:content` tidak menangkapnya; `layanan.mjs check` menangkapnya.
- **Tautan dan gambar di YAML layanan** juga hanya diperiksa oleh `layanan.mjs check`.
- **Layanan `draft: true` yang masih punya varian** menggagalkan build `/layanan/`. Pindahkan atau hapus variannya dulu, dengan persetujuan pengguna.
- **Tarif tanpa varian** tidak muncul di mana pun, dan sebaliknya varian ber-`pricingRef` wajib punya tarif untuk kapasitasnya.
- **Tes menghitung jumlah record** di `tests/content.test.mjs` (`result.services`, `result.variants`, dan seterusnya). Sesuaikan angkanya bila jumlah memang berubah. Jangan melonggarkan tes lain.
- **Teks tidak boleh masuk ke `.astro` atau kode lain.** Menambah layanan seharusnya tidak menyentuh komponen.

## Laporan akhir

Tulis dalam bahasa Indonesia yang ringkas:

- Apa yang berubah dan URL halamannya
- Hasil pemeriksaan yang benar-benar dijalankan, dan kegagalan lama bila ada
- Teks yang kamu susun sendiri dan perlu ditinjau
- Data yang masih kosong (harga, spesifikasi, foto)
