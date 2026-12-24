import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { updateJudgingSite } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import { judgingSiteMutationsApi, useUpdateJudgingSiteMutation } from "./judgingSiteMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, updateJudgingSite: vi.fn() }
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

describe("judging site TanStack mutation", () => {
  beforeEach(() =>
    vi
      .mocked(updateJudgingSite)
      .mockReset()
      .mockResolvedValue({} as never),
  )

  it("updates a site and preserves its RTK Query endpoint", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useUpdateJudgingSiteMutation(), { wrapper })
    const options = {
      path: { competitionId: "competition-1", siteId: "site-1" },
      body: { name: "Main room", judgeIds: ["judge-1"] },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(updateJudgingSite).toHaveBeenCalledWith(options)
    expect(judgingSiteMutationsApi.endpoints.updateJudgingSite).toBeDefined()
  })
})
