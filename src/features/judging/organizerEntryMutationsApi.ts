import { useMutation } from "@tanstack/react-query"

import { disqualifyEntry, reinstateEntry, removeJudgeAssignment } from "@/api/client"

type DisqualifyEntryOptions = Parameters<typeof disqualifyEntry<true>>[0]
type ReinstateEntryOptions = Parameters<typeof reinstateEntry<true>>[0]
type RemoveAssignmentOptions = Parameters<typeof removeJudgeAssignment<true>>[0]

export const useDisqualifyEntryMutation = () =>
  useMutation<Awaited<ReturnType<typeof disqualifyEntry<true>>>, Error, DisqualifyEntryOptions>({
    mutationFn: (options) => disqualifyEntry(options),
  })

export const useReinstateEntryMutation = () =>
  useMutation<Awaited<ReturnType<typeof reinstateEntry<true>>>, Error, ReinstateEntryOptions>({
    mutationFn: (options) => reinstateEntry(options),
  })

export const useRemoveJudgeAssignmentMutation = () =>
  useMutation<Awaited<ReturnType<typeof removeJudgeAssignment<true>>>, Error, RemoveAssignmentOptions>({
    mutationFn: (options) => removeJudgeAssignment(options),
  })
