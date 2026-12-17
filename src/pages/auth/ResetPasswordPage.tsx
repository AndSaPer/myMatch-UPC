import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Eye, EyeOff, KeyRound, Lock } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { Spinner } from '../../components/ui/Spinner'
import { resetPasswordSchema, type ResetPasswordValues } from '../../lib/validation'
import { safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'
import { useToast } from '../../context/ToastContext'

type SessionState = 'checking' | 'ready' | 'invalid'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [sessionState, setSessionState] = useState<SessionState>('checking')
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  useEffect(() => {
    let active = true
    repository.auth
      .getUser()
      .then((user) => {
        if (active) setSessionState(user ? 'ready' : 'invalid')
      })
      .catch(() => {
        if (active) setSessionState('invalid')
      })
    return () => {
      active = false
    }
  }, [])

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null)
    try {
      await repository.auth.updatePassword(values.password)
      await repository.auth.signOut()
      toast.success('Contraseña actualizada', 'Ya puedes iniciar sesión con tu nueva contraseña.')
      navigate('/login', { replace: true })
    } catch (error) {
      setFormError(safeErrorMessage(error, 'No pudimos actualizar tu contraseña.'))
    }
  }

  return (
    <AuthShell
      side="recovery"
      title="Crea una nueva contraseña"
      subtitle="Elige una contraseña segura que no uses en otras cuentas."
    >
      {sessionState === 'checking' && (
        <div className="py-6">
          <Spinner label="Validando tu enlace de recuperación…" />
        </div>
      )}

      {sessionState === 'invalid' && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <div className="text-sm leading-relaxed text-amber-800">
              <p className="font-semibold">El enlace no es válido o ya venció</p>
              <p className="mt-1">
                Los enlaces de recuperación son de un solo uso y tienen tiempo limitado. Solicita uno nuevo
                para continuar.
              </p>
            </div>
          </div>
          <Link to="/recuperar">
            <Button fullWidth size="lg">
              <KeyRound className="h-4 w-4" aria-hidden />
              Solicitar un nuevo enlace
            </Button>
          </Link>
        </div>
      )}

      {sessionState === 'ready' && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {formError}
            </div>
          )}

          <Input
            label="Nueva contraseña"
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
            label="Confirma tu nueva contraseña"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repite la contraseña"
            icon={Lock}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            Guardar nueva contraseña
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
