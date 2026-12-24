import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook, waitFor } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  createStyleGuideline,
  createStyleGuidelineVersion,
  deleteStyleGuideline,
  deleteStyleGuidelineVersion,
  getStyleGuideline,
  getStyleGuidelineVersion,
  listStyleGuidelines,
  setDefaultStyleGuideline,
  setDefaultStyleVersion,
  updateStyleGuideline,
} from "@/api/client"
import { createQueryClient } from "@/app/queryClient"
import type { StyleGuidelineDetails, StyleGuidelineSummary, StyleVersionDetails } from "@/types"

import {
  styleGuidelineKeys,
  styleGuidelinesApi,
  useCreateStyleGuidelineMutation,
  useCreateStyleGuidelineVersionMutation,
  useDeleteStyleGuidelineMutation,
  useDeleteStyleGuidelineVersionMutation,
  useSetDefaultStyleGuidelineMutation,
  useStyleGuidelineOptionsQuery,
  useStyleGuidelineQuery,
  useStyleGuidelinesQuery,
  useUpdateStyleGuidelineMutation,
  useSetDefaultStyleVersionMutation,
  useStyleVersionQuery,
} from "./styleGuidelinesApi"
import { invalidateStyleGuidelineQueries, invalidateStyleVersion } from "./versionChanges"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return {
    ...actual,
    createStyleGuideline: vi.fn(),
    createStyleGuidelineVersion: vi.fn(),
    deleteStyleGuideline: vi.fn(),
    deleteStyleGuidelineVersion: vi.fn(),
    getStyleGuideline: vi.fn(),
    getStyleGuidelineVersion: vi.fn(),
    listStyleGuidelines: vi.fn(),
    setDefaultStyleVersion: vi.fn(),
    setDefaultStyleGuideline: vi.fn(),
    updateStyleGuideline: vi.fn(),
  }
})

vi.mock("@/shared/forms/EditDialog", () => ({ InputError: class InputError extends Error {} }))

afterEach(cleanup)

const guidelineSummary: StyleGuidelineSummary = {
  id: "guideline-1",
  name: "Test styles",
  beverageType: "BEER",
  isDefault: true,
}

const guidelineDetails: StyleGuidelineDetails = {
  ...guidelineSummary,
  versions: [{ id: "version-1", label: "2026", isDefault: true, hasOriginalSource: false }],
}

const versionDetails: StyleVersionDetails = { id: "version-1", label: "2026", categories: [] }

const createWrapper = () => {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, wrapper }
}

