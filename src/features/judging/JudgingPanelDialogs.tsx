import { t } from "@/i18n/messages"
import { EditDialog, inputBox, InputError, nameValue, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { CheckboxSelectionButtons } from "@/shared/forms/SelectionButtons"
import type { CompetitionStyleVersion, JudgingRound, JudgingWorkspace } from "@/types"

import { siteLabel } from "./JudgingDetails"
import {
  useCreateJudgingPanelMutation,
  useDeleteJudgingPanelMutation,
  useUpdateJudgingPanelDetailsMutation,
  useUpdateJudgingPanelMutation,
} from "./judgingPanelMutationsApi"
import { availablePanelJudges, judgeDisplayName } from "./judgingWorkspace"

type PanelDialogProps = {
  competitionId: string
  workspace: JudgingWorkspace
  versions: CompetitionStyleVersion[]
  close: () => void
  save: (action: () => Promise<unknown>, message: string) => Promise<void>
}

const panelSiteLabel = (
  workspace: JudgingWorkspace,
  panel: JudgingWorkspace["panels"][number],
  versions: CompetitionStyleVersion[],
) => {
  const site = workspace.sites.find((item) => item.id === panel.siteId)
  return site ? siteLabel(site, versions) : ""
}

export const CreateJudgingPanelDialog = ({ competitionId, workspace, versions, close, save }: PanelDialogProps) => {
  const mutation = useCreateJudgingPanelMutation()
  return (
    <EditDialog
      title={t("createJudgingPanel")}
      ready={workspace.judges.length >= 2}
      onClose={close}
      conflictMessage={t("judgingPanelNameTaken")}
      onSubmit={(form) => {
        const name = nameValue(form, "name")
        const judgeIds = form.getAll("judgeId").map(String)
        if (judgeIds.length < 2) {
          throw new InputError(t("judgingPanelNeedsTwoJudges"))
        }
        const siteId = textValue(form, "siteId") || undefined
        return save(
          () => mutation.mutateAsync({ path: { competitionId }, body: { siteId, name, judgeIds }, throwOnError: true }),
          t("judgingPanelCreated"),
        )
      }}
    >
      <label>
        <FieldLabel required>{t("judgingPanelName")}</FieldLabel>
        <input name="name" maxLength={160} required />
      </label>
      {workspace.sites.length > 0 && (
        <label>
          <FieldLabel required>{t("judgingSite")}</FieldLabel>
          <select name="siteId" className={inputBox} required defaultValue={workspace.sites[0].id}>
            {workspace.sites.map((site) => (
              <option key={site.id} value={site.id}>
                {siteLabel(site, versions)}
              </option>
            ))}
          </select>
        </label>
      )}
      {!workspace.sites.length && <p>{t("judgingSiteCreatedWithPanel")}</p>}
      <fieldset className="grid gap-2 rounded-lg border border-line-subtle p-3">
        <legend className="px-1 font-semibold">{t("judgingPanelMembers")}</legend>
        <p>{t("judgingPanelNeedsTwoJudges")}</p>
        {!!workspace.judges.length && <CheckboxSelectionButtons name="judgeId" />}
        {workspace.judges.map((judge) => (
          <label key={judge.id} className="flex items-center gap-2">
            <input type="checkbox" name="judgeId" value={judge.id} className="size-4! min-h-0! shrink-0 p-0!" />
            {judgeDisplayName(judge)}
          </label>
        ))}
      </fieldset>
    </EditDialog>
  )
}

export const EditJudgingPanelDialog = ({
  competitionId,
  workspace,
  versions,
  close,
  save,
  panel,
}: PanelDialogProps & { panel: JudgingWorkspace["panels"][number] }) => {
  const mutation = useUpdateJudgingPanelDetailsMutation()
  const panelLocation = panel.siteId ? panelSiteLabel(workspace, panel, versions) : t("noJudgingSite")
  return (
    <EditDialog
      title={t("editJudgingPanel")}
      ready={workspace.judges.length >= 2}
      onClose={close}
      conflictMessage={t("judgingPanelNameTaken")}
      onSubmit={(form) => {
        const name = nameValue(form, "name")
        const judgeIds = form.getAll("judgeId").map(String)
        if (judgeIds.length < 2) throw new InputError(t("judgingPanelNeedsTwoJudges"))
        return save(
          () =>
            mutation.mutateAsync({
              path: { competitionId, panelId: panel.id },
              body: { siteId: textValue(form, "siteId") || undefined, name, judgeIds },
              throwOnError: true,
            }),
          t("judgingPanelUpdated"),
        )
      }}
    >
      <label>
        <FieldLabel required>{t("judgingPanelName")}</FieldLabel>
        <input name="name" defaultValue={panel.name} maxLength={160} required />
      </label>
      {workspace.sites.length > 0 ? (
        <label>
          <FieldLabel required>{t("judgingSite")}</FieldLabel>
          <select name="siteId" className={inputBox} required defaultValue={panel.siteId ?? workspace.sites[0].id}>
            {workspace.sites.map((site) => (
              <option key={site.id} value={site.id}>
                {siteLabel(site, versions)}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>
          {t("judgingSite")}: {panelLocation}
        </p>
      )}
      <fieldset className="grid gap-2 rounded-lg border border-line-subtle p-3">
        <legend className="px-1 font-semibold">{t("judgingPanelMembers")}</legend>
        {!!workspace.judges.length && <CheckboxSelectionButtons name="judgeId" />}
        {workspace.judges.map((judge) => (
          <label key={judge.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              name="judgeId"
              value={judge.id}
              defaultChecked={panel.judgeIds.includes(judge.id)}
              className="size-4! min-h-0! shrink-0 p-0!"
            />
            {judgeDisplayName(judge)}
          </label>
        ))}
      </fieldset>
    </EditDialog>
  )
}

export const DeleteJudgingPanelDialog = ({
  competitionId,
  close,
  save,
  panel,
}: PanelDialogProps & { panel: JudgingWorkspace["panels"][number] }) => {
  const mutation = useDeleteJudgingPanelMutation()
  return (
    <EditDialog
      title={t("deleteJudgingPanel")}
      submitLabel={t("deleteJudgingPanel")}
      destructive
      onClose={close}
      onSubmit={() =>
        save(
          () => mutation.mutateAsync({ path: { competitionId, panelId: panel.id }, throwOnError: true }),
          t("judgingPanelDeleted"),
        )
      }
    >
      <p>{t("deleteJudgingPanelConfirmation", { panel: panel.name })}</p>
    </EditDialog>
  )
}

export const AssignJudgingPanelDialog = ({
  competitionId,
  workspace,
  close,
  save,
  selectedRound,
}: PanelDialogProps & { selectedRound: JudgingRound }) => {
  const mutation = useUpdateJudgingPanelMutation()
  const round = workspace.rounds.find((item) => item.id === selectedRound.id)
  const eligible = new Set(
    round && !round.closed ? availablePanelJudges(workspace, round).map((judge) => judge.id) : [],
  )
  const choices = workspace.panels.filter(
    (panel) => (!panel.siteId || panel.siteId === round?.siteId) && panel.judgeIds.every((id) => eligible.has(id)),
  )
  const selectedPanelId = choices.some((panel) => panel.id === round?.panelId) ? (round?.panelId ?? "") : ""
  const emptyChoiceMessage = workspace.panels.length ? "noEligibleJudgingPanels" : "createJudgingPanelFirst"
  return (
    <EditDialog
      title={t(round?.panelJudgeIds?.length ? "changeJudgingPanel" : "assignJudgingPanel")}
      ready={choices.length > 0}
      onClose={close}
      conflictMessage={t("judgingPanelConflict")}
      onSubmit={(form) =>
        save(
          () =>
            mutation.mutateAsync({
              path: { competitionId, roundId: selectedRound.id },
              body: { panelId: textValue(form, "panelId") },
              throwOnError: true,
            }),
          t("judgingPanelSaved"),
        )
      }
    >
      <p>{selectedRound.name}</p>
      {choices.length ? (
        <label>
          <FieldLabel required>{t("judgingPanel")}</FieldLabel>{" "}
          <select name="panelId" className={inputBox} required defaultValue={selectedPanelId}>
            <option value="" disabled>
              {t("selectJudgingPanel")}
            </option>
            {choices.map((panel) => (
              <option key={panel.id} value={panel.id}>
                {panel.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>{t(emptyChoiceMessage)}</p>
      )}
    </EditDialog>
  )
}
