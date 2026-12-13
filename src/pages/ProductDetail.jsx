import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { deleteProduct, getProduct } from '../api/products'
import LoadingButton from '../components/LoadingButton'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../auth/useAuth'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { rupiah } from '../lib/format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const toast = useToast()
  const { data: product, loading, error, reload } = useAsync(() => getProduct(id))
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useDocumentTitle(product?.title ?? 'Detail Produk')

  const canManage = session?.role === 'seller'
  // Belanja hanya untuk akun; tamu (belum masuk) diarahkan login.
  const mustLoginToBuy = !session

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteProduct(id)
      toast.success('Produk berhasil dihapus.')
      navigate('/kelola/produk', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Produk gagal dihapus. Silakan coba lagi.')
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  const handleAdd = () => {
    // Belanja butuh akun. Pembeli diarahkan ke halaman login
    // dan dikembalikan ke produk ini setelah masuk sebagai Pembeli.
    if (mustLoginToBuy) {
      toast.info('Silakan masuk sebagai Pembeli untuk berbelanja.')
      navigate('/login', {
        state: { from: { pathname: `/produk/${id}` }, reason: 'purchase-required' },
      })
      return
    }

    setAdded(true)
    toast.success(`${qty} produk ditambahkan ke keranjang.`)
    setTimeout(() => setAdded(false), 1800)
  }

  if (loading) {
    return (
      <div className="detail detail-loading">
        <div className="detail-media skeleton" />
        <div className="detail-body">
          <div className="line skeleton" />
          <div className="line skeleton short" />
          <div className="line skeleton" />
        </div>
      </div>
    )
  }

  if (error) {
    const notFound = error.status === 404
    return (
      <div className="empty big-empty">
        <h2>{notFound ? 'Produk tidak ditemukan' : 'Gagal memuat produk'}</h2>
        <p>{notFound ? 'Produk mungkin sudah dihapus atau tautannya tidak lagi berlaku.' : error.message}</p>
        <div className="row gap">
          <Link to="/produk" className="btn btn-outline">
            Kembali ke daftar
          </Link>
          {!notFound && (
            <button className="btn btn-primary" onClick={reload}>
              Muat ulang
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="detail">
      <div className="detail-media">
        <img src={product.image} alt={product.title} />
        {product.__new && <span className="badge badge-new">Ditambahkan manual</span>}
      </div>

      <div className="detail-body">
        <Link to="/produk" className="text-link back-link">
          ← Semua produk
        </Link>
        <span className="product-category">{product.category}</span>
        <h1>{product.title}</h1>

        {product.rating && (
          <div className="rating detail-rating">
            ★ {product.rating.rate} <small>({product.rating.count} ulasan)</small>
          </div>
        )}

        <p className="detail-desc">{product.description}</p>

        <div className="detail-price">
          <strong>{rupiah(product.price)}</strong>
          {product.price && <span className="muted">≈ ${product.price}</span>}
        </div>

        <div className="qty-row">
          <div className="qty">
            <button onClick={() => setQty((v) => Math.max(1, v - 1))} aria-label="Kurangi">
              −
            </button>
            <span>{qty}</span>
            <button onClick={() => setQty((v) => v + 1)} aria-label="Tambah">
              +
            </button>
          </div>
          <LoadingButton
            className={`btn btn-primary ${added ? 'is-done' : ''}`}
            loading={added}
            spinnerLabel="Masuk keranjang"
            onClick={handleAdd}
          >
            {mustLoginToBuy ? 'Masuk untuk belanja' : 'Tambah ke keranjang'}
          </LoadingButton>
        </div>

        {mustLoginToBuy && (
          <p className="field-hint buy-note">
            Belanja membutuhkan akun. Masuk sebagai Pembeli untuk menambahkan produk ke keranjang.
          </p>
        )}

        {canManage && (
          <div className="manage-strip">
            <span>Anda dapat mengubah detail produk ini.</span>
            <div className="row gap">
              <Link to={`/kelola/produk/${product.id}/ubah`} className="btn btn-outline btn-sm">
                Ubah produk
              </Link>
              <button className="btn btn-danger btn-sm" onClick={() => setConfirming(true)}>
                Hapus
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={confirming}
        title="Hapus produk ini?"
        danger
        onClose={() => !deleting && setConfirming(false)}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={deleting}>
              Batal
            </button>
            <LoadingButton className="btn btn-danger" loading={deleting} spinnerLabel="Menghapus" onClick={handleDelete}>
              Ya, hapus
            </LoadingButton>
          </>
        }
      >
        <p>“{product.title}” akan hilang dari daftar. Tindakan ini tidak bisa dibatalkan.</p>
      </Modal>
    </div>
  )
}
