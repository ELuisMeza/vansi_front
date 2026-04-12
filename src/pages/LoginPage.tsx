
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/login.service'
import { useAuthStore } from '../store/authStore'

export function LoginPage() {
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) return
    setError(null)
    setSubmitting(true)

      const result = await login(trimmed, password)
      if (result.state) {
        setUser({
          id: result.data.user.user_id,
          email: result.data.user.email_norm,
          name: result.data.user.name,
        })
        navigate('/dashboard/chat', { replace: true })
      } else {
        setError(result.error ?? 'Error al iniciar sesión')
      }
    setSubmitting(false)
  }

  return (
    <div className="flex h-dvh max-h-dvh min-h-0 items-center justify-center overflow-y-auto bg-linear-to-br from-wine-50/80 via-stone-50 to-amber-50/30 px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-stone-200/90 bg-white/95 p-8 shadow-lg shadow-stone-200/60 backdrop-blur-sm">
        <h1 className="text-xl font-semibold text-stone-900">Iniciar sesión</h1>
        <p className="mt-1 text-sm text-stone-600">
          Accede al panel de chat y revisa tus errores de práctica.
        </p>
        {error ? (
          <p
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            {error}
          </p>
        ) : null}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-stone-700"
            >
              Correo
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-sm text-stone-900 outline-none ring-wine-400/25 transition-shadow focus:border-wine-300 focus:bg-white focus:ring-2"
              placeholder="tu@correo.com"
              required
            />
          </div>
          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-stone-700"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-2.5 text-sm text-stone-900 outline-none ring-wine-400/25 transition-shadow focus:border-wine-300 focus:bg-white focus:ring-2"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-wine-600 py-3 text-sm font-medium text-white shadow-sm shadow-wine-300/40 transition-colors hover:bg-wine-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-500">
          ¿No tienes cuenta?{' '}
          <Link
            to="/signup"
            className="font-medium text-wine-700 hover:text-wine-800"
          >
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  )
}
