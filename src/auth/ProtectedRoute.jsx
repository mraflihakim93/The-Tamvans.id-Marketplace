import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export default function ProtectedRoute({ roles }) {
  const { session } = useAuth()
  const location = useLocation()

  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: 'login-required' }}
      />
    )
  }

  if (roles && !roles.includes(session.role)) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, reason: 'role-denied', needed: roles }}
      />
    )
  }

  return <Outlet />
}

export function GuestOnly({ children }) {
  const { session } = useAuth()
  if (session) return <Navigate to="/" replace />
  return children
}
