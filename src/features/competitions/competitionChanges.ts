import type { QueryClient } from "@tanstack/react-query"

import { invalidateBeerEntryQueries } from "./beerEntriesApi"
import { invalidateCompetitionQueries } from "./competitionsApi"
import { invalidateJudgingQueries } from "@/features/judging/judgingApi"
import { invalidateResultQueries } from "@/features/results/resultsApi"

export const invalidateEntryChange = (queryClient: QueryClient, id: string) =>
  Promise.all([
    invalidateCompetitionQueries(queryClient),
    invalidateBeerEntryQueries(queryClient, id),
    invalidateJudgingQueries(queryClient, id),
  ])

export const invalidateJudgingChange = (
  queryClient: QueryClient,
  id: string,
  { entries = false, ranking = false }: { entries?: boolean; ranking?: boolean } = {},
) => {
  const invalidations = [invalidateCompetitionQueries(queryClient), invalidateJudgingQueries(queryClient, id)]
  if (entries) invalidations.push(invalidateBeerEntryQueries(queryClient, id))
  if (ranking) invalidations.push(invalidateResultQueries(queryClient, id))
  return Promise.all(invalidations)
}
