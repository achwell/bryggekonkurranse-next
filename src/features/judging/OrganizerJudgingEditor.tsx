import { t } from "@/i18n/messages"
import { EditDialog } from "@/shared/forms/EditDialog"

import {
  AssignJudgingPanelDialog,
  CreateJudgingPanelDialog,
  DeleteJudgingPanelDialog,
  EditJudgingPanelDialog,
} from "./JudgingPanelDialogs"
import {
  useCloseJudgingRoundMutation,
  useCreateJudgingRoundMutation,
  useDeleteJudgingRoundMutation,
} from "./judgingRoundMutationsApi"
import { JudgingSiteEditorDialog } from "./JudgingSiteEditorDialog"
import type { OrganizerEditorProps } from "./OrganizerJudgingEditorTypes"
import { OrganizerJudgingEntryDialogs } from "./OrganizerJudgingEntryDialogs"
import { RoundEditor } from "./RoundEditor"

export const OrganizerJudgingEditor = ({
  editor,
  workspace,
  competitionId,
  competition,
  versions,
  close,
  save,
}: OrganizerEditorProps) => {
  const createRoundMutation = useCreateJudgingRoundMutation()
  const closeRoundMutation = useCloseJudgingRoundMutation()
  const deleteRoundMutation = useDeleteJudgingRoundMutation()
  const path = { competitionId }
  switch (editor.kind) {
    case "site":
      return (
        <JudgingSiteEditorDialog
          competitionId={competitionId}
          site={editor.site}
          workspace={workspace}
          close={close}
          save={save}
        />
      )
    case "round":
      return (
        <RoundEditor
          workspace={workspace}
          versions={versions}
          competition={competition}
          onClose={close}
          onSave={(body) =>
            save(() => createRoundMutation.mutateAsync({ path, body, throwOnError: true }), t("roundCreated"))
          }
        />
      )
    case "disqualify":
    case "reinstate":
    case "remove":
      return <OrganizerJudgingEntryDialogs competitionId={competitionId} editor={editor} close={close} save={save} />
    case "close":
      return (
        <EditDialog
          title={t("closeRound")}
          submitLabel={t("closeRound")}
          onClose={close}
          conflictMessage={t(
            !editor.round.panelManaged ? "everyEntryMustHaveAScoreAndAllAssignments" : "judgingPanelReviewsRequired",
          )}
          onSubmit={() =>
            save(
              () => closeRoundMutation.mutateAsync({ path: { ...path, roundId: editor.round.id }, throwOnError: true }),
              t("roundClosed"),
              { ranking: true },
            )
          }
        >
          <p>
            {t("close")} <strong>{editor.round.name}</strong>
            {t("closeRoundConfirmationSuffix")}
          </p>
        </EditDialog>
      )
    case "deleteRound":
      return (
        <EditDialog
          title={t("deleteRound")}
          submitLabel={t("deleteRound")}
          destructive
          onClose={close}
          conflictMessage={t("onlyOpenRoundsWithoutRecordedScoresCanBeDeleted")}
          onSubmit={() =>
            save(
              () =>
                deleteRoundMutation.mutateAsync({ path: { ...path, roundId: editor.round.id }, throwOnError: true }),
              t("roundDeleted"),
            )
          }
        >
          <p>
            {t("delete")} <strong>{editor.round.name}</strong> {t("andRemoveTheJudgeAssignmentsInThisRound")}
          </p>
        </EditDialog>
      )
    case "createPanel":
      return (
        <CreateJudgingPanelDialog
          competitionId={competitionId}
          workspace={workspace}
          versions={versions}
          close={close}
          save={save}
        />
      )
    case "editPanel":
      return (
        <EditJudgingPanelDialog
          competitionId={competitionId}
          workspace={workspace}
          versions={versions}
          panel={editor.panel}
          close={close}
          save={save}
        />
      )
    case "deletePanel":
      return (
        <DeleteJudgingPanelDialog
          competitionId={competitionId}
          workspace={workspace}
          versions={versions}
          panel={editor.panel}
          close={close}
          save={save}
        />
      )
    case "panel":
      return (
        <AssignJudgingPanelDialog
          competitionId={competitionId}
          workspace={workspace}
          versions={versions}
          selectedRound={editor.round}
          close={close}
          save={save}
        />
      )
  }
}
