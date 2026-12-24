import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { invalidateRanking } from "@/features/results/resultsApi"
import { t } from "@/i18n/messages"
import { useNavigate } from "@/shared/nextRouterHooks"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"
import type { CompetitionDetails, CompetitionWrite } from "@/types"

import {
  useCreateCompetitionMutation,
  useDeleteCompetitionMutation,
  useUpdateCompetitionMutation,
  useUpdateCompetitionOrganizersMutation,
} from "./competitionMutationsApi"
import { competitionLink } from "./CompetitionTable"
import { useCompetitionsList } from "./useCompetitionsList"

export const useCompetitionMutations = (refreshSession: () => Promise<void>, onNotice: (notice: string) => void) => {
  const dispatch = useDispatch()
  const createMutation = useCreateCompetitionMutation()
  const updateMutation = useUpdateCompetitionMutation()
  const organizersMutation = useUpdateCompetitionOrganizersMutation()
  const deleteMutation = useDeleteCompetitionMutation()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const { refetch } = useCompetitionsList()

  const run = async (action: () => Promise<void>) => {
    try {
      await action()
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (failure instanceof ApiRequestError && failure.status === 404) void refetch()
      throw failure
    }
  }

  const create = (body: CompetitionWrite) =>
    run(async () => {
      const { data } = await createMutation.mutateAsync({ body, throwOnError: true })
      void navigate(competitionLink(data.id, search), { preventScrollReset: true })
      onNotice(t("competitionCreated"))
    })

  const update = (competition: CompetitionDetails, body: CompetitionWrite) =>
    run(async () => {
      await updateMutation.mutateAsync({ path: { id: competition.id }, body, throwOnError: true })
      dispatch(invalidateRanking(competition.id))
      onNotice(t("competitionUpdated"))
    })

  const updateOrganizers = (competitionId: string, organizerIds: string[]) =>
    run(async () => {
      await organizersMutation.mutateAsync({ path: { id: competitionId }, body: { organizerIds }, throwOnError: true })
      onNotice(t("organizersUpdated"))
    })

  const remove = (competition: CompetitionDetails) =>
    run(async () => {
      await deleteMutation.mutateAsync({ path: { id: competition.id }, throwOnError: true })
      void navigate(competitionLink(null, search), { preventScrollReset: true })
      onNotice(t("competitionDeleted"))
    })

  return { create, update, updateOrganizers, remove }
}
