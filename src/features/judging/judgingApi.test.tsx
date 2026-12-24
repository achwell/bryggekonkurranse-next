import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getJudgingWorkspace, listJudgeAssignments } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { createQueryClient } from "@/app/queryClient"

import {
  invalidateJudgingQueries,
  judgingApi,
  judgingQueryKeys,
  useJudgeAssignmentsPageQuery,
  useJudgeAssignmentsQuery,
  useJudgingWorkspaceQuery,
} from "./judgingApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, getJudgingWorkspace: vi.fn(), listJudgeAssignments: vi.fn() }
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

describe("judging TanStack queries", () => {
  beforeEach(() => {
    vi.mocked(getJudgingWorkspace).mockReset()
    vi.mocked(listJudgeAssignments).mockReset()
  })

  it("loads the workspace and assignment list under competition scoped keys", async () => {
    const workspace = { judges: [], sites: [], entries: [], panels: [], rounds: [] }
    vi.mocked(getJudgingWorkspace).mockResolvedValue({ data: workspace } as never)
    vi.mocked(listJudgeAssignments).mockResolvedValue({ data: [{ id: "assignment-1" }] } as never)
    const { queryClient, wrapper } = createWrapper()
    const result = renderHook(
      () => ({
        workspace: useJudgingWorkspaceQuery("competition-1"),
        assignments: useJudgeAssignmentsQuery("competition-1"),
      }),
      { wrapper },
    )

    await waitFor(() => expect(result.result.current.workspace.data).toEqual(workspace))
    await waitFor(() => expect(result.result.current.assignments.data).toEqual([{ id: "assignment-1" }]))
    expect(queryClient.getQueryData(judgingQueryKeys.workspace("competition-1"))).toEqual(workspace)
    expect(getJudgingWorkspace).toHaveBeenCalledWith(
      expect.objectContaining({ path: { competitionId: "competition-1" }, cache: "no-store" }),
    )
    expect(listJudgeAssignments).toHaveBeenCalledWith(
      expect.objectContaining({ path: { competitionId: "competition-1" }, cache: "no-store" }),
    )
  })

  it("loads paginated assignments with parameter specific keys and request options", async () => {
    const page = { items: [], page: 2, size: 25, totalItems: 0, totalPages: 3 }
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: page } as never)
    const params = { competitionId: "competition-2", page: 2, size: 25, search: "lager", direction: "desc" as const }
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useJudgeAssignmentsPageQuery(params), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(page))
    expect(queryClient.getQueryData(judgingQueryKeys.assignmentsPage(params))).toEqual(page)
    expect(get.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        url: "/api/v1/competitions/{competitionId}/judge-assignments/page",
        path: { competitionId: "competition-2" },
        query: { page: 2, size: 25, sort: "name", direction: "desc", search: "lager" },
        cache: "no-store",
      }),
    )
  })

  it("waits until enabled and invalidates active judging data for one competition", async () => {
    vi.mocked(getJudgingWorkspace).mockResolvedValue({
      data: { judges: [], sites: [], entries: [], panels: [], rounds: [] },
    } as never)
    const { queryClient, wrapper } = createWrapper()
    const { result, rerender } = renderHook(({ id, enabled }) => useJudgingWorkspaceQuery(id, enabled), {
      initialProps: { id: "", enabled: false },
      wrapper,
    })
    expect(result.current.fetchStatus).toBe("idle")
    expect(getJudgingWorkspace).not.toHaveBeenCalled()
    rerender({ id: "competition-1", enabled: true })
    await waitFor(() => expect(result.current.data).toBeDefined())

    await invalidateJudgingQueries(queryClient, "competition-1")

    await waitFor(() => expect(getJudgingWorkspace).toHaveBeenCalledTimes(2))
    expect(judgingQueryKeys.competition("competition-1")).toEqual(["judging", "competition-1"])
  })
})

describe("RTK judging endpoints during migration", () => {
  it("keeps the existing RTK Query endpoints registered", () => {
    expect(judgingApi.endpoints.judgingWorkspace).toBeDefined()
    expect(judgingApi.endpoints.judgeAssignments).toBeDefined()
    expect(judgingApi.endpoints.judgeAssignmentsPage).toBeDefined()
  })
})
