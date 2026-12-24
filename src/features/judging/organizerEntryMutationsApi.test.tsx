import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { disqualifyEntry, reinstateEntry, removeJudgeAssignment } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  organizerEntryMutationsApi,
  useDisqualifyEntryMutation,
  useReinstateEntryMutation,
  useRemoveJudgeAssignmentMutation,
} from "./organizerEntryMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, disqualifyEntry: vi.fn(), reinstateEntry: vi.fn(), removeJudgeAssignment: vi.fn() }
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

describe("organizer judging entry TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(disqualifyEntry)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(reinstateEntry)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(removeJudgeAssignment)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("disqualifies and reinstates entries through TanStack mutations", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ disqualify: useDisqualifyEntryMutation(), reinstate: useReinstateEntryMutation() }),
      { wrapper },
    )
    const disqualifyOptions = {
      path: { competitionId: "competition-1", entryId: "entry-1" },
      body: { comment: "Out of style" },
      throwOnError: true,
    } as never
    const reinstateOptions = {
      path: { competitionId: "competition-1", entryId: "entry-1" },
      throwOnError: true,
    } as never

    await result.current.disqualify.mutateAsync(disqualifyOptions)
    await result.current.reinstate.mutateAsync(reinstateOptions)

    expect(disqualifyEntry).toHaveBeenCalledWith(disqualifyOptions)
    expect(reinstateEntry).toHaveBeenCalledWith(reinstateOptions)
  })

  it("removes an assignment and retains the RTK endpoints", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useRemoveJudgeAssignmentMutation(), { wrapper })
    const options = {
      path: { competitionId: "competition-1", assignmentId: "assignment-1" },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(removeJudgeAssignment).toHaveBeenCalledWith(options)
    expect(organizerEntryMutationsApi.endpoints.disqualifyEntry).toBeDefined()
    expect(organizerEntryMutationsApi.endpoints.reinstateEntry).toBeDefined()
    expect(organizerEntryMutationsApi.endpoints.removeJudgeAssignment).toBeDefined()
  })
})
