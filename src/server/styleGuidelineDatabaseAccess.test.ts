import { beforeEach, describe, expect, it, vi } from "vitest"

const { query, isSessionAccountAuthorized } = vi.hoisted(() => ({
  query: vi.fn(),
  isSessionAccountAuthorized: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/server/authDatabase", () => ({
  databasePool: () => ({ query }),
  isSessionAccountAuthorized,
}))

import { getStyleGuidelineAccess } from "@/server/styleGuidelineDatabase"

describe("style guideline API access", () => {
  beforeEach(() => {
    isSessionAccountAuthorized.mockReset().mockResolvedValue(true)
    query.mockReset()
  })

  it("allows an active organization administrator to read the global catalog", async () => {
    query.mockResolvedValue([{ id: "admin", locked: false, master: false, admin: true }])

    await expect(getStyleGuidelineAccess("admin")).resolves.toBe("ok")
  })

  it("denies global catalog writes to organization administrators", async () => {
    query.mockResolvedValue([{ id: "admin", locked: false, master: false, admin: true }])

    await expect(getStyleGuidelineAccess("admin", true)).resolves.toBe("forbidden")
  })

  it("allows global catalog writes to an active master", async () => {
    query.mockResolvedValue([{ id: "master", locked: false, master: true, admin: false }])

    await expect(getStyleGuidelineAccess("master", true)).resolves.toBe("ok")
  })
})
