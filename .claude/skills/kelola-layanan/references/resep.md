# Resep perubahan

- [Layanan baru](#layanan-baru)
- [Varian baru](#varian-baru)
- [Ubah tarif](#ubah-tarif)
- [Ubah teks](#ubah-teks)
- [Sembunyikan atau hapus](#sembunyikan-atau-hapus)
- [Ganti slug](#ganti-slug)

## Layanan baru

Tentukan dulu apakah ini memang layanan. Kapasitas baru dari alat yang sudah ada adalah **varian**.

1. Pilih `id` dan `slug`. Seri 1000 dipakai sewa alat/armada, seri 2000 untuk tenaga dan pekerjaan. ID dan slug juga harus unik terhadap halaman di `src/content/pages/` (misalnya 1006 sudah dipakai `layanan`). Lihat yang terpakai:
   `node .claude/skills/kelola-layanan/scripts/layanan.mjs list`
2. Buat `src/content/services/<slug>.yml`; nama file sama dengan slug.

   ```yaml
   schemaVersion: 1
   id: 0            # sama persis dengan services.json
   slug: contoh-layanan
   title: Judul layanan
   summary: Satu kalimat ringkas.
   seo:
     title: Judul layanan | Sewa Beban
     description: Deskripsi untuk mesin pencari.
   blocks:          # minimal satu; id tiap block unik di file ini
     - type: text
       id: ruang-lingkup
       heading: Judul bagian
       paragraphs:
         - Paragraf.
       action:
         label: Konsultasikan Kebutuhan
         href: /kontak/
   ```

   `faq`, `process` (minimal 2 langkah), dan `glossary` opsional. Contoh lengkap: `water-bag.yml`. Tambahkan hanya jika faktanya ada, karena ikut terbit sebagai data terstruktur untuk Google.
3. Tambahkan record di akhir array `src/data/services.json`:

   ```json
   {
     "id": 0,
     "slug": "contoh-layanan",
     "path": "/services/contoh-layanan/",
     "draft": false,
     "vendorId": "nariza-teknik-inspeksi",
     "relatedServiceIds": [2001],
     "relatedServicesHeading": "Layanan terkait",
     "equipmentCategories": [],
     "footerFeatured": false
   }
   ```

   - `equipmentCategories` berisi slug layanan yang variannya ditampilkan. Jika terisi, `equipmentHeading` dan `equipmentDescription` wajib ada.
   - `pricingRef` hanya jika tarifnya ada, dan wajib disertai `pricingHeading`. Untuk tarif `transport`, isi juga `pricingCategory`.
   - Relasi satu arah. Pertimbangkan menambahkan ID baru ke `relatedServiceIds` layanan yang berkaitan.
   - Footer menampilkan maksimal 6 layanan dan 5 sudah unggulan. Biarkan `footerFeatured: false` kecuali diminta.
4. Layanan tanpa varian otomatis tampil di `/layanan/` pada kelompok layanan tenaga dan pekerjaan. Menu utama tidak perlu diubah.
5. Jika punya varian sendiri, lanjut ke resep berikut. Jenis alat baru juga butuh awalan SKU baru: tambahkan di **kedua** regex SKU pada `src/lib/service-variant-schema.mjs`, setelah kode dua hurufnya disetujui pengguna.

## Varian baru

1. Bentuk kuncinya dari layanan dan kapasitas dalam kg:

   | Layanan | Awalan | `capacityMeaning` |
   |---|---|---|
   | counterweight | CW | `weight` |
   | water-bag | WB | `rated_capacity` |
   | load-cell | LC | `rated_capacity` |
   | los-bak | LB | `nominal_fleet_class` |
   | mobile-crane | MC | `nominal_fleet_class` |

   SKU: `SB-<awalan>-<kg enam digit>`, slug: `<layanan>-<kg>-kg`. Contoh 25 ton load cell: `SB-LC-025000`, `load-cell-25000-kg`.
2. Tambahkan record ke `src/data/variants.json` **dan** teksnya ke `src/content/service-variants/variants.yml`, di antara varian layanan yang sama dan urut kapasitas. Urutan itu menentukan urutan kartu.
3. Isi tarif di `pricing.json` untuk kapasitas itu, atau `"pricingRef": null` jika tarif belum ada. Counterweight dihitung otomatis dari `rate_per_ton`, jadi tidak perlu entri tarif.
4. `offerMode`: `rental` untuk sewa, `sale` untuk jual. Tarif yang ada adalah tarif sewa; jangan dipakai untuk varian jual.

## Ubah tarif

Semua harga ada di `src/data/pricing.json` sebagai angka bulat rupiah tanpa titik.

| `id` | Bentuk |
|---|---|
| `counterweight` | `rate_per_ton` × ton × hari; mengubah semua varian sekaligus |
| `load-cell`, `water-bag` | `rates.<kg>` per hari |
| `transport` | `rates.<rute>.<los-bak atau mobile-crane>.<kg>` per pulang-pergi |

- Rute baru: tambahkan `route_labels.<rute>` dan tarif kapasitas yang diketahui. Kapasitas tanpa tarif di rute itu tidak diisi.
- Aturan seperti minimum sewa ada di `rules` (teks tampil) dan field seperti `minimum_rental_days` (perhitungan). Ubah keduanya. Cari juga pernyataan yang sama di FAQ: `grep -rn "Minimum\|minimum" src/content/services`.
- Tes `los-bak 30 ton` menetapkan tarif 30 ton = 25 ton + 3.000.000 di setiap rute, sesuai aturan pemilik. Jika permintaan melanggarnya, tanyakan dulu.
- Sebutkan harga lama dan baru di laporan.

## Ubah teks

Edit YAML layanan atau `variants.yml`. Jika judul berubah, sesuaikan juga `seo.title`, dan `seo.description` bila isinya mengulang ringkasan. Slug tidak ikut berubah. Judul bagian alat, tarif, dan layanan terkait ada di `services.json` (`equipmentHeading`, `pricingHeading`, `relatedServicesHeading`).

## Sembunyikan atau hapus

- **Sembunyikan** layanan tanpa varian: `"draft": true` di `services.json`. Halamannya hilang dan relasi ke sana tidak tampil.
- **Hapus** hanya jika diminta jelas. Sebelumnya cari semua pemakaian ID, slug, dan SKU: `grep -rn "<id>\|<slug>" src tests`. Hapus record dan teksnya, bersihkan `relatedServiceIds` dan `equipmentCategories`, lalu beri tahu bahwa URL lama akan 404.
- Menghapus varian terakhir suatu layanan mengharuskan slug-nya dihapus dari semua `equipmentCategories`.

## Ganti slug

Slug adalah URL. Sarankan mengubah judul saja, karena tautan lama akan rusak dan belum ada mekanisme redirect umum. Jika tetap diminta: ganti nama file YAML, `slug`, `path`, `serviceSlug` varian, dan `equipmentCategories`, lalu laporkan URL lama yang perlu redirect.
