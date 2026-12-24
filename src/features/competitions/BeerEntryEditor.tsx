import { useState } from "react"

import { t } from "@/i18n/messages"
import { formatStyleCode } from "@/shared/formatStyleCode"
import { EditDialog, inputBox, InputError, nameValue, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { LoadError } from "@/shared/LoadError"
import type {
  BeerEntryDetails,
  BeerEntryWrite,
  Carbonation,
  EntryFieldOptions,
  EntryFieldValue,
  Sweetness,
} from "@/types"

import { useEntryStyleFieldsQuery, useEntryStylesQuery } from "./beerEntriesApi"
import { displayFieldValue, isBasicStyleField } from "./entryFieldLabels"
import { EntryProductionDetails } from "./EntryProductionDetails"
import { EntryStyleSelector } from "./EntryStyleSelector"

const measurements = (form: FormData, isBeer: boolean, required: boolean) => {
  const abv = textValue(form, "abv")
  if (isBeer) {
    const ibu = textValue(form, "ibu")
    const ebc = textValue(form, "ebc")
    const brewDate = textValue(form, "brewDate")
    if (!required && !abv && !ibu && !ebc && !brewDate) return {}
    if (!abv || !ibu || !ebc || !brewDate) {
      throw new InputError(t("completeAbvIbuEbcAndBrewDate"))
    }
    return { abv: Number(abv), ibu: Number(ibu), ebc: Number(ebc), brewDate }
  }

  const productionDate = textValue(form, "productionDate")
  const sweetness = textValue(form, "sweetness") as Sweetness
  const carbonation = textValue(form, "carbonation") as Carbonation
  if (!required && !abv && !productionDate && !sweetness && !carbonation) return {}
  if (!abv || !productionDate || !sweetness || !carbonation) {
    throw new InputError(t("completeAbvProductionDateSweetnessAndCarbonation"))
  }
  return { abv: Number(abv), productionDate, sweetness, carbonation }
}

const StyleEntryFields = ({ options, saved }: { options: EntryFieldOptions; saved?: EntryFieldValue[] }) => (
  <fieldset className="grid gap-3 rounded-xl border border-line-subtle p-3">
    <legend className="px-1 font-semibold">{t("styleSpecificFields")}</legend>
    {options.fields.map((field) => {
      const previous = saved?.find(({ field: recorded }) => recorded.id === field.id)
      return (
        <label key={field.id}>
          <FieldLabel required={field.required}>{field.label}</FieldLabel>
          {field.type === "BASE_STYLE" ? (
            <select className={inputBox} name={field.id} required={field.required} defaultValue={previous?.value ?? ""}>
              <option value="">{t("selectAStyle")}</option>
              {previous?.value && !options.baseStyles.some(({ id }) => id === previous.value) && (
                <option value={previous.value}>{displayFieldValue(previous)}</option>
              )}
              {options.baseStyles.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {formatStyleCode(choice.categoryNumber, choice.code)} · {choice.name}
                  {!isBasicStyleField(field) && ` (${choice.versionLabel})`}
                </option>
              ))}
            </select>
          ) : (
            <textarea
              className={inputBox}
              name={field.id}
              rows={3}
              maxLength={4000}
              required={field.required}
              defaultValue={previous?.value ?? ""}
            />
          )}
        </label>
      )
    })}
  </fieldset>
)

type BeerEntryEditorProps = {
  competitionId: string
  entry?: BeerEntryDetails
  conflictMessage?: string
  onSave: (body: BeerEntryWrite) => Promise<void>
  onClose: () => void
}

export const BeerEntryEditor = ({ competitionId, entry, conflictMessage, onSave, onClose }: BeerEntryEditorProps) => {
  const options = useEntryStylesQuery(competitionId)
  const [styleId, setStyleId] = useState(entry?.style.styleId ?? "")
  const customFields = useEntryStyleFieldsQuery({ competitionId, styleId, entryId: entry?.id }, Boolean(styleId))
  const fieldOptions = customFields.data
  const original = entry?.style
  const sameStyle = original?.styleId === styleId
  const beverageType = sameStyle
    ? entry?.beverageType
    : options.data?.find((style) => style.styleId === styleId)?.beverageType
  const selectedStyle = options.data?.find((style) => style.styleId === styleId)
  const isBeer = beverageType === "BEER"
  const requireMeasurements = !!beverageType && (!sameStyle || entry?.abv != null)
  const ready = options.data && options.data.length > 0 && !options.isError

  return (
    <EditDialog
      title={entry ? t("editEntry") : t("enterAnItem")}
      submitLabel={entry ? t("save") : t("enterAnItem")}
      conflictMessage={conflictMessage}
      wide
      ready={(!!ready || !!entry) && !!fieldOptions && !customFields.isError}
      onClose={onClose}
      onSubmit={(form) =>
        onSave({
          name: nameValue(form, "name"),
          description: textValue(form, "description") || null,
          styleId,
          fieldValues: Object.fromEntries((fieldOptions?.fields ?? []).map(({ id }) => [id, textValue(form, id)])),
          ...(beverageType && measurements(form, isBeer, requireMeasurements)),
        })
      }
    >
      <label>
        <FieldLabel required>{t("entryName")}</FieldLabel>{" "}
        <input name="name" maxLength={160} required defaultValue={entry?.name} />
      </label>
      <label>
        {t("description")}{" "}
        <textarea
          className={inputBox}
          name="description"
          maxLength={8000}
          rows={3}
          defaultValue={entry?.description ?? ""}
        />
      </label>
      <EntryStyleSelector
        styles={options.data}
        isFetching={options.isFetching}
        isError={options.isError}
        retry={() => void options.refetch()}
        entryStyle={original}
        selectedStyleId={styleId}
        onSelect={setStyleId}
      />
      {customFields.isFetching && !fieldOptions && <output>{t("loadingStyleSpecificFields")}</output>}
      {customFields.isError && (
        <LoadError retry={customFields.refetch}>{t("couldNotLoadTheStyleSpecificFields")}</LoadError>
      )}
      {!!fieldOptions?.fields.length && (
        <StyleEntryFields key={styleId} options={fieldOptions} saved={sameStyle ? entry?.customFields : undefined} />
      )}
      <EntryProductionDetails
        beverageType={beverageType}
        selectedStyle={selectedStyle}
        entry={entry}
        required={requireMeasurements}
      />
    </EditDialog>
  )
}
