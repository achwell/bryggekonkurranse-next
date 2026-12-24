import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { createBeerEntry, deleteBeerEntry, updateBeerEntry } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"
import { invalidateJudgingQueries } from "@/features/judging/judgingApi"

import { invalidateBeerEntryQueries } from "./beerEntriesApi"
import { invalidateCompetitionQueries } from "./competitionsApi"

type CreateEntryOptions = Parameters<typeof createBeerEntry<true>>[0]
type UpdateEntryOptions = Parameters<typeof updateBeerEntry<true>>[0]
type DeleteEntryOptions = Parameters<typeof deleteBeerEntry<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const beerEntryMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    createBeerEntry: build.mutation<unknown, CreateEntryOptions>({
      queryFn: (options) => runRtk(() => createBeerEntry(options)),
      invalidatesTags: (result, error, options) =>
        error
          ? []
          : [
              "Competitions",
              { type: "BeerEntries", id: options.path.competitionId },
              { type: "JudgingWorkspace", id: options.path.competitionId },
              { type: "JudgeAssignments", id: options.path.competitionId },
            ],
    }),
    updateBeerEntry: build.mutation<unknown, UpdateEntryOptions>({
      queryFn: (options) => runRtk(() => updateBeerEntry(options)),
      invalidatesTags: (result, error, options) =>
        error
          ? []
          : [
              "Competitions",
              { type: "BeerEntries", id: options.path.competitionId },
              { type: "JudgingWorkspace", id: options.path.competitionId },
              { type: "JudgeAssignments", id: options.path.competitionId },
            ],
    }),
    deleteBeerEntry: build.mutation<unknown, DeleteEntryOptions>({
      queryFn: (options) => runRtk(() => deleteBeerEntry(options)),
      invalidatesTags: (result, error, options) =>
        error
          ? []
          : [
              "Competitions",
              { type: "BeerEntries", id: options.path.competitionId },
              { type: "JudgingWorkspace", id: options.path.competitionId },
              { type: "JudgeAssignments", id: options.path.competitionId },
            ],
    }),
  }),
})

export const {
  useCreateBeerEntryMutation: useRtkCreateBeerEntryMutation,
  useUpdateBeerEntryMutation: useRtkUpdateBeerEntryMutation,
  useDeleteBeerEntryMutation: useRtkDeleteBeerEntryMutation,
} = beerEntryMutationsApi

const invalidateEntryData = async (queryClient: ReturnType<typeof useQueryClient>, competitionId: string) => {
  await Promise.all([
    invalidateBeerEntryQueries(queryClient, competitionId),
    invalidateJudgingQueries(queryClient, competitionId),
    invalidateCompetitionQueries(queryClient),
  ])
}

export const useCreateBeerEntryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof createBeerEntry<true>>>, Error, CreateEntryOptions>({
    mutationFn: (options) => createBeerEntry(options),
    onSuccess: (_data, options) => invalidateEntryData(queryClient, options.path.competitionId),
  })
}

export const useUpdateBeerEntryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof updateBeerEntry<true>>>, Error, UpdateEntryOptions>({
    mutationFn: (options) => updateBeerEntry(options),
    onSuccess: (_data, options) => invalidateEntryData(queryClient, options.path.competitionId),
  })
}

export const useDeleteBeerEntryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof deleteBeerEntry<true>>>, Error, DeleteEntryOptions>({
    mutationFn: (options) => deleteBeerEntry(options),
    onSuccess: (_data, options) => invalidateEntryData(queryClient, options.path.competitionId),
  })
}
