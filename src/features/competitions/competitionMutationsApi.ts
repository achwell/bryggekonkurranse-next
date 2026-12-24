import { useMutation, useQueryClient } from "@tanstack/react-query"

import { createCompetition, deleteCompetition, updateCompetition, updateCompetitionOrganizers } from "@/api/client"
import { invalidateResultQueries } from "@/features/results/resultsApi"

import { invalidateCompetitionQueries } from "./competitionsApi"

type CreateCompetitionOptions = Parameters<typeof createCompetition<true>>[0]
type UpdateCompetitionOptions = Parameters<typeof updateCompetition<true>>[0]
type DeleteCompetitionOptions = Parameters<typeof deleteCompetition<true>>[0]
type UpdateOrganizersOptions = Parameters<typeof updateCompetitionOrganizers<true>>[0]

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
