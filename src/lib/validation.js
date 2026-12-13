// Validasi dasar form. Tiap fungsi balikin objek { field: pesanError }.
// Kosong berarti lolos.

const isBlank = (v) => !v || !String(v).trim()

export function validateLogin({ username, password }) {
  const errors = {}
  // Mode tamu (belum login) tidak memakai form ini, jadi cukup validasi akun.
  if (isBlank(username) && isBlank(password)) return errors

  if (isBlank(username)) errors.username = 'Username wajib diisi untuk masuk sebagai User.'
  if (isBlank(password)) errors.password = 'Password wajib diisi.'
  if (!isBlank(password) && password.length < 4) {
    errors.password = 'Password minimal 4 karakter.'
  }
  return errors
}

export function validateUserForm({ fullName, email, username, password, phone }, { isEdit = false } = {}) {
  const errors = {}

  if (isBlank(fullName)) errors.fullName = 'Nama lengkap wajib diisi.'
  else if (fullName.trim().length < 3) errors.fullName = 'Nama lengkap minimal 3 huruf.'

  if (isBlank(email)) errors.email = 'Email wajib diisi.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Format email belum benar.'

  if (isBlank(username)) errors.username = 'Username wajib diisi.'
  else if (!/^[a-zA-Z0-9._-]{3,20}$/.test(username.trim())) {
    errors.username = 'Username 3-20 karakter, boleh huruf, angka, titik, minus, garis bawah.'
  }

  if (!isEdit && isBlank(password)) errors.password = 'Password wajib diisi.'
  else if (!isBlank(password) && password.length < 4) {
    errors.password = 'Password minimal 4 karakter.'
  }

  if (!isBlank(phone) && !/^[0-9()+\-\s]{7,25}$/.test(phone.trim())) {
    errors.phone = 'Nomor telepon cuma boleh angka dan simbol + - ( ).'
  }

  return errors
}

export function validateProductForm({ title, price, category, description, image }) {
  const errors = {}

  if (isBlank(title)) errors.title = 'Nama produk wajib diisi.'
  else if (title.trim().length < 3) errors.title = 'Nama produk minimal 3 huruf.'

  if (isBlank(price)) errors.price = 'Harga wajib diisi.'
  else if (Number(price) <= 0) errors.price = 'Harga harus lebih dari 0.'

  if (isBlank(category)) errors.category = 'Kategori wajib dipilih.'

  if (isBlank(description)) errors.description = 'Deskripsi wajib diisi.'
  else if (description.trim().length < 10) errors.description = 'Deskripsi minimal 10 karakter.'

  if (isBlank(image)) errors.image = 'URL gambar wajib diisi.'
  else if (!/^https?:\/\/.+/i.test(image.trim())) errors.image = 'URL gambar harus diawali http:// atau https://.'

  return errors
}

export const hasErrors = (errors) => Object.keys(errors).length > 0


export function validateRegister({ fullName, email, username, password, confirmPassword, phone }) {
  const base = validateUserForm({ fullName, email, username, password, phone })
  const errors = { ...base }

  if (isBlank(confirmPassword)) errors.confirmPassword = 'Konfirmasi password wajib diisi.'
  else if (confirmPassword !== password) errors.confirmPassword = 'Konfirmasi password tidak sama.'

  return errors
}
