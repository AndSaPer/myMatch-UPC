import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

interface LogoProps {
  to?: string
  className?: string
  compact?: boolean
  variant?: 'dark' | 'light'
}

export function Logo({ to = '/', className, compact = false, variant = 'dark' }: LogoProps) {
  const content = (
    <>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-sm shadow-brand-500/30">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden>
          <path
            d="M5 17V8.2c0-1.1 1.3-1.6 2-.8L12 13l5-5.6c.7-.8 2-.3 2 .8V17"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-violet-500" />
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5 font-display text-lg font-extrabold tracking-tight">
          <span className={variant === 'light' ? 'text-white' : 'text-ink'}>myMatch</span>
          <span className={variant === 'light' ? 'text-brand-200' : 'text-brand-500'}>UPC</span>
        </span>
      )}
    </>
  )

  const classes = cn('inline-flex items-center gap-2.5 rounded-xl', className)
  if (!to) return <span className={classes}>{content}</span>
  return (
    <Link to={to} className={classes} aria-label="myMatch-UPC, ir al inicio">
      {content}
    </Link>
  )
}
