import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Logo } from '../ui/Logo'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../lib/utils'

const LANDING_LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#funciones', label: 'Funciones' },
  { href: '#facultades', label: 'Facultades' },
  { href: '#seguridad', label: 'Seguridad' },
  { href: '#preguntas', label: 'Preguntas' },
]

function Header({ variant }: { variant: 'landing' | 'auth' }) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Logo />

        {variant === 'landing' ? (
          <>
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
              {LANDING_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <Link to="/descubrir">
                  <Button size="sm">
                    Ir a la app
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">
                      Iniciar sesión
                    </Button>
                  </Link>
                  <Link to="/registro">
                    <Button size="sm">Crear cuenta</Button>
                  </Link>
                </>
              )}
            </div>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink transition hover:bg-slate-100 sm:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-ink"
          >
            Volver al inicio
          </Link>
        )}
      </div>

      {variant === 'landing' && open && (
        <div className="border-t border-slate-100 bg-white sm:hidden">
          <nav className="container flex flex-col gap-1 py-3" aria-label="Navegación móvil">
            {LANDING_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              {user ? (
                <Link to="/descubrir" className="col-span-2" onClick={() => setOpen(false)}>
                  <Button fullWidth>Ir a la app</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)}>
                    <Button variant="outline" fullWidth>
                      Iniciar sesión
                    </Button>
                  </Link>
                  <Link to="/registro" onClick={() => setOpen(false)}>
                    <Button fullWidth>Crear cuenta</Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

const FOOTER_LINKS = [
  {
    title: 'Producto',
    links: [
      { label: 'Cómo funciona', href: '/#como-funciona' },
      { label: 'Funciones', href: '/#funciones' },
      { label: 'Facultades', href: '/#facultades' },
    ],
  },
  {
    title: 'Comunidad',
    links: [
      { label: 'Seguridad', href: '/#seguridad' },
      { label: 'Preguntas frecuentes', href: '/#preguntas' },
      { label: 'Crear cuenta', to: '/registro' },
    ],
  },
]

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            La plataforma que ayuda a estudiantes de pregrado de la UPC a encontrar compañeros de estudio,
            ampliar su círculo universitario y compartir intereses.
          </p>
        </div>
        {FOOTER_LINKS.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-bold text-ink">{column.title}</h3>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  {'to' in link && link.to ? (
                    <Link to={link.to} className="text-sm text-slate-500 transition hover:text-brand-600">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className="text-sm text-slate-500 transition hover:text-brand-600">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-100">
        <div className="container flex flex-col gap-2 py-5 text-xs leading-relaxed text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} myMatch-UPC. Proyecto universitario.</p>
          <p className="max-w-2xl md:text-right">
            Verificar un correo @upc.edu.pe acredita el acceso a esa cuenta, no la matrícula vigente ni un
            vínculo oficial con la universidad.
          </p>
        </div>
      </div>
    </footer>
  )
}

export function PublicLayout({ variant = 'landing' }: { variant?: 'landing' | 'auth' }) {
  return (
    <div className={cn('flex min-h-screen flex-col', variant === 'auth' ? 'bg-canvas' : 'bg-white')}>
      <Header variant={variant} />
      <main className="flex-1">
        <Outlet />
      </main>
      {variant === 'landing' && <Footer />}
      {variant === 'auth' && (
        <footer className="border-t border-slate-200/70 bg-white/60">
          <div className="container py-4 text-center text-xs text-slate-400">
            myMatch-UPC · Verificar tu correo institucional acredita el acceso a esa cuenta, no la matrícula
            vigente.
          </div>
        </footer>
      )}
    </div>
  )
}

/** Enlace de navegación para las secciones internas. */
export function AppNavLink({
  to,
  children,
  onClick,
}: {
  to: string
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition',
          isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
        )
      }
    >
      {children}
    </NavLink>
  )
}
