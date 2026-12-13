import { Link } from 'react-router-dom'
import { useState } from 'react'
import { deleteUser, listUsers } from '../api/users'
import DashboardSubnav from '../components/DashboardSubnav'
import LoadingButton from '../components/LoadingButton'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../auth/useAuth'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export default function ManageUsers() {
  useDocumentTitle('Manajemen Akun')
  const toast = useToast()
  const { session } = useAuth()
  const { data, loading, error, reload } = useAsync(listUsers)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const users = data ?? []

  const confirmDelete = async () => {
    if (!target) return
    setDeleting(true)
    try {
      await deleteUser(target.id)
      toast.success(`Akun @${target.username} berhasil dihapus.`)
      setTarget(null)
      await reload()
    } catch (err) {
      toast.error(err.message || 'Akun gagal dihapus. Silakan coba lagi.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="dashboard">
      <div className="page-head">
        <div>
          <h1>Manajemen Akun</h1>
          <p>Kelola akun yang terdaftar di toko: tambah akun baru, perbarui data, atau hapus akun.</p>
        </div>
        <Link to="/kelola/akun/baru" className="btn btn-primary">
          + Tambah akun
        </Link>
      </div>

      <DashboardSubnav />

      <div className="alert alert-warn">
        Halaman ini hanya dapat diakses oleh User. Pastikan Anda mengelola akun dengan
        hati-hati, karena setiap perubahan langsung memengaruhi data toko.
      </div>

      {loading && <p className="loading-line">Memuat daftar akun...</p>}

      {error && (
        <div className="empty">
          <p>Gagal memuat daftar akun: {error.message}</p>
          <button className="btn btn-outline" onClick={reload}>
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="user-grid">
          {users.map((u) => {
            const isMe =
              String(u.username).toLowerCase() === String(session?.username).toLowerCase()
            return (
              <article key={u.id} className="user-card">
                <div className="user-card-head">
                  <span className="avatar big">{u.initial}</span>
                  <div>
                    <strong>{u.fullName}</strong>
                    <small>@{u.username}</small>
                    {u.roleLabel && <span className="tag tag-new">{u.roleLabel}</span>}
                    {isMe && <span className="tag tag-new">akun Anda</span>}
                  </div>
                </div>
                <dl>
                  <dt>Email</dt>
                  <dd>{u.email}</dd>
                  <dt>Telepon</dt>
                  <dd>{u.phone || '-'}</dd>
                  <dt>Kota</dt>
                  <dd>{u.address?.city || '-'}</dd>
                </dl>
                <div className="row gap end">
                  <Link to={`/kelola/akun/${u.id}/ubah`} className="btn btn-outline btn-sm">
                    Ubah
                  </Link>
                  <button
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => setTarget(u)}
                    style={{ marginLeft: 'auto' }}
                  >
                    Hapus
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(target)}
        title="Hapus akun?"
        danger
        onClose={() => !deleting && setTarget(null)}
        footer={
          <>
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
          </>
        }
      >
        <p>
          Akun <strong>@{target?.username}</strong> akan dihapus dari daftar akun toko.
          Pastikan akun ini tidak lagi digunakan.
        </p>
      </Modal>
    </div>
  )
}
