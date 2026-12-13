// Akun hasil registrasi di toko ini.
// Fake Store API menerima POST /users, tapi akun buatan di sana tidak bisa
// dipakai login. Karena itu pendaftaran kita catat lokal dan dipakai oleh
// proses login, tanpa mengubah data contoh dari API.

const storageKey = 'marketplace.accounts'

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function save(list) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(list))
  } catch {
    throw new Error('Pendaftaran gagal disimpan. Penyimpanan browser mungkin penuh.')
  }
}

const sameUser = (a, b) => String(a).toLowerCase() === String(b).toLowerCase()

export function findAccount(username) {
  return read().find((acc) => sameUser(acc.username, username)) ?? null
}

export function usernameTaken(username) {
  return Boolean(findAccount(username))
}

export function createAccount(form) {
  if (usernameTaken(form.username)) {
    throw new Error('Username sudah dipakai. Silakan pilih username lain.')
  }

  const [firstname, ...rest] = form.fullName.trim().split(/\s+/)
  const account = {
    id: `local-${Date.now()}`,
    username: form.username.trim(),
    password: form.password,
    email: form.email.trim(),
    phone: form.phone?.trim() || '',
    name: { firstname, lastname: rest.join(' ') },
    role: form.role === 'seller' ? 'seller' : 'buyer',
    local: true,
  }

  save([...read(), account])
  return account
}

export function checkPassword(account, password) {
  return account.password === password
}
