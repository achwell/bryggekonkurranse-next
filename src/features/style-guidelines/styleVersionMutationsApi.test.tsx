import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { updateStyleGuidelineVersion } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import { styleVersionMutationsApi, useSaveStyleVersionMutation } from "./styleVersionMutationsApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, updateStyleGuidelineVersion: vi.fn() }
})

vi.mock("@/shared/forms/EditDialog", () => ({ InputError: class InputError extends Error {} }))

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

describe("style version TanStack mutation", () => {
  beforeEach(() =>
    vi
      .mocked(updateStyleGuidelineVersion)
      .mockReset()
      .mockResolvedValue({} as never),
  )

  it("saves version contents with the snapshot ETag and keeps RTK parallel", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useSaveStyleVersionMutation(), { wrapper })
    const snapshot = {
      version: { id: "version-1", label: "2026", categories: [] },
      etag: '"version-etag"',
    } as never
    const body = { label: "2026", categories: [] }

    await result.current.mutateAsync({ guidelineId: "guideline-1", snapshot, body })

    expect(updateStyleGuidelineVersion).toHaveBeenCalledWith(
      expect.objectContaining({
        path: { guidelineId: "guideline-1", versionId: "version-1" },
        headers: { "If-Match": '"version-etag"' },
        body,
        throwOnError: true,
      }),
    )
    expect(styleVersionMutationsApi.endpoints.saveStyleVersion).toBeDefined()
  })
})
