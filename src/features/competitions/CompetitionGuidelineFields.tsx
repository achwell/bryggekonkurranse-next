import { useStyleVersionQuery } from "@/features/style-guidelines/styleGuidelinesApi"
import { t } from "@/i18n/messages"
import { inputBox } from "@/shared/forms/EditDialog"
import { CheckboxSelectionButtons, SelectionButtons } from "@/shared/forms/SelectionButtons"
import { LoadError } from "@/shared/LoadError"
import type { CompetitionDetails, StyleGuidelineDetails } from "@/types"

export const preferredVersionId = (guideline: StyleGuidelineDetails) =>
  (guideline.versions.find((version) => version.isDefault) ?? guideline.versions[0])?.id ?? ""

const CategoryFields = ({
  guidelineId,
  versionId,
  selectedCategories,
}: {
  guidelineId: string
  versionId: string
  selectedCategories?: number[] | null
}) => {
  const query = useStyleVersionQuery({ guidelineId, versionId })
  const categories = query.data?.version.categories
  const name = `category-${versionId}`
  if (query.isError) return <LoadError retry={query.refetch}>{t("couldNotLoadCompetitionCategories")}</LoadError>
  if (!categories || query.isFetching) return <output>{t("loadingCompetitionCategories")}</output>

  return (
    <fieldset className="grid gap-2 rounded-lg border border-line-subtle p-3">
      <legend className="px-1 font-semibold">{t("competitionMainCategories")}</legend>
      <input type="hidden" name={`count-${name}`} value={categories.length} />
      {categories.length > 0 && <CheckboxSelectionButtons name={name} />}
      {categories.map((category) => (
        <label key={category.number} className="flex items-center gap-2">
          <input
            type="checkbox"
            name={name}
            value={category.number}
            defaultChecked={!selectedCategories?.length || selectedCategories.includes(category.number)}
            className="size-4! min-h-0! shrink-0 p-0!"
          />
          {category.number} · {category.name}
        </label>
      ))}
      {categories.length === 0 && <p>{t("noCompetitionCategories")}</p>}
    </fieldset>
  )
}

const GuidelineField = ({
  guideline,
  versionId,
  setVersionId,
  competition,
}: {
  guideline: StyleGuidelineDetails
  versionId: string
  setVersionId: (versionId: string) => void
  competition?: CompetitionDetails
}) => {
  const preferred = preferredVersionId(guideline)
  return (
    <div className="grid gap-2">
      <label className="flex flex-wrap items-center gap-2">
        <input
          type="checkbox"
          className="size-4! min-h-0!"
          checked={versionId !== ""}
          disabled={!preferred}
          onChange={(event) => setVersionId(event.target.checked ? preferred : "")}
        />
        <span>
          {guideline.name}
          {guideline.isDefault ? t("defaultCollection") : ""}
        </span>
      </label>
      {!preferred && <p className="hint">{t("noVersionsAvailable")}</p>}
      {versionId && (
        <label>
          {t("versionForCollection", { collection: guideline.name })}
          <select
            className={inputBox}
            name={guideline.id}
            value={versionId}
            onChange={(event) => setVersionId(event.target.value)}
          >
            {!guideline.versions.some((version) => version.id === versionId) && (
              <option value={versionId}>{t("thisVersionIsNoLongerAvailable")}</option>
            )}
            {guideline.versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.label}
                {version.isDefault ? t("default") : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {versionId && (
        <CategoryFields
          key={versionId}
          guidelineId={guideline.id}
          versionId={versionId}
          selectedCategories={
            competition?.styleVersions.find((version) => version.versionId === versionId)?.categoryNumbers
          }
        />
      )}
    </div>
  )
}

type CompetitionGuidelineFieldsProps = {
  guidelines?: StyleGuidelineDetails[]
  competition?: CompetitionDetails
  disabled: boolean
  isFetching: boolean
  isError: boolean
  retry: () => void
  selectedVersionId: (guideline: StyleGuidelineDetails) => string
  setVersionId: (guidelineId: string, versionId: string) => void
  selectAll: () => void
  clearAll: () => void
}

export const CompetitionGuidelineFields = ({
  guidelines,
  competition,
  disabled,
  isFetching,
  isError,
  retry,
  selectedVersionId,
  setVersionId,
  selectAll,
  clearAll,
}: CompetitionGuidelineFieldsProps) => (
  <fieldset disabled={disabled} className="grid gap-3 rounded-xl border border-line-subtle p-3">
    <legend className="px-1 font-semibold">{t("styleGuidelines")}</legend>
    {isFetching && <output>{t("loadingCollectionsAndVersions")}</output>}
    {isError && <LoadError retry={retry}>{t("couldNotLoadTheStyleGuidelines")}</LoadError>}
    {guidelines?.length === 0 && <p>{t("thereAreNoCollectionsYet")}</p>}
    {!!guidelines?.length && <SelectionButtons selectAll={selectAll} clearAll={clearAll} />}
    {guidelines?.map((guideline) => (
      <GuidelineField
        key={guideline.id}
        guideline={guideline}
        competition={competition}
        versionId={selectedVersionId(guideline)}
        setVersionId={(versionId) => setVersionId(guideline.id, versionId)}
      />
    ))}
  </fieldset>
)
