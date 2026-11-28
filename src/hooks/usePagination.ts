import { useState } from 'react'

export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const

/**
 * Paginação no cliente. Sempre que `resetKey` muda (por exemplo, quando um
 * filtro é alterado), a listagem volta para a primeira página.
 */
export function usePagination<T>(items: T[], resetKey = '', initialPageSize = 10) {
  const [pageSize, setPageSizeState] = useState(initialPageSize)
  const [state, setState] = useState({ key: resetKey, page: 1 })

  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const requestedPage = state.key === resetKey ? state.page : 1
  const page = Math.min(Math.max(1, requestedPage), totalPages)
  const start = (page - 1) * pageSize
  const pageItems = items.slice(start, start + pageSize)

  function setPage(next: number) {
    setState({ key: resetKey, page: Math.min(Math.max(1, next), totalPages) })
  }

  function setPageSize(next: number) {
    setPageSizeState(next)
    setState({ key: resetKey, page: 1 })
  }

  return { page, pageSize, totalItems, totalPages, pageItems, start, setPage, setPageSize }
}

export type PaginationState<T> = ReturnType<typeof usePagination<T>>
