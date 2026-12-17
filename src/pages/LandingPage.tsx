import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  EyeOff,
  Flag,
  GraduationCap,
  HeartHandshake,
  Lock,
  MailCheck,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  UsersRound,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { CAREERS, FACULTIES } from '../config/catalog'

const FEATURES = [
  {
    icon: Compass,
    title: 'Descubre estudiantes',
    text: 'Tarjetas claras con foto, carrera, facultad, ciclo, campus, intereses y forma de conectar. Sin ruido, sin chats no deseados.',
    tone: 'bg-brand-50 text-brand-600',
  },
  {
    icon: SlidersHorizontal,
    title: 'Filtra a tu manera',
    text: 'Acota por facultad, carrera, campus, modalidad de conexión e intereses personales o académicos.',
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    icon: UserPlus,
    title: 'Me interesa o Pasar',
    text: 'Si alguien te interesa, envía una solicitud. Si pasas, el perfil desaparece de tu descubrimiento.',
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    icon: HeartHandshake,
    title: 'Conexiones mutuas',
    text: 'Una conexión solo existe cuando ambas personas la aceptan. Tú siempre tienes la última palabra.',
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: EyeOff,
    title: 'Privacidad bajo tu control',
    text: 'Tu correo nunca es público. Decides si muestras tu edad y si tu perfil aparece en Descubrir.',
    tone: 'bg-indigo-50 text-indigo-600',
  },
  {
    icon: ShieldCheck,
    title: 'Seguridad primero',
    text: 'Bloquea o reporta perfiles en un par de toques. Las reglas de acceso se aplican en la base de datos.',
    tone: 'bg-amber-50 text-amber-600',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Crea tu cuenta con tu correo UPC',
    text: 'Regístrate con tu correo institucional y verifícalo desde tu bandeja de entrada. Solo aceptamos dominios configurados de la UPC.',
  },
  {
    number: '02',
    title: 'Arma tu perfil a tu estilo',
    text: 'Cuenta quién eres, qué estudias, qué te gusta y si buscas conectar de forma social, académica o ambas.',
  },
  {
    number: '03',
    title: 'Descubre, filtra y conecta',
    text: 'Explora perfiles compatible con tus intereses, envía solicitudes y conversa cuando ambos se acepten. La mensajería llega en la siguiente versión.',
  },
]

const FACULTY_ICONS: Record<string, typeof Cpu> = {
  ingenieria: Cpu,
  psicologia: Brain,
  arquitectura: Building2,
  derecho: Scale,
}

