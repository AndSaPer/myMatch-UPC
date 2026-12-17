import { getInterestBySlug } from '../config/catalog'
import type { ConnectionRequest, Interest, Profile } from '../types'
import { calculateAge } from '../lib/utils'

/**
 * Datos de DEMOSTRACIÓN (modo local).
 *
 * Se cargan únicamente cuando la persona elige explícitamente "Explorar demo"
 * en un entorno sin Supabase. Son perfiles ficticios, se guardan en el
 * localStorage de este navegador y NUNCA se presentan como estudiantes reales.
 * En producción (Supabase configurado) este archivo no se utiliza.
 */

export const DEMO_USER_ID = '99999999-9999-4999-8999-000000000001'

// En la semilla de demostración los intereses se escriben por su `slug`;
// aquí se resuelven al interés completo (con su UUID) del catálogo.
const interestList = (slugs: string[]): Interest[] =>
  slugs.map((slug) => getInterestBySlug(slug)).filter((i): i is Interest => Boolean(i))

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3600_000).toISOString()
const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString()

const demoProfile = (data: {
  id: string
  fullName: string
  facultyId: string
  careerId: string
  cycle: number
  campus: string
  bio: string
  connectionMode: Profile['connectionMode']
  interestIds: string[]
  birthDate: string
  showAge?: boolean
  createdAt: string
}): Profile => ({
  id: data.id,
  fullName: data.fullName,
  avatarUrl: null,
  birthDate: data.birthDate,
  age: calculateAge(data.birthDate),
  facultyId: data.facultyId,
  careerId: data.careerId,
  cycle: data.cycle,
  campus: data.campus,
  bio: data.bio,
  connectionMode: data.connectionMode,
  showAge: data.showAge ?? true,
  isDiscoverable: true,
  onboardingCompleted: true,
  createdAt: data.createdAt,
  updatedAt: data.createdAt,
  interests: interestList(data.interestIds),
})

const ING = '11111111-1111-4111-8111-000000000001'
const PSI = '11111111-1111-4111-8111-000000000002'
const ARQ = '11111111-1111-4111-8111-000000000003'
const DER = '11111111-1111-4111-8111-000000000004'

const CAREER = {
  software: '22222222-2222-4222-8222-000000000001',
  sistemas: '22222222-2222-4222-8222-000000000002',
  industrial: '22222222-2222-4222-8222-000000000006',
  mecatronica: '22222222-2222-4222-8222-000000000005',
  psicologia: '22222222-2222-4222-8222-000000000008',
  arquitectura: '22222222-2222-4222-8222-000000000009',
  derecho: '22222222-2222-4222-8222-00000000000a',
}

