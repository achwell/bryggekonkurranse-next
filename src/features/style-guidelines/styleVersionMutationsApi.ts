import { useMutation } from "@tanstack/react-query"

import type { StyleVersionWrite, VersionSnapshot } from "@/types"

import { saveVersion } from "./versionChanges"

export type SaveStyleVersionInput = {
  guidelineId: string
  snapshot: VersionSnapshot
  body: StyleVersionWrite
}

export const useSaveStyleVersionMutation = () =>
  useMutation<void, Error, SaveStyleVersionInput>({
    mutationFn: ({ guidelineId, snapshot, body }) => saveVersion(guidelineId, snapshot, body),
  })
