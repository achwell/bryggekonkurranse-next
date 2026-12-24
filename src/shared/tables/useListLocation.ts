import { functionalUpdate, type OnChangeFn, type PaginationState, type SortingState } from "@tanstack/react-table"
import { useEffect } from "react"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"

type UpdateListLocation = (values: Record<string, string | undefined>, replace?: boolean) => void

export const useListLocationPageLimit = (pageIndex: number, pageCount: number, update: UpdateListLocation) => {
  const lastPageIndex = Math.max(0, pageCount - 1)
  useEffect(() => {
    if (pageIndex > lastPageIndex) {
      update({ side: lastPageIndex ? String(lastPageIndex + 1) : undefined }, true)
    }
  }, [lastPageIndex, pageIndex, update])
}

export const useListLocation = (defaultSort: string, sortableColumns: readonly string[]) => {
  const [params, setParams] = useSearchParams()
  const [column, direction] = (params.get("sortering") ?? "").split(".")
  let sorting: SortingState
  if (column === "ingen") sorting = []
  else if (sortableColumns.includes(column) && (direction === "asc" || direction === "desc")) {
    sorting = [{ id: column, desc: direction === "desc" }]
  } else sorting = [{ id: defaultSort, desc: false }]
  const page = Number(params.get("side"))
  const pagination = { pageIndex: Number.isSafeInteger(page) && page > 0 ? page - 1 : 0, pageSize: 10 }

  const update = (values: Record<string, string | undefined>, replace = false) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    }
    if (next.toString() !== params.toString()) {
      setParams(next, { replace, preventScrollReset: true })
    }
  }

  const onSortingChange: OnChangeFn<SortingState> = (change) => {
    const [sort] = functionalUpdate(change, sorting)
    let sortValue = "ingen"
    if (sort) {
      const direction = sort.desc ? "desc" : "asc"
      sortValue = `${sort.id}.${direction}`
    }
    update({ sortering: sortValue, side: undefined })
  }
  const onPaginationChange: OnChangeFn<PaginationState> = (change) => {
    const { pageIndex } = functionalUpdate(change, pagination)
    update({ side: pageIndex > 0 ? String(pageIndex + 1) : undefined })
  }

  return { params, sorting, pagination, update, onSortingChange, onPaginationChange }
}
