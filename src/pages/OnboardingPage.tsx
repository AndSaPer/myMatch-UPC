import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../context/ToastContext'
import { safeErrorMessage } from '../lib/utils'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { ProfileForm } from '../components/profile/ProfileForm'

export function OnboardingPage() {
  const { user, profile, setProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [signingOut, setSigningOut] = useState(false)

  const completed = Boolean(profile?.onboardingCompleted)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      toast.error('No se pudo cerrar sesión', safeErrorMessage(error))
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200/70 bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Logo to="/" />
          <Button variant="ghost" size="sm" onClick={handleSignOut} loading={signingOut}>
            {!signingOut && <LogOut className="h-4 w-4" aria-hidden />}
            Cerrar sesión
          </Button>
        </div>
      </header>

      <main className="container max-w-3xl py-8 sm:py-10">
        {completed ? (
          <div className="rounded-4xl border border-slate-200/80 bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Check className="h-8 w-8" aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-ink">Tu perfil ya está completo</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Puedes editar tu información cuando quieras desde «Editar perfil» o seguir descubriendo estudiantes.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <Link to="/descubrir">
                <Button fullWidth className="sm:w-auto">
                  Ir a Descubrir
                </Button>
              </Link>
              <Link to="/perfil/editar">
                <Button variant="outline" fullWidth className="sm:w-auto">
                  Editar mi perfil
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <span className="eyebrow">Tu cuenta está lista</span>
              <h1 className="mt-3 text-balance font-display text-3xl font-extrabold text-ink sm:text-4xl">
                Completa tu perfil para empezar a conectar
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                {user?.email ? (
                  <>
                    Sesión iniciada con <strong className="text-slate-700">{user.email}</strong>.{' '}
                  </>
                ) : null}
                Esta información se mostrará en tu tarjeta de Descubrir, excepto tu fecha de nacimiento y tu
                correo, que nunca son públicos.
              </p>
            </div>

            <ol className="mb-6 grid gap-2 sm:grid-cols-3" aria-label="Pasos para empezar">
              {[
                { label: 'Crea tu cuenta', state: 'done' },
                { label: 'Completa tu perfil', state: 'current' },
                { label: 'Descubre y conecta', state: 'pending' },
              ].map((step, index) => (
                <li
                  key={step.label}
                  className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-sm font-semibold ${
                    step.state === 'done'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : step.state === 'current'
                        ? 'border-brand-300 bg-white text-brand-700 shadow-soft'
                        : 'border-slate-200 bg-white/60 text-slate-400'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      step.state === 'done'
                        ? 'bg-emerald-500 text-white'
                        : step.state === 'current'
                          ? 'bg-brand-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {step.state === 'done' ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
                  </span>
                  {step.label}
                </li>
              ))}
            </ol>

            <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-sm leading-relaxed text-brand-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
              <p>
                Tu correo institucional nunca se muestra a otros estudiantes. Puedes decidir si tu edad es
                visible y si tu perfil aparece en Descubrir.
              </p>
            </div>

            <ProfileForm
              initial={profile}
              submitLabel="Guardar y empezar a descubrir"
              onSaved={(saved) => {
                setProfile(saved)
                toast.success('¡Perfil completo!', 'Ya puedes empezar a descubrir estudiantes de la UPC.')
                navigate('/descubrir', { replace: true })
              }}
            />
          </>
        )}
      </main>
    </div>
  )
}
