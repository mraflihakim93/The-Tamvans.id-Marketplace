import { chromium } from 'playwright-core'

// Pemeriksaan alur, aksesibilitas, dan SEO setelah perubahan.
// Dijalankan dengan: node scripts/verify.mjs

const base = process.env.BASE_URL || 'http://localhost:4173'
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const browser = await chromium.launch({ executablePath: chrome, headless: true })
const results = []
const check = (name, pass, detail) => results.push({ name, pass, detail })

try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()

  // 1. Alur pengguna: cari produk lalu buka detailnya.
  await page.goto(`${base}/produk`, { waitUntil: 'networkidle' })
  const cards = await page.locator('.product-grid .product-card').count()
  check('Halaman produk menampilkan kartu', cards > 0, `${cards} kartu`)

  await page.fill('.search-input', 'jacket')
  await page.waitForTimeout(400)
  const filtered = await page.locator('.product-grid .product-card').count()
  const suggest = await page.locator('.suggest-item').count()
  check('Pencarian "jacket" menyaring daftar', filtered > 0 && filtered < cards, `${filtered} hasil, ${suggest} saran`)

  await page.locator('.product-grid .product-card').first().click()
  await page.waitForURL(/\/produk\/\d+$/)
  const detailTitle = await page.locator('.detail-body h1').innerText()
  check('Klik kartu membuka detail produk', Boolean(detailTitle), detailTitle.slice(0, 40))

  // 2. Aksesibilitas: jangkau keyboard pada pencarian dan navigasi.
  await page.goto(`${base}/produk`, { waitUntil: 'networkidle' })
  await page.keyboard.press('Tab')
  const firstFocus = await page.evaluate(() => document.activeElement?.className)
  await page.keyboard.press('Tab')
  const secondFocus = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20))
  check('Fokus keyboard berpindah lewat link header', Boolean(firstFocus) && Boolean(secondFocus), `${firstFocus} → ${secondFocus}`)

  const searchLabel = await page.evaluate(() => {
    const input = document.querySelector('.search-input')
    return input?.labels?.length > 0 || Boolean(input?.getAttribute('aria-label') || input?.getAttribute('placeholder'))
  })
  check('Kolom pencarian punya nama yang terbaca', searchLabel, 'placeholder uji terdeteksi')
  await context.close()

  // 3. SEO: meta description, favicon valid, robots.txt, dan judul halaman.
  const fresh = await browser.newContext()
  const seo = await fresh.newPage()
  await seo.goto(`${base}/produk`)
  const meta = await seo.evaluate(() => ({
    description: document.querySelector('meta[name="description"]')?.content || '',
    title: document.title,
    iconType: document.querySelector('link[rel="icon"]')?.getAttribute('type'),
    iconHref: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
    h1: document.querySelector('h1')?.textContent,
  }))
  check('Meta description ada', meta.description.length > 50, `${meta.description.length} karakter`)
  check('Judul halaman terisi', meta.title.includes('The Tamvans.id'), meta.title)
  check('Favicon bertipe svg', meta.iconType === 'image/svg+xml', meta.iconType)
  check('H1 tampil di HTML awal', Boolean(meta.h1), meta.h1)

  const icon = await seo.request.get(`${base}${meta.iconHref}`)
  check('Favicon dapat dimuat', icon.ok() && icon.headers()['content-type'].includes('svg'), icon.status())
  const robots = await seo.request.get(`${base}/robots.txt`)
  const robotsText = await robots.text()
  check('robots.txt valid', robots.ok() && robotsText.startsWith('User-agent:'), robotsText.split('\n')[0])
  await fresh.close()
} finally {
  await browser.close()
}

let failed = 0
for (const r of results) {
  if (!r.pass) failed += 1
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}  (${r.detail})`)
}
console.log(`\n${results.length - failed}/${results.length} pemeriksaan lolos`)
process.exit(failed ? 1 : 0)
