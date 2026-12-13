import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { createUser, getUser, updateUser } from '../api/users'
import DashboardSubnav from '../components/DashboardSubnav'
import Field from '../components/Field'
import LoadingButton from '../components/LoadingButton'
import { useToast } from '../components/Toast'
import { useAsync } from '../hooks/useAsync'
import { useUserForm, emptyUser } from '../hooks/useUserForm'
import { useAuth } from '../auth/useAuth'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export default function UserForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  useDocumentTitle(isEdit ? 'Ubah Akun' : 'Tambah Akun')

  const navigate = useNavigate()
  const toast = useToast()
  const { session, updateProfile } = useAuth()
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const { data: user, loading, error } = useAsync(() => (isEdit ? getUser(id) : Promise.resolve(null)))

  if (loading) return <p className="loading-line">Menyiapkan form akun...</p>

  if (isEdit && error) {
    return (
      <div className="empty">
        <p>Gagal membuka data akun: {error.message}</p>
        <Link to="/kelola/akun" className="btn btn-outline">
          Kembali ke daftar akun
        </Link>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="page-head">
        <div>
          <h1>{isEdit ? 'Ubah Akun' : 'Tambah Akun'}</h1>
          <p>
            {isEdit
              ? 'Biarkan kolom password kosong jika tidak ingin menggantinya.'
              : 'Buat akun baru untuk staf toko yang akan mengelola produk.'}
          </p>
        </div>
        <Link to="/kelola/akun" className="btn btn-ghost">
          ← Kembali
        </Link>
      </div>

      <DashboardSubnav />

      <UserFormBody
        key={id ?? 'new'}
        isEdit={isEdit}
        user={user}
        saving={saving}
        serverError={serverError}
        onSubmit={async (values) => {
          setServerError('')
          setSaving(true)
          try {
            const payload = { ...values }
            if (isEdit && !payload.password) delete payload.password
            if (isEdit) await updateUser(id, payload)
            else await createUser(payload)

            const isSelf =
              isEdit &&
              String(user?.username).toLowerCase() === String(session?.username).toLowerCase()
            if (isSelf) {
              const [firstname, ...rest] = values.fullName.trim().split(/\s+/)
              updateProfile({
                username: values.username,
                name: { firstname, lastname: rest.join(' ') },
                fullName: values.fullName.trim(),
                email: values.email,
              })
            }

            toast.success(isEdit ? 'Data akun berhasil diperbarui.' : 'Akun baru berhasil dibuat.')
            navigate('/kelola/akun', { replace: true })
          } catch (err) {
            setServerError(err.message || 'Akun gagal disimpan. Silakan coba lagi.')
          } finally {
            setSaving(false)
          }
        }}
      />
    </div>
  )
}

function UserFormBody({ isEdit, user, saving, serverError, onSubmit }) {
  const initial = isEdit && user
    ? {
        fullName: user.fullName ?? '',
        email: user.email ?? '',
        username: user.username ?? '',
        password: '',
        phone: user.phone ?? '',
      }
    : emptyUser

  const { values, change, touch, errors, validateAll } = useUserForm(initial, { isEdit })

  const submit = (e) => {
    e.preventDefault()
    if (!validateAll()) return
    onSubmit(values)
  }

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      <div className="two-col">
        <Field label="Nama lengkap" htmlFor="fullName" error={errors.fullName}>
          <input
            id="fullName"
            name="fullName"
            className="input"
            value={values.fullName}
            onChange={change}
            onBlur={touch}
            placeholder="Nama lengkap"
          />
        </Field>

        <Field label="Username" htmlFor="username" error={errors.username}>
          <input
            id="username"
            name="username"
            className="input"
            value={values.username}
            onChange={change}
            onBlur={touch}
            autoComplete="off"
          />
        </Field>
      </div>

      <div className="two-col">
        <Field label="Email" htmlFor="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            value={values.email}
            onChange={change}
            onBlur={touch}
            placeholder="nama@email.com"
          />
        </Field>

        <Field label="Nomor telepon (opsional)" htmlFor="phone" error={errors.phone}>
          <input
            id="phone"
            name="phone"
            className="input"
            value={values.phone}
            onChange={change}
            onBlur={touch}
            placeholder="0812xxxx"
          />
        </Field>
      </div>

      <Field
        label={isEdit ? 'Password baru' : 'Password'}
        htmlFor="password"
        error={errors.password}
        hint={isEdit ? 'Kosongkan kalau tidak ingin mengganti.' : 'Minimal 4 karakter.'}
      >
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          value={values.password}
          onChange={change}
          onBlur={touch}
          autoComplete="new-password"
        />
      </Field>

      {!isEdit && (
        <Field label="Peran akun" htmlFor="accountRole" hint="Pembeli bisa berbelanja, Penjual bisa mengelola toko.">
          <select
            id="accountRole"
            name="role"
            className="input"
            value={values.role || 'buyer'}
            onChange={change}
          >
            <option value="buyer">Pembeli</option>
            <option value="seller">Penjual</option>
          </select>
        </Field>
      )}

      {serverError && <div className="alert alert-error">{serverError}</div>}

      <div className="form-foot">
        <Link to="/kelola/akun" className="btn btn-ghost">
          Batal
        </Link>
        <LoadingButton className="btn btn-primary" type="submit" loading={saving} spinnerLabel="Menyimpan">
          {isEdit ? 'Simpan perubahan' : 'Buat akun'}
        </LoadingButton>
      </div>
    </form>
  )
}