const FAQS = [
  {
    question: '¿Quién puede usar myMatch-UPC?',
    answer:
      'Estudiantes de pregrado de la UPC con un correo de los dominios institucionales configurados (por defecto @upc.edu.pe). Para esta primera versión trabajamos con cuatro facultades: Ingeniería, Psicología, Arquitectura y Derecho.',
  },
  {
    question: '¿Es una aplicación de citas o de parejas?',
    answer:
      'No. myMatch-UPC está pensada para encontrar compañeros de estudio, conocer personas de otras carreras y compartir intereses dentro de la vida universitaria. No incluye funciones de emparejamiento romántico.',
  },
  {
    question: '¿Qué ocurre cuando envío un "Me interesa"?',
    answer:
      'Se envía una solicitud de conexión. La otra persona puede aceptarla, rechazarla o dejarla pendiente. La conexión solo se establece cuando ambas partes la aceptan. Esta versión no incluye chat privado.',
  },
  {
    question: '¿Otras personas ven mi correo o mi edad?',
    answer:
      'Tu correo institucional nunca se muestra públicamente. La edad solo aparece en tu tarjeta si activas la opción "Mostrar mi edad". Además, puedes ocultar tu perfil de Descubrir cuando quieras desde Configuración.',
  },
  {
    question: '¿Verificar mi correo significa que estoy matriculado?',
    answer:
      'No. Verificar el correo acredita únicamente que tienes acceso a esa cuenta institucional. myMatch-UPC no consulta ni valida tu matrícula vigente ni tiene vínculo oficial con la universidad.',
  },
  {
    question: '¿Cómo bloqueo o reporto a alguien?',
    answer:
      'Abre el perfil completo de la persona y elige "Reportar perfil" o "Bloquear usuario". Al bloquear, ambos dejan de verse en Descubrir, se cancelan las solicitudes pendientes y puedes revertirlo desde Configuración.',
  },
  {
    question: '¿Puedo eliminar mi cuenta?',
    answer:
      'Sí. Desde Configuración puedes enviar una solicitud de eliminación de cuenta. El equipo administrador la revisa y elimina tus datos asociados.',
  },
]

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-brand-200/50 blur-3xl" aria-hidden />
      <div className="absolute -bottom-8 -right-6 h-56 w-56 rounded-full bg-violet-200/60 blur-3xl" aria-hidden />

      <div className="relative overflow-hidden rounded-4xl border border-white/70 bg-gradient-to-br from-brand-500 to-violet-500 p-2 shadow-glow">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-brand-100">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
            alt="Estudiantes universitarios conversando y estudiando juntos"
            className="h-[420px] w-full object-cover sm:h-[480px]"
            loading="eager"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Nuevas conexiones cada ciclo
            </span>
            <p className="mt-2 max-w-sm font-display text-xl font-bold leading-snug text-white sm:text-2xl">
              Estudiar también es conocer gente.
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -left-4 top-10 hidden w-56 animate-float rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:block lg:-left-16">
        <div className="flex items-center gap-3">
          <Avatar name="Mateo C." size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">Mateo C.</p>
            <p className="truncate text-xs text-slate-500">Ingeniería · Ciclo 4</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">Programación</span>
          <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">Café</span>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Modalidad: Ambas
        </div>
      </div>

      <div className="absolute -bottom-6 -right-3 hidden w-60 animate-float rounded-2xl border border-slate-100 bg-white p-4 shadow-card [animation-delay:1.5s] sm:block lg:-right-10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <HeartHandshake className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Conexión aceptada</p>
            <p className="text-xs text-slate-500">Ambas partes aceptaron</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <Avatar name="Sofía L." size="xs" ring />
          <Avatar name="Mateo C." size="xs" ring />
          <span className="ml-1 text-xs font-medium text-slate-500">Ahora son conexiones</span>
        </div>
      </div>
    </div>
  )
}

