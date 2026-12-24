import { t } from "@/i18n/messages"
import { EditDialog, nameValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { CheckboxSelectionButtons } from "@/shared/forms/SelectionButtons"
import type { JudgingSite, JudgingWorkspace } from "@/types"

import { useUpdateJudgingSiteMutation } from "./judgingSiteMutationsApi"
import { judgeDisplayName } from "./judgingWorkspace"
import type { OrganizerEditorSave } from "./OrganizerJudgingEditorTypes"

type JudgingSiteEditorDialogProps = {
  competitionId: string
  site: JudgingSite
  workspace: JudgingWorkspace
  close: () => void
  save: OrganizerEditorSave
}

export const JudgingSiteEditorDialog = ({
  competitionId,
  site,
  workspace,
  close,
  save,
}: JudgingSiteEditorDialogProps) => {
  const mutation = useUpdateJudgingSiteMutation()
  return (
    <EditDialog
      title={t("editJudgingSite")}
      onClose={close}
      conflictMessage={t("aJudgeStillHasAnAssignmentInAnOpen")}
      onSubmit={(form) =>
        save(
          () =>
            mutation.mutateAsync({
              path: { competitionId, siteId: site.id },
              body: { name: nameValue(form, "name"), judgeIds: form.getAll("judgeId").map(String) },
              throwOnError: true,
            }),
          t("judgingSiteUpdated"),
        )
      }
    >
      <label>
        <FieldLabel required>{t("judgingSiteName")}</FieldLabel>{" "}
        <input name="name" defaultValue={site.name} maxLength={160} required />
      </label>
      <fieldset className="grid gap-2 rounded-lg border border-line-subtle p-3">
        <legend className="px-1 font-semibold">{t("judgesAtThisSite")}</legend>
        {!!workspace.judges.length && <CheckboxSelectionButtons name="judgeId" />}
        {workspace.judges.map((judge) => (
          <label key={judge.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              name="judgeId"
              value={judge.id}
              defaultChecked={site.judgeIds.includes(judge.id)}
              className="size-4! min-h-0! shrink-0 p-0!"
            />
            {judgeDisplayName(judge)}
          </label>
        ))}
        {workspace.judges.length === 0 && <p>{t("noUsersHaveTheJudgeRole")}</p>}
      </fieldset>
    </EditDialog>
  )
}
