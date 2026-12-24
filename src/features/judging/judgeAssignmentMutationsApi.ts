import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { disqualifyAssignedEntry, saveJudgeReview } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"
import { invalidateCompetitionQueries } from "@/features/competitions/competitionsApi"
import { invalidateResultQueries } from "@/features/results/resultsApi"

import { invalidateJudgingQueries } from "./judgingApi"

type SaveReviewOptions = Parameters<typeof saveJudgeReview<true>>[0]
type DisqualifyAssignedEntryOptions = Parameters<typeof disqualifyAssignedEntry<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

const judgingTags = (competitionId: string, includeEntries: boolean) => [
  "Competitions" as const,
  { type: "JudgingWorkspace" as const, id: competitionId },
  { type: "JudgeAssignments" as const, id: competitionId },
  { type: "CompetitionRanking" as const, id: competitionId },
  ...(includeEntries ? [{ type: "BeerEntries" as const, id: competitionId }] : []),
]

export const judgeAssignmentMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    saveJudgeReview: build.mutation<unknown, SaveReviewOptions>({
      queryFn: (options) => runRtk(() => saveJudgeReview(options)),
      invalidatesTags: (_result, error, options) => (error ? [] : judgingTags(options.path.competitionId, false)),
    }),
    disqualifyAssignedEntry: build.mutation<unknown, DisqualifyAssignedEntryOptions>({
      queryFn: (options) => runRtk(() => disqualifyAssignedEntry(options)),
      invalidatesTags: (_result, error, options) => (error ? [] : judgingTags(options.path.competitionId, true)),
    }),
  }),
})

export const {
  useSaveJudgeReviewMutation: useRtkSaveJudgeReviewMutation,
  useDisqualifyAssignedEntryMutation: useRtkDisqualifyAssignedEntryMutation,
} = judgeAssignmentMutationsApi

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
