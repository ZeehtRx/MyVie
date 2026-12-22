# MyVie — MyMovie

**MyVie (MyMovie)** adalah prototipe pemesanan tiket bioskop berbasis web: pengunjung bisa melihat film yang sedang tayang, memilih bioskop dan jadwal, menentukan kursi, mengisi data pemesan, menyelesaikan pembayaran tiruan, lalu langsung mendapatkan e-tiket dengan kode QR — **tanpa membuat akun**.

Antarmuka sepenuhnya berbahasa Indonesia dengan tema bioskop gelap yang mengikuti tampilan situs SINEKALA di folder arsip: latar obsidian `#09090B` dengan pendar merah, permukaan kartu `#141417` bergaris tipis, aksen merah `#E53B30` dan emas `#EBB328`, tipografi display kapital **Barlow Condensed**, teks **Hanken Grotesk**, dan data **IBM Plex Mono**. Pola hero sorotan utama, dua kartu info/pemesanan, grid film, banner BIOSKOP, denah kursi gelap, dan e-tiket berperforasi diadaptasi dari arsip tersebut — bukan tampilan editorial kertas.

- **Situs produksi:** <https://myvie-tawny.vercel.app>
- **Repositori:** <https://github.com/ZeehtRx/MyVie>
- **Status:** prototipe tugas mata kuliah Rekayasa Perangkat Lunak — data katalog film dari TMDB, sedangkan bioskop/jadwal/kursi/pembayaran disimulasikan.

> Proyek ini menggantikan situs SINEKALA sebelumnya. Berkas lama diarsipkan di [`arsip/sinekala/`](arsip/sinekala/) dan tidak ikut dideploy ke Vercel.

---

## Daftar isi

