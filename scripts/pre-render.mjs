import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Menyisipkan konten produk awal ke dist/index.html setelah build.
// Tanpa ini, halaman cuma berisi div kosong dan semua konten utama baru
// muncul setelah JS selesai jalan dan fetch produk selesai.

const url = process.env.VITE_API_BASE_URL || 'https://fakestoreapi.com'
const indexPath = resolve('dist/index.html')
const placeholder = '<div id="root"></div>'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(value || 0) * 16000))

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const card = (product, index) => {
  const preload =
    index === 0
      ? `<link rel="preload" as="image" href="${escapeHtml(product.image)}" fetchpriority="high" />`
      : ''

  return `${preload}
          <a class="product-card" href="/produk/${product.id}">
            <div class="product-thumb">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" ${
                index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'
              } width="335" height="251" />
            </div>
            <div class="product-info">
              <span class="product-category">${escapeHtml(product.category)}</span>
              <h3 class="product-title">${escapeHtml(product.title)}</h3>
              <div class="product-foot"><strong>${formatRupiah(product.price)}</strong></div>
            </div>
          </a>`
}

const fallback = `<div class="page-head"><div><h1>Semua Produk</h1><p>Temukan produk yang Anda cari dengan cepat.</p></div></div>
        <div class="product-grid"><div class="product-card skeleton"></div><div class="product-card skeleton"></div><div class="product-card skeleton"></div></div>`

export async function preRender() {
  let html = await readFile(indexPath, 'utf8')
  if (!html.includes(placeholder)) return

  let products = []
  try {
    const response = await fetch(`${url.replace(/\/+$/, '')}/products`, {
      signal: AbortSignal.timeout(20000),
    })
    if (response.ok) products = await response.json()
  } catch {
    // API tidak bisa dihubungi saat build; halaman akan memuat data di browser.
  }

  const content = products.length
    ? `<div class="products-page"><div class="page-head"><div><h1>Semua Produk</h1><p>Temukan produk yang Anda cari dengan cepat.</p></div><span class="counter">${products.length} produk</span></div><div class="product-grid">${products
        .map(card)
        .join('')}</div></div>`
    : fallback

  html = html.replace(placeholder, `<div id="root">${content}</div>`)
  await writeFile(indexPath, html)
  console.log(`[pre-render] ${products.length} produk disisipkan ke dist/index.html`)
}

// Path folder bisa mengandung spasi, jadi bandingkan lewat pathToFileURL.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  preRender()
}
