import { useQuery, type QueryClient } from "@tanstack/react-query"

import { getEntryStyleFields, listBeerEntries, listEntryStyles } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type { BeerEntryDetails, EntryFieldOptions, EntryStyleOption, PagedList } from "@/types"

export const beerEntriesApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    beerEntriesPage: build.query<
      PagedList<BeerEntryDetails>,
      {
        competitionId: string
        page: number
        size: number
        search: string
        direction: "asc" | "desc"
      }
    >({
      queryFn: async ({ competitionId, page, size, search, direction }, { signal }) => {
        try {
          const response = await client.get({
            url: "/api/v1/competitions/{competitionId}/entries/page",
            path: { competitionId },
            query: { page, size, sort: "name", direction, search },
            cache: "no-store",
            signal,
            throwOnError: true,
          })
          return { data: response.data as PagedList<BeerEntryDetails> }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, { competitionId }) => [{ type: "BeerEntries", id: competitionId }],
    }),
    beerEntries: build.query<BeerEntryDetails[], string>({
      queryFn: async (competitionId, { signal }) => {
        try {
          const { data } = await listBeerEntries({
            path: { competitionId },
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
      providesTags: (_result, _error, id) => [{ type: "BeerEntries", id }],
    }),
    entryStyleFields: build.query<EntryFieldOptions, { competitionId: string; styleId: string; entryId?: string }>({
      queryFn: async ({ competitionId, styleId, entryId }, { signal }) => {
        try {
          const { data } = await getEntryStyleFields({
            path: { competitionId, styleId },
            query: { entryId },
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
    entryStyles: build.query<EntryStyleOption[], string>({
      queryFn: async (competitionId, { signal }) => {
        try {
          const { data } = await listEntryStyles({
            path: { competitionId },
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
  }),
})

export const {
  useBeerEntriesQuery: useRtkBeerEntriesQuery,
  useBeerEntriesPageQuery: useRtkBeerEntriesPageQuery,
  useEntryStylesQuery: useRtkEntryStylesQuery,
  useEntryStyleFieldsQuery: useRtkEntryStyleFieldsQuery,
} = beerEntriesApi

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
