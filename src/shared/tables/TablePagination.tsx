import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"

type PaginatedTable = {
  state: { pagination: { pageIndex: number } }
  getPageCount: () => number
  getCanPreviousPage: () => boolean
  getCanNextPage: () => boolean
  previousPage: () => void
  nextPage: () => void
}

export const TablePagination = ({ table }: { table: PaginatedTable }) => (
  <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
    <button
      type="button"
      className={secondaryButton}
      disabled={!table.getCanPreviousPage()}
      onClick={() => table.previousPage()}
    >
      {t("previous")}
    </button>
    <span>{t("pageOf", { page: table.state.pagination.pageIndex + 1, total: table.getPageCount() })}</span>
    <button
      type="button"
      className={secondaryButton}
      disabled={!table.getCanNextPage()}
      onClick={() => table.nextPage()}
    >
      {t("next")}
    </button>
  </div>
)
