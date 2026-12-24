import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getCompetitionOrganizers, listCompetitions } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import type { CompetitionDetails, PagedList } from "@/types"

export const competitionQueryKeys = {
  all: ["competitions"] as const,
  list: (organizationId?: string) => [...competitionQueryKeys.all, "list", organizationId ?? null] as const,
  page: (params: {
    organizationId?: string
    page: number
    size?: number
    archived: boolean
    search: string
    sort: string
    direction: string
  }) => [...competitionQueryKeys.all, "page", params] as const,
  detail: (id: string) => [...competitionQueryKeys.all, "detail", id] as const,
  organizers: (id: string) => [...competitionQueryKeys.all, "organizers", id] as const,
  judgeAssignmentIds: () => [...competitionQueryKeys.all, "my-judge-assignment-ids"] as const,
}

export const invalidateCompetitionQueries = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: competitionQueryKeys.all })

export const useCompetitionsQuery = (organizationId?: string, enabled = true) =>
  useQuery({
    queryKey: competitionQueryKeys.list(organizationId),
    enabled,
    queryFn: async ({ signal }) =>
      (
        await listCompetitions({
          query: organizationId ? { organizationId } : {},
          cache: "no-store",
          signal,
          throwOnError: true,
        })
      ).data,
  })

export const useCompetitionsPageQuery = (
  params: {
    organizationId?: string
    page: number
    size?: number
    archived: boolean
    search: string
    sort: string
    direction: string
  },
  enabled = true,
) =>
  useQuery({
    queryKey: competitionQueryKeys.page(params),
    enabled,
    queryFn: async ({ signal }) => {
      const query = new URLSearchParams({
        page: String(params.page),
        size: String(params.size ?? 10),
        archived: String(params.archived),
        search: params.search,
        sort: params.sort,
        direction: params.direction,
      })
      if (params.organizationId) query.set("organizationId", params.organizationId)
      const response = await client.get({
        url: `/api/v1/competitions/page?${query}`,
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return response.data as PagedList<CompetitionDetails>
    },
  })

export const useCompetitionByIdQuery = (id: string, enabled = Boolean(id)) =>
  useQuery({
    queryKey: competitionQueryKeys.detail(id),
    enabled: enabled && Boolean(id),
    queryFn: async ({ signal }) => {
      const response = await client.get({
        url: `/api/v1/competitions/${id}`,
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return response.data as CompetitionDetails
    },
  })

export const useCompetitionOrganizersQuery = (id: string, enabled = Boolean(id)) =>
  useQuery({
    queryKey: competitionQueryKeys.organizers(id),
    enabled: enabled && Boolean(id),
    queryFn: async ({ signal }) =>
      (
        await getCompetitionOrganizers({
          path: { id },
          cache: "no-store",
          signal,
          throwOnError: true,
        })
      ).data,
  })

export const useJudgeAssignmentCompetitionIdsQuery = (enabled = true) =>
  useQuery({
    queryKey: competitionQueryKeys.judgeAssignmentIds(),
    enabled,
    queryFn: async ({ signal }) => {
      const response = await client.get({
        url: "/api/v1/competitions/my-judge-assignments",
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return response.data as string[]
    },
  })
