import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { disqualifyAssignedEntry, saveJudgeReview } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import { competitionQueryKeys } from "@/features/competitions/competitionsApi"
import { resultsQueryKeys } from "@/features/results/resultsApi"

import {
  judgeAssignmentMutationsApi,
  useDisqualifyAssignedEntryMutation,
  useSaveJudgeReviewMutation,
} from "./judgeAssignmentMutationsApi"
import { judgingQueryKeys } from "./judgingApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, disqualifyAssignedEntry: vi.fn(), saveJudgeReview: vi.fn() }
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

describe("judge assignment TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(disqualifyAssignedEntry)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(saveJudgeReview)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("saves a review and invalidates judging, competition, and result queries", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useSaveJudgeReviewMutation(), { wrapper })
    const options = {
      path: { competitionId: "competition-1", assignmentId: "assignment-1" },
      body: { score: 42 },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(saveJudgeReview).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenNthCalledWith(1, { queryKey: judgingQueryKeys.competition("competition-1") })
    expect(invalidate).toHaveBeenNthCalledWith(2, { queryKey: competitionQueryKeys.all })
    expect(invalidate).toHaveBeenNthCalledWith(3, { queryKey: resultsQueryKeys.competition("competition-1") })
  })

  it("disqualifies an assigned entry and keeps parallel RTK endpoints registered", async () => {
    const { queryClient, wrapper } = createWrapper()
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useDisqualifyAssignedEntryMutation(), { wrapper })
    const options = {
      path: { competitionId: "competition-1", assignmentId: "assignment-1" },
      body: { comment: "Out of style" },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(disqualifyAssignedEntry).toHaveBeenCalledWith(options)
    expect(invalidate).toHaveBeenCalledTimes(3)
    expect(judgeAssignmentMutationsApi.endpoints.saveJudgeReview).toBeDefined()
    expect(judgeAssignmentMutationsApi.endpoints.disqualifyAssignedEntry).toBeDefined()
  })
})
