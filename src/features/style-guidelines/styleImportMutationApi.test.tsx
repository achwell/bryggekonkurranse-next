import { QueryClientProvider } from "@tanstack/react-query"
import { cleanup, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { importStyleGuidelineVersion, previewStyleGuidelineImport } from "@/api/client"
import { createQueryClient } from "@/app/queryClient"

import {
  styleGuidelinesApi,
  useImportStyleGuidelineVersionMutation,
  usePreviewStyleGuidelineImportMutation,
} from "./styleGuidelinesApi"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>()
  return { ...actual, importStyleGuidelineVersion: vi.fn(), previewStyleGuidelineImport: vi.fn() }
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

describe("style import TanStack mutation", () => {
  beforeEach(() => {
    vi.mocked(importStyleGuidelineVersion).mockReset()
    vi.mocked(previewStyleGuidelineImport).mockReset()
  })

  it("imports the reviewed version and keeps RTK parallel", async () => {
    const imported = { id: "version-2", label: "2026" }
    vi.mocked(importStyleGuidelineVersion).mockResolvedValue({ data: imported } as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useImportStyleGuidelineVersionMutation(), { wrapper })
    const input = {
      path: { guidelineId: "guideline-1" },
      body: { file: new File(["styles"], "styles.xml"), resolutions: '{"revision":4,"choices":{}}' },
      throwOnError: true,
    } as const

    await expect(result.current.mutateAsync(input)).resolves.toEqual(imported)

    expect(importStyleGuidelineVersion).toHaveBeenCalledWith(input)
    expect(styleGuidelinesApi.endpoints.importStyleGuidelineVersion).toBeDefined()
  })

  it("previews the selected source and keeps the RTK preview mutation available", async () => {
    const preview = { revision: 3, format: "BJCP", edition: "2026", versionLabel: "2026", conflicts: [] }
    vi.mocked(previewStyleGuidelineImport).mockResolvedValue({ data: preview } as never)
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePreviewStyleGuidelineImportMutation(), { wrapper })
    const input = {
      path: { guidelineId: "guideline-1" },
      body: { file: new File(["styles"], "styles.xml"), edition: "2026" },
      throwOnError: true,
    } as const

    await expect(result.current.mutateAsync(input)).resolves.toEqual(preview)

    expect(previewStyleGuidelineImport).toHaveBeenCalledWith(input)
    expect(styleGuidelinesApi.endpoints.previewStyleGuidelineImport).toBeDefined()
  })
})
