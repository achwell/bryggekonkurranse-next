import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { closeJudgingRound, createJudgingRound, deleteJudgingRound } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  judgingRoundMutationsApi,
  useCloseJudgingRoundMutation,
  useCreateJudgingRoundMutation,
  useDeleteJudgingRoundMutation,
} from "./judgingRoundMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, closeJudgingRound: vi.fn(), createJudgingRound: vi.fn(), deleteJudgingRound: vi.fn() }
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
  return { wrapper }
}

describe("judging round TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(closeJudgingRound)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(createJudgingRound)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(deleteJudgingRound)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates and closes rounds through TanStack mutation hooks", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ create: useCreateJudgingRoundMutation(), close: useCloseJudgingRoundMutation() }),
      { wrapper },
    )
    const createOptions = {
      path: { competitionId: "competition-1" },
      body: { name: "Finale" },
      throwOnError: true,
    } as never
    const closeOptions = {
      path: { competitionId: "competition-1", roundId: "round-1" },
      throwOnError: true,
    } as never

    await result.current.create.mutateAsync(createOptions)
    await result.current.close.mutateAsync(closeOptions)

    expect(createJudgingRound).toHaveBeenCalledWith(createOptions)
    expect(closeJudgingRound).toHaveBeenCalledWith(closeOptions)
  })

  it("deletes a round and keeps all parallel RTK endpoints registered", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useDeleteJudgingRoundMutation(), { wrapper })
    const options = { path: { competitionId: "competition-1", roundId: "round-1" }, throwOnError: true } as never

    await result.current.mutateAsync(options)

    expect(deleteJudgingRound).toHaveBeenCalledWith(options)
    expect(judgingRoundMutationsApi.endpoints.createJudgingRound).toBeDefined()
    expect(judgingRoundMutationsApi.endpoints.closeJudgingRound).toBeDefined()
    expect(judgingRoundMutationsApi.endpoints.deleteJudgingRound).toBeDefined()
  })
})