export const DEMO_PROFILES: Profile[] = [
  demoProfile({
    id: DEMO_USER_ID,
    fullName: 'Alex Rivas',
    facultyId: ING,
    careerId: CAREER.software,
    cycle: 5,
    campus: 'Monterrico',
    bio: 'Me gusta construir productos web y tomar café mientras estudio. Busco gente para proyectos y para descubrir nuevos lugares cerca del campus.',
    connectionMode: 'both',
    interestIds: ['programacion', 'inteligencia-artificial', 'cafe', 'videojuegos', 'emprendimiento'],
    birthDate: '2003-05-12',
    createdAt: daysAgo(120),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000002',
    fullName: 'Valentina Cruz',
    facultyId: PSI,
    careerId: CAREER.psicologia,
    cycle: 4,
    campus: 'San Isidro',
    bio: 'Interesada en salud mental y bienestar universitario. Siempre disponible para conversar, estudiar con música de fondo o probar una cafetería nueva.',
    connectionMode: 'social',
    interestIds: ['salud-mental', 'musica', 'cafe', 'lectura', 'voluntariado'],
    birthDate: '2004-09-03',
    createdAt: daysAgo(90),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000003',
    fullName: 'Diego Salazar',
    facultyId: ARQ,
    careerId: CAREER.arquitectura,
    cycle: 6,
    campus: 'Villa',
    bio: 'Dibujo ciudades y fotografío edificios. Busco compañeros para maquetas, salidas a exposiciones y caminatas por Lima.',
    connectionMode: 'both',
    interestIds: ['urbanismo', 'fotografia', 'arte-y-museos', 'viajes', 'cafe'],
    birthDate: '2002-11-27',
    createdAt: daysAgo(75),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000004',
    fullName: 'Camila Torres',
    facultyId: DER,
    careerId: CAREER.derecho,
    cycle: 3,
    campus: 'Monterrico',
    bio: 'Moot court, debate y derecho corporativo. Me encantaría armar un grupo de estudio para los cursos de este ciclo.',
    connectionMode: 'academic',
    interestIds: ['derecho-corporativo', 'oratoria', 'debate', 'liderazgo'],
    birthDate: '2005-01-19',
    createdAt: daysAgo(60),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000005',
    fullName: 'Mateo Quispe',
    facultyId: ING,
    careerId: CAREER.industrial,
    cycle: 8,
    campus: 'Monterrico',
    bio: 'Haciendo mi tesis sobre logística sostenible. Jugador de fútbol los jueves y mentor de ciclos menores cuando el tiempo lo permite.',
    connectionMode: 'both',
    interestIds: ['gestion-de-proyectos', 'finanzas', 'futbol', 'emprendimiento', 'sostenibilidad'],
    birthDate: '2001-07-08',
    createdAt: daysAgo(45),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000006',
    fullName: 'Luciana Vega',
    facultyId: ING,
    careerId: CAREER.sistemas,
    cycle: 2,
    campus: 'Virtual',
    bio: 'Aprendiendo ciberseguridad y CTFs. Si también te gusta el anime o necesitas ayuda con programación, escríbeme.',
    connectionMode: 'academic',
    interestIds: ['programacion', 'ciberseguridad', 'matematicas', 'anime-y-manga'],
    birthDate: '2006-03-14',
    createdAt: daysAgo(30),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000007',
    fullName: 'Renzo Paredes',
    facultyId: ING,
    careerId: CAREER.mecatronica,
    cycle: 5,
    campus: 'San Isidro',
    bio: 'Robótica, gimnasio y videojuegos. Estoy armando un equipo para la competencia interna de este semestre.',
    connectionMode: 'social',
    interestIds: ['robotica', 'gimnasio', 'videojuegos', 'tecnologia'],
    birthDate: '2003-12-02',
    createdAt: daysAgo(25),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000008',
    fullName: 'Ariana Flores',
    facultyId: PSI,
    careerId: CAREER.psicologia,
    cycle: 7,
    campus: 'Villa',
    bio: 'Investigación en neurociencia y voluntariado. Me gusta la naturaleza, los podcasts de ciencia y las conversaciones largas.',
    connectionMode: 'both',
    interestIds: ['neurociencia', 'investigacion', 'voluntariado', 'naturaleza', 'podcasts'],
    birthDate: '2002-04-21',
    createdAt: daysAgo(20),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-000000000009',
    fullName: 'Sebastián Rojas',
    facultyId: ARQ,
    careerId: CAREER.arquitectura,
    cycle: 4,
    campus: 'Villa',
    bio: 'Construcción sostenible y diseño de interiores. Busco un grupo para el taller de este ciclo.',
    connectionMode: 'academic',
    interestIds: ['construccion', 'sostenibilidad', 'diseno-ux', 'cafe'],
    birthDate: '2004-06-30',
    createdAt: daysAgo(12),
  }),
  demoProfile({
    id: '99999999-9999-4999-8999-00000000000a',
    fullName: 'Fátima Núñez',
    facultyId: DER,
    careerId: CAREER.derecho,
    cycle: 5,
    campus: 'San Isidro',
    bio: 'Derechos humanos y voluntariado. Organizo conversatorios con invitados y me gusta viajar cuando hay vacaciones.',
    connectionMode: 'social',
    interestIds: ['derechos-humanos', 'voluntariado', 'podcasts', 'viajes'],
    birthDate: '2003-08-17',
    createdAt: daysAgo(8),
  }),
]

export const DEMO_REQUESTS: ConnectionRequest[] = [
  {
    id: '88888888-8888-4888-8888-000000000001',
    senderId: '99999999-9999-4999-8999-000000000002',
    receiverId: DEMO_USER_ID,
    status: 'pending',
    direction: 'incoming',
    createdAt: hoursAgo(5),
    respondedAt: null,
    profile: DEMO_PROFILES[1],
  },
  {
    id: '88888888-8888-4888-8888-000000000002',
    senderId: '99999999-9999-4999-8999-000000000003',
    receiverId: DEMO_USER_ID,
    status: 'pending',
    direction: 'incoming',
    createdAt: hoursAgo(22),
    respondedAt: null,
    profile: DEMO_PROFILES[2],
  },
  {
    id: '88888888-8888-4888-8888-000000000003',
    senderId: DEMO_USER_ID,
    receiverId: '99999999-9999-4999-8999-000000000005',
    status: 'pending',
    direction: 'outgoing',
    createdAt: hoursAgo(30),
    respondedAt: null,
    profile: DEMO_PROFILES[4],
  },
  {
    id: '88888888-8888-4888-8888-000000000004',
    senderId: DEMO_USER_ID,
    receiverId: '99999999-9999-4999-8999-000000000004',
    status: 'accepted',
    direction: 'outgoing',
    createdAt: daysAgo(4),
    respondedAt: daysAgo(4),
    profile: DEMO_PROFILES[3],
  },
]
