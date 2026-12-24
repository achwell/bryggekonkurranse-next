import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { dangerButton, secondaryButton } from "@/shared/buttonStyles"
import { DisqualificationNotice } from "@/shared/DisqualificationNotice"
import { stageLabels } from "@/shared/judgingStage"
import type { JudgingEntry, JudgingWorkspace, OrganizerAssignment } from "@/types"

import { JudgingStyle, ReviewSummary, sampleCode } from "./JudgingDetails"
import { judgeDisplayName } from "./judgingWorkspace"
import type { OrganizerEditorState } from "./OrganizerJudgingEditorTypes"

export const JudgingRounds = ({
  workspace,
  setEditor,
}: {
  workspace: JudgingWorkspace
  setEditor: (editor: OrganizerEditorState) => void
}) => {
  const panelsById = new Map(workspace.panels.map((panel) => [panel.id, panel]))
  const judgesById = new Map(workspace.judges.map((judge) => [judge.id, judge]))
  const sitesById = new Map([...workspace.sites, ...workspace.historicalSites].map((site) => [site.id, site]))
  const assignmentsByRoundAndEntry = new Map<
    string,
    Map<string, { assignments: OrganizerAssignment[]; completedTotal: number; completedCount: number }>
  >()
  const previousAssignmentsByEntry = new Map<string, OrganizerAssignment[]>()
  for (const entry of workspace.entries) {
    for (const assignment of entry.assignments) {
      const roundId = assignment.round?.id
      if (!roundId) {
        const previous = previousAssignmentsByEntry.get(entry.id) ?? []
        previous.push(assignment)
        previousAssignmentsByEntry.set(entry.id, previous)
        continue
      }
      const assignmentsByEntry =
        assignmentsByRoundAndEntry.get(roundId) ??
        new Map<string, { assignments: OrganizerAssignment[]; completedTotal: number; completedCount: number }>()
      const entryReview = assignmentsByEntry.get(entry.id) ?? { assignments: [], completedTotal: 0, completedCount: 0 }
      entryReview.assignments.push(assignment)
      if (assignment.review && !assignment.ineligible) {
        entryReview.completedTotal += assignment.review.score
        entryReview.completedCount += 1
      }
      assignmentsByEntry.set(entry.id, entryReview)
      assignmentsByRoundAndEntry.set(roundId, assignmentsByEntry)
    }
  }

  const assignments = (entry: JudgingEntry, list: OrganizerAssignment[], editable: boolean) => {
    if (!list.length) return <p className="text-sm">{t("noJudgesAssigned")}</p>
    return (
      <ul className="divide-y divide-surface-highlight border-t border-surface-highlight">
        {list.map((assignment) => {
          let summary = <ReviewSummary review={assignment.review} />
          if (assignment.ineligible) {
            summary = <p className="error">{t("ineligibleThisReviewDoesNotCountTowardTheResults")}</p>
          }
          return (
            <li key={assignment.id} className="flex flex-wrap items-start justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="font-semibold">{judgeDisplayName(assignment.judge)}</p>
                {summary}
              </div>
              {editable && (
                <button
                  type="button"
                  className={dangerButton}
                  onClick={() => setEditor({ kind: "remove", entry, assignment })}
                >
                  {t("removeAssignment")}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold">{t("rounds")}</h4>
        {workspace.entries.some((entry) => !entry.disqualificationComment) &&
          !!workspace.sites.length &&
          !workspace.rounds.some((round) => round.stage === "OVERALL_FINAL") && (
            <button className={secondaryButton} type="button" onClick={() => setEditor({ kind: "round" })}>
              {t("createRound")}
            </button>
          )}
      </div>
      {workspace.rounds.length === 0 && <p>{t("noRoundsHaveBeenCreatedYet")}</p>}
      {workspace.rounds.map((round) => {
        const site = sitesById.get(round.siteId)
        const roundEntryIds = new Set(round.entryIds)
        const participants = workspace.entries.filter((entry) => roundEntryIds.has(entry.id))
        const roundAssignments = assignmentsByRoundAndEntry.get(round.id)
        const panel = round.panelJudgeIds ?? []
        const panelName = round.panelId ? panelsById.get(round.panelId)?.name : undefined
        const hasReviews = [...(roundAssignments?.values() ?? [])].some((review) =>
          review.assignments.some((assignment) => assignment.review),
        )
        const panelNames = panel.flatMap((id) => {
          const judge = judgesById.get(id)
          return judge ? [judgeDisplayName(judge)] : []
        })
        return (
          <details
            key={round.id}
            className="rounded-xl border border-line-subtle bg-white p-3"
            open={round.closed ? undefined : true}
          >
            <summary className="cursor-pointer font-semibold">
              {round.name} · {stageLabels[round.stage]} · {round.closed ? t("closed") : t("open")}
            </summary>
            <div className="mt-3 grid gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p>{site?.name}</p>
                  {(panelName || panelNames.length > 0) && (
                    <p>{[panelName ?? t("judgingPanel"), panelNames.join(", ")].filter(Boolean).join(" · ")}</p>
                  )}
                </div>
                {!round.closed && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      className={secondaryButton}
                      type="button"
                      onClick={() => setEditor({ kind: "panel", round })}
                    >
                      {t(panel.length ? "changeJudgingPanel" : "assignJudgingPanel")}
                    </button>
                    <button
                      className={secondaryButton}
                      type="button"
                      onClick={() => setEditor({ kind: "close", round })}
                    >
                      {t("closeRound")}
                    </button>
                    {!hasReviews && (
                      <button
                        className={dangerButton}
                        type="button"
                        onClick={() => setEditor({ kind: "deleteRound", round })}
                      >
                        {t("deleteRound")}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {participants.map((entry) => {
                const entryReview = roundAssignments?.get(entry.id)
                const reviews = entryReview?.assignments ?? []
                const completedCount = entryReview?.completedCount ?? 0
                return (
                  <div key={entry.id} className="grid gap-2 border-t border-surface-highlight pt-2">
                    <div>
                      <p className="font-semibold">
                        {t("entrySample", { entry: entry.name, code: sampleCode(entry.id) })}
                      </p>
                      <JudgingStyle style={entry.style} />
                      {entry.disqualificationComment && (
                        <DisqualificationNotice comment={entry.disqualificationComment} />
                      )}
                      {completedCount > 0 && (
                        <p className="text-sm">
                          {t("roundAverageValue", {
                            average: new Intl.NumberFormat(getLocale(), {
                              maximumFractionDigits: 2,
                            }).format((entryReview?.completedTotal ?? 0) / completedCount),
                          })}
                        </p>
                      )}
                    </div>
                    {assignments(entry, reviews, !round.closed && !round.panelManaged)}
                  </div>
                )
              })}
            </div>
          </details>
        )
      })}
      {previousAssignmentsByEntry.size > 0 && (
        <details className="rounded-xl border border-line-subtle bg-white p-3">
          <summary className="cursor-pointer font-semibold">{t("previousReviewsWithoutARound")}</summary>
          {workspace.entries.map((entry) => {
            const previous = previousAssignmentsByEntry.get(entry.id) ?? []
            return (
              previous.length > 0 && (
                <div className="mt-3" key={entry.id}>
                  <p className="font-semibold">{entry.name}</p>
                  {assignments(entry, previous, true)}
                </div>
              )
            )
          })}
        </details>
      )}
    </>
  )
}
