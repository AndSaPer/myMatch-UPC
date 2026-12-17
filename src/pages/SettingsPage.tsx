import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Ban,
  Eye,
  EyeOff,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserX,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../context/ToastContext'
import { repository } from '../services'
import type { BlockedProfile } from '../types'
import { formatDate, safeErrorMessage } from '../lib/utils'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Textarea } from '../components/ui/Field'
import { Toggle } from '../components/ui/Toggle'

export function SettingsPage() {
  const { profile, setProfile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [savingPrivacy, setSavingPrivacy] = useState(false)
  const [blocked, setBlocked] = useState<BlockedProfile[]>([])
  const [loadingBlocked, setLoadingBlocked] = useState(true)
  const [blockedError, setBlockedError] = useState<string | null>(null)
  const [reloadBlockedKey, setReloadBlockedKey] = useState(0)
  const [unblockingId, setUnblockingId] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  const [deletionOpen, setDeletionOpen] = useState(false)
  const [deletionReason, setDeletionReason] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deletionRequested, setDeletionRequested] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoadingBlocked(true)
    setBlockedError(null)
    repository.safety
      .listBlocked()
      .then((items) => {
        if (!cancelled) setBlocked(items)
      })
      .catch((error) => {
        if (!cancelled) setBlockedError(safeErrorMessage(error, 'No pudimos cargar tu lista de bloqueados.'))
      })
      .finally(() => {
        if (!cancelled) setLoadingBlocked(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadBlockedKey])

  if (!profile || !user) return null

  const changePrivacy = async (patch: { showAge?: boolean; isDiscoverable?: boolean }) => {
    if (savingPrivacy) return
    const nextShowAge = patch.showAge ?? profile.showAge
    const nextDiscoverable = patch.isDiscoverable ?? profile.isDiscoverable
    setSavingPrivacy(true)
    try {
      if (patch.isDiscoverable !== undefined) {
        await repository.profiles.setDiscoverable(nextDiscoverable)
        setProfile({ ...profile, isDiscoverable: nextDiscoverable })
      }
      if (patch.showAge !== undefined) {
        const saved = await repository.profiles.updateMine({
          fullName: profile.fullName,
          avatarUrl: profile.avatarUrl,
          birthDate: profile.birthDate ?? '',
          facultyId: profile.facultyId ?? '',
          careerId: profile.careerId ?? '',
          cycle: profile.cycle ?? 1,
          campus: profile.campus ?? '',
          bio: profile.bio,
          connectionMode: profile.connectionMode,
          showAge: nextShowAge,
          isDiscoverable: nextDiscoverable,
          interestIds: profile.interests.map((interest) => interest.id),
        })
        setProfile(saved)
      }
      if (patch.isDiscoverable !== undefined && patch.showAge !== undefined) {
        // Ambos cambios se aplicaron en dos pasos; el segundo ya incluyó el nuevo estado.
      }
      toast.success('Privacidad actualizada', 'Tus preferencias se guardaron correctamente.')
    } catch (error) {
      toast.error('No se pudo actualizar tu privacidad', safeErrorMessage(error))
    } finally {
      setSavingPrivacy(false)
    }
  }

  const handleUnblock = async (item: BlockedProfile) => {
    setUnblockingId(item.id)
    try {
      await repository.safety.unblock(item.id)
      setBlocked((previous) => previous.filter((blockedItem) => blockedItem.id !== item.id))
      toast.success('Usuario desbloqueado', `${item.profile.fullName} podrá volver a aparecer en Descubrir.`)
    } catch (error) {
      toast.error('No se pudo desbloquear', safeErrorMessage(error))
    } finally {
      setUnblockingId(null)
    }
  }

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

  const submitDeletion = async () => {
    setDeleting(true)
    try {
      await repository.safety.requestDeletion(deletionReason.trim())
      setDeletionOpen(false)
      setDeletionReason('')
      setDeletionRequested(true)
      toast.success('Solicitud registrada', 'El equipo administrador revisará tu solicitud de eliminación.')
    } catch (error) {
      toast.error('No se pudo enviar la solicitud', safeErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <span className="eyebrow">Configuración</span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">Privacidad y cuenta</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          Controla qué información comparten otros estudiantes y gestiona tu cuenta.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {/* CUENTA */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <MailCheck className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Cuenta</h2>
              <p className="text-xs text-slate-500">Datos de acceso. No son visibles para otros estudiantes.</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Correo institucional</p>
              <p className="mt-0.5 break-all text-sm font-semibold text-ink">{user.email}</p>
            </div>
            <Badge tone={user.emailConfirmed ? 'emerald' : 'amber'}>
              {user.emailConfirmed ? 'Verificado' : 'Pendiente de verificación'}
            </Badge>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            Verificar tu correo acredita el acceso a esa cuenta institucional; no confirma tu matrícula vigente
            ni implica un vínculo oficial con la universidad.
          </p>
        </section>

        {/* PRIVACIDAD */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <ShieldCheck className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Privacidad del perfil</h2>
              <p className="text-xs text-slate-500">Los cambios se guardan al instante.</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
              {profile.isDiscoverable ? (
                <Eye className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden />
              ) : (
                <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden />
              )}
              <div className="flex-1">
                <Toggle
                  checked={profile.isDiscoverable}
                  onChange={(value) => void changePrivacy({ isDiscoverable: value })}
                  disabled={savingPrivacy}
                  label="Aparecer en Descubrir"
                  description="Si lo desactivas, tu perfil deja de mostrarse a otros estudiantes. Tus conexiones y solicitudes existentes se conservan."
                />
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
              {profile.showAge ? (
                <Eye className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden />
              ) : (
                <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden />
              )}
              <div className="flex-1">
                <Toggle
                  checked={profile.showAge}
                  onChange={(value) => void changePrivacy({ showAge: value })}
                  disabled={savingPrivacy}
                  label="Mostrar mi edad"
                  description="Solo se muestra tu edad (calculada), nunca tu fecha de nacimiento. Si está desactivado, otros estudiantes no la verán."
                />
              </div>
            </div>
          </div>
        </section>

        {/* BLOQUEADOS */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Ban className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink">Usuarios bloqueados</h2>
                <p className="text-xs text-slate-500">No se ven entre sí en Descubrir ni pueden enviarse solicitudes.</p>
              </div>
            </div>
            {blocked.length > 0 && <Badge tone="slate">{blocked.length}</Badge>}
          </div>

          <div className="mt-5">
            {loadingBlocked && (
              <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden />
                Cargando lista…
              </div>
            )}

            {!loadingBlocked && blockedError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <p>{blockedError}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setReloadBlockedKey((key) => key + 1)}
                >
                  Reintentar
                </Button>
              </div>
            )}

            {!loadingBlocked && !blockedError && blocked.length === 0 && (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-slate-500">
                <UserX className="h-5 w-5 shrink-0 text-slate-400" aria-hidden />
                No has bloqueado a ningún estudiante. Puedes hacerlo desde el perfil completo de una persona.
              </div>
            )}

            {!loadingBlocked && !blockedError && blocked.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {blocked.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar name={item.profile.fullName} src={item.profile.avatarUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{item.profile.fullName}</p>
                      <p className="text-xs text-slate-500">Bloqueado el {formatDate(item.blockedAt)}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleUnblock(item)}
                      loading={unblockingId === item.id}
                      disabled={unblockingId !== null && unblockingId !== item.id}
                    >
                      Desbloquear
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* SESIÓN Y CUENTA */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
          <h2 className="text-base font-bold text-ink">Sesión y eliminación de cuenta</h2>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">Cerrar sesión</p>
              <p className="text-xs text-slate-500">Sal de myMatch-UPC en este dispositivo.</p>
            </div>
            <Button variant="outline" onClick={handleSignOut} loading={signingOut}>
              {!signingOut && <LogOut className="h-4 w-4" aria-hidden />}
              Cerrar sesión
            </Button>
          </div>

          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-rose-900">Eliminar mi cuenta</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-rose-800">
                    Envía una solicitud al equipo administrador. Cuando se procese, se eliminarán tu perfil,
                    intereses, solicitudes, conexiones y reportes asociados.
                  </p>
                </div>
              </div>
              <Button
                variant="danger"
                onClick={() => setDeletionOpen(true)}
                disabled={deletionRequested}
                className="shrink-0"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                {deletionRequested ? 'Solicitud enviada' : 'Solicitar eliminación'}
              </Button>
            </div>
            {deletionRequested && (
              <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-xs font-medium text-rose-800">
                Tu solicitud quedó registrada. El equipo administrador la revisará y se comunicará contigo por
                tu correo institucional.
              </p>
            )}
          </div>
        </section>
      </div>

      <Modal
        open={deletionOpen}
        onClose={() => {
          if (!deleting) setDeletionOpen(false)
        }}
        title="Solicitar eliminación de cuenta"
        description="Esta acción registra una solicitud de eliminación. El equipo administrador la procesará y eliminará tus datos asociados."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletionOpen(false)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void submitDeletion()} loading={deleting}>
              Enviar solicitud
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-relaxed text-rose-800">
            Una vez eliminada la cuenta no podrás recuperar tu perfil, tus conexiones ni tus solicitudes.
          </div>
          <Textarea
            label="¿Quieres contarnos el motivo?"
            optional
            placeholder="Tu opinión nos ayuda a mejorar (opcional)."
            maxLength={300}
            value={deletionReason}
            onChange={(event) => setDeletionReason(event.target.value)}
          />
        </div>
      </Modal>
    </div>
  )
}
