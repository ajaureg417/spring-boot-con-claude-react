import { useId } from 'react'
import type { CustomerFilters as Filters } from '../../schemas/customer.ts'
import { DateRangeField } from '../ui/DateRangeField.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

type CustomerFiltersProps = {
  filters: Filters
  onChange: (changes: Filters, options?: { replace?: boolean }) => void
}

export function CustomerFilters({ filters, onChange }: CustomerFiltersProps) {
  const id = useId()
  const { search, active, city, birthFrom, birthTo, createdFrom, createdTo } = filters

  // replace: el botón atrás no debe recorrer cada letra.
  return (
    <>
      <FormField label="Buscar" htmlFor={`${id}-search`}>
        <Input
          id={`${id}-search`}
          type="search"
          autoComplete="off"
          placeholder="Nombre, email o ciudad"
          value={search ?? ''}
          onChange={(event) => onChange({ search: event.target.value }, { replace: true })}
        />
      </FormField>

      <FormField label="Estado" htmlFor={`${id}-active`}>
        <Select
          id={`${id}-active`}
          value={active === undefined ? '' : String(active)}
          onChange={({ target }) => onChange({ active: target.value === '' ? undefined : target.value === 'true' })}
        >
          <option value="">Todos</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </Select>
      </FormField>

      <FormField label="Ciudad" htmlFor={`${id}-city`}>
        <Input
          id={`${id}-city`}
          autoComplete="off"
          value={city ?? ''}
          onChange={(event) => onChange({ city: event.target.value }, { replace: true })}
        />
      </FormField>

      <DateRangeField
        legend="Nacimiento"
        from={birthFrom}
        to={birthTo}
        onFromChange={(date) => onChange({ birthFrom: date })}
        onToChange={(date) => onChange({ birthTo: date })}
      />
      <DateRangeField
        legend="Alta"
        from={createdFrom}
        to={createdTo}
        onFromChange={(date) => onChange({ createdFrom: date })}
        onToChange={(date) => onChange({ createdTo: date })}
      />
    </>
  )
}
