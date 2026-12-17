import { Link } from 'react-router-dom'
import { rupiah } from '../lib/format'

export default function ProductCard({ product, priority = false }) {
  return (
    <Link to={`/produk/${product.id}`} className="product-card">
      <div className="product-thumb">
        <img
          src={product.image}
          alt={product.title}
          width="335"
          height="251"
          loading={priority ? 'eager' : undefined}
          fetchPriority={priority ? 'high' : 'auto'}
        />
        {product.__new && <span className="badge badge-new">Baru ditambah</span>}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-title">{product.title}</h3>
        <div className="product-foot">
          <strong>{rupiah(product.price)}</strong>
          {product.rating && (
            <span className="rating">
              ★ {product.rating.rate} <small>({product.rating.count})</small>
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
