import { request } from './client'
import { applyEntries, localCreated, queueWrite } from './overlay'

const path = '/users'

export function normalizeUser(raw) {
  const name = raw?.name
  const fullName =
    typeof name === 'string'
      ? name
      : [name?.firstname, name?.lastname].filter(Boolean).join(' ')

  return {
    ...raw,
    roleLabel: raw?.role === 'seller' ? 'Penjual' : raw?.role === 'buyer' ? 'Pembeli' : null,
    fullName: fullName || raw?.username || '-',
    initial: (fullName || raw?.username || '?').trim().charAt(0).toUpperCase(),
  }
}

export async function listUsers() {
  const remote = await request(path)
  const merged = [...localCreated('user'), ...remote]
  return applyEntries(merged, 'user').map(normalizeUser)
}

export async function getUser(id) {
  const numericId = Number(id)
  const local = localCreated('user').find((u) => Number(u.id) === numericId)
  if (local) return normalizeUser(local)

  return normalizeUser(await request(`${path}/${id}`))
}

function toRecord(form) {
  const [firstname, ...rest] = form.fullName.trim().split(/\s+/)
  return {
    email: form.email.trim(),
    username: form.username.trim(),
    password: form.password,
    name: { firstname, lastname: rest.join(' ') },
    phone: form.phone.trim(),
    ...(form.role ? { role: form.role } : {}),
    ...(form.address?.city ? { address: { ...form.address, city: form.address.city.trim() } } : {}),
  }
}

export function createUser(form) {
  return queueWrite('user', { action: 'create', record: toRecord(form) })
}

export function updateUser(id, form) {
  return queueWrite('user', { action: 'update', id, record: toRecord(form) })
}

export function deleteUser(id) {
  return queueWrite('user', { action: 'delete', id })
}
