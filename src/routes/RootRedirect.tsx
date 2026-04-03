import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export function RootRedirect() {
  const user = useAuthStore((s) => s.user)
  if (user) {
    return <Navigate to="/dashboard/chat" replace />
  }
  return <Navigate to="/login" replace />
}
