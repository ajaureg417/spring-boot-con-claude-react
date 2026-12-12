import { useId, useState, type ReactNode } from 'react'
import { useIsDesktop } from '../../hooks/useIsDesktop.ts'
import { useSidebarStore } from '../../stores/useSidebarStore.ts'
import { Button } from '../ui/Button.tsx'
import { FilterDrawer } from './FilterDrawer.tsx'

type FilterSidebarProps = {
  filters: ReactNode
  activeCount: number
  onClear: () => void
  children: ReactNode
}

// Coloca los filtros a la izquierda del contenido (children). En móvil se abren como panel.
export function FilterSidebar({ filters, activeCount, onClear, children }: FilterSidebarProps) {
  const isDesktop = useIsDesktop()
  const isSidebarOpen = useSidebarStore((state) => state.isOpen)
  const toggleSidebar = useSidebarStore((state) => state.toggle)
  // El panel de móvil no se recuerda: cada pantalla empieza con él cerrado.
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const sidebarId = useId()

  const isOpen = isDesktop ? isSidebarOpen : isDrawerOpen
  const hasFilters = activeCount > 0

  const filterPanel = (
    <>
      {filters}
      {/* aria-disabled: al limpiar, el botón conserva el foco. */}
      <Button
        variant="secondary"
        className="w-full"
        aria-disabled={!hasFilters}
        onClick={() => hasFilters && onClear()}
      >
        Limpiar filtros
      </Button>
    </>
  )

  return (
    <div className="space-y-4">
      <Button
        variant="secondary"
        aria-expanded={isOpen}
        aria-controls={isDesktop && isOpen ? sidebarId : undefined}
        aria-haspopup={isDesktop ? undefined : 'dialog'}
        onClick={isDesktop ? toggleSidebar : () => setIsDrawerOpen(true)}
        className="inline-flex items-center gap-2"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
          <path d="M2 4h12M4.5 8h7M7 12h2" strokeLinecap="round" />
        </svg>
        {isDesktop && isOpen ? 'Ocultar filtros' : 'Filtros'}
        {hasFilters && (
          <span className="rounded-full bg-petrol px-2 text-sm text-surface tabular-nums">
            {activeCount}
            <span className="sr-only">{activeCount === 1 ? ' activo' : ' activos'}</span>
          </span>
        )}
      </Button>

      <div className="flex items-start gap-6">
        {isDesktop && isOpen && (
          <aside id={sidebarId} aria-label="Filtros" className="w-64 shrink-0 space-y-4 border-r border-line pr-6">
            {filterPanel}
          </aside>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      {!isDesktop && isDrawerOpen && (
        <FilterDrawer title="Filtros" onClose={() => setIsDrawerOpen(false)}>
          {filterPanel}
        </FilterDrawer>
      )}
    </div>
  )
}
