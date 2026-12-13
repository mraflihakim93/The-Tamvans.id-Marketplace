import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { deleteProduct, listProducts } from '../api/products'
import DashboardSubnav from '../components/DashboardSubnav'
import LoadingButton from '../components/LoadingButton'
import { useToast } from '../components/Toast'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { shortTitle } from '../lib/format'

export default function ManageProducts() {
  useDocumentTitle('Manajemen Produk')
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    listProducts()
      .then((rows) => {
        if (alive) setProducts(rows)
      })
      .catch((err) => {
        if (alive) setError(err)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [reloadKey])

  const reload = () => setReloadKey((n) => n + 1)

  const confirmDelete = async () => {
    if (!target) return
    setDeleting(true)
    try {
      await deleteProduct(target.id)
      toast.success(`“${shortTitle(target.title, 30)}” berhasil dihapus.`)
      setTarget(null)
      reload()
    } catch (err) {
      toast.error(err.message || 'Produk gagal dihapus. Silakan coba lagi.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="dashboard">
      <div className="page-head">
        <div>
          <h1>Manajemen Produk</h1>
          <p>Tambahkan produk baru, perbarui informasi, atau hapus produk yang sudah tidak dijual.</p>
        </div>
        <Link to="/kelola/produk/baru" className="btn btn-primary">
          + Tambah produk
        </Link>
      </div>

      <DashboardSubnav />

      {loading && <p className="loading-line">Memuat data produk...</p>}

      {error && (
        <div className="empty">
          <p>Gagal memuat: {error.message}</p>
          <button className="btn btn-outline" onClick={reload}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th className="num">Harga</th>
                <th className="num">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="cell-product">
                      <img src={p.image} alt="" />
                      <div>
                        <Link to={`/produk/${p.id}`}>{shortTitle(p.title, 60)}</Link>
                        {p.__new && <span className="tag tag-new">baru</span>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="tag">{p.category}</span>
                  </td>
                  <td className="num">${Number(p.price).toFixed(2)}</td>
                  <td className="num">
                    <div className="row gap end">
                      <Link to={`/kelola/produk/${p.id}/ubah`} className="btn btn-ghost btn-sm">
                        Ubah
                      </Link>
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => setTarget(p)}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    Belum ada produk. Tambahkan produk pertama Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {target && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !deleting && setTarget(null)}>
          <div className="modal modal-danger" role="alertdialog" aria-modal="true" aria-label="Hapus produk">
            <div className="modal-head">
              <h3>Hapus produk?</h3>
            </div>
            <div className="modal-body">
              <p>
                <strong>{shortTitle(target.title, 60)}</strong> akan dihapus dari daftar dan tidak
                bisa dikembalikan.
              </p>
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" disabled={deleting} onClick={() => setTarget(null)}>
                Batal
              </button>
              <LoadingButton
                className="btn btn-danger"
                loading={deleting}
                spinnerLabel="Menghapus"
                onClick={confirmDelete}
              >
                Ya, hapus
              </LoadingButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
