import type { ReactNode } from 'react'
import { formatDate, formatDateTime } from '../../lib/dates.ts'
import type { Customer } from '../../schemas/customer.ts'

const LINK = 'text-petrol underline underline-offset-4 hover:text-petrol-dark'

export function CustomerDetails({ customer }: { customer: Customer }) {
  const { email, phone, address, city, birthDate, createdAt, updatedAt } = customer

  return (
    <dl className="divide-y divide-line rounded-md border border-line bg-surface">
      <Detail label="Email">
        <a href={`mailto:${email}`} className={LINK}>
          {email}
        </a>
      </Detail>
      <Detail label="Teléfono">
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, '')}`} className={LINK}>
            {phone}
          </a>
        )}
      </Detail>
      <Detail label="Dirección">{address}</Detail>
      <Detail label="Ciudad">{city}</Detail>
      <Detail label="Nacimiento">{birthDate && formatDate(birthDate)}</Detail>
      <Detail label="Alta">{formatDateTime(createdAt)}</Detail>
      <Detail label="Última edición">{updatedAt ? formatDateTime(updatedAt) : 'Nunca se editó'}</Detail>
    </dl>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gap-4 px-4 py-3 sm:grid sm:grid-cols-[10rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 font-medium break-words">
        {children || <span className="font-normal text-muted">Sin dato</span>}
      </dd>
    </div>
  )
}
