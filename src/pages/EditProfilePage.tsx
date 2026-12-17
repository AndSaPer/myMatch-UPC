import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../context/ToastContext'
import { Button } from '../components/ui/Button'
import { ProfileForm } from '../components/profile/ProfileForm'

export function EditProfilePage() {
  const { profile, setProfile } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  if (!profile) return null

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/perfil"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a mi perfil
      </Link>

      <div className="mt-4">
        <span className="eyebrow">Editar perfil</span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">Actualiza tu información</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
          Los cambios se reflejan de inmediato en tu tarjeta de Descubrir y en tus conexiones. Tu correo
          institucional no se edita desde aquí.
        </p>
      </div>

      <div className="mt-6">
        <ProfileForm
          initial={profile}
          submitLabel="Guardar cambios"
          onSaved={(saved) => {
            setProfile(saved)
            toast.success('Perfil actualizado', 'Tus cambios se guardaron correctamente.')
            navigate('/perfil')
          }}
        />
      </div>

      <div className="mt-6 flex justify-center">
        <Link to="/perfil">
          <Button variant="ghost" size="sm">
            Cancelar y volver
          </Button>
        </Link>
      </div>
    </div>
  )
}
