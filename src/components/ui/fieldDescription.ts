import { createContext } from 'react'

/** Ids de la ayuda y el error de un FormField, para el aria-describedby de su campo. */
export const FieldDescriptionContext = createContext<string | undefined>(undefined)
