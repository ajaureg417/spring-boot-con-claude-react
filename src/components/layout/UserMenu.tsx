import type { SessionUser } from '../../schemas/auth.ts'

type UserMenuProps = {
  user: SessionUser
  isLoggingOut: boolean
  onLogout: () => void
}

export function UserMenu({ user, isLoggingOut, onLogout }: UserMenuProps) {
  return (
    <div className="flex min-w-0 items-center gap-4">
      <p className="min-w-0 text-right text-sm leading-tight">
        <span className="block truncate font-medium" title={user.email}>
          {user.email}
        </span>
        <span className="text-line">{user.role}</span>
      </p>
      <button
        type="button"
        aria-disabled={isLoggingOut}
        onClick={() => !isLoggingOut && onLogout()}
        className="min-h-10 shrink-0 cursor-pointer rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium outline-surface hover:bg-ink-soft aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      >
        {isLoggingOut ? 'Cerrando…' : 'Cerrar sesión'}
      </button>
    </div>
  )
}
