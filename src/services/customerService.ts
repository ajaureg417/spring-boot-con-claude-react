import { http } from '../lib/http.ts'
import {
  customerPageSchema,
  customerSchema,
  type Customer,
  type CustomerFormValues,
  type CustomerQuery,
} from '../schemas/customer.ts'
import type { Page } from '../schemas/page.ts'

const BASE_PATH = '/api/customers'

function toSearchParams({ page, size, sort, ...filters }: CustomerQuery): URLSearchParams {
  // La API cuenta las páginas desde 0.
  const params = new URLSearchParams({ page: String(page - 1), size: String(size) })
  if (sort) params.set('sort', `${sort.key},${sort.direction}`)
  for (const [name, value] of Object.entries(filters)) {
    const text = String(value ?? '').trim()
    if (text) params.set(name, text)
  }
  return params
}

export function getCustomers(query: CustomerQuery, signal?: AbortSignal): Promise<Page<Customer>> {
  return http.get(`${BASE_PATH}?${toSearchParams(query)}`, customerPageSchema, signal)
}

export function getCustomer(id: number, signal?: AbortSignal): Promise<Customer> {
  return http.get(`${BASE_PATH}/${id}`, customerSchema, signal)
}

export function createCustomer(values: CustomerFormValues): Promise<Customer> {
  return http.post(BASE_PATH, values, customerSchema)
}

export function updateCustomer(id: number, values: CustomerFormValues): Promise<Customer> {
  return http.put(`${BASE_PATH}/${id}`, values, customerSchema)
}

export function deleteCustomer(id: number): Promise<void> {
  return http.delete(`${BASE_PATH}/${id}`)
}
