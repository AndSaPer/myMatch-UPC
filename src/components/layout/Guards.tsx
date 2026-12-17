import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { FullPageLoader } from '../ui/Spinner'

/** Rutas que requieren sesión activa. */
export function RequireAuth() {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <div className="container py-10">
        <FullPageLoader label="Verificando tu sesión…" />
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  }
  return <Outlet />
}

/** Rutas que requieren un perfil completo (onboarding terminado). */
export function RequireCompletedProfile() {
  const { profile, user, profileLoading } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (profileLoading) {
    return (
      <div className="container py-10">
        <FullPageLoader label="Cargando tu perfil…" />
      </div>
    )
  }
  if (!profile || !profile.onboardingCompleted) return <Navigate to="/onboarding" replace />
  return <Outlet />
}

/** Rutas públicas de autenticación: si ya hay sesión, se redirige a la app. */
export function RequireGuest() {
  const { user, profile, initializing, profileLoading } = useAuth()
  if (initializing || (user && profileLoading)) {
    return (
      <div className="container py-16">
        <FullPageLoader />
      </div>
    )
  }
  if (user) {
    return <Navigate to={profile?.onboardingCompleted ? '/descubrir' : '/onboarding'} replace />
  }
  return <Outlet />
}
