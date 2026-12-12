type RoleOptionsProps = {
  /** Nombres de los roles de la API; vacío mientras cargan. */
  names: string[]
  /** El elegido. Siempre está en la lista, aunque no haya cargado: si no, el campo mostraría otro. */
  current?: string
}

export function RoleOptions({ names, current }: RoleOptionsProps) {
  const options = current && !names.includes(current) ? [current, ...names] : names
  return options.map((name) => <option key={name}>{name}</option>)
}
