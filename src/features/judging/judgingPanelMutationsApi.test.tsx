import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createJudgingPanel, deleteJudgingPanel, updateJudgingPanel, updateJudgingPanelDetails } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  judgingPanelMutationsApi,
  useCreateJudgingPanelMutation,
  useDeleteJudgingPanelMutation,
  useUpdateJudgingPanelDetailsMutation,
  useUpdateJudgingPanelMutation,
} from "./judgingPanelMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    createJudgingPanel: vi.fn(),
    deleteJudgingPanel: vi.fn(),
    updateJudgingPanel: vi.fn(),
    updateJudgingPanelDetails: vi.fn(),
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
  return { wrapper }
}

describe("judging panel TanStack mutations", () => {
  beforeEach(() => {
    vi.mocked(createJudgingPanel)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(deleteJudgingPanel)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateJudgingPanel)
      .mockReset()
      .mockResolvedValue({} as never)
    vi.mocked(updateJudgingPanelDetails)
      .mockReset()
      .mockResolvedValue({} as never)
  })

  it("creates and deletes panels through TanStack mutation hooks", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ create: useCreateJudgingPanelMutation(), remove: useDeleteJudgingPanelMutation() }),
      { wrapper },
    )
    const createOptions = {
      path: { competitionId: "competition-1" },
      body: { name: "Panel A", judgeIds: ["judge-1", "judge-2"] },
      throwOnError: true,
    } as never
    const deleteOptions = { path: { competitionId: "competition-1", panelId: "panel-1" }, throwOnError: true } as never

    await result.current.create.mutateAsync(createOptions)
    await result.current.remove.mutateAsync(deleteOptions)

    expect(createJudgingPanel).toHaveBeenCalledWith(createOptions)
    expect(deleteJudgingPanel).toHaveBeenCalledWith(deleteOptions)
  })

  it("updates panel details and assigns a panel to a round", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ details: useUpdateJudgingPanelDetailsMutation(), assign: useUpdateJudgingPanelMutation() }),
      { wrapper },
    )
    const detailsOptions = {
      path: { competitionId: "competition-1", panelId: "panel-1" },
      body: { name: "Panel B", judgeIds: ["judge-1", "judge-2"] },
      throwOnError: true,
    } as never
    const assignOptions = {
      path: { competitionId: "competition-1", roundId: "round-1" },
      body: { panelId: "panel-1" },
      throwOnError: true,
    } as never

    await result.current.details.mutateAsync(detailsOptions)
    await result.current.assign.mutateAsync(assignOptions)

    expect(updateJudgingPanelDetails).toHaveBeenCalledWith(detailsOptions)
    expect(updateJudgingPanel).toHaveBeenCalledWith(assignOptions)
  })
})

describe("RTK judging panel mutations during migration", () => {
  it("keeps parallel RTK Query endpoints registered", () => {
    expect(judgingPanelMutationsApi.endpoints.createJudgingPanel).toBeDefined()
    expect(judgingPanelMutationsApi.endpoints.deleteJudgingPanel).toBeDefined()
    expect(judgingPanelMutationsApi.endpoints.updateJudgingPanel).toBeDefined()
    expect(judgingPanelMutationsApi.endpoints.updateJudgingPanelDetails).toBeDefined()
  })
})
