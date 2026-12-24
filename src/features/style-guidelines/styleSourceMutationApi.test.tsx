import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { uploadStyleGuidelineVersionSource } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import { styleGuidelinesApi, useUploadStyleGuidelineVersionSourceMutation } from "./styleGuidelinesApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, uploadStyleGuidelineVersionSource: vi.fn() }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const createWrapper = () => {
  const queryClient = createQueryClient()
  return {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  }
}

describe("style source TanStack mutation", () => {
  beforeEach(() =>
    vi
      .mocked(uploadStyleGuidelineVersionSource)
      .mockReset()
      .mockResolvedValue(undefined as never),
  )

  it("uploads the source with edition and keeps the RTK mutation available", async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useUploadStyleGuidelineVersionSourceMutation(), { wrapper })
    const file = new File(["<styles />"], "styles.xml", { type: "application/xml" })
    const input = {
      path: { guidelineId: "guideline-1", versionId: "version-1" },
      body: { file, edition: "2026" },
      throwOnError: true,
    } as const

    await result.current.mutateAsync(input)

    expect(uploadStyleGuidelineVersionSource).toHaveBeenCalledWith(input)
    expect(styleGuidelinesApi.endpoints.uploadStyleGuidelineVersionSource).toBeDefined()
  })
})
