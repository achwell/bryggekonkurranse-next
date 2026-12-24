import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { previewCompetitionResults, publishCompetitionResults } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { createQueryClient } from "@/app/queryClient"

import {
  invalidateResultQueries,
  resultsApi,
  resultsQueryKeys,
  useCompetitionResultsPageQuery,
  useCompetitionResultsPreviewQuery,
  useCompetitionResultsQuery,
  useCompetitionRoundResultsPageQuery,
  usePublishCompetitionResultsMutation,
} from "./resultsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, previewCompetitionResults: vi.fn(), publishCompetitionResults: vi.fn() }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("results TanStack queries", () => {
  beforeEach(() => {
    vi.mocked(previewCompetitionResults).mockReset()
    vi.mocked(publishCompetitionResults).mockReset()
  })

  it("publishes results through TanStack and keeps the RTK mutation available", async () => {
    vi.mocked(publishCompetitionResults).mockResolvedValue(undefined as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePublishCompetitionResultsMutation(), { wrapper })
    const options = { path: { competitionId: "competition-1" }, throwOnError: true } as const

    await result.current.mutateAsync(options)

    expect(publishCompetitionResults).toHaveBeenCalledWith(options)
    expect(resultsApi.endpoints.publishCompetitionResults).toBeDefined()
  })

  it("loads published results and an enabled preview with competition scoped keys", async () => {
    const published = { publishedAt: "2026-01-01T00:00:00Z", results: [] }
    const preview = { results: [], unscoredEntries: 0, pendingReviews: 0 }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: published } as never)
    vi.mocked(previewCompetitionResults).mockResolvedValue({ data: preview } as never)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        published: useCompetitionResultsQuery("competition-1"),
        preview: useCompetitionResultsPreviewQuery("competition-1"),
      }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.published.data).toEqual(published))
    await waitFor(() => expect(result.current.preview.data).toEqual(preview))
    expect(queryClient.getQueryData(resultsQueryKeys.published("competition-1"))).toEqual(published)
    expect(get).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/api/v1/competitions/competition-1/results?includeResults=false",
        cache: "no-store",
      }),
    )
    expect(previewCompetitionResults).toHaveBeenCalledWith(
      expect.objectContaining({ path: { competitionId: "competition-1" }, cache: "no-store" }),
    )
  })

  it("loads overall and round pages with their own filters and cache keys", async () => {
    const overall = { items: [], page: 1, size: 20, totalItems: 0, totalPages: 0 }
    const round = { items: [], page: 2, size: 10, totalItems: 0, totalPages: 0 }
    const get = vi
      .spyOn(client, "get")
      .mockResolvedValueOnce({ data: overall } as never)
      .mockResolvedValueOnce({ data: round } as never)
    const overallParams = {
      competitionId: "competition-1",
      page: 1,
      size: 20,
      search: "pils",
      sort: "name",
      direction: "desc" as const,
    }
    const roundParams = {
      competitionId: "competition-1",
      roundId: "round-1",
      page: 2,
      size: 10,
      search: "",
      sort: "score",
      direction: "asc" as const,
    }
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        overall: useCompetitionResultsPageQuery(overallParams),
        round: useCompetitionRoundResultsPageQuery(roundParams),
      }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.overall.data).toEqual(overall))
    await waitFor(() => expect(result.current.round.data).toEqual(round))
    expect(queryClient.getQueryData(resultsQueryKeys.page(overallParams))).toEqual(overall)
    expect(queryClient.getQueryData(resultsQueryKeys.roundPage(roundParams))).toEqual(round)
    expect(get.mock.calls.map(([request]) => request.url)).toEqual([
      "/api/v1/competitions/competition-1/results/page?page=1&size=20&search=pils&sort=name&direction=desc",
      "/api/v1/competitions/competition-1/results/rounds/round-1/page?page=2&size=10&search=&sort=score&direction=asc",
    ])
  })

  it("respects disabled queries and invalidates all active result queries for the competition", async () => {
    const published = { publishedAt: null, results: [] }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: published } as never)
    vi.mocked(previewCompetitionResults).mockResolvedValue({
      data: { results: [], unscoredEntries: 0, pendingReviews: 0 },
    } as never)
    const { queryClient, wrapper } = createWrapper()
    const disabled = renderHook(() => useCompetitionResultsPreviewQuery("competition-1", false), { wrapper })
    expect(disabled.result.current.fetchStatus).toBe("idle")
    expect(previewCompetitionResults).not.toHaveBeenCalled()
    const publishedQuery = renderHook(() => useCompetitionResultsQuery("competition-1"), { wrapper })
    const preview = renderHook(() => useCompetitionResultsPreviewQuery("competition-1"), { wrapper })
    await waitFor(() => expect(publishedQuery.result.current.data).toEqual(published))
    await waitFor(() => expect(preview.result.current.data).toBeDefined())

    await invalidateResultQueries(queryClient, "competition-1")

    await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(previewCompetitionResults).toHaveBeenCalledTimes(2))
  })
})

describe("RTK result endpoints during migration", () => {
  it("keeps all existing RTK Query endpoints registered", () => {
    expect(resultsApi.endpoints.competitionResults).toBeDefined()
    expect(resultsApi.endpoints.competitionResultsPreview).toBeDefined()
    expect(resultsApi.endpoints.competitionResultsPage).toBeDefined()
    expect(resultsApi.endpoints.competitionRoundResultsPage).toBeDefined()
  })
})
