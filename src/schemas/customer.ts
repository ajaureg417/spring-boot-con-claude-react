import { z } from 'zod'
import { isRangeInverted, todayIso } from '../lib/dates.ts'
import { pageParamSchema, pageSchema, pageSizeParamSchema } from './page.ts'

// Lo que devuelve la API. Los campos que la base admite vacíos son nullable: los exige el
// formulario, pero un registro antiguo sin ellos no debe impedir ver el listado.
export const customerSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  city: z.string().nullable(),
  birthDate: z.iso.date().nullable(),
  active: z.boolean(),
  createdAt: z.iso.datetime({ local: true }),
  updatedAt: z.iso.datetime({ local: true }).nullable(),
})
export type Customer = z.infer<typeof customerSchema>

export const customerPageSchema = pageSchema(customerSchema)

// Campos por los que la API permite ordenar.
export const customerSortFieldSchema = z.enum([
  'id',
  'name',
  'lastName',
  'email',
  'city',
  'birthDate',
  'active',
  'createdAt',
  'updatedAt',
])

const customerSortSchema = z.object({ key: customerSortFieldSchema, direction: z.enum(['asc', 'desc']) })

// Filtros, orden y página tal como viajan en la URL del listado. Cada campo tiene su propio
// catch: un valor inválido se ignora sin perder los demás. Los rangos incluyen ambos extremos.
export const customerQuerySchema = z.object({
  search: z.string().optional(),
  active: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional()
    .catch(undefined),
  city: z.string().optional(),
  birthFrom: z.iso.date().optional().catch(undefined),
  birthTo: z.iso.date().optional().catch(undefined),
  createdFrom: z.iso.date().optional().catch(undefined),
  createdTo: z.iso.date().optional().catch(undefined),
  page: pageParamSchema,
  size: pageSizeParamSchema,
  /** 'campo,asc' o 'campo,desc', igual que en la API. */
  sort: z
    .string()
    .transform((value) => {
      const [key, direction] = value.split(',')
      return { key, direction }
    })
    .pipe(customerSortSchema)
    .optional()
    .catch(undefined),
})
export type CustomerQuery = z.infer<typeof customerQuerySchema>
export type CustomerFilters = Omit<CustomerQuery, 'page' | 'size' | 'sort'>

/** Con un rango de fechas invertido, la API respondería 400. */
export function hasInvertedRange({ birthFrom, birthTo, createdFrom, createdTo }: CustomerFilters): boolean {
  return isRangeInverted(birthFrom, birthTo) || isRangeInverted(createdFrom, createdTo)
}

const requiredText = (max: number, required: string, tooLong: string) =>
  z.string().trim().min(1, required).max(max, tooLong)

// Lo que escribe el usuario: las mismas reglas y mensajes que CustomerDto en el backend.
export const customerFormSchema = z.object({
  name: requiredText(80, 'El nombre es obligatorio', 'El nombre no puede superar los 80 caracteres'),
  lastName: requiredText(80, 'El apellido es obligatorio', 'El apellido no puede superar los 80 caracteres'),
  email: requiredText(150, 'El email es obligatorio', 'El email no puede superar los 150 caracteres').pipe(
    z.email('El email no tiene un formato válido'),
  ),
  phone: requiredText(30, 'El teléfono es obligatorio', 'El teléfono no puede superar los 30 caracteres'),
  address: requiredText(200, 'La dirección es obligatoria', 'La dirección no puede superar los 200 caracteres'),
  city: requiredText(80, 'La ciudad es obligatoria', 'La ciudad no puede superar los 80 caracteres'),
  birthDate: z
    .string()
    .min(1, 'La fecha de nacimiento es obligatoria')
    .pipe(z.iso.date('La fecha de nacimiento no es válida'))
    .refine((date) => date < todayIso(), 'La fecha de nacimiento debe ser una fecha pasada'),
  active: z.boolean(),
})
export type CustomerFormValues = z.infer<typeof customerFormSchema>

export function toCustomerFormValues(customer: Customer): CustomerFormValues {
  return {
    name: customer.name,
    lastName: customer.lastName,
    email: customer.email,
    phone: customer.phone ?? '',
    address: customer.address ?? '',
    city: customer.city ?? '',
    birthDate: customer.birthDate ?? '',
    active: customer.active,
  }
}
