import { describe, expect, it } from "vitest"

import { MAX_PAGE_INDEX, normalizePageIndex } from "@/server/listPage"

describe("normalizePageIndex", () => {
  it("keeps indexes within the supported range", () => {
    expect(normalizePageIndex(0)).toBe(0)
    expect(normalizePageIndex(8.9)).toBe(8)
    expect(normalizePageIndex(-4)).toBe(0)
    expect(normalizePageIndex(Number.NaN)).toBe(0)
    expect(normalizePageIndex(Number.POSITIVE_INFINITY)).toBe(0)
  })

  it("caps indexes at the maximum supported page", () => {
    expect(normalizePageIndex(MAX_PAGE_INDEX)).toBe(MAX_PAGE_INDEX)
    expect(normalizePageIndex(MAX_PAGE_INDEX + 1)).toBe(MAX_PAGE_INDEX)
    expect(normalizePageIndex(Number.MAX_SAFE_INTEGER)).toBe(MAX_PAGE_INDEX)
  })
})
