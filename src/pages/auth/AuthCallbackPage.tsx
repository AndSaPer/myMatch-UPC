import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { useAuth } from '../../hooks/useAuth'

function readHashError(): string | null {
  if (!window.location.hash) return null
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const description = params.get('error_description') || params.get('error')
  return description ? description.replace(/\+/g, ' ') : null
}

/**
 * Punto de retorno de los enlaces de verificación de correo.
 * Supabase detecta la sesión en la URL y AuthContext actualiza el usuario.
 */
export function AuthCallbackPage() {
  const navigate = useNavigate()
  const { user, profile, initializing, profileLoading } = useAuth()
  const [timedOut, setTimedOut] = useState(false)
  const [hashError] = useState<string | null>(() => readHashError())

  useEffect(() => {
    if (hashError) return
    const timer = window.setTimeout(() => setTimedOut(true), 9000)
    return () => window.clearTimeout(timer)
  }, [hashError])

  useEffect(() => {
    if (hashError || initializing || profileLoading) return
    if (!user) return
    if (!user.emailConfirmed) {
      navigate('/verificar-correo', { replace: true, state: { email: user.email } })
      return
    }
    navigate(profile?.onboardingCompleted ? '/descubrir' : '/onboarding', { replace: true })
  }, [hashError, initializing, profileLoading, user, profile, navigate])

  const error = hashError ? 'No pudimos verificar tu correo. El enlace puede haber vencido o ya fue utilizado.' : timedOut && !user ? 'No encontramos una sesión activa. El enlace puede haber vencido o ya fue utilizado.' : null

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-10">
      <div className="pattern-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative w-full max-w-md rounded-4xl border border-slate-200/80 bg-white p-8 text-center shadow-card">
        <Logo />
        {error ? (
          <>
            <span className="mx-auto mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-7 w-7" aria-hidden />
            </span>
            <h1 className="mt-4 font-display text-xl font-extrabold text-ink">Enlace no válido</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{error}</p>
            <div className="mt-6 flex flex-col gap-2">
              <Link to="/login">
                <Button fullWidth>Ir a iniciar sesión</Button>
              </Link>
              <Link to="/verificar-correo">
                <Button variant="outline" fullWidth>
                  Reenviar verificación
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mt-8 flex justify-center">
              <Spinner label="Verificando tu correo…" />
            </div>
            <p className="mt-3 text-sm text-slate-500">Esto toma solo unos segundos.</p>
          </>
        )}
      </div>
    </div>
  )
}
