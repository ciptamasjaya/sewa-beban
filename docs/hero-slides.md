# Hero slide teks

`src/components/blocks/HeroSlides.astro` adalah block yang dapat dipakai ulang. Data slide, autoplay, dan interval berasal dari YAML halaman; label kontrol berasal dari `src/content/site.yml`. Block pertama beranda memakai H1, slide berikutnya H2, dengan kelas dan ukuran tipografi yang sama. Di halaman lain, route dapat memilih H2 untuk slide pertama bila H1 halaman sudah ada.

Beranda memakai struktur berikut; teks slide yang disetujui disimpan hanya di `src/content/pages/home.yml`:

```yaml
blocks:
  - type: hero-slides
    id: hero
    autoplay: true
    intervalMs: 8000
    slides:
      - title: "[Judul slide 1]"
        description: "[Intro slide 1]"
      - title: "[Judul slide 2]"
        description: "[Intro slide 2]"
      - title: "[Judul slide 3]"
        description: "[Intro slide 3]"
      - title: "[Judul slide 4]"
        description: "[Intro slide 4]"
      - title: "[Judul slide 5]"
        description: "[Intro slide 5]"
```

Beranda memerlukan tepat lima slide bila block ini dipakai, dan hero harus menjadi block pertama. Tinggi minimum viewport slide tetap sama; konten dapat menambah tinggi saat zoom atau layar sempit agar teks tidak terpotong. Tanpa JavaScript, semua slide tetap terbaca. Dengan JavaScript, satu slide ditampilkan pada satu waktu. Autoplay awal dimatikan saat `prefers-reduced-motion: reduce`, berhenti saat fokus masuk, dan berhenti sementara saat pointer berada di hero. Tombol jeda/lanjut dan sebelumnya/berikutnya selalu tersedia saat JavaScript aktif.

Perilaku kontrol mengikuti [W3C WAI Carousel Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/). Copy bisnis beranda telah diberikan pemilik dan dimuat dari YAML.
