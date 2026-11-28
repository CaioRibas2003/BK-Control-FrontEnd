import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PAGE_SIZE_OPTIONS } from '../../hooks/usePagination'
import './Pagination.css'

type PaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  itemLabel?: string
}

function visiblePages(page: number, totalPages: number): (number | 'gap')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b)
  return sorted.flatMap((value, index) => (index > 0 && value - sorted[index - 1] > 1 ? ['gap' as const, value] : [value]))
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'registros',
}: PaginationProps) {
  if (totalItems === 0) return null
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, totalItems)

  return (
    <nav className="pagination" aria-label="Paginação">
      <span className="pagination__summary">
        Mostrando <strong>{first}–{last}</strong> de <strong>{totalItems}</strong> {itemLabel}
      </span>
      <div className="pagination__controls">
        <label className="pagination__size">
          Por página
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
            {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <button type="button" className="pagination__button" aria-label="Página anterior" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        {visiblePages(page, totalPages).map((value, index) => value === 'gap'
          ? <span key={`gap-${index}`} className="pagination__gap" aria-hidden="true">…</span>
          : <button
              key={value}
              type="button"
              className={`pagination__button ${value === page ? 'is-current' : ''}`}
              aria-label={`Página ${value}`}
              aria-current={value === page ? 'page' : undefined}
              onClick={() => onPageChange(value)}
            >{value}</button>)}
        <button type="button" className="pagination__button" aria-label="Próxima página" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
