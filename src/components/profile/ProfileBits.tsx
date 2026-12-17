import { BookOpen, GraduationCap, HeartHandshake, Layers, MapPin, Sparkles, Users } from 'lucide-react'
import { careerName, connectionModeLabel, facultyName } from '../../config/catalog'
import type { ConnectionMode, Interest, PublicProfile } from '../../types'
import { cn } from '../../lib/utils'

export function InterestChip({ interest, className }: { interest: Interest; className?: string }) {
  const academic = interest.kind === 'academic'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
        academic
          ? 'border-brand-100 bg-brand-50 text-brand-700'
          : 'border-violet-100 bg-violet-50 text-violet-700',
        className,
      )}
    >
      {academic ? (
        <BookOpen className="h-3 w-3" aria-hidden />
      ) : (
        <Sparkles className="h-3 w-3" aria-hidden />
      )}
      {interest.name}
    </span>
  )
}

const MODE_STYLES: Record<ConnectionMode, { className: string; icon: typeof Users }> = {
  social: { className: 'border-violet-200 bg-violet-50 text-violet-700', icon: Users },
  academic: { className: 'border-brand-200 bg-brand-50 text-brand-700', icon: GraduationCap },
  both: { className: 'border-emerald-200 bg-emerald-50 text-emerald-700', icon: HeartHandshake },
}

export function ModeBadge({ mode, className }: { mode: ConnectionMode; className?: string }) {
  const { className: tone, icon: Icon } = MODE_STYLES[mode]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        tone,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {connectionModeLabel(mode)}
    </span>
  )
}

export function ProfileFacts({ profile, className }: { profile: PublicProfile; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600', className)}>
      <span className="inline-flex items-center gap-1.5">
        <Layers className="h-4 w-4 text-brand-500" aria-hidden />
        Ciclo {profile.cycle ?? '—'}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MapPin className="h-4 w-4 text-brand-500" aria-hidden />
        {profile.campus ?? 'Campus no indicado'}
      </span>
      {profile.age !== null && (
        <span className="inline-flex items-center gap-1.5">
          <span className="text-slate-400">Edad</span>
          {profile.age} años
        </span>
      )}
    </div>
  )
}

export function ProfileHeadline({ profile }: { profile: PublicProfile }) {
  return (
    <div>
      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
        <GraduationCap className="h-4 w-4" aria-hidden />
        {careerName(profile.careerId)}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{facultyName(profile.facultyId)}</p>
    </div>
  )
}
