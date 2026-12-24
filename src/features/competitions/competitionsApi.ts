import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getCompetitionOrganizers, listCompetitions } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type { CompetitionDetails, CompetitionOrganizers, PagedList } from "@/types"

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

export const competitionsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    competitions: build.query<CompetitionDetails[], string | undefined>({
      queryFn: async (organizationId, { signal }) => {
        try {
          const { data } = await listCompetitions({
            query: organizationId ? { organizationId } : {},
            cache: "no-store",
            signal,
            throwOnError: true,
          })
          return { data }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: ["Competitions"],
    }),
    competitionsPage: build.query<
      PagedList<CompetitionDetails>,
      {
        organizationId?: string
        page: number
        size?: number
        archived: boolean
        search: string
        sort: string
        direction: string
      }
    >({
      queryFn: async (arg, { signal }) => {
        try {
          const query = new URLSearchParams({
            page: String(arg.page),
            size: String(arg.size ?? 10),
            archived: String(arg.archived),
            search: arg.search,
            sort: arg.sort,
            direction: arg.direction,
          })
          if (arg.organizationId) query.set("organizationId", arg.organizationId)
          const response = await client.get({
            url: `/api/v1/competitions/page?${query}`,
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: response.data as PagedList<CompetitionDetails> }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: ["Competitions"],
    }),
    competitionById: build.query<CompetitionDetails, string>({
      queryFn: async (id, { signal }) => {
        try {
          const response = await client.get({
            url: `/api/v1/competitions/${id}`,
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: response.data as CompetitionDetails }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
    }),
    competitionOrganizers: build.query<CompetitionOrganizers, string>({
      queryFn: async (id, { signal }) => {
        try {
          const { data } = await getCompetitionOrganizers({
            path: { id },
            cache: "no-store",
            signal,
            throwOnError: true,
          })
          return { data }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
    }),
    judgeAssignmentCompetitionIds: build.query<string[], void>({
      queryFn: async (_arg, { signal }) => {
        try {
          const response = await client.get({
            url: "/api/v1/competitions/my-judge-assignments",
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: response.data as string[] }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
    }),
  }),
})

export const {
  useCompetitionsQuery: useRtkCompetitionsQuery,
  useCompetitionsPageQuery: useRtkCompetitionsPageQuery,
  useCompetitionByIdQuery: useRtkCompetitionByIdQuery,
  useCompetitionOrganizersQuery: useRtkCompetitionOrganizersQuery,
  useJudgeAssignmentCompetitionIdsQuery: useRtkJudgeAssignmentCompetitionIdsQuery,
} = competitionsApi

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
