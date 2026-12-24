import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getEntryStyleFields, listBeerEntries, listEntryStyles } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { createQueryClient } from "@/app/queryClient"

import {
  beerEntriesApi,
  beerEntryQueryKeys,
  invalidateBeerEntryQueries,
  useBeerEntriesPageQuery,
  useBeerEntriesQuery,
  useEntryStyleFieldsQuery,
  useEntryStylesQuery,
} from "./beerEntriesApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, getEntryStyleFields: vi.fn(), listBeerEntries: vi.fn(), listEntryStyles: vi.fn() }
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

describe("beer entry TanStack queries", () => {
  beforeEach(() => {
    vi.mocked(getEntryStyleFields).mockReset()
    vi.mocked(listBeerEntries).mockReset()
    vi.mocked(listEntryStyles).mockReset()
  })

  it("loads paginated entries with filters represented in the query key and request", async () => {
    const page = { items: [], page: 1, size: 25, totalItems: 0, totalPages: 0 }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: page } as never)
    const params = { competitionId: "competition-1", page: 1, size: 25, search: "pils", direction: "desc" as const }
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useBeerEntriesPageQuery(params), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(page))
    expect(queryClient.getQueryData(beerEntryQueryKeys.page(params))).toEqual(page)
    const request = get.mock.calls[0]?.[0]
    expect(request?.url).toBe("/api/v1/competitions/{competitionId}/entries/page")
    expect(request?.path).toEqual({ competitionId: "competition-1" })
    expect(request?.query).toEqual({ page: 1, size: 25, sort: "name", direction: "desc", search: "pils" })
  })

  it("loads the full entry list only when enabled", async () => {
    vi.mocked(listBeerEntries).mockResolvedValue({ data: [{ id: "entry-1" }] } as never)
    const { wrapper } = createWrapper()
    const { result, rerender } = renderHook(({ id, enabled }) => useBeerEntriesQuery(id, enabled), {
      initialProps: { id: "", enabled: false },
      wrapper,
    })
    expect(result.current.fetchStatus).toBe("idle")
    expect(listBeerEntries).not.toHaveBeenCalled()

    rerender({ id: "competition-1", enabled: true })
    await waitFor(() => expect(result.current.data).toEqual([{ id: "entry-1" }]))
    expect(listBeerEntries).toHaveBeenCalledWith(
      expect.objectContaining({ path: { competitionId: "competition-1" }, cache: "no-store" }),
    )
  })

  it("loads entry style choices and fields scoped by competition, style, and entry", async () => {
    vi.mocked(listEntryStyles).mockResolvedValue({ data: [{ styleId: "style-1" }] } as never)
    vi.mocked(getEntryStyleFields).mockResolvedValue({ data: { fields: [], baseStyles: [] } } as never)
    const { queryClient, wrapper } = createWrapper()
    const params = { competitionId: "competition-1", styleId: "style-1", entryId: "entry-1" }
    const styles = renderHook(() => useEntryStylesQuery("competition-1"), { wrapper })
    const fields = renderHook(() => useEntryStyleFieldsQuery(params), { wrapper })

    await waitFor(() => expect(styles.result.current.data).toEqual([{ styleId: "style-1" }]))
    await waitFor(() => expect(fields.result.current.data).toEqual({ fields: [], baseStyles: [] }))
    expect(queryClient.getQueryData(beerEntryQueryKeys.styleFields(params))).toEqual({ fields: [], baseStyles: [] })
    expect(getEntryStyleFields).toHaveBeenCalledWith(
      expect.objectContaining({
        path: { competitionId: "competition-1", styleId: "style-1" },
        query: { entryId: "entry-1" },
      }),
    )
  })

  it("invalidates active full and paginated entry queries for a competition", async () => {
    const page = { items: [], page: 0, size: 10, totalItems: 0, totalPages: 0 }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: page } as never)
    vi.mocked(listBeerEntries).mockResolvedValue({ data: [] } as never)
    const { queryClient, wrapper } = createWrapper()
    const full = renderHook(() => useBeerEntriesQuery("competition-1"), { wrapper })
    const paginated = renderHook(
      () =>
        useBeerEntriesPageQuery({ competitionId: "competition-1", page: 0, size: 10, search: "", direction: "asc" }),
      { wrapper },
    )
    await waitFor(() => expect(full.result.current.data).toEqual([]))
    await waitFor(() => expect(paginated.result.current.data).toEqual(page))

    await invalidateBeerEntryQueries(queryClient, "competition-1")

    await waitFor(() => expect(listBeerEntries).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  })
})

describe("RTK beer entry endpoints during migration", () => {
  it("keeps the existing RTK Query endpoints registered", () => {
    expect(beerEntriesApi.endpoints.beerEntries).toBeDefined()
    expect(beerEntriesApi.endpoints.beerEntriesPage).toBeDefined()
    expect(beerEntriesApi.endpoints.entryStyles).toBeDefined()
    expect(beerEntriesApi.endpoints.entryStyleFields).toBeDefined()
  })
})
