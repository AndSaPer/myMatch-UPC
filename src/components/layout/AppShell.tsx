import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Compass,
  FlaskConical,
  LogOut,
  Pencil,
  Settings,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../context/ToastContext'
import { cn, safeErrorMessage } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Logo } from '../ui/Logo'

const NAV_ITEMS = [
  { to: '/descubrir', label: 'Descubrir', icon: Compass },
  { to: '/conexiones', label: 'Conexiones', icon: UsersRound },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
]

const BOTTOM_ITEMS = [
  { to: '/descubrir', label: 'Descubrir', icon: Compass },
  { to: '/conexiones', label: 'Conexiones', icon: UsersRound },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
  { to: '/configuracion', label: 'Ajustes', icon: Settings },
]

function DemoBanner() {
  const { mode, signOut } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  if (mode !== 'local') return null

  const exitDemo = async () => {
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      toast.error('No se pudo salir de la demo', safeErrorMessage(error))
    }
  }

  return (
    <div className="border-b border-violet-200 bg-violet-50">
      <div className="container flex items-center justify-between gap-3 py-2">
        <p className="flex items-center gap-2 text-xs leading-snug text-violet-800 sm:text-sm">
          <FlaskConical className="h-4 w-4 shrink-0" aria-hidden />
          <span>
            <strong>Modo demostración:</strong> los perfiles y conexiones son ficticios y solo existen en este
            navegador. No hay cuentas reales.
          </span>
        </p>
        <button
          type="button"
          onClick={exitDemo}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          Salir
        </button>
      </div>
    </div>
  )
}

function UserMenu() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleSignOut = async () => {
    setOpen(false)
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      toast.error('No se pudo cerrar sesión', safeErrorMessage(error))
    }
  }

  const name = profile?.fullName || user?.email || 'Estudiante'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 text-left transition hover:border-brand-200 hover:bg-brand-50/50"
      >
        <Avatar name={name} src={profile?.avatarUrl} size="sm" />
        <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-ink sm:block">{name}</span>
        <ChevronDown className={cn('h-4 w-4 text-slate-400 transition', open && 'rotate-180')} aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card"
        >
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="truncate text-sm font-bold text-ink">{name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email ?? 'Sesión de demostración'}</p>
          </div>
          <Link
            to="/perfil"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <UserRound className="h-4 w-4 text-slate-400" aria-hidden />
            Ver mi perfil
          </Link>
          <Link
            to="/perfil/editar"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <Pencil className="h-4 w-4 text-slate-400" aria-hidden />
            Editar perfil
          </Link>
          <Link
            to="/configuracion"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <Settings className="h-4 w-4 text-slate-400" aria-hidden />
            Configuración
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4 text-slate-400" aria-hidden />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}

export function AppShell() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <DemoBanner />
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Logo to="/descubrir" />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación de la app">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
                  )
                }
              >
                <item.icon className="h-4 w-4" aria-hidden />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <UserMenu />
        </div>
      </header>

      <main className="container w-full max-w-6xl flex-1 py-6 pb-28 md:py-8 md:pb-12">
        <Outlet />
      </main>

      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-xl md:hidden"
        aria-label="Navegación móvil"
      >
        <div className="grid grid-cols-4">
          {BOTTOM_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition',
                  isActive ? 'text-brand-600' : 'text-slate-500 hover:text-ink',
                )
              }
            >
              <item.icon className="h-5 w-5" aria-hidden />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
