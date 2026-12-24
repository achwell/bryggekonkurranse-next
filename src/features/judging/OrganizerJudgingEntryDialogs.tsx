import { t } from "@/i18n/messages"
import { EditDialog, inputBox, InputError, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { JudgingEntry, OrganizerAssignment } from "@/types"

import { sampleCode } from "./JudgingDetails"
import { judgeDisplayName } from "./judgingWorkspace"
import {
  useDisqualifyEntryMutation,
  useRemoveJudgeAssignmentMutation,
  useReinstateEntryMutation,
} from "./organizerEntryMutationsApi"
import type { OrganizerEditorSave, OrganizerEditorState } from "./OrganizerJudgingEditorTypes"

type EntryEditorState = Extract<OrganizerEditorState, { kind: "disqualify" | "reinstate" | "remove" }>

type OrganizerJudgingEntryDialogsProps = {
  competitionId: string
  editor: EntryEditorState
  close: () => void
  save: OrganizerEditorSave
}

const DisqualifyEntryDialog = ({
  competitionId,
  entry,
  close,
  save,
}: {
  competitionId: string
  entry: JudgingEntry
  close: () => void
  save: OrganizerEditorSave
}) => {
  const mutation = useDisqualifyEntryMutation()
  return (
    <EditDialog
      title={t("disqualifyEntry")}
      submitLabel={t("disqualifyEntry")}
      destructive
      onClose={close}
      conflictMessage={t("disqualificationLocked")}
      onSubmit={(form) => {
        const comment = textValue(form, "comment")
        if (!comment) throw new InputError(t("disqualificationCommentRequired"))
        return save(
          () =>
            mutation.mutateAsync({ path: { competitionId, entryId: entry.id }, body: { comment }, throwOnError: true }),
          t("entryDisqualified"),
          { entries: true, ranking: true },
        )
      }}
    >
      <p>
        {entry.name} · {sampleCode(entry.id)}
      </p>
      <label>
        <FieldLabel required>{t("disqualificationComment")}</FieldLabel>
        <textarea
          name="comment"
          className={inputBox}
          maxLength={8000}
          required
          defaultValue={entry.disqualificationComment ?? ""}
        />
      </label>
    </EditDialog>
  )
}

const ReinstateEntryDialog = ({
  competitionId,
  entry,
  close,
  save,
}: {
  competitionId: string
  entry: JudgingEntry
  close: () => void
  save: OrganizerEditorSave
}) => {
  const mutation = useReinstateEntryMutation()
  return (
    <EditDialog
      title={t("reinstateEntry")}
      submitLabel={t("reinstateEntry")}
      onClose={close}
      conflictMessage={t("disqualificationLocked")}
      onSubmit={() =>
        save(
          () => mutation.mutateAsync({ path: { competitionId, entryId: entry.id }, throwOnError: true }),
          t("entryReinstated"),
          { entries: true, ranking: true },
        )
      }
    >
      <p>{t("reinstateEntryConfirmation", { entry: entry.name })}</p>
    </EditDialog>
  )
}

const RemoveJudgeAssignmentDialog = ({
  competitionId,
  entry,
  assignment,
  close,
  save,
}: {
  competitionId: string
  entry: JudgingEntry
  assignment: OrganizerAssignment
  close: () => void
  save: OrganizerEditorSave
}) => {
  const mutation = useRemoveJudgeAssignmentMutation()
  return (
    <EditDialog
      title={t("removeAssignment")}
      submitLabel={t("removeAssignment")}
      destructive
      onClose={close}
      conflictMessage={t("anAssignmentCannotBeRemovedFromAClosedRound")}
      onSubmit={() =>
        save(
          () => mutation.mutateAsync({ path: { competitionId, assignmentId: assignment.id }, throwOnError: true }),
          t("assignmentRemoved"),
        )
      }
    >
      <p>
        {t("removeTheAssignmentFor")} <strong>{judgeDisplayName(assignment.judge)}</strong> {t("for")}{" "}
        <strong>{entry.name}</strong>?
      </p>
      {assignment.review && <p>{t("thisJudgeSScoresAndFeedbackWillAlsoBe")}</p>}
    </EditDialog>
  )
}

export const OrganizerJudgingEntryDialogs = ({
  competitionId,
  editor,
  close,
  save,
}: OrganizerJudgingEntryDialogsProps) => {
  switch (editor.kind) {
    case "disqualify":
      return <DisqualifyEntryDialog competitionId={competitionId} entry={editor.entry} close={close} save={save} />
    case "reinstate":
      return <ReinstateEntryDialog competitionId={competitionId} entry={editor.entry} close={close} save={save} />
    case "remove":
      return (
        <RemoveJudgeAssignmentDialog
          competitionId={competitionId}
          entry={editor.entry}
          assignment={editor.assignment}
          close={close}
          save={save}
        />
      )
  }
}
