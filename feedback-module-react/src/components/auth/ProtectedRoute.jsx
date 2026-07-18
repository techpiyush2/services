import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { api } from '../../lib/api'

export default function ProtectedRoute({ roles, permission }) {
  const location = useLocation()
  const user = api.auth.getCurrentUser()
  if (!user?.token) return <Navigate to="/login" state={{ from: location }} replace />
  const normalizedRole = user.role?.toUpperCase()
  if (roles?.length && !roles.includes(normalizedRole)) {
    return <Navigate to={normalizedRole === 'SUPER_ADMIN' ? '/superadmin' : '/dashboard'} replace />
  }
  if (permission && !api.auth.can(permission)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
