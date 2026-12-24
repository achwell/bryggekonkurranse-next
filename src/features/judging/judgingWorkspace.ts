import { t } from "@/i18n/messages"
import type { JudgingJudge, JudgingRound, JudgingWorkspace } from "@/types"

export const findRoundSite = (workspace: JudgingWorkspace, id: string) =>
  workspace.sites.find((site) => site.id === id) ?? workspace.historicalSites.find((site) => site.id === id)

export const availablePanelJudges = (workspace: JudgingWorkspace, round: JudgingRound) => {
  const site = findRoundSite(workspace, round.siteId)
  if (!site) return []

  const roundEntryIds = new Set(round.entryIds)
  const roundIneligibleJudgeIds = new Set(round.ineligibleJudgeIds)
  const entries = workspace.entries.filter(
    (entry) => roundEntryIds.has(entry.id) && !entry.disqualificationComment,
  )
  const ineligibleJudgeIds = new Set(entries.flatMap((entry) => entry.ineligibleJudgeIds))
  const siteJudgeIds = new Set(site.judgeIds)

  return workspace.judges.filter(
    (judge) =>
      siteJudgeIds.has(judge.id) &&
      !roundIneligibleJudgeIds.has(judge.id) &&
      !ineligibleJudgeIds.has(judge.id),
  )
}

export const judgeDisplayName = (judge: JudgingJudge): string =>
  judge.judgeNumber == null
    ? judge.name
    : t("judgeNameWithNumber", { name: judge.name, number: String(judge.judgeNumber).padStart(3, "0") })