1. [Alur pemesanan](#alur-pemesanan)
2. [Fitur](#fitur)
3. [Halaman & rute](#halaman--rute)
4. [Teknologi](#teknologi)
5. [Struktur folder](#struktur-folder)
6. [Menjalankan secara lokal](#menjalankan-secara-lokal)
7. [Environment variable & keamanan](#environment-variable--keamanan)
8. [Data simulasi](#data-simulasi)
9. [Aturan bisnis & validasi](#aturan-bisnis--validasi)
10. [Deploy ke Vercel](#deploy-ke-vercel)
11. [Batasan prototipe](#batasan-prototipe)
12. [Atribusi TMDB](#atribusi-tmdb)
13. [Arsip SINEKALA](#arsip-sinekala)

---

## Alur pemesanan

```
Beranda → Detail film & jadwal → Pemesanan → Pilih kursi → Data pemesan & pembayaran tiruan → E-tiket
```

1. **Beranda (`/`)** menampilkan baris tanggal/kota/pencarian, banner **Sorotan Utama** (slide film terpopuler dengan tombol sebelumnya/berikutnya), dua kartu info + pemesanan film sorotan, grid film **Sedang Tayang** beserta jam tayang hari ini di bioskop pertama kota terpilih, grid **Segera Hadir**, dan banner **BIOSKOP**.
2. **Detail film (`/film/[id]`)** memuat sinopsis, durasi, genre, rating, sutradara, pemain, trailer (dimuat setelah tombol putar ditekan), serta pemilih **tanggal, bioskop, format, dan jam**.
3. **Halaman pemesanan (`/pesan/[id]`)** memvalidasi ulang jadwal di server (harus masih dalam jendela pemesanan dan belum lewat), lalu menampilkan denah kursi.
4. **Langkah 1 — pilih kursi:** maksimal 6 kursi per transaksi. Kursi terisi berasal dari simulasi deterministik ditambah kursi yang sudah dipesan dari browser yang sama.
5. **Langkah 2 — data pemesan:** nama lengkap dan nomor WhatsApp wajib; email opsional. Pilih metode pembayaran (QRIS, Virtual Account, atau Kartu Debit/Kredit) — semuanya **simulasi**, tidak ada data kartu atau uang nyata.
6. **E-tiket (`/tiket/[kode]`)** diterbitkan seketika dengan kode booking `MV-XXXXXX`, kode QR, rincian film/bioskop/kursi/total, dan tombol cetak.
7. **Tiket Saya (`/tiket`)** menampilkan seluruh tiket yang tersimpan di browser tersebut.

Tidak ada langkah login, registrasi, verifikasi email, atau sesi pengguna.

---

## Fitur

- **Katalog film nyata dari TMDB** — daftar sedang tayang (`now_playing`, region `ID`, bahasa `id-ID`), segera tayang (`upcoming`), pencarian judul, detail film, kredit, sertifikasi usia, dan trailer resmi YouTube.
- **Pemilih bioskop & kota** — Jakarta, Bandung, Surabaya, dan Yogyakarta. Pilihan kota disimpan di cookie `myvie_city` dan memengaruhi jadwal yang ditampilkan tanpa mengubah URL.
- **Jadwal bioskop simulasi** — 8 bioskop fiktif (2 per kota) × 4 studio, jendela pemesanan 5 hari ke depan menurut waktu Jakarta (WIB).
- **Denah kursi interaktif** — 8 baris (A–H) × 10 kursi dalam blok 3-4-3, status tersedia/dipilih/terisi, batas maksimal 6 kursi, dan pengumuman aksesibel untuk pembaca layar.
- **Pembayaran tiruan** — tiga metode dengan simulasi proses ±1,4 detik; tidak ada gateway pembayaran.
- **E-tiket + QR + cetak** — kode booking acak `MV-XXXXXX`, QR yang mengarah ke halaman tiket, kartu tiket gelap berperforasi (notch bundar + garis putus-putus) dengan gaya cetak khusus (`@media print`).
- **Tiket tersimpan lokal** — `localStorage` (`myvie.bookings.v1`), tanpa akun dan tanpa basis data.
- **Draf data pemesan** — nama, nomor, email, dan metode pembayaran dipulihkan dari `sessionStorage` bila halaman dimuat ulang di tab yang sama.
- **Aksesibilitas & responsif** — skip link, landmark dan label ARIA, fokus terlihat, `prefers-reduced-motion`, serta tata letak seluler dengan bilah ringkasan lengket di bawah.
- **Halaman kesalahan ramah** — 404, halaman gangguan katalog, dan pemberitahuan pengaturan bila `TMDB_API_KEY` kosong/ditolak.
- **Footer TMDB** — atribusi dan pernyataan bahwa produk tidak didukung atau disertifikasi oleh TMDB.

---

## Halaman & rute

| Rute | Jenis | Keterangan |
| --- | --- | --- |
| `/` | Server (dinamis) + klien | Beranda: banner sorotan utama, kartu info & pemesanan, jadwal hari ini, segera tayang, banner BIOSKOP. |
| `/film/[id]` | Server (dinamis) | Detail film, trailer, pemilih tanggal/bioskop/jam. |
| `/cari?q=` | Server (dinamis) | Pencarian film TMDB; saat kosong menampilkan saran film sedang tayang. |
| `/pesan/[id]?bioskop=&tgl=&jam=&studio=` | Server (dinamis) + klien | Alur pemesanan dua langkah. Parameter jadwal divalidasi ulang di server. |
| `/tiket` | Server + klien | Daftar e-tiket dari `localStorage` browser. |
| `/tiket/[kode]?baru=1` | Server + klien | E-tiket individual; `baru=1` menampilkan banner keberhasilan. |
| `/icon.svg` | Statis | Favicon aplikasi. |

Komponen interaktif utama: `SiteHeader`, `CitySelect`, `HeroSpotlight`, `ShowtimePicker`, `BookingFlow`, `Trailer`, `TicketsList`, dan `TicketView`.

---

## Teknologi

| Lapisan | Pilihan |
| --- | --- |
| Framework | [Next.js 16.5.3](https://nextjs.org/) (App Router, React Server Components, Turbopack) |
| UI | React 19.3.1, TypeScript 5.9 (strict) |
| Gaya | Tailwind CSS v4 (`@tailwindcss/postcss`) dengan token desain di `app/globals.css` |
| Font | `next/font/google`: Barlow Condensed (display), Hanken Grotesk (UI), IBM Plex Mono (data) |
| Tema visual | Tema bioskop gelap yang diadaptasi dari arsip SINEKALA: obsidian, pendar merah, aksen merah/emas, kartu & pil membulat, grain film halus |
| QR | `qrcode.react` ^4.2.0 (`QRCodeSVG`) |
| Data film | TMDB API v3 (dipanggil dari server saja) |
| Hosting | Vercel |

Catatan implementasi:

- **Tidak memakai `next/image`.** Poster dan still TMDB dirender dengan `<img>` biasa beserta `srcSet` manual (`lib/images.ts`) untuk menghindari kuota optimasi gambar Vercel. Karena itu `images.remotePatterns` tidak diperlukan.
- **Tidak ada basis data, ORM, autentikasi, atau SDK pembayaran.**
- Semua halaman yang memanggil TMDB ditandai `export const dynamic = "force-dynamic"` agar build tidak bergantung pada koneksi/key TMDB dan jadwal mengikuti tanggal berjalan.
- Layout akar membaca cookie kota, sehingga rute dirender per permintaan.
- **Tema** berpusat di `app/globals.css`: token warna/radius/font di `@theme inline`, kelas komponen (header, hero, kartu film, pill tanggal/jam, denah kursi, e-tiket, footer), animasi kecil, `prefers-reduced-motion`, dan aturan cetak tiket terang. Latar memakai gradien radial merah tua `body` plus lapisan `.film-grain` halus; aksen emas dipakai untuk badge rating, harga, kursi terpilih, dan total.

---

## Struktur folder

```
.
├── app/
│   ├── layout.tsx              # Font, metadata, header/footer, skip link
│   ├── globals.css             # Token desain, komponen, denah kursi, tiket, print
│   ├── page.tsx                # Beranda
│   ├── loading.tsx             # Status memuat
│   ├── not-found.tsx           # Halaman 404
│   ├── error.tsx               # Error boundary klien
│   ├── icon.svg                # Favicon
│   ├── film/[id]/page.tsx      # Detail film + jadwal
│   ├── cari/page.tsx           # Pencarian film
│   ├── pesan/[id]/page.tsx     # Validasi jadwal + pemesanan
│   └── tiket/
│       ├── page.tsx            # Daftar tiket saya
│       └── [kode]/page.tsx     # E-tiket
├── components/
│   ├── site-header.tsx         # Navigasi pil utama (klien, menu seluler)
│   ├── site-footer.tsx         # Footer gelap ringkas + atribusi TMDB
│   ├── hero-spotlight.tsx      # Banner sorotan utama + kartu info/pemesanan (klien)
│   ├── city-select.tsx         # Pemilih kota berbentuk pil (cookie + refresh)
│   ├── search-form.tsx         # Form pencarian pil membulat
│   ├── showtime-picker.tsx     # Pil tanggal, kartu bioskop, chip jam
│   ├── booking-stepper.tsx     # Indikator tahap pemesanan
│   ├── booking-flow.tsx        # Denah kursi gelap, form pemesan, ringkasan pesanan
│   ├── tickets-list.tsx        # Daftar tiket (localStorage)
│   ├── ticket-view.tsx         # Tampilan e-tiket + QR + cetak
│   ├── poster.tsx              # Gambar poster dengan fallback
│   ├── trailer.tsx             # Trailer klik-untuk-putar (YouTube nocookie)
│   ├── tmdb-notice.tsx         # Pemberitahuan konfigurasi TMDB
│   └── icons.tsx               # Ikon SVG inline
├── lib/
│   ├── tmdb.ts                 # Klien TMDB sisi server + tipe data
│   ├── cinemas.ts              # Kota & 8 bioskop fiktif
│   ├── city-server.ts          # Membaca cookie kota di server
│   ├── schedule.ts             # Studio, harga, slot, hash jadwal
│   ├── seats.ts                # Denah kursi & okupansi deterministik
│   ├── bookings.ts             # Tipe Booking, validasi, kode, localStorage
│   ├── phone.ts                # Normalisasi & validasi nomor Indonesia
│   ├── format.ts               # Format tanggal/IDR/durasi, zona waktu Jakarta
│   └── images.ts               # URL & srcSet gambar TMDB
├── arsip/sinekala/             # Arsip situs lama (tidak dideploy)
├── .env.example                # Contoh environment variable
├── .vercelignore               # Mengecualikan arsip dari deploy
├── vercel.json                 # Menetapkan framework Next.js untuk Vercel
└── next.config.ts
```

---

## Menjalankan secara lokal

**Prasyarat:** Node.js 20.9 atau lebih baru (diuji dengan Node 24) dan npm.

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Siapkan environment variable:

   ```bash
   cp .env.example .env.local
   ```

   Lalu isi `TMDB_API_KEY` di `.env.local` (lihat bagian berikutnya).

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Buka <http://localhost:3000>.

4. Perintah lain:

   | Perintah | Fungsi |
   | --- | --- |
   | `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`). |
   | `npm run build` | Build produksi. |
   | `npm run start` | Menjalankan hasil build produksi. |

Tanpa `TMDB_API_KEY`, aplikasi tidak crash: halaman katalog menampilkan pemberitahuan pengaturan yang menjelaskan bahwa key belum diatur.

---

## Environment variable & keamanan

| Variabel | Wajib | Lingkup | Keterangan |
| --- | --- | --- | --- |
| `TMDB_API_KEY` | Ya | **Hanya server** | API key TMDB. Menerima **API Key v3** (32 karakter heksadesimal, dikirim sebagai `api_key`) atau **Read Access Token v4** (JWT `eyJ…`, dikirim sebagai `Authorization: Bearer`). |

Cara mendapatkan key: buat akun di [themoviedb.org](https://www.themoviedb.org/), lalu buka **Settings → API**. Key v3 ada di bagian *API Key*, sedangkan Read Access Token v4 ada di bagian *API Read Access Token*.

Aturan keamanan:

- **Jangan pernah memakai prefix `NEXT_PUBLIC_`** untuk `TMDB_API_KEY`. Variabel lain tanpa prefix itu tidak dikirim ke bundle browser; klien TMDB hanya diimpor oleh Server Components dan modul server (`lib/tmdb.ts`).
- `.env.local` dan `.env*.local` sudah masuk `.gitignore`. Hanya `.env.example` (tanpa nilai) yang di-commit.
- Jangan menempelkan key ke kode, tangkapan layar, issue, atau log. Bila key pernah terekspos di sisi klien (lihat [Arsip SINEKALA](#arsip-sinekala)), **rotasi/daftarkan ulang key** di dashboard TMDB.
- Kode booking dan QR bukan autentikasi; siapa pun yang tahu kode dan membuka browser yang sama dapat melihat tiket. Jangan gunakan untuk data nyata.
- Halaman e-tiket diberi `robots: noindex, nofollow`.

---

## Data simulasi

### Bioskop

Delapan bioskop **fiktif** (tidak berafiliasi dengan jaringan bioskop mana pun):

| Kota | Bioskop |
| --- | --- |
| Jakarta | MyVie Kemang, MyVie Menteng |
| Bandung | MyVie Braga, MyVie Dago |
| Surabaya | MyVie Darmo, MyVie Embong |
| Yogyakarta | MyVie Prawirotaman, MyVie Kaliurang |

Kota dipilih lewat header (desktop) atau menu seluler dan disimpan di cookie `myvie_city` (default: Jakarta).

### Studio, harga, dan jadwal

| Studio | Format | Harga per kursi | Slot dasar |
| --- | --- | --- | --- |
| Studio 1 | Reguler 2D | Rp45.000 | 11:00, 13:40, 16:20, 19:00, 21:35 |
| Studio 2 | Reguler 2D | Rp45.000 | 11:45, 14:15, 16:50, 19:30 |
| Studio 3 | Premiere 2D | Rp70.000 | 12:30, 15:15, 18:00, 20:45 |
| Studio 4 | Premiere 2D | Rp70.000 | 11:15, 13:55, 16:35, 19:15, 22:00 |

- Setiap slot digeser 0, 10, 20, atau 30 menit secara **deterministik** dari hash `filmId|bioskopId|tanggal|studioId`. Jadwal konsisten untuk kombinasi yang sama dan berbeda antarfilm/bioskop/hari.
- Jendela pemesanan: **5 hari** mulai hari ini menurut `Asia/Jakarta` (`BOOKING_WINDOW_DAYS`).
- Jadwal yang jam tayangnya sudah lewat pada hari ini disembunyikan dan ditolak oleh validasi server.

### Kursi

- 8 baris (`A`–`H`) × 10 kursi per baris, dibagi blok 3-4-3 dengan lorong di antara blok.
- Okupansi awal disimulasikan dengan hash FNV-1a 32-bit dari `scheduleKey|kursi`; kursi terisi bila `hash % 100 < 22` (sekitar 22%).
- Kursi yang sudah dipesan lewat browser yang sama (tercatat di `localStorage`) ditambahkan sebagai terisi.

### Pembayaran dan kode booking

- Metode: **QRIS**, **Virtual Account**, dan **Kartu Debit/Kredit** — semuanya tiruan; tidak ada permintaan data kartu dan tidak ada transaksi uang.
- Kode booking: `MV-` diikuti 6 karakter acak dari alfabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (tanpa karakter mirip seperti `I`, `O`, `0`, `1`), dibangkitkan dengan `crypto.getRandomValues`.
- Tiket disimpan di `localStorage` dengan kunci `myvie.bookings.v1`; draf formulir di `sessionStorage` dengan kunci `myvie.draft.<scheduleKey>`.

---

## Aturan bisnis & validasi

- **Jadwal** divalidasi di server pada `/pesan/[id]`: film harus ada di daftar `now_playing`, bioskop valid, tanggal berada dalam 5 hari ke depan, kombinasi jam/studio cocok dengan jadwal tergenerasi, dan belum lewat. Bila gagal, pengguna diarahkan memilih jadwal lain.
- **Kursi** yang dipilih harus tersedia dan maksimal 6 per transaksi (`MAX_SEATS_PER_BOOKING`).
- **Nama lengkap:** wajib, 2–80 karakter, mengandung huruf; spasi berlebih dirapikan.
- **Nomor WhatsApp:** wajib; format Indonesia (`08…`, `+62…`, `62…`) dinormalisasi ke `08…` dan divalidasi panjangnya (lihat `lib/phone.ts`).
- **Email:** opsional; bila diisi harus berformat valid. Prototipe tidak mengirim email.
- **Harga** dihitung ulang di klien dari harga studio × jumlah kursi; total disimpan bersama tiket.
- Tanggal dan jam ditampilkan dalam bahasa Indonesia dengan zona waktu `Asia/Jakarta`.

---

## Deploy ke Vercel

Repositori sudah terhubung ke Vercel dengan root directory proyek ini. Untuk men-deploy ulang dari komputer lain:

### Opsi A — Dashboard Vercel

1. Buka proyek **MyVie** di [vercel.com](https://vercel.com/), lalu **Settings → Environment Variables**.
2. Tambahkan `TMDB_API_KEY` untuk environment **Production**, **Preview**, dan **Development**. Jangan centang opsi yang mengekspos variabel ke browser.
3. Deploy ulang (push ke `main` otomatis memicu deployment Production). Untuk Preview, `TMDB_API_KEY` juga perlu tersedia di environment Preview.

### Opsi B — Vercel CLI

```bash
npx vercel login          # sekali saja
npx vercel link           # hubungkan folder ini ke proyek MyVie
npx vercel env add TMDB_API_KEY production
npx vercel env add TMDB_API_KEY preview
npx vercel env add TMDB_API_KEY development
npx vercel --prod
```

Catatan:

- `vercel.json` menetapkan `"framework": "nextjs"`. Ini diperlukan karena proyek Vercel lama dibuat sebagai situs statis (`index.html`) sehingga preset-nya masih "Other" dan mengharapkan folder output `public`. Dengan `vercel.json`, build Next.js memakai builder Next.js yang benar tanpa perlu mengubah pengaturan proyek secara manual. (Jangan menambahkan `outputDirectory` untuk proyek Next.js.)
- `.vercelignore` mengecualikan folder `arsip/` sehingga arsip SINEKALA tidak ikut terunggah.
- Build tidak memanggil TMDB, jadi build tetap berhasil meski key belum diatur; halaman akan menampilkan pemberitahuan pengaturan sampai key diisi.
- Setelah mengganti nilai environment variable di Vercel, lakukan redeploy agar nilai baru berlaku.

---

## Batasan prototipe

Batasan berikut disengaja karena ruang lingkup tugas tidak mencakup backend penuh:

1. **Tanpa akun, login, atau basis data.** Tidak ada pengguna, sesi, atau sinkronisasi.
2. **Tiket hanya tersimpan di browser perangkat yang dipakai memesan** (`localStorage`). Tiket tidak muncul di perangkat/browser lain, tidak bisa dipulihkan lewat email/nomor, dan hilang bila data situs/browser dihapus atau mode privat/incognito ditutup.
3. **QR mengarah ke halaman tiket di perangkat yang sama.** Kode QR berisi URL `/tiket/<kode>`; URL itu hanya bisa dibuka bila data tiket ada di browser tersebut.
4. **Kursi tidak dibagi antar-pengguna.** Kursi yang dipesan orang lain di perangkat lain tidak terkunci dan tidak terlihat; okupansi hanyalah simulasi deterministik + tiket lokal.
5. **Jadwal, bioskop, harga, studio, dan kursi adalah fiktif/simulasi.** Hanya katalog film, metadata, dan gambar yang berasal dari data nyata TMDB.
6. **Pembayaran sepenuhnya tiruan.** Tidak ada integrasi QRIS, Virtual Account, kartu, atau webhook pembayaran; metode hanya dipilih dan disimpan sebagai label.
7. **Tidak ada pengiriman email/WhatsApp.** Email hanya disimpan di data tiket lokal.
8. **Data di `localStorage` dapat diubah pengguna** dan tidak boleh dianggap bukti pembayaran sah.
9. **Katalog bergantung pada TMDB dan koneksi internet.** Bila TMDB gagal diakses, halaman menampilkan error boundary; gambar poster/still dimuat langsung dari `image.tmdb.org` (situs pihak ketiga dapat memblokir atau membatasi hotlink).
10. **Trailer** dimuat dari YouTube setelah pengguna menekan tombol putar; ketersediaan video tergantung TMDB/YouTube.
11. **Zona waktu tunggal** (`Asia/Jakarta`); tanggal rilis dan jadwal mengikuti WIB.

---

## Atribusi TMDB

Proyek ini menggunakan API TMDB, tetapi tidak didukung atau disertifikasi oleh TMDB.

> This product uses the TMDB API but is not endorsed or certified by TMDB.

- Data film, poster, still, dan video berasal dari [The Movie Database (TMDB)](https://www.themoviedb.org/).
- Ikon antarmuka digambar sendiri sebagai komponen SVG inline.
- Logo TMDB tidak dipakai; atribusi tercantum di footer setiap halaman serta di README ini sesuai ketentuan TMDB.

---

## Arsip SINEKALA

Situs SINEKALA versi sebelumnya (`index.html` dan `script.js` dengan data film hardcoded) dipindahkan ke [`arsip/sinekala/`](arsip/sinekala/) agar riwayatnya tetap ada di repositori. Folder tersebut tidak dipakai oleh aplikasi MyVie dan dikecualikan dari deployment melalui `.vercelignore`.

> **Penting:** skrip SINEKALA lama memuat API key TMDB secara langsung di sisi klien. Anggap key tersebut sudah bocor: **rotasi/ganti key di dashboard TMDB** sebelum memakai aplikasi ini di lingkungan publik, dan jangan menyalin nilai dari folder arsip ke kode baru. File arsip juga tidak boleh dijadikan sumber konfigurasi.

---

## Lisensi & catatan akademik

Dibuat untuk keperluan tugas mata kuliah **Rekayasa Perangkat Lunak (RPL)**. Kode aplikasi disediakan sebagaimana adanya untuk pembelajaran; tidak ada lisensi sumber terbuka formal yang diberikan. Data dan gambar film tetap milik TMDB dan pemegang hak masing-masing.
