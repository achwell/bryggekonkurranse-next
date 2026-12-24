import { useQueryClient } from "@tanstack/react-query"
import clsx from "clsx"
import { useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { getLanguage } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { primaryButton, secondaryButton } from "@/shared/buttonStyles"
import { formatDateTime } from "@/shared/formatDate"
import { EditDialog } from "@/shared/forms/EditDialog"
import { LoadError } from "@/shared/LoadError"
import { ServerPagination } from "@/shared/tables/ServerPagination"

import { flightResults } from "./flightResults"
import { FlightResultsList } from "./FlightResultsList"
import { invalidateRanking, invalidateResultQueries } from "./resultsApi"
import {
  useCompetitionResultsPageQuery,
  useCompetitionResultsPreviewQuery,
  useCompetitionResultsQuery,
  usePublishCompetitionResultsMutation,
} from "./resultsApi"
import { ResultTable } from "./ResultTable"

const Unscored = ({ count }: { count: number }) =>
  count > 0 && <p className="text-sm">{t(count === 1 ? "unscoredEntry" : "unscoredEntries", { count })}</p>

type CompetitionResultsProps = {
  competitionId: string
  canPublish: boolean
  canDownloadReport?: boolean
  ownEntryIds?: string[]
  refreshSession: () => Promise<void>
}

export const CompetitionResults = ({
  competitionId,
  canPublish,
  canDownloadReport = canPublish,
  ownEntryIds = [],
  refreshSession,
}: CompetitionResultsProps) => {
  const queryClient = useQueryClient()
  const dispatch = useDispatch()
  const publishMutation = usePublishCompetitionResultsMutation()
  const published = useCompetitionResultsQuery(competitionId)
  const preview = useCompetitionResultsPreviewQuery(competitionId, canPublish)
  const [resultPage, setResultPage] = useState(0)
  const [resultPageSize, setResultPageSize] = useState(25)
  const [resultSearch, setResultSearch] = useState("")
  const [resultSort, setResultSort] = useState<"rank" | "name">("rank")
  const [resultDirection, setResultDirection] = useState<"asc" | "desc">("asc")
  const resultPageQuery = useCompetitionResultsPageQuery({
    competitionId,
    page: resultPage,
    size: resultPageSize,
    search: resultSearch,
    sort: resultSort,
    direction: resultDirection,
  })
  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState("")
  const result = published.data
  const draft = preview.data
  const flights = flightResults(result, draft)
  const ownEntries = new Set([...ownEntryIds, ...(result?.ownEntryIds ?? [])])
  for (const flight of flights) {
    for (const { result: entry } of flight.myResults) ownEntries.add(entry.entryId)
  }

  const publish = async () => {
    try {
      await publishMutation.mutateAsync({ path: { competitionId }, throwOnError: true })
    } catch (error_) {
      await refreshSessionOnError(error_, refreshSession)
      if (error_ instanceof ApiRequestError) {
        if (error_.status === 409) {
          void preview.refetch()
        }
      }
      throw error_
    }
    dispatch(invalidateRanking(competitionId))
    await Promise.all([
      invalidateResultQueries(queryClient, competitionId),
      published.refetch(),
      ...(canPublish ? [preview.refetch()] : []),
      resultPageQuery.refetch(),
    ])
    setNotice(t("resultsPublished"))
  }

  return (
    <section className="grid grid-cols-1 gap-3 border-t border-line-subtle pt-4" aria-label={t("results")}>
      <h3 className="font-serif text-xl">{t("results")}</h3>
      <FlightResultsList competitionId={competitionId} results={flights} ownEntries={ownEntries}>
        {notice && <output className="notice">{notice}</output>}
        {published.isLoading && <output>{t("loadingResults")}</output>}
        {published.isError && <LoadError retry={published.refetch}>{t("couldNotLoadResults")}</LoadError>}
        {result &&
          (result.publishedAt ? (
            <>
              <p className="text-sm">
                {t("published")} <time dateTime={result.publishedAt}>{formatDateTime(result.publishedAt)}</time>
              </p>
              {canDownloadReport && (resultPageQuery.data?.totalItems ?? 0) > 0 && (
                <div className="flex flex-wrap gap-2">
                  <a
                    className={secondaryButton}
                    href={`/api/v1/competitions/${competitionId}/results/report.csv`}
                    download
                  >
                    {t("downloadCompetitionReportExcel")}
                  </a>
                  <a
                    className={secondaryButton}
                    href={`/api/v1/competitions/${competitionId}/results/report.pdf`}
                    download
                  >
                    {t("downloadCompetitionReportPdf")}
                  </a>
                </div>
              )}
              {canPublish && result.hasJudgeSheets && (
                <a
                  className={clsx(secondaryButton, "justify-self-start")}
                  href={`/api/v1/competitions/${competitionId}/results/judge-sheets.pdf?lang=${getLanguage()}`}
                  download
                >
                  {t("downloadAllJudgingSheetsPdf")}
                </a>
              )}
              {!draft && (resultPageQuery.data?.totalItems ?? 0) > 0 && (
                <details className="rounded-xl border border-line-subtle bg-white p-3">
                  <summary className="cursor-pointer font-semibold">{t("publishedResults")}</summary>
                  <div className="mt-3">
                    <label className="mb-3 block max-w-sm">
                      {t("searchEntries")}{" "}
                      <input
                        type="search"
                        value={resultSearch}
                        onChange={(event) => {
                          setResultSearch(event.target.value)
                          setResultPage(0)
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() => {
                        setResultSort(resultSort === "rank" ? "name" : "rank")
                        setResultPage(0)
                      }}
                    >
                      {t("sortBy")}: {t(resultSort === "rank" ? "rank" : "name")}
                    </button>
                    <button
                      type="button"
                      className={secondaryButton}
                      onClick={() => {
                        setResultDirection(resultDirection === "asc" ? "desc" : "asc")
                        setResultPage(0)
                      }}
                    >
                      {t(resultDirection === "asc" ? "ascending" : "descending")}
                    </button>
                    {resultPageQuery.isError && (
                      <LoadError retry={resultPageQuery.refetch}>{t("couldNotLoadResults")}</LoadError>
                    )}
                    <ResultTable
                      results={resultPageQuery.data?.items ?? []}
                      caption={t("publishedResults")}
                      ownEntries={ownEntries}
                      showStage
                    />
                    {resultPageQuery.data && (
                      <ServerPagination
                        page={resultPageQuery.data.page}
                        totalPages={resultPageQuery.data.totalPages}
                        size={resultPageSize}
                        onSizeChange={(size) => {
                          setResultPageSize(size)
                          setResultPage(0)
                        }}
                        onPageChange={setResultPage}
                      />
                    )}
                  </div>
                </details>
              )}
              {!draft && <Unscored count={result.unscoredEntries} />}
            </>
          ) : (
            !canPublish && !result.closedRounds?.length && <p>{t("resultsHaveNotBeenPublishedYet")}</p>
          ))}
      </FlightResultsList>
      {canPublish && (
        <div className="grid grid-cols-1 gap-3">
          {draft && (
            <button
              className={clsx(secondaryButton, "justify-self-start")}
              type="button"
              onClick={() => void preview.refetch()}
              aria-busy={preview.isFetching}
              disabled={preview.isFetching}
            >
              {t("refreshResults")}
            </button>
          )}
          {preview.isLoading && !published.isLoading && <output>{t("loadingResults")}</output>}
          {preview.isError && <LoadError retry={preview.refetch}>{t("couldNotLoadResults")}</LoadError>}
          {draft && (
            <>
              {flights.length === 0 && <p>{t("noRoundsHaveBeenCreatedYet")}</p>}
              <Unscored count={draft.unscoredEntries} />
              {draft.pendingReviews > 0 && (
                <p className="text-sm">
                  {t(draft.pendingReviews === 1 ? "remainingReview" : "remainingReviews", {
                    count: draft.pendingReviews,
                  })}
                </p>
              )}
              {draft.results.length > 0 && (
                <button
                  type="button"
                  className={`${primaryButton} justify-self-start`}
                  onClick={() => setConfirm(true)}
                  aria-busy={preview.isFetching}
                  disabled={preview.isFetching || preview.isError}
                >
                  {result?.publishedAt ? t("republish") : t("publishResults")}
                </button>
              )}
            </>
          )}
        </div>
      )}
      {canPublish && confirm && (
        <EditDialog
          title={result?.publishedAt ? t("republish") : t("publishResults")}
          submitLabel={t("publish")}
          conflictMessage={t("atLeastOneReviewMustBeCompleteBeforeResults")}
          onClose={() => setConfirm(false)}
          onSubmit={publish}
        >
          <p>{t("theRankingsWillBeVisibleToSignedInUsers")}</p>
          {draft && draft.pendingReviews > 0 && <p>{t("someReviewsAreStillOutstandingPublishingWillIncludeThe")}</p>}
          {draft && <Unscored count={draft.unscoredEntries} />}
          {result?.publishedAt && <p>{t("theNewResultsWillReplaceTheCurrentlyPublishedResults")}</p>}
        </EditDialog>
      )}
    </section>
  )
}
