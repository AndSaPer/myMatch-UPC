import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { DemoAccess } from '../../components/auth/DemoAccess'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { registerSchema, type RegisterValues } from '../../lib/validation'
import { domainListLabel, normalizeEmail, safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'

export function RegisterPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '', acceptTerms: false },
  })

  const onSubmit = async (values: RegisterValues) => {
    setFormError(null)
    try {
      const email = normalizeEmail(values.email)
      const result = await repository.auth.signUp(email, values.password)
      if (result.needsEmailConfirmation) {
        navigate('/verificar-correo', { state: { email } })
      } else {
        navigate('/onboarding', { replace: true })
      }
    } catch (error) {
      setFormError(safeErrorMessage(error, 'No pudimos crear tu cuenta.'))
    }
  }

  return (
    <AuthShell
      side="register"
      title="Crea tu cuenta"
      subtitle={`Usa tu correo institucional (${domainListLabel()}). Te enviaremos un enlace para verificarlo.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div>
              {formError}{' '}
              <Link to="/login" className="font-semibold underline">
                Ir a iniciar sesión
              </Link>
            </div>
          </div>
        )}

        <Input
          label="Correo institucional"
          type="email"
          autoComplete="email"
          placeholder="nombre@upc.edu.pe"
          icon={Mail}
          hint={`Solo se aceptan correos ${domainListLabel()}.`}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Contraseña"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          icon={Lock}
          error={errors.password?.message}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
              aria-label={showPassword ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <Input
          label="Confirma tu contraseña"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repite tu contraseña"
          icon={Lock}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl text-sm leading-relaxed text-slate-600">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
              {...register('acceptTerms')}
            />
            <span>
              Me comprometo a usar la plataforma con respeto y entiendo que mis datos se mostrarán según la
              configuración de privacidad de mi perfil.
            </span>
          </label>
          {errors.acceptTerms?.message && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
          Crear mi cuenta
        </Button>

        <p className="text-xs leading-relaxed text-slate-400">
          Verificar tu correo acredita que tienes acceso a esa cuenta institucional; no confirma tu matrícula
          vigente.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        ¿Ya tienes una cuenta?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Inicia sesión
        </Link>
      </p>

      <DemoAccess />
    </AuthShell>
  )
}
