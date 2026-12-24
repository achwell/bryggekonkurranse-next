import { useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import type { JudgeReviewWrite } from "@/api/generated/types.gen"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { invalidateJudgingChange } from "@/features/competitions/competitionChanges"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { DisqualificationNotice } from "@/shared/DisqualificationNotice"
import { EditDialog, inputBox, InputError, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { stageLabels } from "@/shared/judgingStage"
import { LoadError } from "@/shared/LoadError"
import { ServerPagination } from "@/shared/tables/ServerPagination"
import type { JudgeAssignment } from "@/types"

import { useDisqualifyAssignedEntryMutation, useSaveJudgeReviewMutation } from "./judgeAssignmentMutationsApi"
import { JudgeReviewDialog } from "./JudgeReviewDialog"
import { useJudgeAssignmentsPageQuery } from "./judgingApi"
import { JudgingStyle, ReviewSummary, sampleCode } from "./JudgingDetails"

type JudgeAssignmentsProps = {
  competitionId: string
  competitionName: string
  refreshSession: () => Promise<void>
}

export const JudgeAssignments = ({ competitionId, competitionName, refreshSession }: JudgeAssignmentsProps) => {
  const dispatch = useDispatch()
  const saveReviewMutation = useSaveJudgeReviewMutation()
  const disqualifyMutation = useDisqualifyAssignedEntryMutation()
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [search, setSearch] = useState("")
  const [direction, setDirection] = useState<"asc" | "desc">("asc")
  const query = useJudgeAssignmentsPageQuery({ competitionId, page, size, search, direction })
  const [editing, setEditing] = useState<JudgeAssignment>()
  const [disqualifying, setDisqualifying] = useState<JudgeAssignment>()
  const [notice, setNotice] = useState("")

  const save = async (assignment: JudgeAssignment, review: JudgeReviewWrite) => {
    try {
      await saveReviewMutation.mutateAsync({
        path: { competitionId, assignmentId: assignment.id },
        body: review,
        throwOnError: true,
      })
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (failure instanceof ApiRequestError) {
        if (failure.status === 404) void query.refetch()
      }
      throw failure
    }
    dispatch(invalidateJudgingChange(competitionId, { ranking: true }))
    setNotice(t("reviewSaved"))
  }

  const disqualify = async (assignment: JudgeAssignment, form: FormData) => {
    const comment = textValue(form, "comment")
    if (!comment) throw new InputError(t("disqualificationCommentRequired"))
    try {
      await disqualifyMutation.mutateAsync({
        path: { competitionId, assignmentId: assignment.id },
        body: { comment },
        throwOnError: true,
      })
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (failure instanceof ApiRequestError) {
        if (failure.status === 404) void query.refetch()
      }
      throw failure
    }
    dispatch(invalidateJudgingChange(competitionId, { entries: true, ranking: true }))
    setNotice(t("entryDisqualified"))
  }

  return (
    <section className="grid gap-3 border-t border-line-subtle pt-4" aria-label={t("myJudgingAssignments")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-serif text-xl">{t("myJudgingAssignments")}</h3>
        {query.data && (
          <button
            className={secondaryButton}
            type="button"
            aria-busy={query.isFetching}
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            {t("refreshAssignments")}
          </button>
        )}
      </div>
      {notice && <output className="notice">{notice}</output>}
      {query.isLoading && <output>{t("loadingJudgingAssignments")}</output>}
      {query.isError && <LoadError retry={query.refetch}>{t("couldNotLoadJudgingAssignments")}</LoadError>}
      {query.data && (
        <div className="grid gap-3">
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
              {t("name")}{" "}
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
            <span className="text-sm">{query.data.totalItems}</span>
          </div>
          {query.data.totalItems === 0 ? (
            <p>{t("youHaveNoAssignedEntriesInThisCompetition")}</p>
          ) : (
            <ul className="grid gap-3">
              {query.data.items.map((assignment) => (
                <li key={assignment.id} className="grid gap-2 rounded-xl border border-line-subtle bg-white p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold">{t("sampleCode", { code: sampleCode(assignment.entryId) })}</h4>
                      <JudgingStyle style={assignment.style} />
                      {assignment.round && (
                        <p className="mt-1 text-sm">
                          {assignment.round.name} · {stageLabels[assignment.round.stage]} · {assignment.round.siteName}
                          {assignment.round.closed ? ` · ${t("closed")}` : ""}
                        </p>
                      )}
                    </div>
                    {!assignment.disqualificationComment && !assignment.round?.closed && (
                      <button type="button" className={secondaryButton} onClick={() => setEditing(assignment)}>
                        {assignment.review ? t("editReview") : t("reviewEntry")}
                      </button>
                    )}
                  </div>
                  {assignment.disqualificationComment && (
                    <DisqualificationNotice comment={assignment.disqualificationComment} />
                  )}
                  {!assignment.disqualificationComment && assignment.round && !assignment.round.closed && (
                    <button type="button" className={secondaryButton} onClick={() => setDisqualifying(assignment)}>
                      {t("disqualifyEntry")}
                    </button>
                  )}
                  <ReviewSummary review={assignment.review} />
                </li>
              ))}
            </ul>
          )}
          <ServerPagination
            page={page}
            totalPages={query.data.totalPages}
            size={size}
            onSizeChange={(nextSize) => {
              setSize(nextSize)
              setPage(0)
            }}
            onPageChange={setPage}
          />
        </div>
      )}
      {editing && (
        <JudgeReviewDialog
          assignment={editing}
          competitionName={competitionName}
          onClose={() => setEditing(undefined)}
          onSave={(review) => save(editing, review)}
        />
      )}
      {disqualifying && (
        <EditDialog
          title={t("disqualifyEntry")}
          submitLabel={t("disqualifyEntry")}
          destructive
          conflictMessage={t("disqualificationUnavailable")}
          onClose={() => setDisqualifying(undefined)}
          onSubmit={(form) => disqualify(disqualifying, form)}
        >
          <p>{t("sampleCode", { code: sampleCode(disqualifying.entryId) })}</p>
          <label>
            <FieldLabel required>{t("disqualificationComment")}</FieldLabel>
            <textarea name="comment" className={inputBox} maxLength={8000} required />
          </label>
        </EditDialog>
      )}
    </section>
  )
}
