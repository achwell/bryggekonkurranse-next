import { useState } from "react"

import { t } from "@/i18n/messages"
import { primaryButton } from "@/shared/buttonStyles"
import { osloDateInputValue } from "@/shared/formatDate"
import { EditDialog } from "@/shared/forms/EditDialog"
import type { CompetitionDetails, CompetitionWrite, Profile } from "@/types"

import { CompetitionDetailView } from "./CompetitionDetailView"
import { CompetitionEditor } from "./CompetitionEditor"
import { CompetitionOrganizersEditor } from "./CompetitionOrganizersEditor"
import { useCompetitionAccess } from "./useCompetitionAccess"
import { useCompetitionMutations } from "./useCompetitionMutations"
import type { CompetitionPageView } from "./useCompetitionPage"
import { useCompetitionsList } from "./useCompetitionsList"

export type CompetitionWorkspaceEditorSelection =
  | { kind: "create" }
  | { kind: "edit" | "delete" | "organizers"; competition: CompetitionDetails }

export type CompetitionWorkspaceContext = {
  view: CompetitionPageView
  ownEntryIds?: string[]
  onBack: () => void
  profile: Profile
  refreshSession: () => Promise<void>
}

type Props = {
  context: CompetitionWorkspaceContext
  onNotice: (notice: string) => void
}

export const CompetitionWorkspace = ({ context, onNotice }: Props) => {
  const { view, profile, refreshSession } = context
  const selected = view.kind === "detail" ? view.competition : undefined
  const [today, setToday] = useState("")
  const [editor, setEditor] = useState<CompetitionWorkspaceEditorSelection>()
  const { competitions = [] } = useCompetitionsList(editor?.kind === "create")
  const { canCreate, canManage, canManageOrganizers } = useCompetitionAccess(profile)
  const mutations = useCompetitionMutations(refreshSession, onNotice)
  const close = () => setEditor(undefined)
  const createCompetition = () => {
    setToday(osloDateInputValue(new Date()))
    setEditor({ kind: "create" })
  }
  let canEdit = false
  if (editor?.kind === "create") canEdit = canCreate && view.kind === "list"
  else if (editor?.kind === "organizers") canEdit = canManageOrganizers(editor.competition)
  else if (editor) canEdit = canManage(editor.competition)
  const active = canEdit ? editor : undefined

  return (
    <>
      {selected && (
        <CompetitionDetailView
          key={selected.id}
          context={{
            ...context,
            selected,
            onEdit: setEditor,
            onStatusChange: (status) =>
              mutations.update(selected, {
                name: selected.name,
                organizationId: selected.organizationId,
                openToAllBrewers: selected.openToAllBrewers,
                eventDate: selected.eventDate,
                description: selected.description,
                styleVersionIds: selected.styleVersions.map(({ versionId }) => versionId),
                styleCategorySelections: selected.styleVersions
                  .filter(({ categoryNumbers }) => categoryNumbers.length > 0)
                  .map(({ versionId, categoryNumbers }) => ({ versionId, categoryNumbers })),
                judgingStages: selected.judgingStages,
                preliminaryAdvances: selected.preliminaryAdvances,
                categoryFinalAdvances: selected.categoryFinalAdvances,
                registrationDeadline: selected.registrationDeadline,
                shareCategoryReviews: selected.shareCategoryReviews,
                showJudgeNames: selected.showJudgeNames,
                status,
              } satisfies CompetitionWrite),
          }}
        />
      )}
      {canCreate && view.kind === "list" && (
        <button type="button" className={`${primaryButton} mb-4 block`} onClick={createCompetition}>
          {t("createCompetition")}
        </button>
      )}
      {active?.kind === "create" && (
        <CompetitionEditor
          copySources={competitions.filter(
            (competition) =>
              (competition.status === "ARCHIVED" ||
                competition.status === "COMPLETED" ||
                (!!competition.eventDate && competition.eventDate < today)) &&
              canManage(competition),
          )}
          onClose={close}
          onSave={mutations.create}
        />
      )}
      {active?.kind === "edit" && (
        <CompetitionEditor
          competition={active.competition}
          onClose={close}
          onSave={(body) => mutations.update(active.competition, body)}
        />
      )}
      {active?.kind === "organizers" && (
        <CompetitionOrganizersEditor
          competitionId={active.competition.id}
          onClose={close}
          onSave={(organizerIds) => mutations.updateOrganizers(active.competition.id, organizerIds)}
        />
      )}
      {active?.kind === "delete" && (
        <EditDialog
          title={t("deleteCompetition")}
          submitLabel={t("deleteCompetition")}
          conflictMessage={t("theCompetitionCannotBeDeletedBecauseItHasEntries")}
          destructive
          onClose={close}
          onSubmit={() => mutations.remove(active.competition)}
        >
          <p>
            {t("delete")} <strong>{active.competition.name}</strong>?
          </p>
        </EditDialog>
      )}
    </>
  )
}
