import { useState } from "react"

import { useStyleGuidelineOptionsQuery } from "@/features/style-guidelines/styleGuidelinesApi"
import { t } from "@/i18n/messages"
import { DateInput } from "@/shared/forms/DateInput"
import { EditDialog, inputBox, InputError, nameValue, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { CompetitionDetails, CompetitionWrite, JudgingStage, StyleGuidelineDetails } from "@/types"

import { CompetitionGuidelineFields, preferredVersionId } from "./CompetitionGuidelineFields"
import { CompetitionJudgingStagesFieldset, competitionStages } from "./CompetitionJudgingStagesFieldset"

const dateInNextYear = (value?: string | null) => {
  if (!value) return ""
  const [year, month, day] = value.split("-").map(Number)
  const nextYear = year + 1
  const nextDay = month === 2 && day === 29 ? 28 : day
  return `${String(nextYear).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`
}

type CompetitionEditorProps = {
  competition?: CompetitionDetails
  copySources?: CompetitionDetails[]
  onSave: (body: CompetitionWrite) => Promise<void>
  onClose: () => void
}

export const CompetitionEditor = ({ competition, copySources = [], onSave, onClose }: CompetitionEditorProps) => {
  const options = useStyleGuidelineOptionsQuery()
  const [versionOverrides, setVersionOverrides] = useState<Record<string, string>>({})
  const [copyFromCompetitionId, setCopyFromCompetitionId] = useState("")
  const [description, setDescription] = useState(competition?.description ?? "")
  const [showJudgeNames, setShowJudgeNames] = useState(competition?.showJudgeNames ?? false)
  const [shareCategoryReviews, setShareCategoryReviews] = useState(competition?.shareCategoryReviews ?? false)
  const [eventDate, setEventDate] = useState(competition?.eventDate ?? "")
  const [registrationDeadline, setRegistrationDeadline] = useState(competition?.registrationDeadline ?? "")
  const copySource = copySources.find(({ id }) => id === copyFromCompetitionId)
  const template = competition ?? copySource
  const [preliminaryAdvances, setPreliminaryAdvances] = useState(template?.preliminaryAdvances ?? 1)
  const [categoryFinalAdvances, setCategoryFinalAdvances] = useState(template?.categoryFinalAdvances ?? 1)
  const coreFieldsEditable = !competition || competition.status === "PLANNING"
  const judgingSettingsEditable =
    !competition || competition.status === "PLANNING" || competition.status === "REGISTRATION"
  const selectedVersionId = (guideline: StyleGuidelineDetails) => {
    const override = versionOverrides[guideline.id]
    if (override != null) return override
    if (template) return template.styleVersions.find((version) => version.guidelineId === guideline.id)?.versionId ?? ""
    if (guideline.isDefault) return preferredVersionId(guideline)
    return ""
  }

  const [selectedStages, setSelectedStages] = useState<JudgingStage[]>(template?.judgingStages ?? competitionStages)

  return (
    <EditDialog
      title={competition ? t("editCompetition") : t("createCompetition")}
      conflictMessage={t("competitionEditConflict")}
      ready={!!options.data && !options.isFetching && !options.isError}
      onClose={onClose}
      onSubmit={(form) => {
        const styleVersionIds = coreFieldsEditable
          ? (options.data ?? []).map(({ id }) => textValue(form, id)).filter(Boolean)
          : (template?.styleVersions.map(({ versionId }) => versionId) ?? [])
        let styleCategorySelections
        if (coreFieldsEditable) {
          styleCategorySelections = styleVersionIds.flatMap((versionId) => {
            const name = `category-${versionId}`
            const count = form.get(`count-${name}`)
            if (count == null) throw new InputError(t("waitForCompetitionCategories"))
            const categoryNumbers = form.getAll(name).map(Number)
            if (Number(count) > 0 && !categoryNumbers.length)
              throw new InputError(t("selectAtLeastOneCompetitionCategory"))
            return categoryNumbers.length < Number(count) ? [{ versionId, categoryNumbers }] : []
          })
        } else {
          styleCategorySelections = (template?.styleVersions ?? []).flatMap(({ versionId, categoryNumbers }) => {
            if (!categoryNumbers.length) return []
            return [{ versionId, categoryNumbers }]
          })
        }
        if (!selectedStages.length) throw new InputError(t("selectAtLeastOneStage"))
        return onSave({
          name: coreFieldsEditable ? nameValue(form, "name") : (competition?.name ?? nameValue(form, "name")),
          organizationId: competition?.organizationId ?? localStorage.getItem("selectedOrganizationId") ?? undefined,
          openToAllBrewers: competition?.openToAllBrewers ?? false,
          eventDate: coreFieldsEditable ? textValue(form, "eventDate") || null : (competition?.eventDate ?? null),
          registrationDeadline: coreFieldsEditable
            ? textValue(form, "registrationDeadline") || null
            : (competition?.registrationDeadline ?? null),
          shareCategoryReviews: judgingSettingsEditable
            ? form.has("shareCategoryReviews")
            : (competition?.shareCategoryReviews ?? false),
          showJudgeNames: judgingSettingsEditable ? form.has("showJudgeNames") : (competition?.showJudgeNames ?? false),
          description: coreFieldsEditable ? textValue(form, "description") || null : (competition?.description ?? null),
          styleVersionIds,
          styleCategorySelections,
          judgingStages: judgingSettingsEditable ? selectedStages : (competition?.judgingStages ?? selectedStages),
          preliminaryAdvances: judgingSettingsEditable
            ? Number(textValue(form, "preliminaryAdvances") || preliminaryAdvances)
            : (competition?.preliminaryAdvances ?? 1),
          categoryFinalAdvances: judgingSettingsEditable
            ? Number(textValue(form, "categoryFinalAdvances") || categoryFinalAdvances)
            : (competition?.categoryFinalAdvances ?? 1),
          status: competition?.status ?? "PLANNING",
          ...(copyFromCompetitionId ? { copyFromCompetitionId } : {}),
        })
      }}
    >
      {!competition && (
        <label>
          {t("copyPreviousCompetition")}{" "}
          <select
            className={inputBox}
            name="copyFromCompetitionId"
            value={copyFromCompetitionId}
            onChange={(event) => {
              const source = copySources.find(({ id }) => id === event.target.value)
              setCopyFromCompetitionId(event.target.value)
              setDescription(source?.description ?? "")
              setShowJudgeNames(source?.showJudgeNames ?? false)
              setShareCategoryReviews(source?.shareCategoryReviews ?? false)
              setEventDate(dateInNextYear(source?.eventDate))
              setRegistrationDeadline(dateInNextYear(source?.registrationDeadline))
              setSelectedStages(source?.judgingStages ?? competitionStages)
              setPreliminaryAdvances(source?.preliminaryAdvances ?? 1)
              setCategoryFinalAdvances(source?.categoryFinalAdvances ?? 1)
              if (options.data) {
                setVersionOverrides(
                  Object.fromEntries(
                    options.data.map(({ id }) => [
                      id,
                      source?.styleVersions.find((version) => version.guidelineId === id)?.versionId ?? "",
                    ]),
                  ),
                )
              }
            }}
          >
            <option value="">{t("doNotCopyCompetition")}</option>
            {copySources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        <FieldLabel required>{t("competitionName")}</FieldLabel>{" "}
        <input name="name" maxLength={160} required defaultValue={competition?.name} disabled={!coreFieldsEditable} />
      </label>
      <CompetitionJudgingStagesFieldset
        disabled={!judgingSettingsEditable}
        selectedStages={selectedStages}
        onChange={setSelectedStages}
        preliminaryAdvances={preliminaryAdvances}
        categoryFinalAdvances={categoryFinalAdvances}
        onPreliminaryAdvancesChange={setPreliminaryAdvances}
        onCategoryFinalAdvancesChange={setCategoryFinalAdvances}
      />
      <DateInput
        label={t("date")}
        name="eventDate"
        defaultValue={eventDate}
        resetKey={copyFromCompetitionId}
        disabled={!coreFieldsEditable}
      />
      <DateInput
        label={t("registrationDeadline")}
        name="registrationDeadline"
        defaultValue={registrationDeadline}
        resetKey={copyFromCompetitionId}
        disabled={!coreFieldsEditable}
      />
      <label>
        <input
          type="checkbox"
          name="showJudgeNames"
          checked={showJudgeNames}
          onChange={(event) => setShowJudgeNames(event.target.checked)}
          disabled={!judgingSettingsEditable}
        />
        {t("showJudgeNamesOnSheets")}
      </label>
      <label className="items-start!">
        <input
          type="checkbox"
          name="shareCategoryReviews"
          className="size-4! min-h-0!"
          checked={shareCategoryReviews}
          onChange={(event) => setShareCategoryReviews(event.target.checked)}
          disabled={!judgingSettingsEditable}
        />
        <span>
          {t("shareCategoryReviews")}
          <span className="hint block">{t("shareCategoryReviewsDescription")}</span>
        </span>
      </label>
      <label>
        {t("description")}{" "}
        <textarea
          className={inputBox}
          name="description"
          maxLength={8000}
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={!coreFieldsEditable}
        />
      </label>
      <CompetitionGuidelineFields
        key={`guidelines-${copyFromCompetitionId}`}
        guidelines={options.data}
        competition={template}
        disabled={!coreFieldsEditable}
        isFetching={options.isFetching}
        isError={options.isError}
        retry={options.refetch}
        selectedVersionId={selectedVersionId}
        setVersionId={(guidelineId, versionId) =>
          setVersionOverrides((current) => ({ ...current, [guidelineId]: versionId }))
        }
        selectAll={() =>
          setVersionOverrides(
            Object.fromEntries(
              (options.data ?? []).map((guideline) => [
                guideline.id,
                selectedVersionId(guideline) || preferredVersionId(guideline),
              ]),
            ),
          )
        }
        clearAll={() => setVersionOverrides(Object.fromEntries((options.data ?? []).map(({ id }) => [id, ""])))}
      />
    </EditDialog>
  )
}
