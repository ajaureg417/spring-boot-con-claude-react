import { keepPreviousData, skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys.ts'
import { hasInvertedRange, type CustomerFormValues, type CustomerQuery } from '../schemas/customer.ts'
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  getCustomers,
  updateCustomer,
} from '../services/customerService.ts'

export function useCustomers(query: CustomerQuery) {
  return useQuery({
    queryKey: queryKeys.customers.list(query),
    // signal: al cambiar la búsqueda se cancela la petición anterior.
    queryFn: hasInvertedRange(query) ? skipToken : ({ signal }) => getCustomers(query, signal),
    placeholderData: keepPreviousData,
  })
}

export function useCustomer(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.customers.detail(id),
    queryFn: id === undefined ? skipToken : ({ signal }) => getCustomer(id, signal),
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.customers.lists }),
  })
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: CustomerFormValues }) => updateCustomer(id, values),
    onSuccess: (customer) => {
      queryClient.setQueryData(queryKeys.customers.detail(customer.id), customer)
      // Incluye el detalle: la respuesta del PUT todavía trae la fecha de edición anterior.
      return queryClient.invalidateQueries({ queryKey: queryKeys.customers.all })
    },
  })
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCustomer,
    // También si falla: un 404 significa que otra persona ya lo eliminó.
    onSettled: (_data, _error, id) => {
      // refetchType none: si su detalle está en pantalla, pedirlo otra vez daría un 404.
      void queryClient.invalidateQueries({ queryKey: queryKeys.customers.detail(id), refetchType: 'none' })
      return queryClient.invalidateQueries({ queryKey: queryKeys.customers.lists })
    },
  })
}
