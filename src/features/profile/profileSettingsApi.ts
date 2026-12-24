import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { choosePicture, updateProfile, uploadPicture } from "@/api/client"
import { authApi, profileQueryKey, queryError } from "@/features/auth/sessionApi"

type UpdateProfileOptions = Parameters<typeof updateProfile<true>>[0]
type UploadPictureOptions = Parameters<typeof uploadPicture<true>>[0]
type ChoosePictureOptions = Parameters<typeof choosePicture<true>>[0]

export const profileSettingsApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    updateProfile: build.mutation<unknown, UpdateProfileOptions>({
      async queryFn(options, { signal }): Promise<{ data: unknown } | { error: FetchBaseQueryError }> {
        try {
          return { data: await updateProfile({ ...options, signal }) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Session"],
    }),
    uploadProfilePicture: build.mutation<unknown, UploadPictureOptions>({
      async queryFn(options, { signal }): Promise<{ data: unknown } | { error: FetchBaseQueryError }> {
        try {
          return { data: await uploadPicture({ ...options, signal }) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Session"],
    }),
    chooseProfilePicture: build.mutation<unknown, ChoosePictureOptions>({
      async queryFn(options, { signal }): Promise<{ data: unknown } | { error: FetchBaseQueryError }> {
        try {
          return { data: await choosePicture({ ...options, signal }) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
      invalidatesTags: ["Session"],
    }),
  }),
})

export const {
  useUpdateProfileMutation: useRtkUpdateProfileMutation,
  useUploadProfilePictureMutation: useRtkUploadProfilePictureMutation,
  useChooseProfilePictureMutation: useRtkChooseProfilePictureMutation,
} = profileSettingsApi

export const useUpdateProfileMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof updateProfile<true>>>, Error, UpdateProfileOptions>({
    mutationFn: (options) => updateProfile(options),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}

export const useUploadProfilePictureMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof uploadPicture<true>>>, Error, UploadPictureOptions>({
    mutationFn: (options) => uploadPicture(options),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}

export const useChooseProfilePictureMutation = () => {
  const queryClient = useQueryClient()
  return useMutation<Awaited<ReturnType<typeof choosePicture<true>>>, Error, ChoosePictureOptions>({
    mutationFn: (options) => choosePicture(options),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}
