import clsx from "clsx"
import { type ReactNode, useState } from "react"

import { JudgeSheetSummary } from "@/features/judging/JudgeSheetSummary"
import { getLanguage } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { formatDate } from "@/shared/formatDate"
import { stageLabels } from "@/shared/judgingStage"
import { ServerPagination } from "@/shared/tables/ServerPagination"
import type { OwnBeerResult } from "@/types"

import type { FlightResult } from "./flightResults"
import { useCompetitionRoundResultsPageQuery } from "./resultsApi"
import { ResultTable } from "./ResultTable"

const EntryReviews = ({
  entryId,
  reviews,
  competitionId,
  roundId,
  publishedReviewRoundId,
}: {
  entryId: string
  reviews: OwnBeerResult["reviews"]
  competitionId: string
  roundId: string
  publishedReviewRoundId?: string
}) => (
  <div className="mt-3 grid grid-cols-1 gap-3">
    {reviews.some(({ sheet }) => sheet != null) && (
      <a
        className={clsx(secondaryButton, "justify-self-start")}
        href={`/api/v1/competitions/${competitionId}/results/${publishedReviewRoundId ? "" : `rounds/${roundId}/`}${entryId}/judge-sheets.pdf?${new URLSearchParams({ lang: getLanguage(), ...(publishedReviewRoundId && { roundId: publishedReviewRoundId }) })}`}
        download
      >
        {t("downloadJudgingSheetPdf")}
      </a>
    )}
    <ol className="grid gap-2 border-t border-surface-highlight pt-2">
      {reviews.map(({ score, feedback, sheet, date, judgeLabel }, index) => (
        <li key={index} className="grid gap-1">
          <p className="text-sm font-semibold">
            {judgeLabel || t("numberedReview", { number: index + 1 })} ·{" "}
            {t("scoreOutOfMaximum", { score, maximum: 50 })}
          </p>
          {sheet && <JudgeSheetSummary sheet={sheet} />}
          {!sheet && date && (
            <p className="text-sm">
              <time dateTime={date}>{formatDate(date)}</time>
            </p>
          )}
          {feedback && <p className="text-sm break-words whitespace-pre-wrap">{feedback}</p>}
        </li>
      ))}
    </ol>
  </div>
)

