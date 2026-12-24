import type { BeerStyleData, StyleVersionDetails } from "@/api/generated/types.gen"

export type StyleRow = {
  key: string
  categoryNumber: number
  categoryName: string
  style: BeerStyleData
}

export type VersionPath = { guidelineId: string; versionId: string }
export type VersionSnapshot = { version: StyleVersionDetails; etag: string }
