import { Link, type To } from 'react-router'

type RowActionsProps = {
  /** Nombra el registro a lectores de pantalla: «Editar a Ana Pérez». */
  editLabel: string
  editTo: To
  editState?: unknown
  deleteLabel: string
  onDelete: () => void
  /** Por qué no se puede eliminar. El botón queda a la vista y lo explica. */
  deleteBlockedReason?: string
}

const ICON_BUTTON = 'grid size-10 place-items-center rounded-md'
const ICON = 'size-5 fill-none stroke-current stroke-[1.5]'

export function RowActions({
  editLabel,
  editTo,
  editState,
  deleteLabel,
  onDelete,
  deleteBlockedReason,
}: RowActionsProps) {
  const isBlocked = deleteBlockedReason !== undefined

  return (
    <div className="-my-2 flex">
      <Link
        to={editTo}
        state={editState}
        aria-label={editLabel}
        title="Editar"
        className={`${ICON_BUTTON} text-petrol hover:bg-petrol-soft`}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" className={ICON}>
          <path d="M3.5 16.5l.8-3.6L13.2 4l2.8 2.8-8.9 8.9zM11.5 5.7l2.8 2.8" strokeLinejoin="round" />
        </svg>
      </Link>
      <button
        type="button"
        aria-label={isBlocked ? `${deleteLabel}. ${deleteBlockedReason}` : deleteLabel}
        title={deleteBlockedReason ?? 'Eliminar'}
        aria-disabled={isBlocked}
        onClick={() => !isBlocked && onDelete()}
        className={`${ICON_BUTTON} cursor-pointer text-danger hover:bg-danger-soft aria-disabled:cursor-not-allowed aria-disabled:text-muted aria-disabled:opacity-50 aria-disabled:hover:bg-transparent`}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" className={ICON}>
          <path d="M3.5 5.5h13M8 5.5v-2h4v2M5 5.5l.8 11h8.4l.8-11M8.4 8.5v5M11.6 8.5v5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
