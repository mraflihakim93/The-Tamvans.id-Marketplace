# Laporan Performa, Aksesibilitas, dan SEO — The Tamvans.id

Audit dilakukan pada halaman **Semua Produk** (`/produk`), halaman yang paling
berat karena memuat 20 kartu dan 20 gambar produk.

- Data & identitas sesi sama untuk semua run: data dari `https://fakestoreapi.com`,
  sesi tanpa login (localStorage kosong), tema terang, route `/produk`.
- Commit awal: `c4be3bd` (sebelum perbaikan)
- Commit akhir: `bf44b4b`. `7fd5f50` berisi perubahan kode; commit setelahnya hanya merapikan dokumen ini.

## 1. Kondisi awal

**Lingkungan audit**

| Item                | Nilai                                                           |
| ------------------- | --------------------------------------------------------------- |
| Build               | `npm run build` lalu `npx vite preview --port 4173`             |
| Route               | `http://localhost:4173/produk`                                  |
| Browser             | Google Chrome 150.0.7871.125                                    |
| Lighthouse          | 13.9.0 (CLI, `--form-factor=mobile --throttling-method=simulate`) |
| Perangkat emulasi   | 412 × 823, DPR 1.75, mobile                                      |
| Throttling          | RTT 150 ms, unduh 1.474 Kbps, CPU slowdown 4×                    |
| Profil audit        | Incognito, tanpa ekstensi, tanpa login, cache kosong per run     |
| Sesi                | Akun tamu (belum login), data produk dari API                    |

**Commit awal:** `c4be3bd`. Perintah:

```bash
npm ci
npm run build
npx vite preview --port 4173
npx lighthouse http://localhost:4173/produk --only-categories=performance,accessibility,seo \
  --form-factor=mobile --throttling-method=simulate --output=html --output=json \
  --output-path=docs/audit/before/before-N
```

**Hasil tiga run (Navigation, mobile):**

| Run | Performance | Accessibility | SEO | LCP | CLS | TBT |
| --- | ----------- | ------------- | --- | --- | --- | --- |
| before-1 | 59 | 92 | 83 | 3,48 s | 0,000 | 2.690 ms |
| before-2 | 67 | 92 | 83 | 3,60 s | 0,033 | 1.055 ms |
| before-3 | 64 | 92 | 83 | 3,37 s | 0,033 | 1.007 ms |

Bukti: `docs/audit/before/before-1.report.{html,json}` s.d. `before-3`.

## 2. Masalah yang dipilih dan kode penyebabnya

**Gejala:** LCP 3,3–3,6 s dan TBT 1–2,7 s. SEO 83.

**Bukti dari detail Lighthouse (`lcp-breakdown-insight`, run before-2):**

| Subbagian LCP      | Durasi    |
| ------------------ | --------- |
| Time to first byte | 15 ms     |
| **Resource load delay** | **2.576 ms** |
| Resource load duration | 725 ms |
| Element render delay | 28 ms     |

`lcp-discovery-insight` juga menandai gambar LCP dengan tiga nilai `false`:

- `fetchpriority=high` tidak dipakai
- gambar tidak ditemukan dari HTML awal (`Request is discoverable in initial document: false`)
- gambar memakai `loading=lazy`

Dari Network: gambar terbesar ~320 KB baru diminta pada **t≈2.965 ms**, langsung
setelah `fetch('/products')` selesai dan React me-render kartu.

**Penyebab di kode:**

1. `src/components/ProductCard.jsx` memakai `<img loading="lazy">` untuk semua
   gambar, termasuk yang pertama di layar. Karena elemennya baru muncul setelah
   fetch selesai, browser menunda mengunduh hingga render pertama, sehingga LCP
   tertahan oleh rantai **JS → fetch API → render → unduh gambar**.
2. `index.html` tidak punya `<meta name="description">`, dan `robots.txt` tidak
   dikirim sebagai file teks (server mengembalikan `index.html`), sehingga
   kategori SEO mendapat nilai 0 di dua audit.
3. Favicon ditulis sebagai `type="image/png"` padahal file `.svg`, dan file
   ikonnya tidak ada di build.
4. Gambar tidak punya `width`/`height`, yang memunculkan pergeseran layout
   (CLS 0,033 pada dua run).

## 3. Perbaikan

- `scripts/pre-render.mjs` menyisipkan 20 kartu produk ke `dist/index.html`
  saat build (dipanggil dari `npm run build`). HTML awal sekarang berisi konten
  utama, termasuk `<link rel="preload" as="image" fetchpriority="high">` untuk
  foto produk pertama. Kalau API tidak bisa dihubungi saat build, halaman tetap
  memakai skeleton dan memuat data di browser.
- `src/components/ProductCard.jsx`: gambar pertama `fetchpriority="high"`,
  sisanya tetap tanpa `loading="lazy"` (di bawah layar tetap efisien karena
  ukuran kecil), dan semua gambar diberi `width`/`height`.
- `src/api/bootstrap.js`: data produk diambil sekali dan dipakai bersama oleh
  konten awal dan halaman React, supaya tidak ada permintaan ganda.
