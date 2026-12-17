import { z } from 'zod'
import { CAREERS, CAMPUSES, CYCLES, FACULTIES, INTERESTS } from '../config/catalog'
import { calculateAge, isInstitutionalEmail } from './utils'

const email = z
  .string()
  .trim()
  .min(1, 'Ingresa tu correo institucional.')
  .email('Ingresa un correo válido.')
  .refine(isInstitutionalEmail, 'Usa tu correo institucional de la UPC (por ejemplo, nombre@upc.edu.pe).')

const password = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .max(72, 'La contraseña es demasiado larga.')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    email,
    password,
    confirmPassword: z.string().min(1, 'Confirma tu contraseña.'),
    acceptTerms: z
      .boolean()
      .refine((value) => value === true, 'Debes aceptar las condiciones para continuar.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden.',
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const forgotPasswordSchema = z.object({ email })
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string().min(1, 'Confirma tu contraseña.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden.',
  })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

const facultyIds = new Set(FACULTIES.map((f) => f.id))
const careerIds = new Set(CAREERS.map((c) => c.id))
const campusValues = new Set<string>(CAMPUSES.map((c) => c.value))
const interestIds = new Set(INTERESTS.map((i) => i.id))

/**
 * El formulario trabaja con `cycle` como texto (el valor del <select>) y lo
 * convierte a número al guardar. La carrera debe pertenecer a la facultad.
 */
export const profileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Escribe tu nombre o apodo (mínimo 2 caracteres).')
      .max(50, 'Máximo 50 caracteres.'),
    avatarUrl: z.string().nullable(),
    birthDate: z
      .string()
      .min(1, 'Indica tu fecha de nacimiento.')
      .refine((value) => {
        const age = calculateAge(value)
        return age !== null && age >= 16 && age <= 80
      }, 'Debes tener entre 16 y 80 años para usar myMatch-UPC.'),
    facultyId: z
      .string()
      .min(1, 'Selecciona tu facultad.')
      .refine((value) => facultyIds.has(value), 'Selecciona una facultad válida.'),
    careerId: z
      .string()
      .min(1, 'Selecciona tu carrera.')
      .refine((value) => careerIds.has(value), 'Selecciona una carrera válida.'),
    cycle: z
      .string()
      .min(1, 'Selecciona tu ciclo.')
      .refine((value) => CYCLES.includes(Number(value)), 'Selecciona un ciclo entre 1 y 10.'),
    campus: z
      .string()
      .min(1, 'Selecciona tu campus.')
      .refine((value) => campusValues.has(value), 'Selecciona un campus válido.'),
    bio: z.string().trim().max(500, 'La biografía no puede superar los 500 caracteres.'),
    connectionMode: z.enum(['social', 'academic', 'both']),
    showAge: z.boolean(),
    isDiscoverable: z.boolean(),
    interestIds: z
      .array(z.string())
      .min(1, 'Elige al menos un interés.')
      .max(10, 'Puedes elegir hasta 10 intereses.')
      .refine((ids) => ids.every((id) => interestIds.has(id)), 'Hay un interés no válido.'),
  })
  .superRefine((data, ctx) => {
    const career = CAREERS.find((item) => item.id === data.careerId)
    if (career && data.facultyId && career.facultyId !== data.facultyId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['careerId'],
        message: 'La carrera elegida no pertenece a esa facultad.',
      })
    }
  })
export type ProfileFormValues = z.infer<typeof profileSchema>

export const reportSchema = z.object({
  reason: z.enum(['perfil_falso', 'acoso', 'contenido_inapropiado', 'spam', 'suplantacion', 'otro']),
  details: z.string().trim().max(600, 'Máximo 600 caracteres.').optional().default(''),
})
export type ReportFormValues = z.infer<typeof reportSchema>

export const deletionSchema = z.object({
  reason: z.string().trim().max(300, 'Máximo 300 caracteres.').optional().default(''),
})
