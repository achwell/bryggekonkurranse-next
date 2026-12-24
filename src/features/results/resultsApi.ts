import { useMutation, useQuery, type QueryClient } from "@tanstack/react-query"

import { previewCompetitionResults, publishCompetitionResults } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import type { PagedList, PublishedCompetitionResults, RankedBeerResult } from "@/types"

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
