import type { Career, ConnectionMode, Faculty, Interest } from '../types'

/**
 * Catálogo base de facultades, carreras e intereses.
 * Los IDs coinciden con el seed de `supabase/seed.sql`, de modo que el modo
 * local (demostración) y Supabase hablan exactamente el mismo idioma.
 * Para sumar una nueva facultad o carrera basta con agregarla aquí y en el seed.
 */

export const FACULTIES: Faculty[] = [
  { id: '11111111-1111-4111-8111-000000000001', slug: 'ingenieria', name: 'Ingeniería' },
  { id: '11111111-1111-4111-8111-000000000002', slug: 'psicologia', name: 'Psicología' },
  { id: '11111111-1111-4111-8111-000000000003', slug: 'arquitectura', name: 'Arquitectura' },
  { id: '11111111-1111-4111-8111-000000000004', slug: 'derecho', name: 'Derecho' },
]

export const CAREERS: Career[] = [
  {
    id: '22222222-2222-4222-8222-000000000001',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-de-software',
    name: 'Ingeniería de Software',
  },
  {
    id: '22222222-2222-4222-8222-000000000002',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-de-sistemas-de-informacion',
    name: 'Ingeniería de Sistemas de Información',
  },
  {
    id: '22222222-2222-4222-8222-000000000003',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-de-redes-y-comunicaciones',
    name: 'Ingeniería de Redes y Comunicaciones',
  },
  {
    id: '22222222-2222-4222-8222-000000000004',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-electronica',
    name: 'Ingeniería Electrónica',
  },
  {
    id: '22222222-2222-4222-8222-000000000005',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-mecatronica',
    name: 'Ingeniería Mecatrónica',
  },
  {
    id: '22222222-2222-4222-8222-000000000006',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-industrial',
    name: 'Ingeniería Industrial',
  },
  {
    id: '22222222-2222-4222-8222-000000000007',
    facultyId: FACULTIES[0].id,
    slug: 'ingenieria-civil',
    name: 'Ingeniería Civil',
  },
  {
    id: '22222222-2222-4222-8222-000000000008',
    facultyId: FACULTIES[1].id,
    slug: 'psicologia',
    name: 'Psicología',
  },
  {
    id: '22222222-2222-4222-8222-000000000009',
    facultyId: FACULTIES[2].id,
    slug: 'arquitectura',
    name: 'Arquitectura',
  },
  {
    id: '22222222-2222-4222-8222-00000000000a',
    facultyId: FACULTIES[3].id,
    slug: 'derecho',
    name: 'Derecho',
  },
]

type CatalogInterest = Omit<Interest, 'id'> & { id: string }

const interest = (n: number, slug: string, name: string, kind: Interest['kind']): CatalogInterest => ({
  id: `33333333-3333-4333-8333-${n.toString(16).padStart(12, '0')}`,
  slug,
  name,
  kind,
})

