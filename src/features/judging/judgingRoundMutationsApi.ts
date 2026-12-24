import { useMutation } from "@tanstack/react-query"

import { closeJudgingRound, createJudgingRound, deleteJudgingRound } from "@/api/client"

type CreateRoundOptions = Parameters<typeof createJudgingRound<true>>[0]
type CloseRoundOptions = Parameters<typeof closeJudgingRound<true>>[0]
type DeleteRoundOptions = Parameters<typeof deleteJudgingRound<true>>[0]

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
