import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { getCompetitionOrganizers, listCompetitions } from "@/api/client"
import { client } from "@/api/generated/client.gen"
import { createQueryClient } from "@/app/queryClient"

import {
  competitionQueryKeys,
  invalidateCompetitionQueries,
  useCompetitionByIdQuery,
  useCompetitionOrganizersQuery,
  useCompetitionsPageQuery,
  useCompetitionsQuery,
  useJudgeAssignmentCompetitionIdsQuery,
  competitionsApi,
} from "./competitionsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    getCompetitionOrganizers: vi.fn(),
    listCompetitions: vi.fn(),
  }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const pageData = { items: [], page: 2, size: 25, totalItems: 0, totalPages: 3 }
const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("competition TanStack queries", () => {
  beforeEach(() => {
    vi.mocked(getCompetitionOrganizers).mockReset()
    vi.mocked(listCompetitions).mockReset()
  })

  it("loads an organization list and paginated results under parameter-specific keys", async () => {
    const pageGet = vi.spyOn(client, "get").mockResolvedValue({ data: pageData } as never)
    vi.mocked(listCompetitions).mockResolvedValue({ data: [] } as unknown as Awaited<
      ReturnType<typeof listCompetitions>
    >)
    const params = {
      organizationId: "organization-1",
      page: 2,
      size: 25,
      archived: true,
      search: "lager",
      sort: "date",
      direction: "desc",
    }
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ list: useCompetitionsQuery("organization-1"), page: useCompetitionsPageQuery(params) }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.list.data).toEqual([]))
    await waitFor(() => expect(result.current.page.data).toEqual(pageData))
    expect(queryClient.getQueryData(competitionQueryKeys.list("organization-1"))).toEqual([])
    expect(queryClient.getQueryData(competitionQueryKeys.page(params))).toEqual(pageData)
    expect(listCompetitions).toHaveBeenCalledWith(
      expect.objectContaining({ query: { organizationId: "organization-1" }, cache: "no-store" }),
    )
    const request = pageGet.mock.calls[0]?.[0]
    expect(request?.url).toContain("/api/v1/competitions/page?")
    const query = new URLSearchParams(request?.url.split("?")[1])
    expect(Object.fromEntries(query)).toEqual({
      page: "2",
      size: "25",
      archived: "true",
      search: "lager",
      sort: "date",
      direction: "desc",
      organizationId: "organization-1",
    })
  })

  it("waits for an enabled competition ID and loads organizer data and judge assignment IDs", async () => {
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: ["competition-1"] } as never)
    vi.mocked(getCompetitionOrganizers).mockResolvedValue({
      data: { candidates: [], selectedIds: [] },
    } as unknown as Awaited<ReturnType<typeof getCompetitionOrganizers>>)
    const { wrapper } = createWrapper()
    const selected = renderHook(({ id, enabled }) => useCompetitionByIdQuery(id, enabled), {
      initialProps: { id: "", enabled: false },
      wrapper,
    })
    expect(selected.result.current.fetchStatus).toBe("idle")
    expect(get).not.toHaveBeenCalled()
    selected.rerender({ id: "competition-1", enabled: true })
    const organizers = renderHook(() => useCompetitionOrganizersQuery("competition-1"), { wrapper })
    const assignmentIds = renderHook(() => useJudgeAssignmentCompetitionIdsQuery(), { wrapper })

    await waitFor(() => expect(selected.result.current.data).toEqual(["competition-1"]))
    await waitFor(() => expect(organizers.result.current.data?.selectedIds).toEqual([]))
    await waitFor(() => expect(assignmentIds.result.current.data).toEqual(["competition-1"]))
    expect(getCompetitionOrganizers).toHaveBeenCalledWith(
      expect.objectContaining({ path: { id: "competition-1" }, cache: "no-store" }),
    )
    expect(get).toHaveBeenCalledTimes(2)
  })

  it("invalidates active list, page and detail queries after competition changes", async () => {
    const get = vi.spyOn(client, "get").mockResolvedValue({ data: pageData } as never)
    vi.mocked(listCompetitions).mockResolvedValue({ data: [] } as unknown as Awaited<
      ReturnType<typeof listCompetitions>
    >)
    const params = {
      organizationId: "organization-1",
      page: 0,
      archived: false,
      search: "",
      sort: "name",
      direction: "asc",
    }
    const { queryClient, wrapper } = createWrapper()
    const list = renderHook(() => useCompetitionsQuery("organization-1"), { wrapper })
    const page = renderHook(() => useCompetitionsPageQuery(params), { wrapper })
    const detail = renderHook(() => useCompetitionByIdQuery("competition-1"), { wrapper })

    await waitFor(() => expect(list.result.current.data).toEqual([]))
    await waitFor(() => expect(page.result.current.data).toEqual(pageData))
    await waitFor(() => expect(detail.result.current.data).toEqual(pageData))
    await invalidateCompetitionQueries(queryClient)

    await waitFor(() => expect(listCompetitions).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(get).toHaveBeenCalledTimes(4))
  })
})

describe("RTK competition endpoints during migration", () => {
  it("keeps the existing RTK Query endpoints registered", () => {
    expect(competitionsApi.endpoints.competitions).toBeDefined()
    expect(competitionsApi.endpoints.competitionsPage).toBeDefined()
    expect(competitionsApi.endpoints.competitionById).toBeDefined()
    expect(competitionsApi.endpoints.competitionOrganizers).toBeDefined()
    expect(competitionsApi.endpoints.judgeAssignmentCompetitionIds).toBeDefined()
  })
})
