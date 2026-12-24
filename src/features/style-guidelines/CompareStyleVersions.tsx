import type { StyleGuidelineDetails } from "@/api/generated/types.gen"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { inputBox } from "@/shared/forms/EditDialog"
import { LoadError } from "@/shared/LoadError"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"

import { useStyleVersionQuery } from "./styleGuidelinesApi"
import { PreviewBlock, StyleVersionChanges } from "./StyleVersionChanges"

const VersionSelectors = ({
  guideline,
  before,
  after,
  setSelection,
}: {
  guideline: StyleGuidelineDetails
  before: string
  after: string
  setSelection: (selection: { before: string; after: string }) => void
}) => {
  const { versions } = guideline
  const valid = before !== after
  const previous = useStyleVersionQuery({ guidelineId: guideline.id, versionId: before }, valid)
  const current = useStyleVersionQuery({ guidelineId: guideline.id, versionId: after }, valid)
  const options = versions.map((version) => (
    <option key={version.id} value={version.id}>
      {version.label}
      {version.isDefault ? t("default") : ""}
    </option>
  ))
  let comparison
  if (!valid) comparison = <p>{t("styleCompareChooseDifferent")}</p>
  else if (previous.isError || current.isError) {
    comparison = (
      <LoadError
        retry={() => {
          if (previous.isError) void previous.refetch()
          if (current.isError) void current.refetch()
        }}
      >
        {t("couldNotLoadTheVersion")}
      </LoadError>
    )
  } else if (previous.data && current.data) {
    comparison = (
      <StyleVersionChanges
        before={previous.data.version.categories}
        after={current.data.version.categories}
        positionalCodes={guideline.name === "Brewers Association"}
        beforeLabel={t("styleCompareFrom")}
        afterLabel={t("styleCompareTo")}
      />
    )
  } else comparison = <output>{t("loadingVersion")}</output>

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          {t("styleCompareFrom")}
          <select
            className={inputBox}
            value={before}
            onChange={(event) => setSelection({ before: event.target.value, after })}
          >
            {options}
          </select>
        </label>
        <label>
          {t("styleCompareTo")}
          <select
            className={inputBox}
            value={after}
            onChange={(event) => setSelection({ before, after: event.target.value })}
          >
            {options}
          </select>
        </label>
      </div>
      <button
        type="button"
        className={`${secondaryButton} justify-self-start`}
        disabled={!valid}
        onClick={() => setSelection({ before: after, after: before })}
      >
        {t("styleCompareSwap")}
      </button>
      {comparison}
    </div>
  )
}

export const CompareStyleVersions = ({
  guideline,
  selectedVersionId,
}: {
  guideline: StyleGuidelineDetails
  selectedVersionId?: string
}) => {
  const [params, setParams] = useSearchParams()
  const { versions } = guideline
  const fromParam = params.get("fra")
  const toParam = params.get("til")
  const validFrom = versions.some(({ id }) => id === fromParam)
  const validTo = versions.some(({ id }) => id === toParam)
  const after = validTo && toParam ? toParam : (selectedVersionId ?? versions[0].id)
  let before = versions[0].id
  if (versions[0].id === after) before = versions[1].id
  if (validFrom && fromParam) before = fromParam
  const linked = validFrom || validTo
  const setSelection = ({ before, after }: { before: string; after: string }) => {
    if (params.get("samling") === guideline.id && fromParam === before && toParam === after) {
      return
    }
    const next = new URLSearchParams(params)
    next.set("samling", guideline.id)
    next.set("fra", before)
    next.set("til", after)
    setParams(next, { preventScrollReset: true })
  }

  return (
    <PreviewBlock
      title={t("compareStyleVersions")}
      initiallyOpen={linked}
      onOpen={() => {
        if (!linked) {
          setSelection({ before, after })
        }
      }}
    >
      <VersionSelectors guideline={guideline} before={before} after={after} setSelection={setSelection} />
    </PreviewBlock>
  )
}
