import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import LoadingButton from './LoadingButton'
import { useAuth } from '../auth/useAuth'
import { displayName, ROLES } from '../auth/roles'
import { useToast } from './Toast'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  const { session, logout } = useAuth()
  const [leaving, setLeaving] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const toast = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    // Delay sedikit biar tombol kelihatan proses, sekaligus demo LoadingButton.
    setLeaving(true)
    setTimeout(() => {
      logout()
      setLeaving(false)
      setMenuOpen(false)
      toast.info('Anda telah keluar dari akun.')
      navigate('/', { replace: true })
    }, 400)
  }

  const navClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)} aria-label="The Tamvans.id, ke halaman utama">
            <span className="brand-mark" aria-hidden="true">
              T
            </span>
            <span className="brand-word">
              The Tamvans<span className="brand-dot">.id</span>
            </span>
          </Link>

          <ThemeToggle />

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Buka menu"
          >
            ☰
          </button>

          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)}>
            <NavLink to="/" end className={navClass}>
              Beranda
            </NavLink>
            <NavLink to="/produk" className={navClass}>
              Semua Produk
            </NavLink>
            {session?.role === 'seller' && (
              <NavLink to="/kelola/produk" className={navClass}>
                Kelola Produk
              </NavLink>
            )}
            {session?.role === 'seller' && (
              <NavLink to="/kelola/akun" className={navClass}>
                Data Akun
              </NavLink>
            )}

            <div className="nav-spacer" />

            {session ? (
              <div className="user-box">
                <span className="avatar" aria-hidden="true">
                  {session.user?.initial || 'U'}
                </span>
                <span className="user-meta">
                  <strong>{displayName(session)}</strong>
                  <small>{ROLES[session.role]?.label}</small>
                </span>
                <LoadingButton
                  className="btn btn-ghost btn-sm"
                  loading={leaving}
                  spinnerLabel="Keluar"
                  onClick={handleLogout}
                >
                  Keluar
                </LoadingButton>
              </div>
            ) : (
              <div className="auth-actions">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Masuk
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Daftar
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>

    </div>
  )
}
