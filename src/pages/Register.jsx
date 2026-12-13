import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Field from '../components/Field'
import LoadingButton from '../components/LoadingButton'
import { useToast } from '../components/Toast'
import { useAuth } from '../auth/useAuth'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { hasErrors, validateRegister } from '../lib/validation'

const emptyForm = {
  role: 'buyer',
  fullName: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',
}

export default function Register() {
  useDocumentTitle('Daftar Akun')
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  const [form, setForm] = useState(emptyForm)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  const allErrors = validateRegister(form)
  const errors = {}
  for (const key of Object.keys(allErrors)) {
    if (touched[key] || submitted) errors[key] = allErrors[key]
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setServerError('')
  }

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    setServerError('')
    if (hasErrors(allErrors)) return

    setLoading(true)
    try {
      await register(form)
      toast.success(`Akun ${form.role === 'seller' ? 'Penjual' : 'Pembeli'} berhasil dibuat.`)
      const fallback = form.role === 'seller' ? '/kelola/produk' : '/produk'
      navigate(location.state?.from?.pathname || fallback, { replace: true })
    } catch (err) {
      setServerError(err.message || 'Pendaftaran gagal. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-head">
          <h1>Daftar akun baru</h1>
          <p>Pilih peran, lalu lengkapi data akun Anda.</p>
        </div>

        <div className="role-picker" role="radiogroup" aria-label="Pilih peran">
          <button
            type="button"
            role="radio"
            aria-checked={form.role === 'buyer'}
            className={`role-card ${form.role === 'buyer' ? 'on' : ''}`}
            onClick={() => setForm((prev) => ({ ...prev, role: 'buyer' }))}
          >
            <strong>Pembeli</strong>
            <span>Daftar untuk berbelanja produk.</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={form.role === 'seller'}
            className={`role-card ${form.role === 'seller' ? 'on' : ''}`}
            onClick={() => setForm((prev) => ({ ...prev, role: 'seller' }))}
          >
            <strong>Penjual</strong>
            <span>Daftar untuk mengelola produk.</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Nama lengkap" htmlFor="fullName" error={errors.fullName}>
            <input
              id="fullName"
              name="fullName"
              className="input"
              autoComplete="name"
              placeholder="Nama lengkap"
              value={form.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <Field label="Email" htmlFor="email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              autoComplete="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <Field label="Username" htmlFor="username" error={errors.username}>
            <input
              id="username"
              name="username"
              className="input"
              autoComplete="username"
              placeholder="Pilih username"
              value={form.username}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <Field label="Nomor telepon (opsional)" htmlFor="phone" error={errors.phone}>
            <input
              id="phone"
              name="phone"
              className="input"
              autoComplete="tel"
              placeholder="0812xxxx"
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <div className="two-col">
            <Field label="Password" htmlFor="password" error={errors.password}>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>

            <Field label="Konfirmasi password" htmlFor="confirmPassword" error={errors.confirmPassword}>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="input"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <LoadingButton
            type="submit"
            className="btn btn-primary btn-block"
            loading={loading}
            spinnerLabel="Mendaftarkan"
          >
            Daftar sekarang
          </LoadingButton>
        </form>

        <p className="muted small center-text">
          Sudah punya akun? <Link to="/login" state={location.state} className="text-link">Masuk di sini</Link>
        </p>
      </div>
    </div>
  )
}