const PagedFlightTable = ({
  competitionId,
  flight,
  active,
  caption,
  ownEntries,
  reviewsByEntry,
  expandedEntries,
  onExpandedEntriesChange,
}: {
  competitionId: string
  flight: FlightResult
  active: boolean
  caption: string
  ownEntries: ReadonlySet<string>
  reviewsByEntry: ReadonlyMap<string, ReactNode>
  expandedEntries?: ReadonlySet<string>
  onExpandedEntriesChange: (entries: ReadonlySet<string>) => void
}) => {
  const paginated = flight.resultCount !== undefined && /^[0-9a-f-]{36}$/i.test(flight.id)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("rank")
  const [direction, setDirection] = useState<"asc" | "desc">("asc")
  const query = useCompetitionRoundResultsPageQuery(
    { competitionId, roundId: flight.id, page, size, search, sort, direction },
    paginated && active,
  )
  const results = paginated ? (query.data?.items ?? []) : flight.results
  const pageReviews = new Map<string, ReactNode>()
  results.forEach(({ entryId }) => {
    const review = reviewsByEntry.get(entryId)
    if (review) pageReviews.set(entryId, review)
  })

  return (
    <div className="grid gap-3">
      {paginated && (
        <div className="flex flex-wrap items-end gap-3">
          <label>
            {t("searchEntries")}{" "}
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(0)
              }}
            />
          </label>
          <label>
            {t("sortBy")}{" "}
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value)
                setPage(0)
              }}
            >
              <option value="rank">{t("rank")}</option>
              <option value="name">{t("name")}</option>
              <option value="score">{t("averageScore")}</option>
            </select>
          </label>
          <label>
            {t(direction === "asc" ? "ascending" : "descending")}{" "}
            <select
              value={direction}
              onChange={(event) => {
                setDirection(event.target.value as "asc" | "desc")
                setPage(0)
              }}
            >
              <option value="asc">↑</option>
              <option value="desc">↓</option>
            </select>
          </label>
        </div>
      )}
      {query.isError && <p role="alert">{t("couldNotLoadResults")}</p>}
      {query.isLoading && paginated && <output>{t("loadingResults")}</output>}
      {results.length > 0 ? (
        <ResultTable
          results={results}
          caption={caption}
          ownEntries={ownEntries}
          reviewsByEntry={pageReviews}
          expandedEntries={expandedEntries}
          onExpandedEntriesChange={onExpandedEntriesChange}
        />
      ) : (
        <p>{t("noResultsAreReadyToBeRankedYet")}</p>
      )}
      {paginated && query.data && (
        <ServerPagination
          page={query.data.page}
          totalPages={query.data.totalPages}
          size={size}
          onSizeChange={(nextSize) => {
            setSize(nextSize)
            setPage(0)
          }}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}

type FlightResultsListProps = {
  competitionId: string
  results: FlightResult[]
  ownEntries: ReadonlySet<string>
  children?: ReactNode
}

export const FlightResultsList = ({ competitionId, results, ownEntries, children }: FlightResultsListProps) => {
  const [flightOpenOverrides, setFlightOpenOverrides] = useState<Record<string, boolean>>({})
  const [expandedReviews, setExpandedReviews] = useState<Record<string, ReadonlySet<string>>>({})
  const flights = results.map((flight) => {
    const availableReviews = [...flight.categoryReviews, ...flight.myResults].filter(
      ({ reviews }) => reviews.length > 0,
    )
    return {
      ...flight,
      availableReviews,
      expanded: flightOpenOverrides[flight.id] ?? flight.open ?? false,
    }
  })
  const flightsWithReviews = flights.filter(({ availableReviews }) => availableReviews.length > 0)
  const setAllFlightsExpanded = (expanded: boolean) =>
    setFlightOpenOverrides(Object.fromEntries(flights.map(({ id }) => [id, expanded])))
  const showAllReviews = () => {
    setFlightOpenOverrides((overrides) => ({
      ...overrides,
      ...Object.fromEntries(flightsWithReviews.map(({ id }) => [id, true])),
    }))
    setExpandedReviews(
      Object.fromEntries(
        flightsWithReviews.map(({ id, availableReviews }) => [
          id,
          new Set(availableReviews.map(({ result: entry }) => entry.entryId)),
        ]),
      ),
    )
  }
  const allReviewsVisible = flightsWithReviews.every(
    ({ id, expanded, availableReviews }) =>
      expanded && availableReviews.every(({ result: entry }) => expandedReviews[id]?.has(entry.entryId)),
  )
  const anyReviewsExpanded = flightsWithReviews.some(({ id, availableReviews }) =>
    availableReviews.some(({ result: entry }) => expandedReviews[id]?.has(entry.entryId)),
  )

  return (
    <>
      {flights.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={secondaryButton}
            disabled={flights.every(({ expanded }) => expanded)}
            onClick={() => setAllFlightsExpanded(true)}
          >
            {t("showAllFlights")}
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={flights.every(({ expanded }) => !expanded)}
            onClick={() => setAllFlightsExpanded(false)}
          >
            {t("hideAllFlights")}
          </button>
        </div>
      )}
      {flightsWithReviews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondaryButton} disabled={allReviewsVisible} onClick={showAllReviews}>
            {t("showAllReviews")}
          </button>
          <button
            type="button"
            className={secondaryButton}
            disabled={!anyReviewsExpanded}
            onClick={() => setExpandedReviews({})}
          >
            {t("hideAllReviews")}
          </button>
        </div>
      )}
      {children}
      {flights.map((flight) => {
        let openStatus: string | undefined
        if (flight.open !== undefined) openStatus = t(flight.open ? "open" : "closed")
        const caption =
          flight.stage && flight.stage !== "OVERALL_FINAL"
            ? [flight.name, stageLabels[flight.stage], openStatus].filter(Boolean).join(" · ")
            : flight.name
        const reviewsByEntry = new Map(
          flight.availableReviews.map(({ result: entry, reviews }) => [
            entry.entryId,
            <EntryReviews
              key={entry.entryId}
              entryId={entry.entryId}
              reviews={reviews}
              competitionId={competitionId}
              roundId={flight.id}
              publishedReviewRoundId={flight.publishedReviewRoundId}
            />,
          ]),
        )
        return (
          <details key={flight.id} className="rounded-lg border border-line-subtle bg-white p-3" open={flight.expanded}>
            <summary
              className="cursor-pointer font-semibold"
              onClick={(event) => {
                event.preventDefault()
                setFlightOpenOverrides((overrides) => ({ ...overrides, [flight.id]: !flight.expanded }))
              }}
            >
              {caption}
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <PagedFlightTable
                competitionId={competitionId}
                flight={flight}
                active={flight.expanded}
                caption={caption}
                ownEntries={ownEntries}
                reviewsByEntry={reviewsByEntry}
                expandedEntries={expandedReviews[flight.id]}
                onExpandedEntriesChange={(entries) =>
                  setExpandedReviews((current) => ({ ...current, [flight.id]: entries }))
                }
              />
            </div>
          </details>
        )
      })}
    </>
  )
}
