import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createBeerEntry, deleteBeerEntry, updateBeerEntry } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import { judgingQueryKeys } from "@/features/judging/judgingApi"

import { beerEntryQueryKeys } from "./beerEntriesApi"
import {
  beerEntryMutationsApi,
  useCreateBeerEntryMutation,
  useDeleteBeerEntryMutation,
  useUpdateBeerEntryMutation,
} from "./beerEntryMutationsApi"
import { competitionQueryKeys } from "./competitionsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, createBeerEntry: vi.fn(), deleteBeerEntry: vi.fn(), updateBeerEntry: vi.fn() }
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

describe("beer entry TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(createBeerEntry)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(deleteBeerEntry)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateBeerEntry)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates an entry and invalidates entry, judging, and competition caches", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useCreateBeerEntryMutation(), { wrapper })
    const options = { path: { competitionId: "competition-1" }, body: { name: "Pils" }, throwOnError: true } as never

    await result.current.mutateAsync(options)

    expect(createBeerEntry).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenNthCalledWith(1, { queryKey: beerEntryQueryKeys.competition("competition-1") })
    expect(invalidate).toHaveBeenNthCalledWith(2, { queryKey: judgingQueryKeys.competition("competition-1") })
    expect(invalidate).toHaveBeenNthCalledWith(3, { queryKey: competitionQueryKeys.all })
  })

  it("updates and deletes entries through their mutation functions", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(
      () => ({ update: useUpdateBeerEntryMutation(), remove: useDeleteBeerEntryMutation() }),
      { wrapper },
    )
    const updateOptions = {
      path: { competitionId: "competition-1", entryId: "entry-1" },
      body: { name: "Updated pils" },
      throwOnError: true,
    } as never
    const deleteOptions = { path: { competitionId: "competition-1", entryId: "entry-1" }, throwOnError: true } as never

    await result.current.update.mutateAsync(updateOptions)
    await result.current.remove.mutateAsync(deleteOptions)

    expect(updateBeerEntry).toHaveBeenCalledWith(updateOptions)
    expect(deleteBeerEntry).toHaveBeenCalledWith(deleteOptions)
    expect(invalidate).toHaveBeenCalledTimes(6)
  })
})

describe("RTK beer entry mutations during migration", () => {
  it("keeps parallel RTK Query mutation endpoints registered", () => {
    expect(beerEntryMutationsApi.endpoints.createBeerEntry).toBeDefined()
    expect(beerEntryMutationsApi.endpoints.updateBeerEntry).toBeDefined()
    expect(beerEntryMutationsApi.endpoints.deleteBeerEntry).toBeDefined()
  })
})
