import { useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  BookOpen,
  Camera,
  GraduationCap,
  HeartHandshake,
  Loader2,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import {
  CAMPUSES,
  CAREERS,
  CONNECTION_MODES,
  CYCLES,
  FACULTIES,
  INTERESTS,
  getCareer,
} from '../../config/catalog'
import type { ConnectionMode, Profile, ProfileInput } from '../../types'
import { profileSchema, type ProfileFormValues } from '../../lib/validation'
import { cn, safeErrorMessage } from '../../lib/utils'
import { repository } from '../../services'
import { useToast } from '../../context/ToastContext'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Input, Select, Textarea } from '../ui/Field'
import { Toggle } from '../ui/Toggle'

interface ProfileFormProps {
  initial?: Profile | null
  onSaved: (profile: Profile) => void
  submitLabel?: string
}

const MODE_ICONS: Record<ConnectionMode, typeof Users> = {
  social: Users,
  academic: GraduationCap,
  both: HeartHandshake,
}

function buildDefaults(initial?: Profile | null): ProfileFormValues {
  return {
    fullName: initial?.fullName ?? '',
    avatarUrl: initial?.avatarUrl ?? null,
    birthDate: initial?.birthDate ?? '',
    facultyId: initial?.facultyId ?? '',
    careerId: initial?.careerId ?? '',
    cycle: initial?.cycle ? String(initial.cycle) : '',
    campus: initial?.campus ?? '',
    bio: initial?.bio ?? '',
    connectionMode: initial?.connectionMode ?? 'both',
    showAge: initial?.showAge ?? true,
    isDiscoverable: initial?.isDiscoverable ?? true,
    interestIds: initial?.interests.map((interest) => interest.id) ?? [],
  }
}

