import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getJudgingWorkspace, listJudgeAssignments } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type { JudgeAssignment, JudgingWorkspace, PagedList } from "@/types"

const read = async <T>(request: () => Promise<{ data: T }>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: (await request()).data }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const judgingApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    judgingWorkspace: build.query<JudgingWorkspace, string>({
      queryFn: (competitionId, { signal }) =>
        read(() => getJudgingWorkspace({ path: { competitionId }, cache: "no-store", signal, throwOnError: true })),
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [{ type: "JudgingWorkspace", id }],
    }),
    judgeAssignments: build.query<JudgeAssignment[], string>({
      queryFn: (competitionId, { signal }) =>
        read(() => listJudgeAssignments({ path: { competitionId }, cache: "no-store", signal, throwOnError: true })),
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [{ type: "JudgeAssignments", id }],
    }),
    judgeAssignmentsPage: build.query<
      PagedList<JudgeAssignment>,
      {
        competitionId: string
        page: number
        size: number
        search: string
        direction: "asc" | "desc"
      }
    >({
      queryFn: async ({ competitionId, page, size, search, direction }, { signal }) =>
        read(async () => {
          const response = await client.get({
            url: "/api/v1/competitions/{competitionId}/judge-assignments/page",
            path: { competitionId },
            query: { page, size, sort: "name", direction, search },
            cache: "no-store",
            signal,
            throwOnError: true,
          })
          return { data: response.data as PagedList<JudgeAssignment> }
        }),
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, { competitionId }) => [{ type: "JudgeAssignments", id: competitionId }],
    }),
  }),
})

export const {
  useJudgingWorkspaceQuery: useRtkJudgingWorkspaceQuery,
  useJudgeAssignmentsQuery: useRtkJudgeAssignmentsQuery,
  useJudgeAssignmentsPageQuery: useRtkJudgeAssignmentsPageQuery,
} = judgingApi

type JudgeAssignmentsPageParams = {
  competitionId: string
  page: number
  size: number
  search: string
  direction: "asc" | "desc"
}

export const judgingQueryKeys = {
  all: ["judging"] as const,
  competition: (competitionId: string) => ["judging", competitionId] as const,
  workspace: (competitionId: string) => ["judging", competitionId, "workspace"] as const,
  assignments: (competitionId: string) => ["judging", competitionId, "assignments"] as const,
  assignmentsPage: ({ competitionId, ...params }: JudgeAssignmentsPageParams) =>
    ["judging", competitionId, "assignments-page", params] as const,
}

export const useJudgingWorkspaceQuery = (competitionId: string, enabled = Boolean(competitionId)) =>
  useQuery({
    queryKey: judgingQueryKeys.workspace(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await getJudgingWorkspace({
        path: { competitionId },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return data
    },
  })

export const useJudgeAssignmentsQuery = (competitionId: string, enabled = Boolean(competitionId)) =>
  useQuery({
    queryKey: judgingQueryKeys.assignments(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await listJudgeAssignments({
        path: { competitionId },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return data
    },
  })

export const useJudgeAssignmentsPageQuery = (
  params: JudgeAssignmentsPageParams,
  enabled = Boolean(params.competitionId),
) =>
  useQuery({
    queryKey: judgingQueryKeys.assignmentsPage(params),
    enabled,
    queryFn: async ({ signal }) => {
      const { competitionId, page, size, search, direction } = params
      const response = await client.get({
        url: "/api/v1/competitions/{competitionId}/judge-assignments/page",
        path: { competitionId },
        query: { page, size, sort: "name", direction, search },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return response.data as PagedList<JudgeAssignment>
    },
  })

export const invalidateJudgingQueries = (queryClient: QueryClient, competitionId: string) =>
  queryClient.invalidateQueries({ queryKey: judgingQueryKeys.competition(competitionId) })
