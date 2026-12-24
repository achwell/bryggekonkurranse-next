import type { CompetitionDetails } from "@/types"

export type CompetitionPageView =
  | { kind: "list" }
  | { kind: "detail"; competition: CompetitionDetails }
  | { kind: "notFound"; competitionId: string }

export const resolveCompetitionPageView = (
  competitions: CompetitionDetails[],
  requestedId: string | null,
): CompetitionPageView => {
  if (!requestedId) return { kind: "list" }
  const competition = competitions.find(({ id }) => id === requestedId)
  return competition ? { kind: "detail", competition } : { kind: "notFound", competitionId: requestedId }
}
