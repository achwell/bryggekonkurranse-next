import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createCompetition, deleteCompetition, updateCompetition, updateCompetitionOrganizers } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import { resultsQueryKeys } from "@/features/results/resultsApi"

import {
  competitionMutationsApi,
  useCreateCompetitionMutation,
  useDeleteCompetitionMutation,
  useUpdateCompetitionMutation,
  useUpdateCompetitionOrganizersMutation,
} from "./competitionMutationsApi"
import { competitionQueryKeys } from "./competitionsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    createCompetition: vi.fn(),
    deleteCompetition: vi.fn(),
    updateCompetition: vi.fn(),
    updateCompetitionOrganizers: vi.fn(),
  }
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

describe("competition TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(createCompetition)
      .mockReset()
      .mockResolvedValue({ data: { id: "competition-1" } } as never)
    vi.mocked(deleteCompetition)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateCompetition)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateCompetitionOrganizers)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates a competition and invalidates competition list and detail data", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useCreateCompetitionMutation(), { wrapper })
    const options = { body: { name: "Summer cup" }, throwOnError: true } as never

    const response = await result.current.mutateAsync(options)

    expect(response).toEqual({ data: { id: "competition-1" } })
    expect(createCompetition).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: competitionQueryKeys.all })
  })

  it("updates a competition and invalidates both competition and result data", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useUpdateCompetitionMutation(), { wrapper })
    const options = { path: { id: "competition-1" }, body: { name: "New cup" }, throwOnError: true } as never

    await result.current.mutateAsync(options)

    expect(updateCompetition).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenNthCalledWith(1, { queryKey: competitionQueryKeys.all })
    expect(invalidate).toHaveBeenNthCalledWith(2, { queryKey: resultsQueryKeys.competition("competition-1") })
  })

  it("updates organizers and deletes competitions with cache invalidation", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(
      () => ({ organizers: useUpdateCompetitionOrganizersMutation(), remove: useDeleteCompetitionMutation() }),
      { wrapper },
    )
    const organizerOptions = {
      path: { id: "competition-1" },
      body: { organizerIds: ["user-1"] },
      throwOnError: true,
    } as never
    const deleteOptions = { path: { id: "competition-1" }, throwOnError: true } as never

    await result.current.organizers.mutateAsync(organizerOptions)
    await result.current.remove.mutateAsync(deleteOptions)

    expect(updateCompetitionOrganizers).toHaveBeenCalledWith(organizerOptions)
    expect(deleteCompetition).toHaveBeenCalledWith(deleteOptions)
    expect(invalidate).toHaveBeenNthCalledWith(1, { queryKey: competitionQueryKeys.all })
    expect(invalidate).toHaveBeenNthCalledWith(2, { queryKey: competitionQueryKeys.all })
  })
})

describe("RTK competition mutations during migration", () => {
  it("keeps parallel RTK Query mutation endpoints registered", () => {
    expect(competitionMutationsApi.endpoints.createCompetition).toBeDefined()
    expect(competitionMutationsApi.endpoints.updateCompetition).toBeDefined()
    expect(competitionMutationsApi.endpoints.deleteCompetition).toBeDefined()
    expect(competitionMutationsApi.endpoints.updateCompetitionOrganizers).toBeDefined()
  })
})