describe("style guideline TanStack queries", () => {
  beforeEach(() => {
    vi.mocked(getStyleGuideline).mockReset()
    vi.mocked(getStyleGuidelineVersion).mockReset()
    vi.mocked(listStyleGuidelines).mockReset()
  })

  it("loads the collection list with the expected cache key and request options", async () => {
    vi.mocked(listStyleGuidelines).mockResolvedValue({ data: [guidelineSummary] } as Awaited<
      ReturnType<typeof listStyleGuidelines>
    >)
    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(() => useStyleGuidelinesQuery(), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual([guidelineSummary]))
    expect(queryClient.getQueryData(styleGuidelineKeys.list())).toEqual([guidelineSummary])
    expect(listStyleGuidelines).toHaveBeenCalledWith(
      expect.objectContaining({ cache: "no-store", throwOnError: true, signal: expect.any(AbortSignal) }),
    )
  })

  it("does not load an empty guideline selection, then loads the selected detail", async () => {
    vi.mocked(getStyleGuideline).mockResolvedValue({ data: guidelineDetails } as Awaited<
      ReturnType<typeof getStyleGuideline>
    >)
    const { wrapper } = createWrapper()
    const { result, rerender } = renderHook(({ id, enabled }) => useStyleGuidelineQuery(id, enabled), {
      initialProps: { id: "", enabled: false },
      wrapper,
    })

    expect(result.current.fetchStatus).toBe("idle")
    expect(getStyleGuideline).not.toHaveBeenCalled()
    rerender({ id: guidelineDetails.id, enabled: true })

    await waitFor(() => expect(result.current.data).toEqual(guidelineDetails))
    expect(getStyleGuideline).toHaveBeenCalledWith(
      expect.objectContaining({ path: { guidelineId: guidelineDetails.id }, cache: "no-store" }),
    )
  })

  it("loads collection options and each collection detail for competition editing", async () => {
    const secondSummary = { ...guidelineSummary, id: "guideline-2", name: "Second styles" }
    vi.mocked(listStyleGuidelines).mockResolvedValue({ data: [guidelineSummary, secondSummary] } as Awaited<
      ReturnType<typeof listStyleGuidelines>
    >)
    vi.mocked(getStyleGuideline).mockResolvedValue({ data: guidelineDetails } as unknown as Awaited<
      ReturnType<typeof getStyleGuideline>
    >)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useStyleGuidelineOptionsQuery(), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual([guidelineDetails, guidelineDetails]))
    expect(getStyleGuideline).toHaveBeenCalledTimes(2)
  })

  it("loads a version snapshot with its ETag and separates versions by guideline", async () => {
    vi.mocked(getStyleGuidelineVersion).mockResolvedValue({
      data: versionDetails,
      response: new Response(null, { headers: { ETag: "etag-version" } }),
    } as unknown as Awaited<ReturnType<typeof getStyleGuidelineVersion>>)
    const { queryClient, wrapper } = createWrapper()
    const firstPath = { guidelineId: "guideline-1", versionId: "version-1" }
    const secondPath = { guidelineId: "guideline-2", versionId: "version-1" }
    const first = renderHook(() => useStyleVersionQuery(firstPath), { wrapper })
    const second = renderHook(() => useStyleVersionQuery(secondPath), { wrapper })

    await waitFor(() => expect(first.result.current.data?.etag).toBe("etag-version"))
    await waitFor(() => expect(second.result.current.data?.etag).toBe("etag-version"))
    expect(queryClient.getQueryData(styleGuidelineKeys.version(firstPath))).toEqual({
      version: versionDetails,
      etag: "etag-version",
    })
    expect(styleGuidelineKeys.version(firstPath)).not.toEqual(styleGuidelineKeys.version(secondPath))
  })

  it("invalidates active version queries by version ID and all collection queries after admin changes", async () => {
    vi.mocked(getStyleGuidelineVersion).mockResolvedValue({
      data: versionDetails,
      response: new Response(null, { headers: { ETag: "etag-current" } }),
    } as unknown as Awaited<ReturnType<typeof getStyleGuidelineVersion>>)
    vi.mocked(listStyleGuidelines).mockResolvedValue({ data: [guidelineSummary] } as Awaited<
      ReturnType<typeof listStyleGuidelines>
    >)
    const { queryClient, wrapper } = createWrapper()
    const path = { guidelineId: guidelineDetails.id, versionId: versionDetails.id }
    const version = renderHook(() => useStyleVersionQuery(path), { wrapper })
    const list = renderHook(() => useStyleGuidelinesQuery(), { wrapper })

    await waitFor(() => expect(version.result.current.data?.etag).toBe("etag-current"))
    await waitFor(() => expect(list.result.current.data).toEqual([guidelineSummary]))
    await invalidateStyleVersion(queryClient, versionDetails.id)
    await waitFor(() => expect(getStyleGuidelineVersion).toHaveBeenCalledTimes(2))
    await invalidateStyleGuidelineQueries(queryClient)
    await waitFor(() => expect(listStyleGuidelines).toHaveBeenCalledTimes(2))
  })
})

