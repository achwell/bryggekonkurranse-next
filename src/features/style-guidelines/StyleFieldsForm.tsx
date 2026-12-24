import clsx from "clsx"
import { useState } from "react"

import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"
import { DateInput } from "@/shared/forms/DateInput"
import { inputBox, InputError, nameValue, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type {
  BeerStyleData,
  StyleCategoryData,
  StyleEntryField,
  StyleEntryFieldType,
  StyleProfileData,
  StyleVitalsData,
} from "@/types"

import { profileFields, vitalFields } from "./styleFields"

type StyleFieldsProps = {
  categories: StyleCategoryData[]
  categoryNumber?: number
  style?: BeerStyleData
}

export const StyleFieldsForm = ({ categories, categoryNumber, style }: StyleFieldsProps) => (
  <>
    <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
      <label>
        <FieldLabel required>{t("category")}</FieldLabel>{" "}
        <select name="category" className={inputBox} defaultValue={categoryNumber} required>
          {categories.map((category) => (
            <option key={category.number} value={category.number}>
              {category.number}. {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <FieldLabel required>{t("styleCode")}</FieldLabel>{" "}
        <input name="code" defaultValue={style?.code} maxLength={16} pattern="[A-Za-z0-9]{1,16}" required />
      </label>
    </div>
    <label>
      <FieldLabel required>{t("styleName")}</FieldLabel>{" "}
      <input name="name" defaultValue={style?.name} maxLength={160} required />
    </label>
    <DateInput label={t("lastUpdated")} name="updated" defaultValue={style?.updated ?? ""} />
    <TextField name="updatedNotes" label={t("changeNotes")} value={style?.updatedNotes} />
    <TextField name="notes" label={t("description")} value={style?.notes} />
    <fieldset className="grid gap-3 rounded-xl border border-line-subtle p-3">
      <legend className="px-1 font-semibold">{t("keyStatistics")}</legend>
      {vitalFields.map(({ lower, upper, label, unit }) => (
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr] sm:items-center" key={lower}>
          <span>
            {label}
            {unit && ` (${unit})`}
          </span>
          <label>
            {t("minimum")}{" "}
            <input
              name={lower}
              aria-label={t("fieldMinimum", { field: label })}
              type="number"
              step="0.001"
              min="0"
              max="99999.999"
              defaultValue={style?.vitals?.[lower] ?? ""}
            />
          </label>
          <label>
            {t("maximum")}{" "}
            <input
              name={upper}
              aria-label={t("fieldMaximum", { field: label })}
              type="number"
              step="0.001"
              min="0"
              max="99999.999"
              defaultValue={style?.vitals?.[upper] ?? ""}
            />
          </label>
        </div>
      ))}
    </fieldset>
    {profileFields.map(({ key, label }) => (
      <TextField key={key} name={key} value={style?.profile?.[key]} label={label} />
    ))}
    <EntryFieldDefinitions style={style} />
  </>
)

const EntryFieldDefinitions = ({ style }: { style?: BeerStyleData }) => {
  const [fields, setFields] = useState(() =>
    (style?.entryFields ?? []).filter((field): field is StyleEntryField => field != null),
  )

  return (
    <fieldset className="grid gap-3 rounded-xl border border-line-subtle p-3">
      <legend className="px-1 font-semibold">{t("entryFields")}</legend>
      {fields.map((field) => (
        <div className="grid gap-2 rounded-lg border border-line-subtle p-3" key={field.id}>
          <input type="hidden" name="entryFieldId" value={field.id} />
          <label>
            <FieldLabel required>{t("fieldName")}</FieldLabel>{" "}
            <input name={`field-label-${field.id}`} defaultValue={field.label} maxLength={120} required />
          </label>
          <label>
            {t("fieldType")}{" "}
            <select name={`field-type-${field.id}`} className={inputBox} defaultValue={field.type}>
              <option value="TEXT">{t("freeText")}</option>
              <option value="BASE_STYLE">{t("styleFromTheSameCollection")}</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name={`field-required-${field.id}`} defaultChecked={field.required} />
            {t("required")}
          </label>
          <button
            type="button"
            className="error justify-self-start underline"
            onClick={() => setFields(fields.filter(({ id }) => id !== field.id))}
          >
            {t("removeField")}
          </button>
        </div>
      ))}
      <button
        type="button"
        className={clsx(secondaryButton, "justify-self-start")}
        disabled={fields.length >= 30}
        onClick={() => setFields([...fields, { id: crypto.randomUUID(), label: "", type: "TEXT", required: false }])}
      >
        {t("addField")}
      </button>
    </fieldset>
  )
}

const TextField = ({ name, label, value }: { name: string; label: string; value?: string | null }) => (
  <label>
    {label}
    <textarea name={name} className={inputBox} rows={3} maxLength={8000} defaultValue={value ?? ""} />
  </label>
)

export const readStyle = (data: FormData): BeerStyleData => {
  const optionalText = (name: string) => String(data.get(name) ?? "") || null
  const vitals: StyleVitalsData = {}
  const profile: StyleProfileData = {}
  for (const { lower, upper, label } of vitalFields) {
    const min = textValue(data, lower)
    const max = textValue(data, upper)
    if (min) vitals[lower] = Number(min)
    if (max) vitals[upper] = Number(max)
    if (min && max && Number(min) > Number(max)) {
      throw new InputError(t("invalidFieldRange", { field: label }))
    }
  }
  for (const { key } of profileFields) {
    const value = optionalText(key)
    if (value) profile[key] = value
  }
  return {
    name: nameValue(data, "name"),
    code: textValue(data, "code").toUpperCase(),
    updated: textValue(data, "updated") || null,
    updatedNotes: optionalText("updatedNotes"),
    notes: optionalText("notes"),
    vitals: Object.keys(vitals).length ? vitals : null,
    profile: Object.keys(profile).length ? profile : null,
    entryFields: data
      .getAll("entryFieldId")
      .map(String)
      .map((id) => ({
        id,
        label: nameValue(data, `field-label-${id}`),
        type: textValue(data, `field-type-${id}`) as StyleEntryFieldType,
        required: data.has(`field-required-${id}`),
      })),
  }
}
