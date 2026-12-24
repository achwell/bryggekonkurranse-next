import { useMutation, useQueryClient } from "@tanstack/react-query"

import { choosePicture, updateProfile, uploadPicture } from "@/api/client"
import { profileQueryKey } from "@/features/auth/sessionApi"

type UpdateProfileOptions = Parameters<typeof updateProfile<true>>[0]
type UploadPictureOptions = Parameters<typeof uploadPicture<true>>[0]
type ChoosePictureOptions = Parameters<typeof choosePicture<true>>[0]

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
