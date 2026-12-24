import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getEntryStyleFields, listBeerEntries, listEntryStyles } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import type { BeerEntryDetails, PagedList } from "@/types"

type BeerEntriesPageParams = {
  competitionId: string
  page: number
  size: number
  search: string
  direction: "asc" | "desc"
}
type EntryStyleFieldsParams = { competitionId: string; styleId: string; entryId?: string }

export const beerEntryQueryKeys = {
  all: ["beer-entries"] as const,
  competition: (competitionId: string) => ["beer-entries", competitionId] as const,
  list: (competitionId: string) => ["beer-entries", competitionId, "list"] as const,
  page: ({ competitionId, ...params }: BeerEntriesPageParams) =>
    ["beer-entries", competitionId, "page", params] as const,
  styles: (competitionId: string) => ["beer-entries", competitionId, "styles"] as const,
  styleFields: ({ competitionId, styleId, entryId }: EntryStyleFieldsParams) =>
    ["beer-entries", competitionId, "style-fields", styleId, entryId ?? null] as const,
}

export const useBeerEntriesQuery = (competitionId: string, enabled = Boolean(competitionId)) =>
  useQuery({
    queryKey: beerEntryQueryKeys.list(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await listBeerEntries({ path: { competitionId }, cache: "no-store", signal, throwOnError: true })
      return data
    },
  })

export const useBeerEntriesPageQuery = (params: BeerEntriesPageParams, enabled = Boolean(params.competitionId)) =>
  useQuery({
    queryKey: beerEntryQueryKeys.page(params),
    enabled,
    queryFn: async ({ signal }) => {
      const { competitionId, page, size, search, direction } = params
      const response = await client.get({
        url: "/api/v1/competitions/{competitionId}/entries/page",
        path: { competitionId },
        query: { page, size, sort: "name", direction, search },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return response.data as PagedList<BeerEntryDetails>
    },
  })

export const useEntryStylesQuery = (competitionId: string, enabled = Boolean(competitionId)) =>
  useQuery({
    queryKey: beerEntryQueryKeys.styles(competitionId),
    enabled,
    queryFn: async ({ signal }) => {
      const { data } = await listEntryStyles({ path: { competitionId }, cache: "no-store", signal, throwOnError: true })
      return data
    },
  })

export const useEntryStyleFieldsQuery = (params: EntryStyleFieldsParams, enabled = Boolean(params.styleId)) =>
  useQuery({
    queryKey: beerEntryQueryKeys.styleFields(params),
    enabled,
    queryFn: async ({ signal }) => {
      const { competitionId, styleId, entryId } = params
      const { data } = await getEntryStyleFields({
        path: { competitionId, styleId },
        query: { entryId },
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return data
    },
  })

export const invalidateBeerEntryQueries = (queryClient: QueryClient, competitionId: string) =>
  queryClient.invalidateQueries({ queryKey: beerEntryQueryKeys.competition(competitionId) })
