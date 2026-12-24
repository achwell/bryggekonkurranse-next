import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { disqualifyEntry, reinstateEntry, removeJudgeAssignment } from "@/api/client"
import { authApi, queryError } from "@/features/auth/sessionApi"

type DisqualifyEntryOptions = Parameters<typeof disqualifyEntry<true>>[0]
type ReinstateEntryOptions = Parameters<typeof reinstateEntry<true>>[0]
type RemoveAssignmentOptions = Parameters<typeof removeJudgeAssignment<true>>[0]

const runRtk = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

const invalidatedTags = (competitionId: string, ranking: boolean) => [
  "Competitions" as const,
  { type: "JudgingWorkspace" as const, id: competitionId },
  { type: "JudgeAssignments" as const, id: competitionId },
  ...(ranking ? [{ type: "CompetitionRanking" as const, id: competitionId }] : []),
  ...(ranking ? [{ type: "BeerEntries" as const, id: competitionId }] : []),
]

export const organizerEntryMutationsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    disqualifyEntry: build.mutation<unknown, DisqualifyEntryOptions>({
      queryFn: (options) => runRtk(() => disqualifyEntry(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId, true)),
    }),
    reinstateEntry: build.mutation<unknown, ReinstateEntryOptions>({
      queryFn: (options) => runRtk(() => reinstateEntry(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId, true)),
    }),
    removeJudgeAssignment: build.mutation<unknown, RemoveAssignmentOptions>({
      queryFn: (options) => runRtk(() => removeJudgeAssignment(options)),
      invalidatesTags: (_data, error, options) => (error ? [] : invalidatedTags(options.path.competitionId, false)),
    }),
  }),
})

export const {
  useDisqualifyEntryMutation: useRtkDisqualifyEntryMutation,
  useReinstateEntryMutation: useRtkReinstateEntryMutation,
  useRemoveJudgeAssignmentMutation: useRtkRemoveJudgeAssignmentMutation,
} = organizerEntryMutationsApi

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
