import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query"

import { previewCompetitionResults, publishCompetitionResults } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type { CompetitionResultsPreview, PagedList, PublishedCompetitionResults, RankedBeerResult } from "@/types"

const read = async <T>(request: () => Promise<{ data: T }>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: (await request()).data }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const resultsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    publishCompetitionResults: build.mutation<void, Parameters<typeof publishCompetitionResults<true>>[0]>({
      async queryFn(options) {
        try {
          await publishCompetitionResults(options)
          return { data: undefined }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: (_result, _error, { path: { competitionId } }) => [
        { type: "CompetitionRanking", id: competitionId },
      ],
    }),
    competitionResults: build.query<PublishedCompetitionResults, string>({
      queryFn: async (competitionId, { signal }) => {
        try {
          const response = await client.get({
            url: `/api/v1/competitions/${competitionId}/results?includeResults=false`,
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: response.data as PublishedCompetitionResults }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [{ type: "CompetitionRanking", id }],
    }),
    competitionResultsPreview: build.query<CompetitionResultsPreview, string>({
      queryFn: (competitionId, { signal }) =>
        read(() =>
          previewCompetitionResults({
            path: { competitionId },
            cache: "no-store",
            signal,
            throwOnError: true,
          }),
        ),
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, id) => [{ type: "CompetitionRanking", id }],
    }),
    competitionResultsPage: build.query<
      PagedList<RankedBeerResult>,
      { competitionId: string; page: number; size?: number; search: string; sort: string; direction: "asc" | "desc" }
    >({
      queryFn: async ({ competitionId, page, size = 25, search, sort, direction }, { signal }) => {
        try {
          const query = new URLSearchParams({ page: String(page), size: String(size), search, sort, direction })
          const result = await client.get({
            url: `/api/v1/competitions/${competitionId}/results/page?${query}`,
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: result.data as PagedList<RankedBeerResult> }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, { competitionId }) => [{ type: "CompetitionRanking", id: competitionId }],
    }),
    competitionRoundResultsPage: build.query<
      PagedList<RankedBeerResult>,
      {
        competitionId: string
        roundId: string
        page: number
        size: number
        search: string
        sort: string
        direction: "asc" | "desc"
      }
    >({
      queryFn: async ({ competitionId, roundId, page, size, search, sort, direction }, { signal }) => {
        try {
          const query = new URLSearchParams({ page: String(page), size: String(size), search, sort, direction })
          const result = await client.get({
            url: `/api/v1/competitions/${competitionId}/results/rounds/${roundId}/page?${query}`,
            signal,
            cache: "no-store",
            throwOnError: true,
          })
          return { data: result.data as PagedList<RankedBeerResult> }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, { competitionId }) => [{ type: "CompetitionRanking", id: competitionId }],
    }),
  }),
})

export const {
  usePublishCompetitionResultsMutation: useRtkPublishCompetitionResultsMutation,
  useCompetitionResultsQuery: useRtkCompetitionResultsQuery,
  useCompetitionResultsPageQuery: useRtkCompetitionResultsPageQuery,
  useCompetitionRoundResultsPageQuery: useRtkCompetitionRoundResultsPageQuery,
  useCompetitionResultsPreviewQuery: useRtkCompetitionResultsPreviewQuery,
} = resultsApi

export const usePublishCompetitionResultsMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof publishCompetitionResults<true>>[0]) => publishCompetitionResults(options),
  })

type ResultsPageParams = {
  competitionId: string
  page: number
  size?: number
  search: string
  sort: string
  direction: "asc" | "desc"
}
type RoundResultsPageParams = ResultsPageParams & { roundId: string }

export const resultsQueryKeys = {
  all: ["competition-results"] as const,
  competition: (competitionId: string) => ["competition-results", competitionId] as const,
  published: (competitionId: string) => ["competition-results", competitionId, "published"] as const,
  preview: (competitionId: string) => ["competition-results", competitionId, "preview"] as const,
  page: ({ competitionId, ...params }: ResultsPageParams) =>
    ["competition-results", competitionId, "page", { ...params, size: params.size ?? 25 }] as const,
  roundPage: ({ competitionId, roundId, ...params }: RoundResultsPageParams) =>
    ["competition-results", competitionId, "round", roundId, "page", { ...params, size: params.size ?? 25 }] as const,
}

export const useCompetitionResultsQuery = (competitionId: string, enabled = Boolean(competitionId)) =>
  useQuery({
    queryKey: resultsQueryKeys.published(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const response = await client.get({
        url: `/api/v1/competitions/${competitionId}/results?includeResults=false`,
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return response.data as PublishedCompetitionResults
    },
  })

export const useCompetitionResultsPreviewQuery = (competitionId: string, enabled = true) =>
  useQuery({
    queryKey: resultsQueryKeys.preview(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await previewCompetitionResults({
        path: { competitionId },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return data
    },
  })

export const useCompetitionResultsPageQuery = (params: ResultsPageParams, enabled = Boolean(params.competitionId)) =>
  useQuery({
    queryKey: resultsQueryKeys.page(params),
    enabled,
    queryFn: async ({ signal }) => {
      const { competitionId, page, size = 25, search, sort, direction } = params
      const query = new URLSearchParams({ page: String(page), size: String(size), search, sort, direction })
      const result = await client.get({
        url: `/api/v1/competitions/${competitionId}/results/page?${query}`,
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return result.data as PagedList<RankedBeerResult>
    },
  })

export const useCompetitionRoundResultsPageQuery = (
  params: RoundResultsPageParams,
  enabled = Boolean(params.competitionId && params.roundId),
) =>
  useQuery({
    queryKey: resultsQueryKeys.roundPage(params),
    enabled,
    queryFn: async ({ signal }) => {
      const { competitionId, roundId, page, size = 25, search, sort, direction } = params
      const query = new URLSearchParams({ page: String(page), size: String(size), search, sort, direction })
      const result = await client.get({
        url: `/api/v1/competitions/${competitionId}/results/rounds/${roundId}/page?${query}`,
        signal,
        cache: "no-store",
        throwOnError: true,
      })
      return result.data as PagedList<RankedBeerResult>
    },
  })

export const invalidateResultQueries = (queryClient: QueryClient, competitionId: string) =>
  queryClient.invalidateQueries({ queryKey: resultsQueryKeys.competition(competitionId) })

export const invalidateRanking = (id: string) => resultsApi.util.invalidateTags([{ type: "CompetitionRanking", id }])
