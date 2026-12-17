import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

export function NotFoundPage() {
  const { user } = useAuth()
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-10">
      <div className="pattern-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative w-full max-w-md rounded-4xl border border-slate-200/80 bg-white p-8 text-center shadow-card">
        <Logo />
        <p className="mt-6 font-display text-6xl font-extrabold text-gradient">404</p>
        <h1 className="mt-3 font-display text-xl font-extrabold text-ink">No encontramos esta página</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Es posible que el enlace haya cambiado o que la página ya no exista. Vuelve al inicio para seguir
          explorando.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link to="/">
            <Button fullWidth>
              <Home className="h-4 w-4" aria-hidden />
              Ir al inicio
            </Button>
          </Link>
          {user && (
            <Link to="/descubrir">
              <Button variant="outline" fullWidth>
                <Compass className="h-4 w-4" aria-hidden />
                Ir a Descubrir
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
