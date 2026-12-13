const baseUrl = import.meta.env.VITE_API_BASE_URL

if (!baseUrl) {
  console.warn(
    '[api] VITE_API_BASE_URL belum diisi. Salin .env.example jadi .env lalu sesuaikan alamatnya.',
  )
}

const apiOrigin = baseUrl ? baseUrl.replace(/\/+$/, '') : '/api'
const tokenKey = 'marketplace.token'

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export function getToken() {
  try {
    return localStorage.getItem(tokenKey)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(tokenKey, token)
    else localStorage.removeItem(tokenKey)
  } catch {
    // mode private / storage penuh, token cuma berlaku di memori sesi ini
  }
}

export async function request(path, { method = 'GET', body, timeout = 15000 } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  const token = getToken()

  let response
  try {
    response = await fetch(`${apiOrigin}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('Server terlalu lama merespons. Silakan coba lagi.', 0)
    }
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.', 0)
  } finally {
    clearTimeout(timer)
  }

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      `Permintaan gagal (${response.status}).`
    throw new ApiError(message, response.status, data)
  }

  return data
}
