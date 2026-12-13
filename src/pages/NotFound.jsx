import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Halaman tidak ditemukan')

  return (
    <div className="notfound">
      <span className="nf-code">404</span>
      <h1>Halaman tidak ditemukan</h1>
      <p>
        Alamat yang Anda buka tidak tersedia. Periksa kembali tautannya, atau kembali
        ke halaman utama untuk melanjutkan.
      </p>
      <div className="row gap center">
        <Link to="/" className="btn btn-primary">
          Ke halaman utama
        </Link>
        <Link to="/produk" className="btn btn-outline">
          Jelajahi produk
        </Link>
      </div>
    </div>
  )
}
