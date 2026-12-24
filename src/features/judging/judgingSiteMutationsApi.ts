import { useMutation } from "@tanstack/react-query"

import { updateJudgingSite } from "@/api/client"

type UpdateJudgingSiteOptions = Parameters<typeof updateJudgingSite<true>>[0]

export const useUpdateJudgingSiteMutation = () =>
  useMutation<Awaited<ReturnType<typeof updateJudgingSite<true>>>, Error, UpdateJudgingSiteOptions>({
    mutationFn: (options) => updateJudgingSite(options),
  })
