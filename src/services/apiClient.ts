import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
if (!base) {
  throw new Error('VITE_API_URL no está definida')
}

/** Instancia axios: base URL del API y cookies httpOnly (`withCredentials: true`). */
export const apiClient = axios.create({
  baseURL: `${base}/api/v1`,
  withCredentials: true,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().logout()
      const path = window.location.pathname
      if (path !== '/login' && path !== '/signup') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export function messageFromApiError(error: unknown): string | undefined {
  if (!axios.isAxiosError(error)) return undefined
  const detail = (error.response?.data as { detail?: string } | undefined)?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  return undefined
}