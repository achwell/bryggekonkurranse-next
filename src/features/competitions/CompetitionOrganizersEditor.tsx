import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { EditDialog } from "@/shared/forms/EditDialog"
import { CheckboxSelectionButtons } from "@/shared/forms/SelectionButtons"

import { useCompetitionOrganizersQuery } from "./competitionsApi"

export const CompetitionOrganizersEditor = ({
  competitionId,
  onClose,
  onSave,
}: {
  competitionId: string
  onClose: () => void
  onSave: (organizerIds: string[]) => Promise<void>
}) => {
  const query = useCompetitionOrganizersQuery(competitionId)
  const data = query.data
  return (
    <EditDialog
      title={t("manageOrganizers")}
      ready={!!query.data && !query.isFetching && !query.isError}
      onClose={onClose}
      onSubmit={(form) => onSave(form.getAll("organizerId").map(String))}
    >
      <p>{t("organizerAccessExplanation")}</p>
      {query.isLoading && <output>{t("loadingOrganizers")}</output>}
      {query.isError && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="error" role="alert">
            {t("couldNotLoadOrganizers")}
          </p>
          <button type="button" className={secondaryButton} onClick={() => void query.refetch()}>
            {t("tryAgain")}
          </button>
        </div>
      )}
      {data?.candidates.length === 0 && <p>{t("noOrganizersAvailable")}</p>}
      {!!data?.candidates.length && <CheckboxSelectionButtons name="organizerId" />}
      {data?.candidates.map((candidate) => (
        <label key={candidate.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            name="organizerId"
            value={candidate.id}
            defaultChecked={data.selectedIds.includes(candidate.id)}
            className="size-4! min-h-0! shrink-0 p-0!"
          />
          {candidate.name}
          {!candidate.active && ` (${t("organizerRoleMissing")})`}
        </label>
      ))}
    </EditDialog>
  )
}
