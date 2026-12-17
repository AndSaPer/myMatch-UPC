import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { AppShell } from './components/layout/AppShell'
import { RequireAuth, RequireCompletedProfile, RequireGuest } from './components/layout/Guards'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { AuthCallbackPage } from './pages/auth/AuthCallbackPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { DiscoverPage } from './pages/DiscoverPage'
import { ConnectionsPage } from './pages/ConnectionsPage'
import { ProfilePage } from './pages/ProfilePage'
import { EditProfilePage } from './pages/EditProfilePage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

/** Vuelve arriba al cambiar de ruta (respeta los anclajes de la landing). */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* PÚBLICO */}
        <Route element={<PublicLayout variant="landing" />}>
          <Route path="/" element={<LandingPage />} />
        </Route>

        <Route element={<PublicLayout variant="auth" />}>
          <Route element={<RequireGuest />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/recuperar" element={<ForgotPasswordPage />} />
          </Route>
          {/* La recuperación de contraseña necesita sesión temporal de Supabase,
              por eso no pasa por RequireGuest. */}
          <Route path="/restablecer" element={<ResetPasswordPage />} />
        </Route>

        <Route path="/verificar-correo" element={<VerifyEmailPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />

        {/* PRIVADO */}
        <Route element={<RequireAuth />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<AppShell />}>
            <Route element={<RequireCompletedProfile />}>
              <Route path="/descubrir" element={<DiscoverPage />} />
              <Route path="/conexiones" element={<ConnectionsPage />} />
              <Route path="/perfil" element={<ProfilePage />} />
              <Route path="/perfil/editar" element={<EditProfilePage />} />
              <Route path="/configuracion" element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
