import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { createCompetition, deleteCompetition, updateCompetition, updateCompetitionOrganizers } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"
import { invalidateResultQueries } from "@/features/results/resultsApi"

import { invalidateCompetitionQueries } from "./competitionsApi"

type CreateCompetitionOptions = Parameters<typeof createCompetition<true>>[0]
type UpdateCompetitionOptions = Parameters<typeof updateCompetition<true>>[0]
type DeleteCompetitionOptions = Parameters<typeof deleteCompetition<true>>[0]
type UpdateOrganizersOptions = Parameters<typeof updateCompetitionOrganizers<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const competitionMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    createCompetition: build.mutation<unknown, CreateCompetitionOptions>({
      queryFn: (options) => runRtk(() => createCompetition(options)),
      invalidatesTags: ["Competitions"],
    }),
    updateCompetition: build.mutation<unknown, UpdateCompetitionOptions>({
      queryFn: (options) => runRtk(() => updateCompetition(options)),
      invalidatesTags: ["Competitions", "CompetitionRanking"],
    }),
    deleteCompetition: build.mutation<unknown, DeleteCompetitionOptions>({
      queryFn: (options) => runRtk(() => deleteCompetition(options)),
      invalidatesTags: ["Competitions"],
    }),
    updateCompetitionOrganizers: build.mutation<unknown, UpdateOrganizersOptions>({
      queryFn: (options) => runRtk(() => updateCompetitionOrganizers(options)),
      invalidatesTags: ["Competitions"],
    }),
  }),
})

export const {
  useCreateCompetitionMutation: useRtkCreateCompetitionMutation,
  useUpdateCompetitionMutation: useRtkUpdateCompetitionMutation,
  useDeleteCompetitionMutation: useRtkDeleteCompetitionMutation,
  useUpdateCompetitionOrganizersMutation: useRtkUpdateCompetitionOrganizersMutation,
} = competitionMutationsApi

export const useCreateCompetitionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof createCompetition<true>>>, Error, CreateCompetitionOptions>({
    mutationFn: (options) => createCompetition(options),
    onSuccess: () => invalidateCompetitionQueries(queryClient),
  })
}

export const useUpdateCompetitionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof updateCompetition<true>>>, Error, UpdateCompetitionOptions>({
    mutationFn: (options) => updateCompetition(options),
    onSuccess: (_data, options) =>
      Promise.all([invalidateCompetitionQueries(queryClient), invalidateResultQueries(queryClient, options.path.id)]),
  })
}

export const useDeleteCompetitionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof deleteCompetition<true>>>, Error, DeleteCompetitionOptions>({
    mutationFn: (options) => deleteCompetition(options),
    onSuccess: () => invalidateCompetitionQueries(queryClient),
  })
}

export const useUpdateCompetitionOrganizersMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof updateCompetitionOrganizers<true>>>, Error, UpdateOrganizersOptions>({
    mutationFn: (options) => updateCompetitionOrganizers(options),
    onSuccess: () => invalidateCompetitionQueries(queryClient),
  })
}