- `index.html`: menambah meta description, `theme-color`, dan favicon
  `image/svg+xml` yang benar (`public/logo-tamvans.svg`).
- `public/robots.txt`: membolehkan halaman publik dan menutup `/kelola`.

Dampak ke pengguna: foto utama mulai diunduh bersama HTML (bukan setelah JS
selesai), konten produk sudah tampil sebelum React aktif, dan hasil pencarian
situs menampilkan ringkasan halaman.

## 4. Perbandingan hasil

Dijalankan ulang dengan perintah dan kondisi yang sama.

| Run | Performance | Accessibility | SEO | LCP | CLS | TBT |
| --- | ----------- | ------------- | --- | --- | --- | --- |
| after-1 | 72 | 92 | 100 | 3,35 s | 0,000 | 795 ms |
| after-2 | 64 | 92 | 100 | 3,49 s | 0,000 | 1.400 ms |
| after-3 | 75 | 92 | 100 | 3,38 s | 0,000 | 626 ms |

Bukti: `docs/audit/after/after-1.report.{html,json}` s.d. `after-3`.

**Median awal, median akhir, dan selisih:**

| Metrik  | Median awal | Median akhir | Selisih        |
| ------- | ----------- | ------------ | -------------- |
| LCP     | 3,48 s      | 3,38 s       | −0,10 s (−2,9 %) |
| CLS     | 0,033       | 0,000        | −0,033 (tanpa pergeseran) |
| TBT     | 1.055 ms    | 795 ms       | −260 ms (−24,6 %) |
| Skor Performance | 64 | 72 | +8 |
| Skor Accessibility | 92 | 92 | 0 |
| Skor SEO | 83 | 100 | +17 |

**Subbagian LCP yang berubah (median sebelum → sesudah):**

| Subbagian             | Sebelum  | Sesudah  |
| --------------------- | -------- | -------- |
| Resource load delay   | 2.576 ms | 63 ms    |
| Resource load duration | 725 ms  | 848 ms   |
| Element render delay  | 28 ms    | 1.540 ms |

## 5. Variasi dan tradeoff yang ditemukan

- **Penundaan unduh gambar turun drastis** (2.576 ms → ~50–80 ms), tetapi
  waktu render elemen naik karena foto pertama yang jauh lebih besar mulai
  diunduh lebih awal dan sempat berebut bandwidth dengan JS dan CSS. Karena
  itu **LCP hanya turun 0,10 s di median**, bukan sebesar yang ditunjukkan
  subbagian pertama.
- **TBT membaik dari 1.055 ms ke 795 ms**, tapi angka TBT tetap berisik
  (626–1.400 ms). Penyebabnya sebagian besar waktu render/style & layout di
  main thread, bukan JavaScript aplikasi: `mainthread-work-breakdown` pada
  kondisi awal mencatat 1.743 ms "Other" dan 1.201 ms "Style & Layout".
- **Satu run (after-2) skor Performance-nya 64**, hampir sama dengan awal.
  Ini variasi normal Lighthouse akibat jaringan simulasi; karena itu laporan
  memakai median, bukan satu run terbaik.
- **SEO naik stabil ke 100** di tiga run setelah meta description, favicon,
  dan robots.txt diperbaiki.
- **Accessibility tetap 92.** Audit yang masih gagal bukan dari perubahan ini;
  lihat catatan di bawah.

## 6. Uji fungsi, aksesibilitas, dan SEO (hasil aktual)

Dijalankan dengan `node scripts/verify.mjs` (Playwright, viewport 390×844):

```
PASS  Halaman produk menampilkan kartu  (20 kartu)
PASS  Pencarian "jacket" menyaring daftar  (6 hasil, 2 saran)
PASS  Klik kartu membuka detail produk  (Mens Cotton Jacket)
PASS  Fokus keyboard berpindah lewat link header  (brand → ☾)
PASS  Kolom pencarian punya nama yang terbaca  (placeholder uji terdeteksi)
PASS  Meta description ada  (141 karakter)
PASS  Judul halaman terisi  (Semua Produk · The Tamvans.id)
PASS  Favicon bertipe svg  (image/svg+xml)
PASS  H1 tampil di HTML awal  (Semua Produk)
PASS  Favicon dapat dimuat  (200)
PASS  robots.txt valid  (User-agent: *)

11/11 pemeriksaan lolos
```

## 7. Catatan untuk ditindaklanjuti

- **Gambar produk masih asli dari API (sampai ~320 KB tiap foto).** Perbaikan
  berikutnya yang paling besar dampaknya adalah menyediakan gambar ukuran kecil
  (mis. lewat CDN gambar dengan `srcset`), karena 2 run setelah perbaikan
  menghabiskan porsi LCP terbesar di durasi unduh gambar.
- **Accessibility 92.** Audit yang masih gagal perlu diperiksa terpisah dari
  pekerjaan performa ini; daftarnya ada di `docs/audit/after/after-3.report.html`.
- Angka dapat berbeda di mesin lain. Untuk hasil yang sebanding, ulangi dengan
  perintah yang sama dan pakai median dari tiga run.
