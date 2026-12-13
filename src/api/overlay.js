import { request } from './client'

// Fake Store API itu read-only. Endpoint POST/PUT/DELETE-nya membalas sukses
// tapi datanya tidak benar-benar disimpan di server.
// Jadi perubahan (tambah / ubah / hapus) kita catat di localStorage di atas
// data asli dari API, biar hasil CRUD-nya kelihatan dan tetap awet setelah reload.

const prefix = 'marketplace.overlay.'

const endpoints = {
  product: { base: '/products', idKey: 'id' },
  user: { base: '/users', idKey: 'id' },
}

function readEntries(kind) {
  try {
    const raw = JSON.parse(localStorage.getItem(prefix + kind) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function saveEntries(kind, entries) {
  try {
    localStorage.setItem(prefix + kind, JSON.stringify(entries))
  } catch {
    throw new Error('Gak bisa nyimpen perubahan, penyimpanan browser penuh.')
  }
}

function methodOf(action) {
  if (action === 'create') return 'POST'
  if (action === 'update') return 'PUT'
  return 'DELETE'
}

function makeId() {
  return 900000 + Math.floor(Math.random() * 99999)
}

function applyEntry(list, entry) {
  const { idKey } = endpoints[entry.kind]
  if (entry.action === 'create') {
    return [{ ...entry.record, [idKey]: entry.id, __new: true }, ...list]
  }
  if (entry.action === 'update') {
    return list.map((item) =>
      Number(item[idKey]) === Number(entry.id) ? { ...item, ...entry.record } : item,
    )
  }
  if (entry.action === 'delete') {
    return list.filter((item) => Number(item[idKey]) !== Number(entry.id))
  }
  return list
}

// Kirim perubahan ke server terlebih dahulu. Jika gagal, overlay tidak disentuh
// supaya tampilan tidak berubah padahal server tidak mencatat apa pun.
export async function queueWrite(kind, { action, id, record }) {
  const { base } = endpoints[kind]
  const entryId = action === 'create' ? (record.id ?? makeId()) : Number(id)

  const response = await request(action === 'create' ? base : `${base}/${entryId}`, {
    method: methodOf(action),
    body: record,
  })

  // DELETE biasanya balas objek barang yang dihapus. Simpan dulu, siapa tahu mau dipulihkan.
  const entry = { kind, action, id: entryId, record, snapshot: action === 'delete' ? response : undefined }
  saveEntries(kind, [...readEntries(kind), entry])
  return { id: entryId, remote: response }
}

// Data buatan sendiri (tidak ada di server), dipakai untuk detail dan
// supaya tidak ikut "diterapkan dua kali" ke daftar.
export function localCreated(kind) {
  const { idKey } = endpoints[kind]
  return readEntries(kind)
    .filter((entry) => entry.action === 'create')
    .map((entry) => ({ ...entry.record, [idKey]: entry.id, __new: true }))
}

// Terapkan overlay (ubah + hapus) ke daftar dari server.
export function applyEntries(list, kind) {
  return readEntries(kind)
    .filter((entry) => entry.action !== 'create')
    .reduce((acc, entry) => applyEntry(acc, entry), list)
}
