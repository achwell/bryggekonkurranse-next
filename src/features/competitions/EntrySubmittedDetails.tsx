import type { ReactNode } from "react"

import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { formatDate } from "@/shared/formatDate"
import type { EntryFieldValue, EntryMeasurementsData } from "@/types"

import { displayFieldValue } from "./entryFieldLabels"
import { carbonationLabels, sweetnessLabels } from "./fermentationProfile"

const numberFormat = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 3 })

const dateValue = (date: string) => <time dateTime={date}>{formatDate(date)}</time>

export const EntryMeasurementsDetails = ({ measurements }: { measurements: EntryMeasurementsData }) => {
  const { abv, ibu, ebc, brewDate, productionDate, sweetness, carbonation } = measurements
  const values: [string, ReactNode][] = []
  if (abv != null) values.push([t("abv"), `${numberFormat.format(abv)} %`])
  if (ibu != null) values.push([t("ibu"), numberFormat.format(ibu)])
  if (ebc != null) values.push([t("ebc"), numberFormat.format(ebc)])
  if (brewDate) values.push([t("brewDate"), dateValue(brewDate)])
  if (productionDate) values.push([t("productionDate"), dateValue(productionDate)])
  if (sweetness) values.push([t("sweetness"), sweetnessLabels[sweetness]])
  if (carbonation) values.push([t("carbonation"), carbonationLabels[carbonation]])
  if (values.length === 0) return null

  return (
    <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {values.map(([label, value]) => (
        <div key={label}>
          <dt className="font-semibold">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export const EntryStyleFieldsDetails = ({ fields }: { fields: EntryFieldValue[] }) => {
  const filled = fields.filter(({ value }) => value)
  if (filled.length === 0) return null

  return (
    <dl className="mt-2 grid gap-1 text-sm">
      {filled.map((item) => (
        <div key={item.field.id}>
          <dt className="font-semibold">{item.field.label}</dt>
          <dd className="whitespace-pre-wrap break-words">{displayFieldValue(item)}</dd>
        </div>
      ))}
    </dl>
  )
}