export function LandingPage() {
  const { user } = useAuth()
  const primaryTo = user ? '/descubrir' : '/registro'
  const primaryLabel = user ? 'Ir a la app' : 'Crear mi cuenta'

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <div className="pattern-grid absolute inset-0 opacity-70" aria-hidden />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-brand-50 via-canvas/60 to-transparent" aria-hidden />
        <div className="container relative grid items-center gap-14 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-20">
          <div className="animate-fade-up">
            <span className="eyebrow">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden />
              Solo para estudiantes de pregrado UPC
            </span>
            <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
              Tu próximo grupo de estudio empieza con un{' '}
              <span className="text-gradient">match</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              myMatch-UPC conecta estudiantes de Ingeniería, Psicología, Arquitectura y Derecho para encontrar
              compañeros de estudio, conocer personas y compartir intereses. Tú eliges a quién decirle
              «me interesa».
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={primaryTo}>
                <Button size="lg" fullWidth className="sm:w-auto">
                  {primaryLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </Link>
              {!user && (
                <Link to="/login">
                  <Button size="lg" variant="outline" fullWidth className="sm:w-auto">
                    Ya tengo cuenta
                  </Button>
                </Link>
              )}
            </div>

            <ul className="mt-7 flex flex-col gap-2.5 text-sm text-slate-600 sm:flex-row sm:flex-wrap sm:gap-x-6">
              {['Correo @upc.edu.pe verificado', 'Conexiones solo si ambos aceptan', 'Sin chat ni pagos'].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="animate-fade-up animation-delay-150">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* STATS / PROMESA */}
      <section className="border-y border-slate-200/70 bg-white">
        <div className="container grid gap-6 py-8 sm:grid-cols-3">
          {[
            { value: '4', label: 'facultades desde el día uno', detail: 'Ingeniería, Psicología, Arquitectura y Derecho.' },
            { value: '+50', label: 'intereses para tu perfil', detail: 'Personales y académicos, con filtros combinables.' },
            { value: '100%', label: 'de conexiones mutuas', detail: 'Nada se concreta sin la aceptación de ambas partes.' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-start gap-4">
              <p className="font-display text-4xl font-extrabold text-brand-500">{stat.value}</p>
              <div>
                <p className="font-semibold text-ink">{stat.label}</p>
                <p className="mt-0.5 text-sm text-slate-500">{stat.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUÉ ES */}
      <section className="py-20 lg:py-24">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="overflow-hidden rounded-4xl bg-brand-100 shadow-card">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80"
                alt="Estudiantes trabajando juntos con una laptop"
                className="h-[340px] w-full object-cover sm:h-[420px]"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card sm:left-8 sm:right-auto sm:w-72">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                  <UsersRound className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Social, académica o ambas</p>
                  <p className="text-xs text-slate-500">Cada estudiante indica lo que busca.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="eyebrow">Qué es myMatch-UPC</span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold text-ink sm:text-4xl">
              La forma más simple de ampliar tu círculo universitario.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Entre clases, trabajos y exámenes es fácil quedarse en el mismo grupito de siempre. myMatch-UPC te
              ayuda a descubrir estudiantes de otras carreras que comparten tus intereses o que buscan reforzar
              los mismos cursos.
            </p>
            <div className="mt-7 space-y-4">
              {[
                {
                  icon: GraduationCap,
                  title: 'Encuentra compañeros para tus cursos',
                  text: 'Filtra por carrera, ciclo, campus e intereses académicos para armar grupos de estudio.',
                },
                {
                  icon: Sparkles,
                  title: 'Conoce gente con tus mismos gustos',
                  text: 'Música, deporte, tecnología, arte o café: muestra tu lado personal con etiquetas claras.',
                },
                {
                  icon: Lock,
                  title: 'Tú decides qué comparte el resto',
                  text: 'Correo privado siempre. Edad y visibilidad configurables. Bloqueo y reportes a la mano.',
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                    <item.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-ink">{item.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FUNCIONES */}
      <section id="funciones" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Funciones</span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold text-ink sm:text-4xl">
              Todo lo necesario para dar el primer paso
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Una experiencia enfocada en descubrir y conectar. Sin distracciones, sin funciones que todavía no
              necesitas.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
              >
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${feature.tone}`}>
                  <feature.icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como-funciona" className="scroll-mt-20 py-20 lg:py-24">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <span className="eyebrow">Cómo funciona</span>
              <h2 className="mt-4 text-balance text-3xl font-extrabold text-ink sm:text-4xl">
                Tres pasos y ya estás conociendo gente de la UPC
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                No necesitas experiencia previa ni instalar nada: funciona desde el navegador de tu laptop o
                celular.
              </p>
              <div className="mt-8 space-y-3">
                {STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="flex gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft"
                  >
                    <span className="font-display text-2xl font-extrabold text-brand-500">{step.number}</span>
                    <div>
                      <h3 className="text-base font-bold text-ink">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-4xl bg-violet-100 shadow-card">
                <img
                  src="https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1100&q=80"
                  alt="Grupo de estudiantes universitarios compartiendo una mesa de trabajo"
                  className="h-[360px] w-full object-cover sm:h-[520px]"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-4 shadow-card backdrop-blur sm:right-auto sm:w-80">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <MailCheck className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">Verificación institucional</p>
                    <p className="text-xs leading-snug text-slate-500">
                      Confirmamos el acceso a tu correo UPC; no validamos matrícula vigente.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FACULTADES */}
      <section id="facultades" className="scroll-mt-20 bg-white py-20 lg:py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Facultades</span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold text-ink sm:text-4xl">
              Empieza por cuatro facultades. La comunidad sigue creciendo.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              La plataforma está diseñada para incorporar nuevas facultades y carreras sin rehacer nada.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FACULTIES.map((faculty) => {
              const Icon = FACULTY_ICONS[faculty.slug] ?? GraduationCap
              const careers = CAREERS.filter((career) => career.facultyId === faculty.id)
              return (
                <article
                  key={faculty.id}
                  className="flex flex-col rounded-3xl border border-slate-200/80 bg-canvas/60 p-6 transition hover:border-brand-200 hover:bg-white hover:shadow-soft"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{faculty.name}</h3>
                  <ul className="mt-2 space-y-1 text-sm text-slate-600">
                    {careers.map((career) => (
                      <li key={career.id}>· {career.name}</li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* SEGURIDAD */}
      <section id="seguridad" className="scroll-mt-20 bg-white pb-20 lg:pb-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-ink px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
            <div className="pattern-grid absolute inset-0 opacity-[0.08]" aria-hidden />
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" aria-hidden />
            <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />

            <div className="relative grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-100">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  Seguridad y privacidad
                </span>
                <h2 className="mt-4 text-balance text-3xl font-extrabold sm:text-4xl">
                  Un espacio pensado para que te sientas tranquilo.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  Sabemos que conocer gente nueva en internet requiere confianza. Por eso la privacidad y el
                  control están integrados desde el diseño, no como un añadido.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link to={primaryTo}>
                    <Button size="lg" fullWidth className="sm:w-auto">
                      {primaryLabel}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                  </Link>
                </div>
              </div>

              <ul className="space-y-3">
                {[
                  {
                    icon: MailCheck,
                    title: 'Correo institucional verificado, nunca público',
                    text: 'Solo se registran correos de los dominios UPC configurados. Tu correo no se muestra a otros estudiantes.',
                  },
                  {
                    icon: EyeOff,
                    title: 'Tu edad y visibilidad, a tu elección',
                    text: 'La edad solo se muestra si lo activas. Puedes ocultar tu perfil de Descubrir en cualquier momento.',
                  },
                  {
                    icon: Lock,
                    title: 'Permisos controlados en la base de datos',
                    text: 'Políticas RLS en Supabase: cada estudiante solo puede leer o modificar lo que le corresponde.',
                  },
                  {
                    icon: Flag,
                    title: 'Bloqueo y reportes a la mano',
                    text: 'Bloquear oculta los perfiles en ambas direcciones y cancela solicitudes pendientes. Los reportes son confidenciales.',
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-200">
                      <item.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="preguntas" className="scroll-mt-20 py-20 lg:py-24">
        <div className="container max-w-3xl">
          <div className="text-center">
            <span className="eyebrow">Preguntas frecuentes</span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold text-ink sm:text-4xl">
              Resolvemos tus dudas antes de empezar
            </h2>
          </div>
          <div className="mt-10 space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200/80 bg-white px-5 shadow-soft open:border-brand-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-brand-500"
                    aria-hidden
                  />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="pb-20 lg:pb-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-4xl bg-gradient-to-r from-brand-600 via-brand-500 to-violet-500 px-6 py-14 text-center text-white shadow-glow sm:px-12">
            <div className="pattern-dots absolute inset-0 opacity-30" aria-hidden />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-extrabold sm:text-4xl">
                ¿Listo para conocer a tu próximo compañero de estudios?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-brand-50">
                Regístrate con tu correo UPC, completa tu perfil y empieza a descubrir estudiantes que comparten
                tus intereses.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to={primaryTo}>
                  <Button size="lg" variant="secondary" fullWidth className="sm:w-auto">
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </Link>
                {!user && (
                  <Link to="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      fullWidth
                      className="border-white/40 bg-white/10 text-white hover:border-white hover:bg-white/20 hover:text-white sm:w-auto"
                    >
                      Iniciar sesión
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
