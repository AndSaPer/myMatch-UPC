import { useEffect, useState } from 'react'
import { Ban, Flag, UserPlus, X } from 'lucide-react'
import type { PublicProfile } from '../../types'
import { connectionModeDescription, careerName, facultyName } from '../../config/catalog'
import { repository } from '../../services'
import { safeErrorMessage } from '../../lib/utils'
import { useToast } from '../../context/ToastContext'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { InterestChip, ModeBadge, ProfileFacts } from '../profile/ProfileBits'
import { ReportModal } from '../safety/ReportModal'

interface ProfileDetailModalProps {
  open: boolean
  onClose: () => void
  profile: PublicProfile | null
  onInterest?: () => void
  onPass?: () => void
  pendingAction?: 'interest' | 'pass' | null
  onBlocked?: (profileId: string) => void
}

export function ProfileDetailModal({
  open,
  onClose,
  profile,
  onInterest,
  onPass,
  pendingAction = null,
  onBlocked,
}: ProfileDetailModalProps) {
  const toast = useToast()
  const [reportOpen, setReportOpen] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  const [blocking, setBlocking] = useState(false)

  useEffect(() => {
    if (!open) {
      setReportOpen(false)
      setConfirmBlock(false)
      setBlocking(false)
    }
  }, [open])

  if (!profile) return null

  const hasActions = Boolean(onInterest && onPass)

  const handleBlock = async () => {
    setBlocking(true)
    try {
      await repository.safety.block(profile.id)
      toast.success('Usuario bloqueado', 'Ya no verán tus perfiles ni podrán enviarse solicitudes.')
      onBlocked?.(profile.id)
      onClose()
    } catch (error) {
      toast.error('No se pudo bloquear al usuario', safeErrorMessage(error))
    } finally {
      setBlocking(false)
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Perfil del estudiante"
        size="lg"
        footer={
          hasActions ? (
            <>
              <Button variant="outline" onClick={onPass} loading={pendingAction === 'pass'} disabled={blocking}>
                {pendingAction !== 'pass' && <X className="h-4 w-4" aria-hidden />}
                Pasar
              </Button>
              <Button onClick={onInterest} loading={pendingAction === 'interest'} disabled={blocking}>
                {pendingAction !== 'interest' && <UserPlus className="h-4 w-4" aria-hidden />}
                Me interesa
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          )
        }
      >
        <div className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={profile.fullName} src={profile.avatarUrl} size="xl" className="shadow-soft" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-2xl font-bold text-ink">
                  {profile.fullName}
                  {profile.age !== null && (
                    <span className="ml-2 text-base font-semibold text-slate-400">{profile.age} años</span>
                  )}
                </h3>
                <ModeBadge mode={profile.connectionMode} />
              </div>
              <p className="mt-1 text-sm font-semibold text-brand-700">{careerName(profile.careerId)}</p>
              <p className="text-xs text-slate-500">{facultyName(profile.facultyId)}</p>
            </div>
          </div>

          <ProfileFacts profile={profile} />

          <section>
            <h4 className="text-sm font-bold text-ink">Sobre mí</h4>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {profile.bio || 'Este estudiante todavía no escribió su biografía.'}
            </p>
          </section>

          <section>
            <h4 className="text-sm font-bold text-ink">Intereses</h4>
            {profile.interests.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {profile.interests.map((interest) => (
                  <InterestChip key={interest.id} interest={interest} />
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">Sin intereses registrados.</p>
            )}
          </section>

          <section className="rounded-2xl bg-slate-50 p-4">
            <h4 className="text-sm font-bold text-ink">Busca conectar de forma {profile.connectionMode === 'both' ? 'social y académica' : profile.connectionMode === 'social' ? 'social' : 'académica'}</h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {connectionModeDescription(profile.connectionMode)}
            </p>
          </section>

          {confirmBlock ? (
            <section className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <h4 className="text-sm font-bold text-rose-800">¿Bloquear a {profile.fullName}?</h4>
              <p className="mt-1 text-sm leading-relaxed text-rose-700">
                Dejarán de verse en Descubrir, se cancelarán las solicitudes pendientes entre ambos y no
                podrán volver a contactarse. Puedes desbloquearlo desde Configuración.
              </p>
              <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => setConfirmBlock(false)} disabled={blocking}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={handleBlock} loading={blocking}>
                  Sí, bloquear
                </Button>
              </div>
            </section>
          ) : (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-500 transition hover:text-amber-700"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden />
                Reportar perfil
              </button>
              <button
                type="button"
                onClick={() => setConfirmBlock(true)}
                className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-500 transition hover:text-rose-700"
              >
                <Ban className="h-3.5 w-3.5" aria-hidden />
                Bloquear usuario
              </button>
            </div>
          )}
        </div>
      </Modal>

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} profile={profile} />
    </>
  )
}
