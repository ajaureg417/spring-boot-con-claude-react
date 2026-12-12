import { formatDate, formatDateTime } from '../../lib/dates.ts'
import type { Customer } from '../../schemas/customer.ts'
import { Detail, DetailList } from '../ui/DetailList.tsx'

const LINK = 'text-petrol underline underline-offset-4 hover:text-petrol-dark'

export function CustomerDetails({ customer }: { customer: Customer }) {
  const { email, phone, address, city, birthDate, createdAt, updatedAt } = customer

  return (
    <DetailList>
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
    </DetailList>
  )
}
