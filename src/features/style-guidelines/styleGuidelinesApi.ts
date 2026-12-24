import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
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
import type { StyleImportPreview } from "@/api/generated/types.gen"
import { authApi, queryError } from "@/features/auth/sessionApi"
import type {
  StyleGuidelineDetails,
  StyleGuidelineSummary,
  StyleVersionDetails,
  VersionPath,
  VersionSnapshot,
} from "@/types"

export const styleGuidelineKeys = {
  all: ["style-guidelines"] as const,
  list: () => [...styleGuidelineKeys.all, "list"] as const,
  detail: (guidelineId: string) => [...styleGuidelineKeys.all, "detail", guidelineId] as const,
  options: () => [...styleGuidelineKeys.all, "options"] as const,
  versionPrefix: (versionId: string) => [...styleGuidelineKeys.all, "version", versionId] as const,
  version: ({ guidelineId, versionId }: VersionPath) =>
    [...styleGuidelineKeys.versionPrefix(versionId), guidelineId] as const,
}

const runQuery = async <T>(request: () => Promise<T>): Promise<{ data: T } | { error: FetchBaseQueryError }> => {
  try {
    return { data: await request() }
  } catch (failure) {
    return { error: queryError(failure) }
  }
}

export const styleGuidelinesApi = authApi.enhanceEndpoints({ addTagTypes: ["StyleGuidelines"] }).injectEndpoints({
  endpoints: (build) => ({
    createStyleGuideline: build.mutation<unknown, Parameters<typeof createStyleGuideline<true>>[0]>({
      queryFn: (options) => runQuery(() => createStyleGuideline(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    updateStyleGuideline: build.mutation<unknown, Parameters<typeof updateStyleGuideline<true>>[0]>({
      queryFn: (options) => runQuery(() => updateStyleGuideline(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    deleteStyleGuideline: build.mutation<unknown, Parameters<typeof deleteStyleGuideline<true>>[0]>({
      queryFn: (options) => runQuery(() => deleteStyleGuideline(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    setDefaultStyleGuideline: build.mutation<unknown, Parameters<typeof setDefaultStyleGuideline<true>>[0]>({
      queryFn: (options) => runQuery(() => setDefaultStyleGuideline(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    createStyleGuidelineVersion: build.mutation<unknown, Parameters<typeof createStyleGuidelineVersion<true>>[0]>({
      queryFn: (options) => runQuery(() => createStyleGuidelineVersion(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    deleteStyleGuidelineVersion: build.mutation<unknown, Parameters<typeof deleteStyleGuidelineVersion<true>>[0]>({
      queryFn: (options) => runQuery(() => deleteStyleGuidelineVersion(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
    uploadStyleGuidelineVersionSource: build.mutation<
      void,
      Parameters<typeof uploadStyleGuidelineVersionSource<true>>[0]
    >({
      queryFn: (options) => runQuery(async () => void (await uploadStyleGuidelineVersionSource(options))),
      invalidatesTags: ["StyleGuidelines"],
    }),
    importStyleGuidelineVersion: build.mutation<
      StyleVersionDetails,
      Parameters<typeof importStyleGuidelineVersion<true>>[0]
    >({
      async queryFn(options) {
        try {
          const { data } = await importStyleGuidelineVersion(options)
          return { data }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["StyleGuidelines"],
    }),
    previewStyleGuidelineImport: build.mutation<
      StyleImportPreview,
      Parameters<typeof previewStyleGuidelineImport<true>>[0]
    >({
      async queryFn(options) {
        try {
          const { data } = await previewStyleGuidelineImport(options)
          return { data }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
    }),
    styleGuidelines: build.query<StyleGuidelineSummary[], void>({
      queryFn: (_arg, { signal }) =>
        runQuery(async () => (await listStyleGuidelines({ cache: "no-store", signal, throwOnError: true })).data),
      providesTags: ["StyleGuidelines"],
      keepUnusedDataFor: 0,
    }),
    styleGuideline: build.query<StyleGuidelineDetails, string>({
      queryFn: (guidelineId, { signal }) =>
        runQuery(
          async () =>
            (
              await getStyleGuideline({
                path: { guidelineId },
                cache: "no-store",
                signal,
                throwOnError: true,
              })
            ).data,
        ),
      providesTags: ["StyleGuidelines"],
      keepUnusedDataFor: 0,
    }),
    styleGuidelineOptions: build.query<StyleGuidelineDetails[], void>({
      queryFn: (_arg, { signal }) =>
        runQuery(async () => {
          const options = { cache: "no-store", signal, throwOnError: true } as const
          const { data } = await listStyleGuidelines(options)
          return Promise.all(
            data.map(async ({ id }) => (await getStyleGuideline({ ...options, path: { guidelineId: id } })).data),
          )
        }),
      providesTags: ["StyleGuidelines"],
      keepUnusedDataFor: 0,
    }),
    styleVersion: build.query<VersionSnapshot, VersionPath>({
      queryFn: (path, { signal }) =>
        runQuery(async () => {
          const { data, response } = await getStyleGuidelineVersion({
            path,
            cache: "no-store",
            signal,
            throwOnError: true,
          })
          return { version: data, etag: response.headers.get("ETag") ?? "" }
        }),
      providesTags: (_data, _error, { versionId }) => [{ type: "StyleGuidelines", id: versionId }],
      keepUnusedDataFor: 0,
    }),
    setDefaultStyleVersion: build.mutation<unknown, Parameters<typeof setDefaultStyleVersion<true>>[0]>({
      queryFn: (options) => runQuery(() => setDefaultStyleVersion(options)),
      invalidatesTags: ["StyleGuidelines"],
    }),
  }),
})

export const {
  useCreateStyleGuidelineMutation: useRtkCreateStyleGuidelineMutation,
  useUpdateStyleGuidelineMutation: useRtkUpdateStyleGuidelineMutation,
  useDeleteStyleGuidelineMutation: useRtkDeleteStyleGuidelineMutation,
  useSetDefaultStyleGuidelineMutation: useRtkSetDefaultStyleGuidelineMutation,
  useCreateStyleGuidelineVersionMutation: useRtkCreateStyleGuidelineVersionMutation,
  useDeleteStyleGuidelineVersionMutation: useRtkDeleteStyleGuidelineVersionMutation,
  useUploadStyleGuidelineVersionSourceMutation: useRtkUploadStyleGuidelineVersionSourceMutation,
  useImportStyleGuidelineVersionMutation: useRtkImportStyleGuidelineVersionMutation,
  usePreviewStyleGuidelineImportMutation: useRtkPreviewStyleGuidelineImportMutation,
  useSetDefaultStyleVersionMutation: useRtkSetDefaultStyleVersionMutation,
} = styleGuidelinesApi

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
