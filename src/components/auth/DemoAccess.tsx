import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlaskConical, Info } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../context/ToastContext'
import { safeErrorMessage } from '../../lib/utils'
import { Button } from '../ui/Button'

/**
 * Acceso explícito al modo demostración local.
 * Solo aparece cuando Supabase no está configurado.
 */
export function DemoAccess() {
  const { demoAvailable, startDemo } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [loading, setLoading] = useState(false)

  if (!demoAvailable) return null

  const handleDemo = async () => {
    setLoading(true)
    try {
      await startDemo()
      navigate('/descubrir', { replace: true })
    } catch (error) {
      toast.error('No se pudo iniciar la demostración', safeErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
          <FlaskConical className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-violet-900">Supabase aún no está configurado</p>
          <p className="mt-1 text-xs leading-relaxed text-violet-800">
            Para registrarte e iniciar sesión con tu correo UPC falta conectar tu proyecto de Supabase
            (instrucciones en el README). Mientras tanto, puedes explorar la interfaz con datos ficticios
            guardados solo en este navegador.
          </p>
          <Button
            type="button"
            variant="violet"
            size="sm"
            className="mt-3"
            onClick={handleDemo}
            loading={loading}
          >
            {!loading && <FlaskConical className="h-4 w-4" aria-hidden />}
            Explorar demostración
          </Button>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-violet-700">
            <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
            La demo no crea cuentas reales ni usa contraseñas.
          </p>
        </div>
      </div>
    </div>
  )
}
