import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface TabItem {
  id: string
  label: string
  count?: number
  icon?: LucideIcon
}

interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  className?: string
  ariaLabel?: string
}

export function Tabs({ items, value, onChange, className, ariaLabel = 'Secciones' }: TabsProps) {
  return (
    // En móvil las pestañas se acomodan en varias filas para que ninguna quede cortada.
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 shadow-soft sm:flex-nowrap', className)}
    >
      {items.map((item) => {
        const active = item.id === value
        const Icon = item.icon
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'inline-flex flex-1 basis-[calc(50%-0.375rem)] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition sm:basis-0',
              active ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/25' : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
            )}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden />}
            {item.label}
            {typeof item.count === 'number' && item.count > 0 && (
              <span
                className={cn(
                  'inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none',
                  active ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700',
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
