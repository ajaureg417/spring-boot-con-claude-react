import { userQuerySchema } from '../schemas/user.ts'
import { useListFilters } from './useListFilters.ts'

const OPTIONS = { schema: userQuerySchema, textFilters: ['search'] } as const

export const useUserFilters = () => useListFilters(OPTIONS)
