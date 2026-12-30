# Data footer dinamis

Pola pemilihan data dipelajari dari `../sinergipei/docs/footer-dinamis.md`, `src/lib/footer-data.mjs`, dan `src/lib/footer-services.mjs`. Yang diterapkan di proyek ini hanya alur pemilihan layanan; markup, kelas, ukuran, dan susunan footer referensi tidak dipindahkan.

`src/lib/footer-data.mjs` menerima entri layanan yang sudah divalidasi. Urutan prioritasnya:

1. Layanan halaman saat ini melalui `currentServiceId`.
2. Layanan terkait melalui `relatedServiceIds` dari YAML halaman.
3. Layanan terbit dengan `footerFeatured: true`.
4. Layanan terbit lain menurut `footerOrder`, lalu judul.

Setiap layanan hanya muncul sekali, maksimal enam. Entri draft, path di luar `/services/<slug>/`, dan judul kosong diabaikan. Judul layanan untuk footer berasal dari satu field kanonis `service.title`, bukan teks terpisah atau judul block. Jika belum ada layanan terbit, daftar kosong dan tidak ada klaim layanan yang dibuat.

Fungsi `prepareFooterData()` hanya menghasilkan props data. Komponen visual footer akan memakai hasilnya saat bentuk desainnya disetujui. Sampai saat itu, halaman statis tidak menampilkan footer layanan.
