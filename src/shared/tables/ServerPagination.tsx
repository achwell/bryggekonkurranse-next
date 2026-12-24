import { useState } from "react"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"

export const ServerPagination = ({
  page,
  totalPages,
  onPageChange,
  size,
  onSizeChange,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  size?: number
  onSizeChange?: (size: number) => void
}) => {
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false)

  return (
    <nav className="flex flex-wrap items-center justify-center gap-3 text-sm" aria-label={t("pagination")}>
      {size !== undefined && onSizeChange && (
        <div className={`pagination-size-control flex flex-wrap items-center gap-2 px-1 py-2 text-sm font-semibold text-accent-strong ${sizeMenuOpen ? "w-full" : "w-auto"}`}>
          <span className="whitespace-nowrap">{t("pageSize")}</span>
          <button
            type="button"
            aria-label={`${t("pageSize")}: ${size}`}
            aria-expanded={sizeMenuOpen}
            className="pagination-size-trigger"
            onClick={() => setSizeMenuOpen((open) => !open)}
          >
            {size}<span aria-hidden="true" className="ml-2">▾</span>
          </button>
          {sizeMenuOpen && (
            <fieldset className="m-0 flex min-w-0 basis-full flex-wrap gap-2 border-0 p-0">
              <legend className="sr-only">{t("pageSize")}</legend>
              {[10, 25, 50, 100].map((option) => (
                <button
                  key={option}
                  type="button"
                  className={secondaryButton}
                  aria-pressed={option === size}
                  onClick={() => {
                    onSizeChange(option)
                    setSizeMenuOpen(false)
                  }}
                >
                  {option}
                </button>
              ))}
            </fieldset>
          )}
        </div>
      )}
      <div className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap">
        <button type="button" className={secondaryButton} aria-label={t("previous")} disabled={page <= 0} onClick={() => onPageChange(page - 1)}>
          <span className="pagination-button-text">{t("previous")}</span>
          <span aria-hidden="true" className="pagination-button-arrow">←</span>
        </button>
        <button
          type="button"
          className={secondaryButton}
          aria-label={t("next")}
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="pagination-button-text">{t("next")}</span>
          <span aria-hidden="true" className="pagination-button-arrow">→</span>
        </button>
        <span>{t("pageOf", { page: page + 1, total: Math.max(1, totalPages) })}</span>
      </div>
    </nav>
  )
}
