import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500" role="status">
      <Loader2 className={cn('h-5 w-5 animate-spin text-brand-500', className)} aria-hidden />
      {label && <span>{label}</span>}
      <span className="sr-only">{label ?? 'Cargando'}</span>
    </span>
  )
}

export function FullPageLoader({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-500">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50">
        <Loader2 className="h-6 w-6 animate-spin text-brand-500" aria-hidden />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
