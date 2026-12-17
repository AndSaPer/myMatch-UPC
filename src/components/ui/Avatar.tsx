import { useEffect, useState } from 'react'
import { cn, avatarGradient, initials } from '../../lib/utils'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const SIZES: Record<AvatarSize, string> = {
  xs: 'h-8 w-8 text-[11px]',
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-20 w-20 text-xl',
  '2xl': 'h-28 w-28 text-3xl',
}

interface AvatarProps {
  name: string
  src?: string | null
  size?: AvatarSize
  className?: string
  ring?: boolean
}

export function Avatar({ name, src, size = 'md', className, ring = false }: AvatarProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const showImage = Boolean(src) && !failed
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-bold text-white',
        SIZES[size],
        !showImage && `bg-gradient-to-br ${avatarGradient(name || 'estudiante')}`,
        ring && 'ring-2 ring-white',
        className,
      )}
      aria-hidden={showImage ? undefined : true}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={`Foto de ${name}`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        initials(name)
      )}
    </span>
  )
}
