import { customerQuerySchema } from '../schemas/customer.ts'
import { useListFilters } from './useListFilters.ts'

const OPTIONS = { schema: customerQuerySchema, textFilters: ['search', 'city'] } as const

export const useCustomerFilters = () => useListFilters(OPTIONS)