export function ProfileForm({ initial, onSaved, submitLabel = 'Guardar perfil' }: ProfileFormProps) {
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: buildDefaults(initial),
  })

  const avatarUrl = watch('avatarUrl')
  const fullName = watch('fullName')
  const facultyId = watch('facultyId')
  const bio = watch('bio')
  const selectedInterests = watch('interestIds')
  const connectionMode = watch('connectionMode')

  const facultyRegister = register('facultyId')

  const facultyValue = FACULTIES.some((faculty) => faculty.id === facultyId) ? facultyId : ''
  const careerOptions = CAREERS.filter((career) => career.facultyId === facultyValue)
  const careerValue = careerOptions.some((career) => career.id === watch('careerId')) ? watch('careerId') : ''

  const toggleInterest = (interestId: string) => {
    const current = getValues('interestIds')
    if (current.includes(interestId)) {
      setValue(
        'interestIds',
        current.filter((id) => id !== interestId),
        { shouldDirty: true, shouldValidate: true },
      )
      return
    }
    if (current.length >= 10) {
      toast.info('Llegaste al límite', 'Puedes elegir hasta 10 intereses.')
      return
    }
    setValue('interestIds', [...current, interestId], { shouldDirty: true, shouldValidate: true })
  }

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file) return
    setUploadingAvatar(true)
    try {
      const url = await repository.profiles.uploadAvatar(file)
      setValue('avatarUrl', url, { shouldDirty: true })
      toast.success('Foto lista', 'No olvides guardar los cambios para conservarla.')
    } catch (error) {
      toast.error('No se pudo subir la foto', safeErrorMessage(error))
    } finally {
      setUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (values: ProfileFormValues) => {
    setFormError(null)
    const payload: ProfileInput = {
      fullName: values.fullName.trim(),
      avatarUrl: values.avatarUrl,
      birthDate: values.birthDate,
      facultyId: values.facultyId,
      careerId: values.careerId,
      cycle: Number(values.cycle),
      campus: values.campus,
      bio: values.bio.trim(),
      connectionMode: values.connectionMode,
      showAge: values.showAge,
      isDiscoverable: values.isDiscoverable,
      interestIds: values.interestIds,
    }
    try {
      const saved = await repository.profiles.updateMine(payload)
      onSaved(saved)
    } catch (error) {
      const message = safeErrorMessage(error, 'No pudimos guardar tu perfil.')
      setFormError(message)
      toast.error('No se pudo guardar el perfil', message)
    }
  }

  const personalInterests = INTERESTS.filter((interest) => interest.kind === 'personal')
  const academicInterests = INTERESTS.filter((interest) => interest.kind === 'academic')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {formError}
        </div>
      )}

      {/* 1. SOBRE TI */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <UserRound className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Sobre ti</h2>
            <p className="text-xs text-slate-500">Así te verán otros estudiantes en tu tarjeta.</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={fullName || 'Nuevo estudiante'} src={avatarUrl} size="2xl" className="shadow-soft" />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Camera className="h-4 w-4" aria-hidden />
                )}
                {avatarUrl ? 'Cambiar foto' : 'Subir foto'}
              </Button>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setValue('avatarUrl', null, { shouldDirty: true })}
                  disabled={uploadingAvatar}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  Quitar
                </Button>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              JPG o PNG, máximo 8 MB. Optimizamos la imagen automáticamente. Si no subes una, mostraremos tus
              iniciales.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(event) => void handleAvatarFile(event.target.files?.[0])}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            label="Nombre o apodo"
            placeholder="Ej. Alex Rivas o Ale"
            autoComplete="nickname"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Fecha de nacimiento"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            error={errors.birthDate?.message}
            {...register('birthDate')}
          />
        </div>

        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <Controller
            control={control}
            name="showAge"
            render={({ field }) => (
              <Toggle
                checked={field.value}
                onChange={field.onChange}
                label="Mostrar mi edad en mi tarjeta"
                description="Si lo desactivas, otros estudiantes no verán tu edad. Tu fecha de nacimiento nunca se comparte."
              />
            )}
          />
        </div>
      </section>

      {/* 2. INFORMACIÓN ACADÉMICA */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <GraduationCap className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Información académica</h2>
            <p className="text-xs text-slate-500">Nos ayuda a mostrarte estudiantes afines.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Select
            label="Facultad"
            error={errors.facultyId?.message}
            defaultValue=""
            {...facultyRegister}
            onChange={(event) => {
              facultyRegister.onChange(event)
              const career = getCareer(getValues('careerId'))
              if (career && career.facultyId !== event.target.value) {
                setValue('careerId', '', { shouldValidate: false })
              }
            }}
          >
            <option value="" disabled>
              Selecciona tu facultad
            </option>
            {FACULTIES.map((faculty) => (
              <option key={faculty.id} value={faculty.id}>
                {faculty.name}
              </option>
            ))}
          </Select>

          <Select
            label="Carrera"
            error={errors.careerId?.message}
            disabled={!facultyValue}
            hint={!facultyValue ? 'Elige primero tu facultad.' : undefined}
            value={careerValue}
            {...register('careerId')}
          >
            <option value="" disabled>
              Selecciona tu carrera
            </option>
            {careerOptions.map((career) => (
              <option key={career.id} value={career.id}>
                {career.name}
              </option>
            ))}
          </Select>

          <Select
            label="Ciclo académico"
            error={errors.cycle?.message}
            defaultValue=""
            {...register('cycle')}
          >
            <option value="" disabled>
              Selecciona tu ciclo
            </option>
            {CYCLES.map((cycle) => (
              <option key={cycle} value={String(cycle)}>
                Ciclo {cycle}
              </option>
            ))}
          </Select>

          <Select label="Campus" error={errors.campus?.message} defaultValue="" {...register('campus')}>
            <option value="" disabled>
              Selecciona tu campus
            </option>
            {CAMPUSES.map((campus) => (
              <option key={campus.value} value={campus.value}>
                {campus.label}
              </option>
            ))}
          </Select>
        </div>
      </section>

      {/* 3. INTERESES */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Tus intereses</h2>
              <p className="text-xs text-slate-500">Elige entre 1 y 10. Se usan en tu tarjeta y en los filtros.</p>
            </div>
          </div>
          <span
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold',
              selectedInterests.length > 0 ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500',
            )}
          >
            {selectedInterests.length}/10 seleccionados
          </span>
        </div>

        {errors.interestIds?.message && (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-600">
            {errors.interestIds.message}
          </p>
        )}

        <div className="mt-4 space-y-4">
          <InterestGroup
            title="Personales"
            icon={Sparkles}
            tone="violet"
            items={personalInterests}
            selected={selectedInterests}
            onToggle={toggleInterest}
          />
          <InterestGroup
            title="Académicos"
            icon={BookOpen}
            tone="brand"
            items={academicInterests}
            selected={selectedInterests}
            onToggle={toggleInterest}
          />
        </div>
      </section>

      {/* 4. MODALIDAD */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-ink">¿Qué tipo de conexión buscas?</h2>
        <p className="mt-1 text-xs text-slate-500">Puedes cambiarlo cuando quieras desde tu perfil.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Modalidad de conexión">
          {CONNECTION_MODES.map((mode) => {
            const Icon = MODE_ICONS[mode.value]
            const active = connectionMode === mode.value
            return (
              <button
                key={mode.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setValue('connectionMode', mode.value, { shouldDirty: true, shouldValidate: true })}
                className={cn(
                  'relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition',
                  active
                    ? 'border-brand-500 bg-brand-50/60 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-xl',
                    active ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="mt-3 text-sm font-bold text-ink">{mode.label}</span>
                <span className="mt-1 text-xs leading-relaxed text-slate-500">{mode.description}</span>
                {active && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-white">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden>
                      <path
                        fillRule="evenodd"
                        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* 5. BIOGRAFÍA Y PRIVACIDAD */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-bold text-ink">Biografía y visibilidad</h2>
        <div className="mt-4">
          <Textarea
            label="Biografía"
            optional
            placeholder="Cuéntanos qué te gusta, qué buscas en myMatch-UPC o qué cursos estás llevando."
            maxLength={500}
            error={errors.bio?.message}
            hint={`${bio?.length ?? 0}/500 caracteres. No incluyas datos privados como tu correo, teléfono o dirección.`}
            {...register('bio')}
          />
        </div>
        <div className="mt-5 space-y-4 rounded-2xl bg-slate-50 p-4">
          <Controller
            control={control}
            name="isDiscoverable"
            render={({ field }) => (
              <Toggle
                checked={field.value}
                onChange={field.onChange}
                label="Aparecer en Descubrir"
                description="Si lo desactivas, tu perfil no se mostrará a otros estudiantes. Tus conexiones actuales se conservan."
              />
            )}
          />
        </div>
      </section>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
        <p className="text-xs text-slate-500 sm:mr-auto">
          Tu correo institucional nunca se muestra a otros estudiantes.
        </p>
        <Button type="submit" size="lg" loading={isSubmitting} disabled={uploadingAvatar}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

function InterestGroup({
  title,
  icon: Icon,
  tone,
  items,
  selected,
  onToggle,
}: {
  title: string
  icon: typeof Sparkles
  tone: 'violet' | 'brand'
  items: typeof INTERESTS
  selected: string[]
  onToggle: (id: string) => void
}) {
  return (
    <div className={cn('rounded-2xl border p-4', tone === 'violet' ? 'border-violet-100 bg-violet-50/40' : 'border-brand-100 bg-brand-50/40')}>
      <p
        className={cn(
          'inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider',
          tone === 'violet' ? 'text-violet-700' : 'text-brand-700',
        )}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {title}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {items.map((interest) => {
          const active = selected.includes(interest.id)
          return (
            <button
              key={interest.id}
              type="button"
              onClick={() => onToggle(interest.id)}
              aria-pressed={active}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                active
                  ? tone === 'violet'
                    ? 'border-violet-500 bg-violet-500 text-white shadow-sm'
                    : 'border-brand-500 bg-brand-500 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
              )}
            >
              {active && <X className="h-3 w-3" aria-hidden />}
              {interest.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
