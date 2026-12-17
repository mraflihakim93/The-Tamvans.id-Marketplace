import { request, setToken } from './client'
import { checkPassword, createAccount, findAccount } from './accounts'
import { roleFromUsername } from '../auth/roles'

const roleMismatch = (message) => Object.assign(new Error(message), { status: 403 })

// Dalam satu pintu login, pengguna memilih peran saat masuk:
// "Pembeli" untuk berbelanja, "Penjual" untuk mengelola toko.
// Akun diperiksa dulu, baru perannya dicocokkan dengan pilihan.
export async function login({ username, password, role }) {
  const name = username.trim()

  // Akun hasil registrasi di toko ini dicek duluan.
  const local = findAccount(name)
  if (local) {
    if (!checkPassword(local, password)) {
      throw Object.assign(new Error('Username atau password salah.'), { status: 401 })
    }

    const actualRole = local.role ?? roleFromUsername(local.username)
    if (actualRole !== role) {
      throw roleMismatch(
        role === 'seller'
          ? 'Akun ini terdaftar sebagai Pembeli. Masuk sebagai Pembeli, atau daftar sebagai Penjual.'
          : 'Akun ini terdaftar sebagai Penjual. Masuk sebagai Penjual untuk mengelola toko.',
      )
    }

    return { token: null, role: actualRole, user: local }
  }

  const data = await request('/auth/login', {
    method: 'POST',
    body: { username: name, password },
  })

  if (!data?.token) {
    throw new Error('Login gagal, token tidak diterima dari server.')
  }

  const actualRole = roleFromUsername(name)
  if (actualRole !== role) {
    throw roleMismatch(
      'Akun contoh ini terdaftar sebagai Penjual. Pilih peran Penjual untuk masuk.',
    )
  }

  setToken(data.token)

  let user = { username: name }
  try {
    const users = await request('/users')
    const match = users.find(
      (item) => String(item.username).toLowerCase() === name.toLowerCase(),
    )
    if (match) user = match
  } catch {
    // profil opsional; kalau gagal, login tetap dilanjutkan
  }

  return { token: data.token, role: actualRole, user }
}

export function logout() {
  setToken(null)
}

// Pendaftaran akun baru disimpan lokal supaya langsung bisa dipakai login.
export function register(form) {
  const account = createAccount(form)
  return { token: null, role: account.role, user: account }
}
