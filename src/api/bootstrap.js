// Data produk diambil sekali saat app dibuka. Hasilnya dipakai dua tempat:
// konten awal di index.html dan halaman Semua Produk. Dengan begitu foto
// produk pertama sudah mulai diunduh sebelum React selesai dimuat.

let productPromise = null

export function preloadProducts() {
  if (!productPromise) {
    productPromise = import('./products').then((mod) => mod.listProducts())
  }
  return productPromise
}
