import { request } from './client'
import { applyEntries, localCreated, queueWrite } from './overlay'

const path = '/products'

export async function listProducts() {
  const remote = await request(path)
  const merged = [...localCreated('product'), ...remote]
  return applyEntries(merged, 'product')
}

export async function getProduct(id) {
  const numericId = Number(id)
  const local = localCreated('product').find((p) => Number(p.id) === numericId)
  if (local) return local

  const remote = await request(`${path}/${id}`)
  return applyEntries([remote], 'product')[0]
}

export function createProduct(form) {
  return queueWrite('product', {
    action: 'create',
    record: {
      title: form.title.trim(),
      price: Number(form.price),
      category: form.category,
      description: form.description.trim(),
      image: form.image.trim(),
    },
  })
}

export function updateProduct(id, form) {
  return queueWrite('product', {
    action: 'update',
    id,
    record: {
      title: form.title.trim(),
      price: Number(form.price),
      category: form.category,
      description: form.description.trim(),
      image: form.image.trim(),
    },
  })
}

export function deleteProduct(id) {
  return queueWrite('product', { action: 'delete', id })
}

export function categoriesOf(products) {
  const seen = new Map()
  for (const item of products) {
    const name = item?.category ? String(item.category) : ''
    if (!name) continue
    if (!seen.has(name)) seen.set(name, { name, count: 0, image: '' })
    const entry = seen.get(name)
    entry.count += 1
    if (!entry.image && item.image) entry.image = item.image
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name))
}
