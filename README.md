# The Tamvans.id

Link : [https://the-tamvans.vercel.app/](https://the-tamvans.vercel.app/)

Marketplace sederhana untuk latihan React. Data produk dan akun diambil dari
[Fake Store API](https://fakestoreapi.com), dengan React Router, halaman 404,
serta tema terang/gelap.

## Menjalankan

bash
npm install
cp .env.example .env   # lalu sesuaikan kalau perlu
npm run dev


## Environment

| Variabel           | Isi                                             |
| VITE_API_BASE_URL| Alamat API, contoh https://fakestoreapi.com   |

Hanya variabel berawalan VITE_ yang terbaca di browser. File .env tidak ikut
komit; contohnya ada di .env.example.

## Akun

Login memakai satu halaman dengan pilihan peran:

- Pembeli: masuk untuk melihat produk dan berbelanja.
- Penjual: masuk untuk mengelola produk dan data akun (CRUD).

Peran ditentukan saat masuk. Tombol Daftar di header membuat akun Pembeli
atau Penjual baru; akun hasil daftar disimpan di browser (localStorage), karena
Fake Store API menerima akun baru tapi tidak mengizinkannya login.

### Akun Penjual 

| Username    | Password    | Nama             |
| ----------- | ----------- | ---------------- |
| `mor_2314`  | `83r5^_`    | David Morrison   |
| `kevinryan` | `kev02937@` | Kevin Ryan       |
| `johnd`     | `m38rmF$`   | John Doe         |

Ketiganya sudah dicoba dan berhasil login lewat API.

### Akun Pembeli

Fake Store API tidak menyediakan akun yang khusus untuk berbelanja, jadi akun
Pembeli dibuat lewat tombol **Daftar** (pilih peran *Pembeli*). Contoh:

| Username     | Password    | Peran   |
| ------------ | ----------- | ------- |
| `dewi_buyer` | `rahasia12` | Pembeli |

Akun ini tersimpan lokal, jadi hanya ada di browser yang dipakai untuk daftar.
Kalau sudah login, akun tersebut langsung bisa berbelanja. Gunakan username
lain bila ingin mencoba dari perangkat atau browser baru.

## Struktur singkat


src/
  api/         client fetch, produk, akun, pembungkus CRUD
  auth/        AuthContext, useAuth, ProtectedRoute, daftar role
  components/  layout, LoadingButton, field, modal, toast, toggle tema
  hooks/       useAsync, form, tema, pesan login
  lib/         validasi, format rupiah, judul halaman, tema
  pages/       halaman per rute

## Catatan masalah

- **Produk kosong di Vercel.** Build di Vercel tidak punya file `.env`, jadi
  `VITE_API_BASE_URL` kosong dan permintaan jatuh ke `/api` milik domain
  Vercel sendiri. Perbaikannya: URL API ditetapkan di `.env.production` dan
  variabelnya juga diisi di pengaturan Environment Variables Vercel.
- **Membuka `/produk` di Vercel dapat 404.** React Router memakai history
  mode, jadi server harus mengembalikan `index.html` untuk semua rute.
  Sudah ditangani lewat rewrite di `vercel.json`.
