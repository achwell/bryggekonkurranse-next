import { Fragment, type ReactNode, useId } from "react"

import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { formatStyleCode } from "@/shared/formatStyleCode"
import { stageLabels } from "@/shared/judgingStage"
import type { RankedBeerResult } from "@/types"

const scoreFormat = new Intl.NumberFormat(getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatAverage = (score: number) => scoreFormat.format(score)

export const ResultTable = ({
  results,
  caption,
  showStage = false,
  ownEntries,
  reviewsByEntry,
  expandedEntries,
  onExpandedEntriesChange,
}: {
  results: RankedBeerResult[]
  caption: string
  showStage?: boolean
  ownEntries: ReadonlySet<string>
  reviewsByEntry?: ReadonlyMap<string, ReactNode>
  expandedEntries?: ReadonlySet<string>
  onExpandedEntriesChange?: (entries: ReadonlySet<string>) => void
}) => {
  const tableId = useId()

  const reviewEntryIds = results.map(({ entryId }) => entryId).filter((id) => reviewsByEntry?.has(id))

  const toggleReviews = (entryId: string) => {
    const next = new Set(expandedEntries)
    if (next.has(entryId)) next.delete(entryId)
    else next.add(entryId)
    onExpandedEntriesChange?.(next)
  }

  return (
    <div className="min-w-0 rounded-lg border border-line-subtle bg-white">
      {reviewEntryIds.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-line-subtle p-3">
          <button
            type="button"
            className={secondaryButton}
            disabled={reviewEntryIds.every((id) => expandedEntries?.has(id))}
            onClick={() => onExpandedEntriesChange?.(new Set(reviewEntryIds))}
          >
            {t("showAllReviews")}
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={!reviewEntryIds.some((id) => expandedEntries?.has(id))}
            onClick={() => onExpandedEntriesChange?.(new Set())}
          >
            {t("hideAllReviews")}
          </button>
        </div>
      )}
      <ul className="grid gap-3 p-3 sm:hidden">
        {results.map(({ entryId, rank, name, style, averageScore, reviewCount, judgingStage, breweryName }) => {
          const reviews = reviewsByEntry?.get(entryId)
          const expanded = expandedEntries?.has(entryId) ?? false
          const reviewRowId = `${tableId}-mobile-reviews-${entryId}`
          const expandedLabel = expanded ? "▴" : "▾"
          const reviewControls = expanded ? reviewRowId : undefined
          return (
            <li
              key={entryId}
              className={`grid gap-2 rounded-lg border border-line-subtle p-3 ${ownEntries.has(entryId) ? "bg-surface-subtle" : "bg-white"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-semibold">
                  {rank}. {name}
                  {ownEntries.has(entryId) && (
                    <span className="block text-xs font-medium text-accent">{t("ownEntry")}</span>
                  )}
                </h4>
                <strong className="shrink-0 tabular-nums">
                  {formatAverage(averageScore)}
                  {showStage && judgingStage && (
                    <span className="block text-xs font-normal">{stageLabels[judgingStage]}</span>
                  )}
                </strong>
              </div>
              <p className="text-sm">
                {t("breweryName")}: {breweryName ?? t("breweryUnavailable")}
              </p>
              <p className="text-sm">
                {t("styleLabel")}: {formatStyleCode(style.categoryNumber, style.code)} · {style.name}
                <span className="block text-accent">
                  {style.guidelineName} {style.versionLabel}
                </span>
              </p>
              <div className="text-sm">
                {t("reviews")}:{" "}
                {reviews ? (
                  <button
                    type="button"
                    className="font-semibold underline"
                    aria-label={`${reviewCount} · ${t("entryReviews", { name })}`}
                    aria-expanded={expanded}
                    aria-controls={reviewControls}
                    onClick={() => toggleReviews(entryId)}
                  >
                    {reviewCount} <span aria-hidden="true">{expandedLabel}</span>
                  </button>
                ) : (
                  reviewCount
                )}
              </div>
              {reviews && expanded && (
                <div id={reviewRowId} className="border-t border-line-subtle pt-2">
                  {reviews}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-surface-subtle">
            <tr>
              <th scope="col" className="p-3 text-right">
                {t("place")}
              </th>
              <th scope="col" className="p-3">
                {t("entry")}
              </th>
              <th scope="col" className="p-3">
                {t("breweryName")}
              </th>
              <th scope="col" className="p-3">
                {t("styleLabel")}
              </th>
              <th scope="col" className="p-3 text-right">
                {t("averageScore")}
              </th>
              <th scope="col" className="p-3 text-right">
                {t("reviews")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-highlight">
            {results.map(({ entryId, rank, name, style, averageScore, reviewCount, judgingStage, breweryName }) => {
              const reviews = reviewsByEntry?.get(entryId)
              const expanded = expandedEntries?.has(entryId) ?? false
              const reviewRowId = `${tableId}-reviews-${entryId}`
              const expandedLabel = expanded ? "▴" : "▾"
              const reviewControls = expanded ? reviewRowId : undefined
              return (
                <Fragment key={entryId}>
                  <tr className={ownEntries.has(entryId) ? "bg-surface-subtle" : undefined}>
                    <td className="p-3 text-right font-semibold tabular-nums">{rank}</td>
                    <th scope="row" className="min-w-28 p-3 font-semibold">
                      {name}
                      {ownEntries.has(entryId) && (
                        <span className="block text-xs font-medium text-accent">{t("ownEntry")}</span>
                      )}
                    </th>
                    <td className="min-w-28 p-3">{breweryName ?? t("breweryUnavailable")}</td>
                    <td className="min-w-28 p-3">
                      {formatStyleCode(style.categoryNumber, style.code)} · {style.name}
                      <span className="block text-accent">
                        {style.guidelineName} {style.versionLabel}
                      </span>
                    </td>
                    <td className="p-3 text-right font-semibold tabular-nums">
                      {formatAverage(averageScore)}
                      {showStage && judgingStage && (
                        <span className="block text-xs font-normal">{stageLabels[judgingStage]}</span>
                      )}
                    </td>
                    <td className="p-3 text-right tabular-nums">
                      {reviews ? (
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center gap-1 font-semibold underline"
                          aria-label={`${reviewCount} · ${t("entryReviews", { name })}`}
                          aria-expanded={expanded}
                          aria-controls={reviewControls}
                          onClick={() => toggleReviews(entryId)}
                        >
                          {reviewCount} <span aria-hidden="true">{expandedLabel}</span>
                        </button>
                      ) : (
                        reviewCount
                      )}
                    </td>
                  </tr>
                  {reviews && expanded && (
                    <tr id={reviewRowId}>
                      <td colSpan={6} className="px-3 py-2">
                        {reviews}
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
