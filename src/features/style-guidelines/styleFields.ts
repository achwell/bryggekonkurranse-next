import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import type { StyleProfileData, StyleVitalsData } from "@/types"

type VitalField = {
  label: string
  unit?: string
  lower: keyof StyleVitalsData
  upper: keyof StyleVitalsData
}

export const vitalFields: VitalField[] = [
  { label: t("originalGravityOg"), lower: "ogMin", upper: "ogMax" },
  { label: t("finalGravityFg"), lower: "fgMin", upper: "fgMax" },
  { label: t("alcohol"), unit: "%", lower: "abvMin", upper: "abvMax" },
  { label: t("bitternessIbu"), lower: "ibuMin", upper: "ibuMax" },
  { label: t("colorEbc"), lower: "ebcMin", upper: "ebcMax" },
]

export const profileFields: { key: keyof StyleProfileData; label: string }[] = [
  { key: "aroma", label: t("aroma") },
  { key: "look", label: t("appearance") },
  { key: "flavor", label: t("flavor") },
  { key: "mouthfeel", label: t("mouthfeelShort") },
  { key: "examples", label: t("examples") },
]

const numberFormat = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 3, useGrouping: false })
export const formatRange = (minimum?: number | null, maximum?: number | null, unit?: string) => {
  const suffix = unit ? ` ${unit}` : ""
  if (minimum != null && maximum != null) {
    return `${numberFormat.format(minimum)}–${numberFormat.format(maximum)}${suffix}`
  }
  if (minimum != null) return t("minimumRange", { value: `${numberFormat.format(minimum)}${suffix}` })
  if (maximum != null) return t("maximumRange", { value: `${numberFormat.format(maximum)}${suffix}` })
  return "–"
}
