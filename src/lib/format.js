const formatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

// Harga di API itu dolar. Biar kerasa lokal, kita tampilkan dalam rupiah
// pakai kurs kira-kira, cukup buat demo.
const usdToIdr = 16000

export function rupiah(value) {
  return formatter.format(Math.round(Number(value || 0) * usdToIdr))
}

export function shortTitle(text, max = 48) {
  if (!text) return ''
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
