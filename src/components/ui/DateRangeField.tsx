import { useId } from 'react'
import { useDraft } from '../../hooks/useDraft.ts'
import { isRangeInverted } from '../../lib/dates.ts'
import { FormField } from './FormField.tsx'
import { Input } from './Input.tsx'

type DateRangeFieldProps = {
  legend: string
  from: string | undefined
  to: string | undefined
  /** Recibe undefined cuando se borra la fecha. */
  onFromChange: (date: string | undefined) => void
  onToChange: (date: string | undefined) => void
}

export function DateRangeField({ legend, from, to, onFromChange, onToChange }: DateRangeFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const isInverted = isRangeInverted(from, to)
  const invalidProps = isInverted ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}

  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold">{legend}</legend>
      <FormField label="Desde" htmlFor={`${id}-from`}>
        <DateInput id={`${id}-from`} value={from} onChange={onFromChange} {...invalidProps} />
      </FormField>
      <FormField label="Hasta" htmlFor={`${id}-to`}>
        <DateInput id={`${id}-to`} value={to} onChange={onToChange} {...invalidProps} />
      </FormField>
      {isInverted && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          «Desde» no puede ser posterior a «Hasta».
        </p>
      )}
    </fieldset>
  )
}

const MIN_DATE = '1900-01-01'
const MAX_DATE = '2099-12-31'

type DateInputProps = {
  id: string
  value: string | undefined
  onChange: (date: string | undefined) => void
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

// Al escribir el año 1990, el navegador avisa también de los años 1, 19 y 199. Esas fechas a
// medias se quedan en el borrador y no llegan al filtro.
function DateInput({ value, onChange, ...props }: DateInputProps) {
  const [draft, setDraft] = useDraft(value)

  function handleChange(date: string) {
    setDraft(date)
    if (date === '') onChange(undefined)
    else if (date >= MIN_DATE && date <= MAX_DATE) onChange(date)
  }

  return (
    <Input
      type="date"
      min={MIN_DATE}
      max={MAX_DATE}
      value={draft ?? ''}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={() => setDraft(value)} // una fecha que no se aplicó no debe quedar a la vista
      {...props}
    />
  )
}
