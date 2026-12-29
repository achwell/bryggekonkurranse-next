import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getJudgingWorkspace } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import type { JudgeAssignment, PagedList } from "@/types"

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
      const response = await client.get({
        url: "/api/v1/competitions/{competitionId}/judge-assignments/page",
        path: { competitionId },
        query: { page: 0, size: 100, sort: "name", direction: "asc", search: "" },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return (response.data as PagedList<JudgeAssignment>).items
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
