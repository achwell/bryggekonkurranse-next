import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { updateJudgingSite } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type UpdateJudgingSiteOptions = Parameters<typeof updateJudgingSite<true>>[0]

export const judgingSiteMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    updateJudgingSite: build.mutation<unknown, UpdateJudgingSiteOptions>({
      async queryFn(options): Promise<{ data: unknown } | { error: FetchBaseQueryError }> {
        try {
          return { data: await updateJudgingSite(options) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: (_data, error, options) =>
        error
          ? []
          : [
              "Competitions",
              { type: "JudgingWorkspace", id: options.path.competitionId },
              { type: "JudgeAssignments", id: options.path.competitionId },
              { type: "CompetitionRanking", id: options.path.competitionId },
            ],
    }),
  }),
})

export const { useUpdateJudgingSiteMutation: useRtkUpdateJudgingSiteMutation } = judgingSiteMutationsApi

export const useUpdateJudgingSiteMutation = () =>
  useMutation<Awaited<ReturnType<typeof updateJudgingSite<true>>>, Error, UpdateJudgingSiteOptions>({
    mutationFn: (options) => updateJudgingSite(options),
  })