export const INTERESTS: Interest[] = [
  interest(0x01, 'musica', 'Música', 'personal'),
  interest(0x02, 'cine-y-series', 'Cine y series', 'personal'),
  interest(0x03, 'deportes', 'Deportes', 'personal'),
  interest(0x04, 'futbol', 'Fútbol', 'personal'),
  interest(0x05, 'running', 'Running', 'personal'),
  interest(0x06, 'gimnasio', 'Gimnasio', 'personal'),
  interest(0x07, 'videojuegos', 'Videojuegos', 'personal'),
  interest(0x08, 'anime-y-manga', 'Anime y manga', 'personal'),
  interest(0x09, 'fotografia', 'Fotografía', 'personal'),
  interest(0x0a, 'viajes', 'Viajes', 'personal'),
  interest(0x0b, 'gastronomia', 'Gastronomía', 'personal'),
  interest(0x0c, 'cafe', 'Café', 'personal'),
  interest(0x0d, 'lectura', 'Lectura', 'personal'),
  interest(0x0e, 'arte-y-museos', 'Arte y museos', 'personal'),
  interest(0x0f, 'moda', 'Moda', 'personal'),
  interest(0x10, 'sostenibilidad', 'Sostenibilidad', 'personal'),
  interest(0x11, 'voluntariado', 'Voluntariado', 'personal'),
  interest(0x12, 'emprendimiento', 'Emprendimiento', 'personal'),
  interest(0x13, 'idiomas', 'Idiomas', 'personal'),
  interest(0x14, 'tecnologia', 'Tecnología', 'personal'),
  interest(0x15, 'startups', 'Startups', 'personal'),
  interest(0x16, 'debate', 'Debate', 'personal'),
  interest(0x17, 'podcasts', 'Podcasts', 'personal'),
  interest(0x18, 'k-pop', 'K-pop', 'personal'),
  interest(0x19, 'baile', 'Baile', 'personal'),
  interest(0x1a, 'teatro', 'Teatro', 'personal'),
  interest(0x1b, 'naturaleza', 'Naturaleza', 'personal'),
  interest(0x1c, 'astronomia', 'Astronomía', 'personal'),
  interest(0x1d, 'programacion', 'Programación', 'academic'),
  interest(0x1e, 'inteligencia-artificial', 'Inteligencia artificial', 'academic'),
  interest(0x1f, 'ciencia-de-datos', 'Ciencia de datos', 'academic'),
  interest(0x20, 'ciberseguridad', 'Ciberseguridad', 'academic'),
  interest(0x21, 'robotica', 'Robótica', 'academic'),
  interest(0x22, 'matematicas', 'Matemáticas', 'academic'),
  interest(0x23, 'fisica', 'Física', 'academic'),
  interest(0x24, 'investigacion', 'Investigación', 'academic'),
  interest(0x25, 'diseno-ux', 'Diseño UX', 'academic'),
  interest(0x26, 'innovacion', 'Innovación', 'academic'),
  interest(0x27, 'derecho-corporativo', 'Derecho corporativo', 'academic'),
  interest(0x28, 'derechos-humanos', 'Derechos humanos', 'academic'),
  interest(0x29, 'psicologia-clinica', 'Psicología clínica', 'academic'),
  interest(0x2a, 'neurociencia', 'Neurociencia', 'academic'),
  interest(0x2b, 'salud-mental', 'Salud mental', 'academic'),
  interest(0x2c, 'urbanismo', 'Urbanismo', 'academic'),
  interest(0x2d, 'construccion', 'Construcción', 'academic'),
  interest(0x2e, 'gestion-de-proyectos', 'Gestión de proyectos', 'academic'),
  interest(0x2f, 'marketing', 'Marketing', 'academic'),
  interest(0x30, 'finanzas', 'Finanzas', 'academic'),
  interest(0x31, 'liderazgo', 'Liderazgo', 'academic'),
  interest(0x32, 'oratoria', 'Oratoria', 'academic'),
  interest(0x33, 'ingles', 'Inglés', 'academic'),
  interest(0x34, 'frances', 'Francés', 'academic'),
]

export const CAMPUSES = [
  { value: 'Monterrico', label: 'Monterrico' },
  { value: 'San Isidro', label: 'San Isidro' },
  { value: 'Villa', label: 'Villa' },
  { value: 'Virtual', label: 'Virtual' },
  { value: 'Otro', label: 'Otro' },
] as const

export const CYCLES = Array.from({ length: 10 }, (_, i) => i + 1)

export const CONNECTION_MODES: {
  value: ConnectionMode
  label: string
  description: string
}[] = [
  { value: 'social', label: 'Social', description: 'Conocer gente y compartir planes fuera de clases.' },
  {
    value: 'academic',
    label: 'Académica',
    description: 'Formar grupos de estudio y apoyarse en los cursos.',
  },
  { value: 'both', label: 'Ambas', description: 'Un poco de ambas: estudiar y también hacer amigos.' },
]

export const REPORT_REASONS: { value: string; label: string }[] = [
  { value: 'perfil_falso', label: 'Perfil falso o suplantación' },
  { value: 'acoso', label: 'Acoso o mensajes incómodos' },
  { value: 'contenido_inapropiado', label: 'Contenido inapropiado' },
  { value: 'spam', label: 'Spam o promoción no solicitada' },
  { value: 'suplantacion', label: 'Se hace pasar por otra persona' },
  { value: 'otro', label: 'Otro motivo' },
]

export const getFaculty = (id: string | null | undefined): Faculty | undefined =>
  FACULTIES.find((f) => f.id === id)

export const getCareer = (id: string | null | undefined): Career | undefined =>
  CAREERS.find((c) => c.id === id)

export const getInterest = (id: string | null | undefined): Interest | undefined =>
  INTERESTS.find((i) => i.id === id)

export const getInterestBySlug = (slug: string | null | undefined): Interest | undefined =>
  INTERESTS.find((i) => i.slug === slug)

export const facultyName = (id: string | null | undefined): string =>
  getFaculty(id)?.name ?? 'Facultad no especificada'

export const careerName = (id: string | null | undefined): string =>
  getCareer(id)?.name ?? 'Carrera no especificada'

export const careerFacultyId = (careerId: string | null | undefined): string | undefined =>
  getCareer(careerId)?.facultyId

export const connectionModeLabel = (mode: ConnectionMode): string =>
  CONNECTION_MODES.find((m) => m.value === mode)?.label ?? 'Ambas'

export const connectionModeDescription = (mode: ConnectionMode): string =>
  CONNECTION_MODES.find((m) => m.value === mode)?.description ?? ''

export const interestsFor = (ids: string[]): Interest[] =>
  INTERESTS.filter((i) => ids.includes(i.id))
