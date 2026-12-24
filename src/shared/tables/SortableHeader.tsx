import type { MouseEventHandler, ReactNode } from "react"

export const SortableHeader = ({
  sort,
  onSort,
  controls,
  children,
}: {
  sort: false | "asc" | "desc"
  onSort: MouseEventHandler<HTMLButtonElement> | undefined
  controls?: ReactNode
  children: ReactNode
}) => {
  let ariaSort: "ascending" | "descending" | undefined
  let indicator = "↕"
  if (sort === "asc") {
    ariaSort = "ascending"
    indicator = "↑"
  } else if (sort === "desc") {
    ariaSort = "descending"
    indicator = "↓"
  }
  return (
    <th scope="col" aria-sort={ariaSort}>
      <div className="flex items-center">
        <button
          type="button"
          className="w-full whitespace-nowrap p-3 text-left hover:bg-surface-highlight"
          onClick={onSort}
        >
          {children}
          <span className="ml-1" aria-hidden="true">
            {indicator}
          </span>
        </button>
        {controls}
      </div>
    </th>
  )
}
