import type { ReactNode } from 'react'
import { FieldDescriptionContext } from './fieldDescription.ts'

type FormFieldProps = {
  label: string
  htmlFor: string
  /** Ayuda bajo la etiqueta. */
  hint?: string
  error?: string
  children: ReactNode
}

/** Etiqueta, ayuda y error de un campo. Input y Select se enlazan solos a la ayuda y al error. */
export function FormField({ label, htmlFor, hint, error, children }: FormFieldProps) {
  const hintId = `${htmlFor}-hint`
  const errorId = `${htmlFor}-error`
  const description = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldDescriptionContext value={description}>{children}</FieldDescriptionContext>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
