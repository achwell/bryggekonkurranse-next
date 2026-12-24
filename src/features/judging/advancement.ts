import type { JudgingStage } from "@/types"

export type AdvancementCandidate = {
  id: string
  categoryId: string
  total: number
  count: number
}

export type AdvancementResult = {
  suggestedIds: Set<string>
  hasTie: boolean
}

export type ScoreTotal = { total: number; count: number }

export const allEntriesHaveScores = (entryIds: string[], scoreTotals: Map<string, ScoreTotal>) =>
  entryIds.every((entryId) => (scoreTotals.get(entryId)?.count ?? 0) > 0)

export const totalEligibleScores = <T extends {
  round?: { id: string } | null
  ineligible?: boolean
  review?: { score: number } | null
}>(assignments: T[], roundIds: Set<string>): ScoreTotal =>
  assignments.reduce(
    (result, assignment) => {
      if (assignment.round && roundIds.has(assignment.round.id) && !assignment.ineligible && assignment.review) {
        result.total += assignment.review.score
        result.count += 1
      }
      return result
    },
    { total: 0, count: 0 },
  )

export type StageAvailabilityInput = {
  stages: JudgingStage[]
  activeEntryIds: string[]
  categoryByEntryId: Map<string, string | undefined>
  roundModel: JudgingRoundModel
}

export type JudgingRound = {
  id?: string
  stage: JudgingStage
  closed: boolean
  siteId: string
  entryIds: string[]
}

export type JudgingRoundModel = {
  rounds: JudgingRound[]
  roundsByStage: Map<JudgingStage, JudgingRound[]>
  entryIdsByStage: Map<JudgingStage, Set<string>>
}

export const buildJudgingRoundModel = (rounds: JudgingRound[]): JudgingRoundModel => {
  const roundsByStage = new Map<JudgingStage, JudgingRound[]>()
  for (const round of rounds) {
    const stageRounds = roundsByStage.get(round.stage) ?? []
    stageRounds.push(round)
    roundsByStage.set(round.stage, stageRounds)
  }
  return {
    rounds,
    roundsByStage,
    entryIdsByStage: new Map(
      [...roundsByStage].map(([stage, stageRounds]) => [stage, new Set(stageRounds.flatMap((round) => round.entryIds))]),
    ),
  }
}

export const availableEntriesForRound = <T extends { id: string }>(input: {
  entries: T[]
  siteId: string | undefined
  categoryByEntryId: Map<string, string | undefined>
  scheduledEntryIds: Set<string>
  overallFinal: boolean
}) =>
  input.entries.filter(
    (entry) =>
      input.siteId &&
      !input.scheduledEntryIds.has(entry.id) &&
      (input.overallFinal || input.categoryByEntryId.get(entry.id) === input.siteId),
  )

export const availableSitesForRound = <S extends { id: string }, E extends { id: string }>(input: {
  sites: S[]
  entries: E[]
  categoryByEntryId: Map<string, string | undefined>
  scheduledEntryIds: Set<string>
  usedSiteIds: Set<string>
  categoryFinal: boolean
  overallFinal: boolean
}) => {
  const categoriesWithAvailableEntries = new Set(
    input.entries
      .filter((entry) => !input.scheduledEntryIds.has(entry.id))
      .flatMap((entry) => {
        const siteId = input.categoryByEntryId.get(entry.id)
        return siteId ? [siteId] : []
      }),
  )
  return input.sites.filter(
    (site) =>
      input.overallFinal ||
      (!input.categoryFinal || !input.usedSiteIds.has(site.id)) &&
        categoriesWithAvailableEntries.has(site.id),
  )
}

export const availableJudgingStages = ({
  stages,
  activeEntryIds,
  categoryByEntryId,
  roundModel,
}: StageAvailabilityInput) => {
  const { rounds, roundsByStage, entryIdsByStage } = roundModel
  const firstEntryIds = entryIdsByStage.get(stages[0]) ?? new Set<string>()
  const stageIndexByName = new Map(stages.map((stage, index) => [stage, index]))

  return stages.filter((candidate, index) => {
    const current = roundsByStage.get(candidate) ?? []
    if (rounds.some((round) => (stageIndexByName.get(round.stage) ?? -1) > index)) return false
    if (candidate === "OVERALL_FINAL" && current.length) return false
    if (index > 0) {
      const previous = roundsByStage.get(stages[index - 1]) ?? []
      if (!previous.length || rounds.some((round) => (stageIndexByName.get(round.stage) ?? -1) < index && !round.closed))
        return false
      if (activeEntryIds.some((id) => !firstEntryIds.has(id))) return false
      if (index > 1) {
        const earlierSites = new Set((roundsByStage.get(stages[index - 2]) ?? []).map((round) => round.siteId))
        if ([...earlierSites].some((id) => !previous.some((round) => round.siteId === id))) return false
      }
    }
    const scheduled = entryIdsByStage.get(candidate) ?? new Set<string>()
    const sourceIds = index === 0 ? undefined : entryIdsByStage.get(stages[index - 1])
    return activeEntryIds.some((id) => {
      if ((sourceIds && !sourceIds.has(id)) || scheduled.has(id)) return false
      return candidate !== "CATEGORY_FINAL" || !current.some((round) => round.siteId === categoryByEntryId.get(id))
    })
  })
}

export const suggestAdvancements = (candidates: AdvancementCandidate[], limit: number): AdvancementResult => {
  const byCategory = new Map<string, AdvancementCandidate[]>()
  for (const candidate of candidates) {
    if (candidate.count <= 0) continue
    const group = byCategory.get(candidate.categoryId) ?? []
    group.push(candidate)
    byCategory.set(candidate.categoryId, group)
  }

  const suggestedIds = new Set<string>()
  let hasTie = false
  for (const group of byCategory.values()) {
    group.sort((a, b) => b.total * a.count - a.total * b.count)
    const cutoff = group[limit - 1]
    const next = group[limit]
    const tiedAtCutoff = cutoff && next && cutoff.total * next.count === next.total * cutoff.count
    if (tiedAtCutoff) hasTie = true

    group.slice(0, limit).forEach((candidate) => {
      if (!tiedAtCutoff || candidate.total * cutoff.count !== cutoff.total * candidate.count) {
        suggestedIds.add(candidate.id)
      }
    })
  }

  return { suggestedIds, hasTie }
}
