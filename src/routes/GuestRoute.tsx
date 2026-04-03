import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export function GuestRoute() {
  const user = useAuthStore((s) => s.user)
  if (user) {
    return <Navigate to="/dashboard/chat" replace />
  }
  return <Outlet />
}
