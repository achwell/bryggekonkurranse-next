import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation } from "@tanstack/react-query"

import { authApi, queryError } from "@/features/auth/sessionApi"
import type { StyleVersionWrite, VersionSnapshot } from "@/types"

import { saveVersion } from "./versionChanges"

export type SaveStyleVersionInput = {
  guidelineId: string
  snapshot: VersionSnapshot
  body: StyleVersionWrite
}

export const styleVersionMutationsApi = authApi.enhanceEndpoints({ addTagTypes: ["StyleGuidelines"] }).injectEndpoints({
  endpoints: (build) => ({
    saveStyleVersion: build.mutation<void, SaveStyleVersionInput>({
      async queryFn({ guidelineId, snapshot, body }): Promise<{ data: void } | { error: FetchBaseQueryError }> {
        try {
          await saveVersion(guidelineId, snapshot, body)
          return { data: undefined }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["StyleGuidelines"],
    }),
  }),
})

export const { useSaveStyleVersionMutation: useRtkSaveStyleVersionMutation } = styleVersionMutationsApi

export const useSaveStyleVersionMutation = () =>
  useMutation<void, Error, SaveStyleVersionInput>({
    mutationFn: ({ guidelineId, snapshot, body }) => saveVersion(guidelineId, snapshot, body),
  })
