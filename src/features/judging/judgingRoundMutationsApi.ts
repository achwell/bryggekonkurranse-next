import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { closeJudgingRound, createJudgingRound, deleteJudgingRound } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type CreateRoundOptions = Parameters<typeof createJudgingRound<true>>[0]
type CloseRoundOptions = Parameters<typeof closeJudgingRound<true>>[0]
type DeleteRoundOptions = Parameters<typeof deleteJudgingRound<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

const invalidatedTags = (competitionId: string) => [
  "Competitions" as const,
  { type: "JudgingWorkspace" as const, id: competitionId },
  { type: "JudgeAssignments" as const, id: competitionId },
  { type: "CompetitionRanking" as const, id: competitionId },
]

export const judgingRoundMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    createJudgingRound: build.mutation<unknown, CreateRoundOptions>({
      queryFn: (options) => runRtk(() => createJudgingRound(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
    closeJudgingRound: build.mutation<unknown, CloseRoundOptions>({
      queryFn: (options) => runRtk(() => closeJudgingRound(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
    deleteJudgingRound: build.mutation<unknown, DeleteRoundOptions>({
      queryFn: (options) => runRtk(() => deleteJudgingRound(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
  }),
})

export const {
  useCreateJudgingRoundMutation: useRtkCreateJudgingRoundMutation,
  useCloseJudgingRoundMutation: useRtkCloseJudgingRoundMutation,
  useDeleteJudgingRoundMutation: useRtkDeleteJudgingRoundMutation,
} = judgingRoundMutationsApi

export const useCreateJudgingRoundMutation = () =>
  useMutation<Awaited<ReturnType<typeof createJudgingRound<true>>>, Error, CreateRoundOptions>({
    mutationFn: (options) => createJudgingRound(options),
  })

export const useCloseJudgingRoundMutation = () =>
  useMutation<Awaited<ReturnType<typeof closeJudgingRound<true>>>, Error, CloseRoundOptions>({
    mutationFn: (options) => closeJudgingRound(options),
  })

export const useDeleteJudgingRoundMutation = () =>
  useMutation<Awaited<ReturnType<typeof deleteJudgingRound<true>>>, Error, DeleteRoundOptions>({
    mutationFn: (options) => deleteJudgingRound(options),
  })
