import { Link } from 'react-router-dom'
import { Eye, EyeOff, Lock, MailCheck, Pencil, Settings, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import {
  careerName,
  connectionModeDescription,
  facultyName,
} from '../config/catalog'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { InterestChip, ModeBadge, ProfileFacts } from '../components/profile/ProfileBits'

export function ProfilePage() {
  const { profile, user } = useAuth()
  if (!profile) return null

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Mi perfil</span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">Así te ven los demás</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            Esta es la vista previa de tu tarjeta pública. Tu correo institucional y tu fecha de nacimiento nunca
            se muestran.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/perfil/editar">
            <Button>
              <Pencil className="h-4 w-4" aria-hidden />
              Editar perfil
            </Button>
          </Link>
          <Link to="/configuracion">
            <Button variant="outline">
              <Settings className="h-4 w-4" aria-hidden />
              Configuración
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-brand-500 via-brand-400 to-violet-500">
            <div className="pattern-dots absolute inset-0 opacity-60" aria-hidden />
          </div>
          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
              <Avatar
                name={profile.fullName}
                src={profile.avatarUrl}
                size="2xl"
                className="!ring-4 !ring-white shadow-card"
              />
              <ModeBadge mode={profile.connectionMode} />
            </div>

            <div className="mt-4">
              <h2 className="font-display text-2xl font-extrabold text-ink">
                {profile.fullName}
                {profile.age !== null && profile.showAge && (
                  <span className="ml-2 text-lg font-semibold text-slate-400">{profile.age} años</span>
                )}
              </h2>
              <p className="mt-1 text-sm font-semibold text-brand-700">{careerName(profile.careerId)}</p>
              <p className="text-xs text-slate-500">{facultyName(profile.facultyId)}</p>
            </div>

            <ProfileFacts profile={{ ...profile, age: profile.showAge ? profile.age : null }} className="mt-4" />

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Sobre mí</h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {profile.bio || 'Todavía no escribiste tu biografía. Agrégala para que otros sepan más de ti.'}
              </p>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Intereses</h3>
              {profile.interests.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.interests.map((interest) => (
                    <InterestChip key={interest.id} interest={interest} />
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-slate-500">Aún no elegiste intereses.</p>
              )}
            </div>

            <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
              <h3 className="text-sm font-bold text-ink">Modalidad de conexión</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {connectionModeDescription(profile.connectionMode)}
              </p>
            </div>
          </div>
        </article>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-brand-500" aria-hidden />
              Privacidad
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                <div>
                  <p className="font-semibold text-ink">Correo institucional</p>
                  <p className="break-all text-xs text-slate-500">{user?.email}</p>
                  <p className="mt-0.5 text-xs text-slate-400">Solo tú lo ves. Nunca es público.</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                {profile.showAge ? (
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                ) : (
                  <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                )}
                <div>
                  <p className="font-semibold text-ink">Edad</p>
                  <p className="text-xs text-slate-500">
                    {profile.showAge
                      ? 'Visible en tu tarjeta (solo la edad, no la fecha de nacimiento).'
                      : 'Oculta para otros estudiantes.'}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                {profile.isDiscoverable ? (
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                ) : (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                )}
                <div>
                  <p className="font-semibold text-ink">Perfil en Descubrir</p>
                  <p className="text-xs text-slate-500">
                    {profile.isDiscoverable
                      ? 'Visible para estudiantes que aún no son tus conexiones.'
                      : 'Oculto. Otros estudiantes no pueden encontrarte.'}
                  </p>
                </div>
              </li>
            </ul>
            <Link to="/configuracion" className="mt-4 block">
              <Button variant="outline" size="sm" fullWidth>
                Ajustar privacidad
              </Button>
            </Link>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-brand-50/60 p-5">
            <div className="flex items-center gap-2">
              <Badge tone="brand">Consejo</Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-brand-900">
              Una biografía breve con lo que estudias, lo que te gusta y lo que buscas ayuda a que otros
              estudiantes se animen a enviarte su «Me interesa».
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
