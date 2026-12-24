import { useMutation, useQueryClient } from "@tanstack/react-query"

import { disqualifyAssignedEntry, saveJudgeReview } from "@/api/client"
import { invalidateCompetitionQueries } from "@/features/competitions/competitionsApi"
import { invalidateResultQueries } from "@/features/results/resultsApi"

import { invalidateJudgingQueries } from "./judgingApi"

type SaveReviewOptions = Parameters<typeof saveJudgeReview<true>>[0]
type DisqualifyAssignedEntryOptions = Parameters<typeof disqualifyAssignedEntry<true>>[0]

export const useSaveJudgeReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof saveJudgeReview<true>>>, Error, SaveReviewOptions>({
    mutationFn: (options) => saveJudgeReview(options),
    onSuccess: (_result, options) =>
      Promise.all([
        invalidateJudgingQueries(queryClient, options.path.competitionId),
        invalidateCompetitionQueries(queryClient),
        invalidateResultQueries(queryClient, options.path.competitionId),
      ]),
  })
}

export const useDisqualifyAssignedEntryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof disqualifyAssignedEntry<true>>>, Error, DisqualifyAssignedEntryOptions>({
    mutationFn: (options) => disqualifyAssignedEntry(options),
    onSuccess: (_result, options) =>
      Promise.all([
        invalidateJudgingQueries(queryClient, options.path.competitionId),
        invalidateCompetitionQueries(queryClient),
        invalidateResultQueries(queryClient, options.path.competitionId),
      ]),
  })
}
