import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import LoadingButton from '../components/LoadingButton'
import Field from '../components/Field'
import { useAuth } from '../auth/useAuth'
import { ROLES } from '../auth/roles'
import { useToast } from '../components/Toast'
import { useLoginNotice } from '../hooks/useLoginNotice'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { hasErrors, validateLogin } from '../lib/validation'

const emptyForm = { username: '', password: '' }

const roleOptions = [
  {
    key: 'buyer',
    label: 'Pembeli',
    desc: 'Masuk untuk berbelanja produk.',
  },
  {
    key: 'seller',
    label: 'Penjual',
    desc: 'Masuk untuk mengelola produk dan akun.',
  },
]

export default function Login() {
  useDocumentTitle('Masuk')
  const { session, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const notice = useLoginNotice()

  const [role, setRole] = useState('buyer')
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setServerError('')
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const pickRole = (nextRole) => {
    setRole(nextRole)
    setServerError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validateLogin(form)
    setErrors(found)
    if (hasErrors(found)) return

    setLoading(true)
    try {
      await login({ ...form, role })
      toast.success(`Berhasil masuk sebagai ${ROLES[role].label}.`)
      // Kembali ke halaman asal kalau ada, misalnya produk yang tadi dibuka.
      const backTo = location.state?.from?.pathname
      const fallback = role === 'seller' ? '/kelola/produk' : '/produk'
      navigate(backTo || fallback, { replace: true })
    } catch (err) {
      if (err.status === 401) {
        setServerError('Username atau password salah. Silakan coba lagi.')
      } else {
        setServerError(err.message || 'Gagal masuk. Silakan coba beberapa saat lagi.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (session) {
    return (
      <div className="auth-card">
        <h1>Anda sudah masuk</h1>
        <p>
          Masuk sebagai <strong>{ROLES[session.role]?.label ?? session.role}</strong>. Silakan
          lanjutkan aktivitas Anda.
        </p>
        <div className="row gap">
          <Link to={session.role === 'seller' ? '/kelola/produk' : '/produk'} className="btn btn-primary">
            {session.role === 'seller' ? 'Manajemen produk' : 'Mulai belanja'}
          </Link>
          <Link to="/" className="btn btn-outline">
            Halaman utama
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-head">
          <h1>Login Penjual/Pembeli</h1>
          <p>Pilih peran Anda, lalu masukkan username dan password akun.</p>
        </div>

        {notice && <div className="alert alert-warn">{notice}</div>}

        <div className="role-picker" role="radiogroup" aria-label="Pilih peran">
          {roleOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="radio"
              aria-checked={role === opt.key}
              className={`role-card ${role === opt.key ? 'on' : ''}`}
              onClick={() => pickRole(opt.key)}
            >
              <strong>{opt.label}</strong>
              <span>{opt.desc}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <Field label="Username" error={errors.username} htmlFor="username">
            <input
              id="username"
              name="username"
              className="input"
              autoComplete="username"
              placeholder="Masukkan username Anda"
              value={form.username}
              onChange={handleChange}
            />
          </Field>

          <Field label="Password" error={errors.password} htmlFor="password">
            <div className="input-with-action">
              <input
                id="password"
                name="password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Sembunyikan' : 'Lihat'}
              </button>
            </div>
          </Field>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <LoadingButton
            type="submit"
            className="btn btn-primary btn-block"
            loading={loading}
            spinnerLabel="Memproses"
          >
            Masuk sebagai {ROLES[role].label}
          </LoadingButton>
        </form>

        <p className="muted small center-text">
          Belum punya akun? <Link to="/register" state={location.state} className="text-link">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  )
}
