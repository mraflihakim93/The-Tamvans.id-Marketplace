import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'
import { preloadProducts } from '../api/bootstrap'
import { useAuth } from '../auth/useAuth'
import { displayName, ROLES } from '../auth/roles'
import { useDocumentTitle } from '../lib/useDocumentTitle'

function Section({ title, action, children }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  useDocumentTitle('Beranda')
  const { session, role } = useAuth()
  const greetingName = session ? displayName(session) : null
  const { data, error } = useAsync(preloadProducts)
  const products = data ?? []

  const pilihan = [...products].filter((p) => p.rating).sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 4)

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          {session ? (
            <span className="greeting">
              Halo, <strong className="greeting-name">{greetingName}</strong>
              <small>{ROLES[session.role]?.label}</small>
            </span>
          ) : (
            <span className="eyebrow">Selamat datang di The Tamvans.Id</span>
          )}
          <h1>
            Belanja <em>lebih tenang</em>,<br /> tanpa buru-buru.
          </h1>
          <p>
            Temukan produk pilihan dengan harga bersahabat. Punya akun toko? Masuk untuk
            mengelola produk dan data akun Anda.
          </p>
          <div className="hero-actions">
            <Link to="/produk" className="btn btn-primary">
              Mulai belanja
            </Link>
            {!role && (
              <Link to="/login" className="btn btn-outline">
                Masuk akun
              </Link>
            )}
            {role === 'buyer' && (
              <Link to="/login" className="btn btn-outline">
                Kelola toko Anda
              </Link>
            )}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-card">
            <span>Penilaian pelanggan</span>
            <strong>4.8 / 5</strong>
            <small>dari ratusan ulasan pembeli</small>
          </div>
          <div className="hero-card offset">
            <span>Produk tersedia</span>
            <strong>{products.length || '...'}</strong>
            <small>siap dikirim ke seluruh Indonesia</small>
          </div>
        </div>
      </section>

      <Section
        title="Produk paling disukai"
        action={
          <Link to="/produk" className="text-link">
            Lihat semua produk
          </Link>
        }
      >
        {error ? (
          <p className="empty">Gagal memuat produk: {error.message}</p>
        ) : (
          <div className="product-grid">
            {pilihan.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}
