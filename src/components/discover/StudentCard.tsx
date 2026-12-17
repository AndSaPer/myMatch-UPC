import { UserPlus, X } from 'lucide-react'
import type { PublicProfile } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { InterestChip, ModeBadge, ProfileFacts, ProfileHeadline } from '../profile/ProfileBits'

interface StudentCardProps {
  profile: PublicProfile
  onInterest: () => void
  onPass: () => void
  onOpen: () => void
  pendingAction?: 'interest' | 'pass' | null
  disabled?: boolean
}

export function StudentCard({
  profile,
  onInterest,
  onPass,
  onOpen,
  pendingAction = null,
  disabled = false,
}: StudentCardProps) {
  const visibleInterests = profile.interests.slice(0, 4)
  const hiddenCount = profile.interests.length - visibleInterests.length

  return (
    <article className="group flex animate-fade-up flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative h-20 overflow-hidden bg-gradient-to-r from-brand-500 via-brand-400 to-violet-400">
        <div className="pattern-dots absolute inset-0 opacity-60" aria-hidden />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="-mt-9 flex items-end justify-between gap-3">
          <Avatar
            name={profile.fullName}
            src={profile.avatarUrl}
            size="lg"
            ring
            className="!ring-4 !ring-white shadow-soft"
          />
          <ModeBadge mode={profile.connectionMode} />
        </div>

        <div className="mt-3">
          <h3 className="font-display text-lg font-bold leading-tight text-ink">
            {profile.fullName}
            {profile.age !== null && (
              <span className="ml-1.5 text-sm font-semibold text-slate-400">{profile.age}</span>
            )}
          </h3>
          <div className="mt-1.5">
            <ProfileHeadline profile={profile} />
          </div>
        </div>

        <ProfileFacts profile={profile} className="mt-3" />

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {profile.bio || 'Este estudiante todavía no escribió su biografía.'}
        </p>

        {profile.interests.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleInterests.map((interest) => (
              <InterestChip key={interest.id} interest={interest} />
            ))}
            {hiddenCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                +{hiddenCount}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-400">Perfil estudiantil</span>
          <button
            type="button"
            onClick={onOpen}
            className="rounded-lg text-xs font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
          >
            Ver perfil completo
          </button>
        </div>

        <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
          <Button
            variant="outline"
            onClick={onPass}
            loading={pendingAction === 'pass'}
            disabled={disabled}
            aria-label={`Pasar el perfil de ${profile.fullName}`}
          >
            {pendingAction !== 'pass' && <X className="h-4 w-4" aria-hidden />}
            Pasar
          </Button>
          <Button
            onClick={onInterest}
            loading={pendingAction === 'interest'}
            disabled={disabled}
            aria-label={`Enviar solicitud de conexión a ${profile.fullName}`}
          >
            {pendingAction !== 'interest' && <UserPlus className="h-4 w-4" aria-hidden />}
            Me interesa
          </Button>
        </div>
      </div>
    </article>
  )
}
