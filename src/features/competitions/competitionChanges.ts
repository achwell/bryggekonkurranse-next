import { authApi } from "@/features/auth/sessionApi"

export const invalidateEntryChange = (id: string) =>
  authApi.util.invalidateTags([
    "Competitions",
    { type: "BeerEntries", id },
    { type: "JudgingWorkspace", id },
    { type: "JudgeAssignments", id },
  ])

export const invalidateJudgingChange = (
  id: string,
  { entries = false, ranking = false }: { entries?: boolean; ranking?: boolean } = {},
) =>
  authApi.util.invalidateTags([
    "Competitions",
    { type: "JudgingWorkspace", id },
    { type: "JudgeAssignments", id },
    ...(entries ? [{ type: "BeerEntries" as const, id }] : []),
    ...(ranking ? [{ type: "CompetitionRanking" as const, id }] : []),
  ])
