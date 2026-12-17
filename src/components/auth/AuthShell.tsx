import type { ReactNode } from 'react'
import { CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { Logo } from '../ui/Logo'

type Side = 'login' | 'register' | 'recovery'

const SIDE_CONTENT: Record<Side, { title: string; text: string; points: string[] }> = {
  login: {
    title: 'Qué bueno verte de nuevo',
    text: 'Tus conexiones, solicitudes y perfiles descubiertos te están esperando.',
    points: [
      'Revisa las solicitudes que recibiste',
      'Descubre estudiantes que comparten tus intereses',
      'Ajusta tu privacidad cuando quieras',
    ],
  },
  register: {
    title: 'Tu comunidad universitaria empieza aquí',
    text: 'Crea tu cuenta con tu correo UPC y arma un perfil que hable de ti.',
    points: [
      'Solo correos institucionales de la UPC',
      'Tú decides qué información mostrar',
      'Conexiones solo cuando ambos aceptan',
    ],
  },
  recovery: {
    title: 'Recupera el acceso a tu cuenta',
    text: 'Te enviaremos un enlace seguro a tu correo institucional para crear una nueva contraseña.',
    points: [
      'El enlace vence en poco tiempo por seguridad',
      'Nunca compartas tu contraseña ni el enlace',
      'Si no llega, revisa spam o vuelve a intentarlo',
    ],
  },
}

export function AuthShell({
  side,
  title,
  subtitle,
  children,
  wide = false,
}: {
  side: Side
  title: string
  subtitle?: string
  children: ReactNode
  wide?: boolean
}) {
  const content = SIDE_CONTENT[side]

  return (
    <div className="container py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-4xl border border-slate-200/80 bg-white shadow-card lg:grid-cols-[1.05fr_0.95fr]">
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-6 lg:hidden">
            <Logo to="/" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-slate-500">{subtitle}</p>}
          <div className={wide ? 'mt-7' : 'mt-7 max-w-md'}>{children}</div>
        </div>

        <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pattern-grid absolute inset-0 opacity-[0.08]" aria-hidden />
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/40 blur-3xl" aria-hidden />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-100">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              myMatch-UPC
            </span>
            <h2 className="mt-5 text-balance font-display text-3xl font-extrabold leading-tight">
              {content.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{content.text}</p>
            <ul className="mt-7 space-y-3">
              {content.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-brand-200">
                {side === 'recovery' ? (
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                ) : (
                  <HeartHandshake className="h-5 w-5" aria-hidden />
                )}
              </span>
              <p className="text-xs leading-relaxed text-slate-300">
                Verificar tu correo acredita el acceso a esa cuenta institucional. No confirma tu matrícula
                vigente ni implica un vínculo oficial con la universidad.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
