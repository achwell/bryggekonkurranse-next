import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { createJudgingPanel, deleteJudgingPanel, updateJudgingPanel, updateJudgingPanelDetails } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type CreatePanelOptions = Parameters<typeof createJudgingPanel<true>>[0]
type DeletePanelOptions = Parameters<typeof deleteJudgingPanel<true>>[0]
type AssignPanelOptions = Parameters<typeof updateJudgingPanel<true>>[0]
type UpdatePanelDetailsOptions = Parameters<typeof updateJudgingPanelDetails<true>>[0]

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

export const judgingPanelMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    createJudgingPanel: build.mutation<unknown, CreatePanelOptions>({
      queryFn: (options) => runRtk(() => createJudgingPanel(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
    deleteJudgingPanel: build.mutation<unknown, DeletePanelOptions>({
      queryFn: (options) => runRtk(() => deleteJudgingPanel(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
    updateJudgingPanel: build.mutation<unknown, AssignPanelOptions>({
      queryFn: (options) => runRtk(() => updateJudgingPanel(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
    updateJudgingPanelDetails: build.mutation<unknown, UpdatePanelDetailsOptions>({
      queryFn: (options) => runRtk(() => updateJudgingPanelDetails(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId)),
    }),
  }),
})

export const {
  useCreateJudgingPanelMutation: useRtkCreateJudgingPanelMutation,
  useDeleteJudgingPanelMutation: useRtkDeleteJudgingPanelMutation,
  useUpdateJudgingPanelMutation: useRtkUpdateJudgingPanelMutation,
  useUpdateJudgingPanelDetailsMutation: useRtkUpdateJudgingPanelDetailsMutation,
} = judgingPanelMutationsApi

export const useCreateJudgingPanelMutation = () =>
  useMutation<Awaited<ReturnType<typeof createJudgingPanel<true>>>, Error, CreatePanelOptions>({
    mutationFn: (options) => createJudgingPanel(options),
  })

export const useDeleteJudgingPanelMutation = () =>
  useMutation<Awaited<ReturnType<typeof deleteJudgingPanel<true>>>, Error, DeletePanelOptions>({
    mutationFn: (options) => deleteJudgingPanel(options),
  })

export const useUpdateJudgingPanelMutation = () =>
  useMutation<Awaited<ReturnType<typeof updateJudgingPanel<true>>>, Error, AssignPanelOptions>({
    mutationFn: (options) => updateJudgingPanel(options),
  })

export const useUpdateJudgingPanelDetailsMutation = () =>
  useMutation<Awaited<ReturnType<typeof updateJudgingPanelDetails<true>>>, Error, UpdatePanelDetailsOptions>({
    mutationFn: (options) => updateJudgingPanelDetails(options),
  })