describe("RTK style guideline endpoints during migration", () => {
  it("keeps the existing RTK Query endpoints registered", () => {
    expect(styleGuidelinesApi.endpoints.styleGuidelines).toBeDefined()
    expect(styleGuidelinesApi.endpoints.styleGuideline).toBeDefined()
    expect(styleGuidelinesApi.endpoints.styleGuidelineOptions).toBeDefined()
    expect(styleGuidelinesApi.endpoints.styleVersion).toBeDefined()
    expect(styleGuidelinesApi.endpoints.setDefaultStyleVersion).toBeDefined()
    expect(styleGuidelinesApi.endpoints.createStyleGuideline).toBeDefined()
    expect(styleGuidelinesApi.endpoints.updateStyleGuideline).toBeDefined()
    expect(styleGuidelinesApi.endpoints.deleteStyleGuideline).toBeDefined()
    expect(styleGuidelinesApi.endpoints.setDefaultStyleGuideline).toBeDefined()
    expect(styleGuidelinesApi.endpoints.createStyleGuidelineVersion).toBeDefined()
    expect(styleGuidelinesApi.endpoints.deleteStyleGuidelineVersion).toBeDefined()
  })
})

describe("style guideline TanStack mutations", () => {
  it("creates, edits, deletes, and selects the default collection", async () => {
    vi.mocked(createStyleGuideline).mockResolvedValue({ data: { id: "guideline-2" } } as never)
    vi.mocked(updateStyleGuideline).mockResolvedValue({} as never)
    vi.mocked(deleteStyleGuideline).mockResolvedValue({} as never)
    vi.mocked(setDefaultStyleGuideline).mockResolvedValue({} as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({
        create: useCreateStyleGuidelineMutation(),
        update: useUpdateStyleGuidelineMutation(),
        remove: useDeleteStyleGuidelineMutation(),
        setDefault: useSetDefaultStyleGuidelineMutation(),
      }),
      { wrapper },
    )
    const createOptions = { body: { name: "Cider", beverageType: "CIDER" }, throwOnError: true } as never
    const updateOptions = {
      path: { guidelineId: "guideline-1" },
      body: { name: "Updated", beverageType: "BEER" },
      throwOnError: true,
    } as never
    const deleteOptions = { path: { guidelineId: "guideline-1" }, throwOnError: true } as never
    const defaultOptions = { path: { guidelineId: "guideline-1" }, throwOnError: true } as never

    await result.current.create.mutateAsync(createOptions)
    await result.current.update.mutateAsync(updateOptions)
    await result.current.remove.mutateAsync(deleteOptions)
    await result.current.setDefault.mutateAsync(defaultOptions)

    expect(createStyleGuideline).toHaveBeenCalledWith(createOptions)
    expect(updateStyleGuideline).toHaveBeenCalledWith(updateOptions)
    expect(deleteStyleGuideline).toHaveBeenCalledWith(deleteOptions)
    expect(setDefaultStyleGuideline).toHaveBeenCalledWith(defaultOptions)
  })

  it("creates and deletes guideline versions through TanStack mutations", async () => {
    vi.mocked(createStyleGuidelineVersion).mockResolvedValue({ data: { id: "version-2" } } as never)
    vi.mocked(deleteStyleGuidelineVersion).mockResolvedValue({} as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(
      () => ({ create: useCreateStyleGuidelineVersionMutation(), remove: useDeleteStyleGuidelineVersionMutation() }),
      { wrapper },
    )
    const createOptions = {
      path: { guidelineId: "guideline-1" },
      body: { label: "2027", categories: [] },
      throwOnError: true,
    } as never
    const deleteOptions = {
      path: { guidelineId: "guideline-1", versionId: "version-1" },
      throwOnError: true,
    } as never

    await result.current.create.mutateAsync(createOptions)
    await result.current.remove.mutateAsync(deleteOptions)

    expect(createStyleGuidelineVersion).toHaveBeenCalledWith(createOptions)
    expect(deleteStyleGuidelineVersion).toHaveBeenCalledWith(deleteOptions)
  })

  it("sets a default version through TanStack Query", async () => {
    vi.mocked(setDefaultStyleVersion).mockResolvedValue({} as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useSetDefaultStyleVersionMutation(), { wrapper })
    const options = {
      path: { guidelineId: "guideline-1", versionId: "version-2" },
      throwOnError: true,
    } as never

    await result.current.mutateAsync(options)

    expect(setDefaultStyleVersion).toHaveBeenCalledWith(options)
  })
})
