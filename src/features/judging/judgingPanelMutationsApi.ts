import { useMutation } from "@tanstack/react-query"

import { createJudgingPanel, deleteJudgingPanel, updateJudgingPanel, updateJudgingPanelDetails } from "@/api/client"

type CreatePanelOptions = Parameters<typeof createJudgingPanel<true>>[0]
type DeletePanelOptions = Parameters<typeof deleteJudgingPanel<true>>[0]
type AssignPanelOptions = Parameters<typeof updateJudgingPanel<true>>[0]
type UpdatePanelDetailsOptions = Parameters<typeof updateJudgingPanelDetails<true>>[0]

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
