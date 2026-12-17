import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowLeft, Mail, MailCheck } from 'lucide-react'
import { AuthShell } from '../../components/auth/AuthShell'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../../lib/validation'
import { domainListLabel, normalizeEmail, safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null)
    const email = normalizeEmail(values.email)
    try {
      await repository.auth.resetPassword(email)
      setSentTo(email)
    } catch (error) {
      setFormError(safeErrorMessage(error, 'No pudimos enviar el correo de recuperación.'))
    }
  }

  return (
    <AuthShell
      side="recovery"
      title={sentTo ? 'Revisa tu correo' : 'Recupera tu contraseña'}
      subtitle={
        sentTo
          ? 'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.'
          : `Escribe tu correo institucional (${domainListLabel()}) y te enviaremos un enlace seguro.`
      }
    >
      {sentTo ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
            <div className="text-sm leading-relaxed text-emerald-800">
              <p className="font-semibold">Enlace enviado</p>
              <p className="mt-1">
                Revisa la bandeja de entrada de <strong>{sentTo}</strong> y también la carpeta de spam. El
                enlace abre la página para crear tu nueva contraseña.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link to="/login" className="flex-1">
              <Button variant="outline" fullWidth>
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Volver a iniciar sesión
              </Button>
            </Link>
            <Button variant="ghost" className="flex-1" onClick={() => setSentTo(null)}>
              Usar otro correo
            </Button>
          </div>
        </div>
      ) : (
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
            label="Correo institucional"
            type="email"
            autoComplete="email"
            placeholder="nombre@upc.edu.pe"
            icon={Mail}
            error={errors.email?.message}
            {...register('email')}
          />

          <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
            Enviar enlace de recuperación
          </Button>

          <p className="text-center text-sm text-slate-500">
            <Link to="/login" className="font-semibold text-brand-600 hover:underline">
              Volver a iniciar sesión
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}
