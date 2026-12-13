export const ROLES = {
  buyer: {
    key: 'buyer',
    label: 'Pembeli',
    hint: 'Akun pembeli. Bisa melihat produk dan berbelanja.',
  },
  seller: {
    key: 'seller',
    label: 'Penjual',
    hint: 'Akun toko. Bisa mengelola produk dan data akun.',
  },
}

// Akun contoh di Fake Store API diperlakukan sebagai penjual.
const sellerUsernames = ['mor_2314', 'kevinryan', 'johnd']

export function roleFromUsername(username) {
  const name = String(username ?? '').toLowerCase()
  return sellerUsernames.includes(name) ? 'seller' : 'buyer'
}

export function displayName(session) {
  if (!session) return ''
  const user = session.user ?? {}
  const full = user.fullName || user.name?.firstname
  return full || session.username || 'Pengguna'
}
