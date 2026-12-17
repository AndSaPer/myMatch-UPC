import { Check, Clock, Eye, UserRound, X } from 'lucide-react'
import type { Connection, ConnectionRequest } from '../../types'
import { formatDate, timeAgo } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { InterestChip, ModeBadge, ProfileFacts, ProfileHeadline } from '../profile/ProfileBits'

type PendingAction = 'accept' | 'reject' | 'cancel' | null

interface RequestCardProps {
  request: ConnectionRequest
  pendingAction: PendingAction
  onAccept: () => void
  onReject: () => void
  onCancel: () => void
  onOpen: () => void
  disabled?: boolean
}

function RequestStatusBadge({ request }: { request: ConnectionRequest }) {
  if (request.status === 'pending' && request.direction === 'incoming') {
    return (
      <Badge tone="amber" icon={<Clock className="h-3 w-3" aria-hidden />}>
        Espera tu respuesta
      </Badge>
    )
  }
  if (request.status === 'pending') {
    return (
      <Badge tone="sky" icon={<Clock className="h-3 w-3" aria-hidden />}>
        Esperando respuesta
      </Badge>
    )
  }
  if (request.status === 'accepted') {
    return (
      <Badge tone="emerald" icon={<Check className="h-3 w-3" aria-hidden />}>
        Aceptada
      </Badge>
    )
  }
  if (request.status === 'rejected') return <Badge tone="rose">Rechazada</Badge>
  return <Badge tone="slate">Cancelada</Badge>
}

export function RequestCard({
  request,
  pendingAction,
  onAccept,
  onReject,
  onCancel,
  onOpen,
  disabled = false,
}: RequestCardProps) {
  const { profile } = request
  const pending = request.status === 'pending'

  return (
    <article className="flex animate-fade-up flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
      <div className="flex items-start gap-4">
        <Avatar name={profile.fullName} src={profile.avatarUrl} size="lg" className="shadow-soft" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold leading-tight text-ink">
                {profile.fullName}
                {profile.age !== null && (
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">{profile.age}</span>
                )}
              </h3>
              <div className="mt-1">
                <ProfileHeadline profile={profile} />
              </div>
            </div>
            <RequestStatusBadge request={request} />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ProfileFacts profile={profile} />
        <ModeBadge mode={profile.connectionMode} />
      </div>

      {profile.bio && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{profile.bio}</p>
      )}

      {profile.interests.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {profile.interests.slice(0, 4).map((interest) => (
            <InterestChip key={interest.id} interest={interest} />
          ))}
          {profile.interests.length > 4 && (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
              +{profile.interests.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          {request.direction === 'incoming' ? 'Recibida' : 'Enviada'} {timeAgo(request.createdAt)}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onOpen} disabled={disabled}>
            <Eye className="h-4 w-4" aria-hidden />
            Ver perfil
          </Button>

          {pending && request.direction === 'incoming' && (
            <>
              <Button
                variant="danger"
                size="sm"
                onClick={onReject}
                loading={pendingAction === 'reject'}
                disabled={disabled}
              >
                {pendingAction !== 'reject' && <X className="h-4 w-4" aria-hidden />}
                Rechazar
              </Button>
              <Button
                size="sm"
                onClick={onAccept}
                loading={pendingAction === 'accept'}
                disabled={disabled}
              >
                {pendingAction !== 'accept' && <Check className="h-4 w-4" aria-hidden />}
                Aceptar
              </Button>
            </>
          )}

          {pending && request.direction === 'outgoing' && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
              loading={pendingAction === 'cancel'}
              disabled={disabled}
            >
              {pendingAction !== 'cancel' && <X className="h-4 w-4" aria-hidden />}
              Cancelar solicitud
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export function ConnectionCard({
  connection,
  onOpen,
}: {
  connection: Connection
  onOpen: () => void
}) {
  const { profile } = connection
  return (
    <article className="flex animate-fade-up flex-col rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft transition hover:shadow-card">
      <div className="flex items-start gap-4">
        <Avatar name={profile.fullName} src={profile.avatarUrl} size="lg" className="shadow-soft" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold leading-tight text-ink">
                {profile.fullName}
                {profile.age !== null && (
                  <span className="ml-1.5 text-sm font-semibold text-slate-400">{profile.age}</span>
                )}
              </h3>
              <div className="mt-1">
                <ProfileHeadline profile={profile} />
              </div>
            </div>
            <Badge tone="emerald" icon={<Check className="h-3 w-3" aria-hidden />}>
              Conectados
            </Badge>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ProfileFacts profile={profile} />
        <ModeBadge mode={profile.connectionMode} />
      </div>

      {profile.bio && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{profile.bio}</p>}

      {profile.interests.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {profile.interests.slice(0, 4).map((interest) => (
            <InterestChip key={interest.id} interest={interest} />
          ))}
          {profile.interests.length > 4 && (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
              +{profile.interests.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">Conectados desde el {formatDate(connection.createdAt)}</p>
        <Button variant="outline" size="sm" onClick={onOpen}>
          <UserRound className="h-4 w-4" aria-hidden />
          Ver perfil
        </Button>
      </div>
    </article>
  )
}
