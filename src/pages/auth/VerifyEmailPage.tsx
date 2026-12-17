import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Mail, MailCheck, RefreshCw } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../context/ToastContext'
import { domainListLabel, isInstitutionalEmail, normalizeEmail, safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'

export function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()

  const stateEmail = (location.state as { email?: string } | null)?.email
  const [email, setEmail] = useState(stateEmail ?? user?.email ?? '')
  const [cooldown, setCooldown] = useState(0)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const confirmed = Boolean(user?.emailConfirmed)

  const resend = async () => {
    const clean = normalizeEmail(email)
    if (!isInstitutionalEmail(clean)) {
      toast.error('Correo no válido', `Ingresa un correo ${domainListLabel()}.`)
      return
    }
    setSending(true)
    try {
      await repository.auth.resendVerification(clean)
      setCooldown(60)
      toast.success('Correo reenviado', 'Revisa tu bandeja de entrada y la carpeta de spam.')
    } catch (error) {
      toast.error('No pudimos reenviar el correo', safeErrorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <div className="pattern-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative flex min-h-screen flex-col items-center px-4 py-8">
        <Logo />
        <div className="mt-8 w-full max-w-lg rounded-4xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
          {confirmed ? (
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" aria-hidden />
              </span>
              <h1 className="mt-5 font-display text-2xl font-extrabold text-ink">¡Correo verificado!</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Tu cuenta está lista. Ahora completa tu perfil para empezar a descubrir estudiantes.
              </p>
              <Button className="mt-6" size="lg" fullWidth onClick={() => navigate('/descubrir', { replace: true })}>
                Continuar
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          ) : (
            <>
              <div className="text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <MailCheck className="h-8 w-8" aria-hidden />
                </span>
                <h1 className="mt-5 font-display text-2xl font-extrabold text-ink">Revisa tu bandeja de entrada</h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Enviamos un enlace de verificación a{' '}
                  {email ? (
                    <strong className="text-ink">{email}</strong>
                  ) : (
                    'tu correo institucional'
                  )}
                  . Ábrelo desde este u otro dispositivo para activar tu cuenta.
                </p>
              </div>

              <div className="mt-6 space-y-4">
                <Input
                  label="Correo institucional"
                  type="email"
                  placeholder="nombre@upc.edu.pe"
                  icon={Mail}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  hint={`Solo se aceptan correos ${domainListLabel()}.`}
                />

                <Button
                  fullWidth
                  size="lg"
                  variant="outline"
                  onClick={resend}
                  loading={sending}
                  disabled={cooldown > 0 || sending}
                >
                  {!sending && <RefreshCw className="h-4 w-4" aria-hidden />}
                  {cooldown > 0 ? `Podrás reenviar en ${cooldown} s` : 'Reenviar correo de verificación'}
                </Button>

                <div className="rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
                  <p>
                    <strong className="text-slate-700">¿No llega?</strong> Revisa spam o promociones, espera unos
                    minutos y vuelve a intentarlo. Si el problema continúa, escríbenos desde el formulario de
                    contacto de tu facultad.
                  </p>
                  <p className="mt-2">
                    Verificar tu correo acredita el acceso a esa cuenta institucional, no tu matrícula vigente.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-sm text-slate-500">
          ¿Ya verificaste?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
