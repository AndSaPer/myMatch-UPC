import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { DemoAccess } from '../../components/auth/DemoAccess'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { loginSchema, type LoginValues } from '../../lib/validation'
import { normalizeEmail, safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [needsVerification, setNeedsVerification] = useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const from = (location.state as { from?: string } | null)?.from
  const redirectTo = from && from.startsWith('/') && !from.startsWith('/login') ? from : '/descubrir'

  const onSubmit = async (values: LoginValues) => {
    setFormError(null)
    setNeedsVerification(false)
    try {
      const user = await repository.auth.signIn(normalizeEmail(values.email), values.password)
      if (!user.emailConfirmed) {
        navigate('/verificar-correo', { replace: true, state: { email: user.email } })
        return
      }
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const message = safeErrorMessage(error, 'No pudimos iniciar sesión.')
      setFormError(message)
      if (/verificaste tu correo/i.test(message)) setNeedsVerification(true)
    }
  }

  return (
    <AuthShell
      side="login"
      title="Inicia sesión"
      subtitle="Entra con tu correo institucional y tu contraseña para volver a tus conexiones."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div>
              {formError}
              {needsVerification && (
                <>
                  {' '}
                  <Link
                    to="/verificar-correo"
                    state={{ email: normalizeEmail(getValues('email')) }}
                    className="font-semibold underline"
                  >
                    Reenviar verificación
                  </Link>
                </>
              )}
            </div>
          </div>
        )}

        <Input
          label="Correo institucional"
          type="email"
          autoComplete="email"
          placeholder="nombre@upc.edu.pe"
          icon={Mail}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Tu contraseña"
          icon={Lock}
          error={errors.password?.message}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link to="/recuperar" className="rounded-lg text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
          Iniciar sesión
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        ¿Aún no tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-brand-600 hover:underline">
          Regístrate aquí
        </Link>
      </p>

      <DemoAccess />
    </AuthShell>
  )
}
