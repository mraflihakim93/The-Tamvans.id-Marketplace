import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { categoriesOf } from '../api/products'
import { preloadProducts } from '../api/bootstrap'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const SORTS = {
  newest: 'Terbaru',
  priceLow: 'Harga termurah',
  priceHigh: 'Harga termahal',
  rating: 'Rating tertinggi',
}

function sortProducts(list, sort) {
  switch (sort) {
    case 'priceLow':
      return [...list].sort((a, b) => a.price - b.price)
    case 'priceHigh':
      return [...list].sort((a, b) => b.price - a.price)
    case 'rating':
      return [...list].sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))
    default:
      return list
  }
}

// Skor kecocokan sederhana: judul lebih penting daripada kategori.
function matchScore(product, q) {
  if (!q) return 0
  const title = String(product.title ?? '').toLowerCase()
  const category = String(product.category ?? '').toLowerCase()

  if (title === q) return 100
  let score = 0
  if (title.startsWith(q)) score += 60
  else if (title.includes(` ${q}`)) score += 45
  else if (title.includes(q)) score += 35
  if (category.includes(q)) score += 12
  if (String(product.description ?? '').toLowerCase().includes(q)) score += 5
  return score
}

function recommend(products, base, q, limit = 6) {
  if (!q) return []

  const picked = new Map()

  // 1. Produk yang mirip kata kunci.
  const byScore = products
    .map((p) => ({ p, score: matchScore(p, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  // 2. Kategori yang sering muncul dari hasil teratas, untuk melengkapi saran.
  const topCategories = [...new Set(byScore.slice(0, 3).map((x) => x.p.category))]

  for (const { p } of byScore) {
    picked.set(p.id, { product: p, reason: 'Cocok dengan kata kunci' })
    if (picked.size >= limit) break
  }

  if (picked.size < limit) {
    const fillers = products
      .filter((p) => !picked.has(p.id) && topCategories.includes(p.category))
      .sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))
    for (const p of fillers) {
      picked.set(p.id, { product: p, reason: `Lainnya di ${p.category}` })
      if (picked.size >= limit) break
    }
  }

  if (picked.size < limit) {
    const popular = [...products].sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))
    for (const p of popular) {
      if (picked.has(p.id)) continue
      picked.set(p.id, { product: p, reason: 'Paling diminati' })
      if (picked.size >= limit) break
    }
  }

  // Jangan sarankan barang yang sudah tampil di hasil utama.
  const shown = new Set(base.map((p) => p.id))
  return [...picked.values()].filter((x) => !shown.has(x.product.id)).slice(0, limit)
}

export default function Products() {
  useDocumentTitle('Semua Produk')
  const [params, setParams] = useSearchParams()
  const { data, loading, error, reload } = useAsync(preloadProducts)

  const [query, setQuery] = useState(params.get('q') ?? '')
  const [sort, setSort] = useState('newest')
  const [focus, setFocus] = useState(false)
  const kategori = params.get('kategori') ?? 'semua'

  const products = data ?? []
  const categories = useMemo(() => categoriesOf(products), [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      const matchQuery =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      const matchCategory = kategori === 'semua' || p.category === kategori
      return matchQuery && matchCategory
    })
  }, [products, query, kategori])

  const sorted = useMemo(() => sortProducts(filtered, sort), [filtered, sort])

  const keyword = query.trim().toLowerCase()
  const suggestions = useMemo(
    () => recommend(products, filtered, keyword),
    [products, filtered, keyword],
  )

  const pilihKategori = (name) => {
    const next = new URLSearchParams(params)
    if (name === 'semua') next.delete('kategori')
    else next.set('kategori', name)
    if (query) next.set('q', query)
    setParams(next, { replace: true })
  }

  return (
    <div className="products-page">
      <div className="page-head">
        <div>
          <h1>Semua Produk</h1>
          <p>Temukan produk yang Anda cari dengan cepat.</p>
        </div>
        <span className="counter">{sorted.length} produk</span>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <input
            type="search"
            className="input search-input"
            placeholder="Cari nama atau kategori produk..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setFocus(true)
              const next = new URLSearchParams(params)
              if (e.target.value) next.set('q', e.target.value)
              else next.delete('q')
              setParams(next, { replace: true })
            }}
            onFocus={() => setFocus(true)}
            onBlur={() => setTimeout(() => setFocus(false), 150)}
          />
          {focus && keyword && suggestions.length > 0 && (
            <ul className="suggest">
              <li className="suggest-head">
                {filtered.length > 0
                  ? `Rekomendasi untuk “${query.trim()}”`
                  : `Belum ada judul cocok. Mungkin maksud Anda:`}
              </li>
              {suggestions.map(({ product, reason }) => (
                <li key={product.id}>
                  <Link to={`/produk/${product.id}`} className="suggest-item">
                    <img src={product.image} alt="" width="38" height="38" loading="lazy" />
                    <span className="suggest-text">
                      <strong>{product.title}</strong>
                      <small>
                        {product.category} · {reason}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="chip-row">
        <button
          className={`chip ${kategori === 'semua' ? 'active' : ''}`}
          onClick={() => pilihKategori('semua')}
        >
          Semua
        </button>
        {categories.map((c) => (
          <button
            key={c.name}
            className={`chip ${kategori === c.name ? 'active' : ''}`}
            onClick={() => pilihKategori(c.name)}
          >
            {c.name} <small>{c.count}</small>
          </button>
        ))}
      </div>

      {loading && (
        <div className="product-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="product-card skeleton" />
          ))}
        </div>
      )}

      {error && (
        <div className="empty">
          <p>Gagal memuat produk: {error.message}</p>
          <button className="btn btn-outline" onClick={reload}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && sorted.length === 0 && (
        <div className="empty">
          <p>
            {keyword
              ? `Tidak ada produk dengan kata kunci “${query.trim()}”. Coba kata lain atau pilih dari rekomendasi.`
              : 'Belum ada produk yang cocok. Coba ubah kata kunci atau filter Anda.'}
          </p>
        </div>
      )}

      {!loading && !error && sorted.length > 0 && (
        <div className="product-grid">
          {sorted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {!loading && !error && keyword && suggestions.length > 0 && (
        <section className="recommend">
          <div className="section-head">
            <h2>{filtered.length > 0 ? 'Mungkin Anda juga suka' : 'Rekomendasi untuk Anda'}</h2>
            <button className="text-link" onClick={() => setQuery('')}>
              Lihat semua produk
            </button>
          </div>
          <div className="product-grid">
            {suggestions.map(({ product, reason }) => (
              <div key={product.id} className="recommend-item">
                <ProductCard product={product} />
                <span className="recommend-reason">{reason}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
