import { useMutation, useQuery } from "@tanstack/react-query"

import {
  createStyleGuideline,
  createStyleGuidelineVersion,
  deleteStyleGuideline,
  deleteStyleGuidelineVersion,
  getStyleGuideline,
  getStyleGuidelineVersion,
  importStyleGuidelineVersion,
  listStyleGuidelines,
  previewStyleGuidelineImport,
  setDefaultStyleGuideline,
  setDefaultStyleVersion,
  updateStyleGuideline,
  uploadStyleGuidelineVersionSource,
} from "@/api/client"
import type { VersionPath, VersionSnapshot } from "@/types"

export const styleGuidelineKeys = {
  all: ["style-guidelines"] as const,
  list: () => [...styleGuidelineKeys.all, "list"] as const,
  detail: (guidelineId: string) => [...styleGuidelineKeys.all, "detail", guidelineId] as const,
  options: () => [...styleGuidelineKeys.all, "options"] as const,
  versionPrefix: (versionId: string) => [...styleGuidelineKeys.all, "version", versionId] as const,
  version: ({ guidelineId, versionId }: VersionPath) =>
    [...styleGuidelineKeys.versionPrefix(versionId), guidelineId] as const,
}

export const useStyleGuidelinesQuery = () =>
  useQuery({
    queryKey: styleGuidelineKeys.list(),
    queryFn: async ({ signal }) => (await listStyleGuidelines({ cache: "no-store", signal, throwOnError: true })).data,
  })

export const useStyleGuidelineQuery = (guidelineId: string, enabled = Boolean(guidelineId)) =>
  useQuery({
    queryKey: styleGuidelineKeys.detail(guidelineId),
    enabled: enabled && Boolean(guidelineId),
    queryFn: async ({ signal }) =>
      (
        await getStyleGuideline({
          path: { guidelineId },
          cache: "no-store",
          signal,
          throwOnError: true,
        })
      ).data,
  })

export const useStyleGuidelineOptionsQuery = () =>
  useQuery({
    queryKey: styleGuidelineKeys.options(),
    queryFn: async ({ signal }) => {
      const options = { cache: "no-store", signal, throwOnError: true } as const
      const { data } = await listStyleGuidelines(options)
      return Promise.all(
        data.map(async ({ id }) => (await getStyleGuideline({ ...options, path: { guidelineId: id } })).data),
      )
    },
  })

export const useStyleVersionQuery = (path: VersionPath, enabled = true) =>
  useQuery({
    queryKey: styleGuidelineKeys.version(path),
    enabled: enabled && Boolean(path.guidelineId) && Boolean(path.versionId),
    queryFn: async ({ signal }): Promise<VersionSnapshot> => {
      const { data, response } = await getStyleGuidelineVersion({
        path,
        cache: "no-store",
        signal,
        throwOnError: true,
      })
      return { version: data, etag: response.headers.get("ETag") ?? "" }
    },
  })

export const useSetDefaultStyleVersionMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof setDefaultStyleVersion<true>>[0]) => setDefaultStyleVersion(options),
  })

export const useUploadStyleGuidelineVersionSourceMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof uploadStyleGuidelineVersionSource<true>>[0]) =>
      uploadStyleGuidelineVersionSource(options),
  })

export const useImportStyleGuidelineVersionMutation = () =>
  useMutation({
    mutationFn: async (options: Parameters<typeof importStyleGuidelineVersion<true>>[0]) =>
      (await importStyleGuidelineVersion(options)).data,
  })

export const usePreviewStyleGuidelineImportMutation = () =>
  useMutation({
    mutationFn: async (options: Parameters<typeof previewStyleGuidelineImport<true>>[0]) =>
      (await previewStyleGuidelineImport(options)).data,
  })

export const useCreateStyleGuidelineMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof createStyleGuideline<true>>[0]) => createStyleGuideline(options),
  })

export const useUpdateStyleGuidelineMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof updateStyleGuideline<true>>[0]) => updateStyleGuideline(options),
  })

export const useDeleteStyleGuidelineMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof deleteStyleGuideline<true>>[0]) => deleteStyleGuideline(options),
  })

export const useSetDefaultStyleGuidelineMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof setDefaultStyleGuideline<true>>[0]) => setDefaultStyleGuideline(options),
  })

export const useCreateStyleGuidelineVersionMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof createStyleGuidelineVersion<true>>[0]) =>
      createStyleGuidelineVersion(options),
  })

export const useDeleteStyleGuidelineVersionMutation = () =>
  useMutation({
    mutationFn: (options: Parameters<typeof deleteStyleGuidelineVersion<true>>[0]) =>
      deleteStyleGuidelineVersion(options),
  })
