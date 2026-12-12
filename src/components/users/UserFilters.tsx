import { useId } from 'react'
import { roleSchema } from '../../schemas/auth.ts'
import type { UserFilters as Filters } from '../../schemas/user.ts'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

type UserFiltersProps = {
  filters: Filters
  onChange: (changes: Filters, options?: { replace?: boolean }) => void
}

export function UserFilters({ filters, onChange }: UserFiltersProps) {
  const id = useId()
  const { search, role, enabled } = filters

  return (
    <>
      <FormField label="Buscar" htmlFor={`${id}-search`}>
        <Input
          id={`${id}-search`}
          type="search"
          autoComplete="off"
          placeholder="Email"
          value={search ?? ''}
          onChange={(event) => onChange({ search: event.target.value }, { replace: true })}
        />
      </FormField>

      <FormField label="Rol" htmlFor={`${id}-role`}>
        <Select
          id={`${id}-role`}
          value={role ?? ''}
          onChange={({ target }) => onChange({ role: roleSchema.safeParse(target.value).data })}
        >
          <option value="">Todos</option>
          {roleSchema.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Estado" htmlFor={`${id}-enabled`}>
        <Select
          id={`${id}-enabled`}
          value={enabled === undefined ? '' : String(enabled)}
          onChange={({ target }) => onChange({ enabled: target.value === '' ? undefined : target.value === 'true' })}
        >
          <option value="">Todos</option>
          <option value="true">Habilitados</option>
          <option value="false">Deshabilitados</option>
        </Select>
      </FormField>
    </>
  )
}
