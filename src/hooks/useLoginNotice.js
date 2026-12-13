import { useLocation } from 'react-router-dom'
import { ROLES } from '../auth/roles'

const labels = (roles) => roles.map((r) => ROLES[r]?.label ?? r).join(' atau ')

export function useLoginNotice() {
  const location = useLocation()
  const state = location.state

  if (!state?.reason) return null

  if (state.reason === 'login-required') {
    return 'Halaman tersebut khusus untuk akun Penjual. Silakan masuk terlebih dahulu.'
  }

  if (state.reason === 'purchase-required') {
    return 'Belanja membutuhkan akun. Silakan masuk sebagai Pembeli untuk melanjutkan.'
  }

  if (state.reason === 'role-denied') {
    return `Halaman tersebut hanya dapat diakses oleh ${labels(state.needed ?? [])}. Silakan masuk dengan akun yang sesuai.`
  }

  return null
}
