import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldAlert } from 'lucide-react'
import type { PublicProfile } from '../../types'
import { REPORT_REASONS } from '../../config/catalog'
import { reportSchema, type ReportFormValues } from '../../lib/validation'
import { repository } from '../../services'
import { safeErrorMessage } from '../../lib/utils'
import { useToast } from '../../context/ToastContext'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Select, Textarea } from '../ui/Field'

interface ReportModalProps {
  open: boolean
  onClose: () => void
  profile: PublicProfile | null
}

export function ReportModal({ open, onClose, profile }: ReportModalProps) {
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: 'perfil_falso', details: '' },
  })

  const close = () => {
    if (submitting) return
    reset()
    onClose()
  }

  const onSubmit = async (values: ReportFormValues) => {
    if (!profile) return
    setSubmitting(true)
    try {
      await repository.safety.report({
        reportedId: profile.id,
        reason: values.reason,
        details: values.details ?? '',
      })
      toast.success('Reporte enviado', 'Nuestro equipo revisará el caso. Gracias por cuidar la comunidad.')
      reset()
      onClose()
    } catch (error) {
      toast.error('No se pudo enviar el reporte', safeErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open && Boolean(profile)}
      onClose={close}
      title="Reportar perfil"
      description={
        profile
          ? `Cuéntanos qué ocurre con el perfil de ${profile.fullName}. Tu reporte es confidencial.`
          : undefined
      }
      size="sm"
    >
      <form id="report-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>Usa este formulario solo para situaciones que afecten la seguridad o el respeto dentro de la comunidad.</p>
        </div>
        <Select label="Motivo" error={errors.reason?.message} {...register('reason')}>
          {REPORT_REASONS.map((reason) => (
            <option key={reason.value} value={reason.value}>
              {reason.label}
            </option>
          ))}
        </Select>
        <Textarea
          label="Detalles"
          optional
          placeholder="Describe brevemente lo que sucedió (opcional)."
          error={errors.details?.message}
          maxLength={600}
          {...register('details')}
        />
      </form>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={close} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" form="report-form" variant="danger" loading={submitting}>
          Enviar reporte
        </Button>
      </div>
    </Modal>
  )
}
