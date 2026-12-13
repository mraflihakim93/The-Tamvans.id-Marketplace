import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { categoriesOf, createProduct, getProduct, listProducts, updateProduct } from '../api/products'
import DashboardSubnav from '../components/DashboardSubnav'
import Field from '../components/Field'
import LoadingButton from '../components/LoadingButton'
import { useToast } from '../components/Toast'
import { useProductForm, emptyProduct } from '../hooks/useProductForm'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { rupiah } from '../lib/format'

const categoryOptions = ['electronics', "men's clothing", "women's clothing", 'jewelery']

export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  useDocumentTitle(isEdit ? 'Ubah Produk' : 'Tambah Produk')

  const navigate = useNavigate()
  const toast = useToast()
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const { data: catalog } = useAsync(listProducts)
  const { data: existing, loading } = useAsync(() => (isEdit ? getProduct(id) : Promise.resolve(null)))

  const categories = useMemo(() => {
    const base = categoriesOf(catalog ?? []).map((c) => c.name)
    return [...new Set([...categoryOptions, ...base])]
  }, [catalog])

  if (loading) return <p className="loading-line">Menyiapkan form...</p>

  return (
    <div className="dashboard">
      <div className="page-head">
        <div>
          <h1>{isEdit ? 'Ubah Produk' : 'Tambah Produk'}</h1>
          <p>{isEdit ? 'Perbarui informasi produk, lalu simpan perubahan.' : 'Lengkapi informasi produk sebelum ditampilkan di toko.'}</p>
        </div>
        <Link to="/kelola/produk" className="btn btn-ghost">
          ← Kembali
        </Link>
      </div>

      <DashboardSubnav />

      <ProductFormBody
        key={id ?? 'new'}
        isEdit={isEdit}
        id={id}
        existing={existing}
        categories={categories}
        saving={saving}
        serverError={serverError}
        onSubmit={async (values) => {
          setServerError('')
          setSaving(true)
          try {
            if (isEdit) await updateProduct(id, values)
            else await createProduct(values)
            toast.success(isEdit ? 'Perubahan produk berhasil disimpan.' : 'Produk baru berhasil ditambahkan.')
            navigate('/kelola/produk', { replace: true })
          } catch (err) {
            setServerError(err.message || 'Produk gagal disimpan. Silakan coba lagi.')
          } finally {
            setSaving(false)
          }
        }}
      />
    </div>
  )
}

function ProductFormBody({ isEdit, existing, categories, saving, serverError, onSubmit }) {
  const initial = isEdit && existing
    ? {
        title: existing.title ?? '',
        price: existing.price ?? '',
        category: existing.category ?? '',
        description: existing.description ?? '',
        image: existing.image ?? '',
      }
    : emptyProduct

  const { values, change, blur, errors, validateAll } = useProductForm(initial)
  const [previewBroken, setPreviewBroken] = useState(false)

  useEffect(() => {
    setPreviewBroken(false)
  }, [values.image])

  const submit = (e) => {
    e.preventDefault()
    if (!validateAll()) return
    onSubmit(values)
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="form-main">
          <Field label="Nama produk" htmlFor="title" error={errors.title}>
            <input
              id="title"
              name="title"
              className="input"
              placeholder="Contoh: Kaos Katun Premium"
              value={values.title}
              onChange={change}
              onBlur={blur}
            />
          </Field>

          <div className="two-col">
            <Field label="Harga (dolar)" htmlFor="price" error={errors.price} hint="Contoh: 49.99">
              <input
                id="price"
                name="price"
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={values.price}
                onChange={change}
                onBlur={blur}
              />
            </Field>

            <Field label="Kategori" htmlFor="category" error={errors.category}>
              <select
                id="category"
                name="category"
                className="input"
                value={values.category}
                onChange={change}
                onBlur={blur}
              >
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Deskripsi" htmlFor="description" error={errors.description}>
            <textarea
              id="description"
              name="description"
              className="input textarea"
              rows={4}
              placeholder="Jelaskan bahan, ukuran, dan keunggulan produk."
              value={values.description}
              onChange={change}
              onBlur={blur}
            />
          </Field>

          <Field label="URL gambar" htmlFor="image" error={errors.image} hint="Tempel link gambar (http/https).">
            <input
              id="image"
              name="image"
              className="input"
              placeholder="https://..."
              value={values.image}
              onChange={change}
              onBlur={blur}
            />
          </Field>
        </div>

        <aside className="form-side">
          <div className="preview-card">
            <span className="muted small">Pratinjau</span>
            <div className="preview-img">
              {values.image && !previewBroken ? (
                <img src={values.image} alt="Pratinjau" onError={() => setPreviewBroken(true)} />
              ) : (
                <span>Belum ada gambar</span>
              )}
            </div>
            <strong>{values.title || 'Nama produk'}</strong>
            <small>{values.category || 'Kategori'}</small>
            <b>{values.price ? rupiah(values.price) : rupiah(0)}</b>
          </div>
        </aside>
      </div>

      {serverError && <div className="alert alert-error">{serverError}</div>}

      <div className="form-foot">
        <Link to="/kelola/produk" className="btn btn-ghost">
          Batal
        </Link>
        <LoadingButton className="btn btn-primary" type="submit" loading={saving} spinnerLabel="Menyimpan">
          {isEdit ? 'Simpan perubahan' : 'Tambah produk'}
        </LoadingButton>
      </div>
    </form>
  )
}
