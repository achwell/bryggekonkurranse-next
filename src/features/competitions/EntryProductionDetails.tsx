import clsx from "clsx"

import { formatRange } from "@/features/style-guidelines/styleFields"
import { t } from "@/i18n/messages"
import { DateInput } from "@/shared/forms/DateInput"
import { inputBox } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { BeerEntryDetails, BeverageType, EntryStyleOption } from "@/types"

import { carbonationLabels, sweetnessLabels } from "./fermentationProfile"

type Props = {
  beverageType?: BeverageType
  selectedStyle?: EntryStyleOption
  entry?: BeerEntryDetails
  required: boolean
}

export const EntryProductionDetails = ({ beverageType, selectedStyle, entry, required }: Props) => {
  const isBeer = beverageType === "BEER"
  const hasAbvRange = selectedStyle?.abvMin != null || selectedStyle?.abvMax != null
  const hasIbuRange = selectedStyle?.ibuMin != null || selectedStyle?.ibuMax != null
  const hasEbcRange = selectedStyle?.ebcMin != null || selectedStyle?.ebcMax != null
  const abvDescription = hasAbvRange ? "abv-style-range" : undefined
  const ibuDescription = hasIbuRange ? "ibu-style-range" : undefined
  const ebcDescription = hasEbcRange ? "ebc-style-range" : undefined

  return (
    <fieldset
      disabled={!beverageType}
      className={clsx({
        "grid items-start gap-3 rounded-xl border border-line-subtle p-3 sm:grid-cols-2 lg:grid-cols-3": beverageType,
        hidden: !beverageType,
      })}
    >
      <legend className="px-1 font-semibold">{isBeer ? t("brewingDetails") : t("productionDetails")}</legend>
      {!required && (
        <p className="hint mb-2 sm:col-span-2 lg:col-span-3">{t("completeAllFourFieldsIfAddingProductionDetailsTo")}</p>
      )}
      <label>
        <FieldLabel required={required}>{t("abvVol")}</FieldLabel>{" "}
        <input
          name="abv"
          type="number"
          min="0"
          max="100"
          step="0.001"
          required={required}
          defaultValue={entry?.abv ?? ""}
          aria-describedby={abvDescription}
        />
        {hasAbvRange && (
          <span className="hint" id="abv-style-range">
            {t("styleSuggestedRange", { range: formatRange(selectedStyle.abvMin, selectedStyle.abvMax, "%") })}
          </span>
        )}
      </label>
      {isBeer ? (
        <>
          <label>
            <FieldLabel required={required}>{t("ibu")}</FieldLabel>{" "}
            <input
              name="ibu"
              type="number"
              min="0"
              max="99999.999"
              step="0.001"
              required={required}
              defaultValue={entry?.ibu ?? ""}
              aria-describedby={ibuDescription}
            />
            {hasIbuRange && (
              <span className="hint" id="ibu-style-range">
                {t("styleSuggestedRange", { range: formatRange(selectedStyle.ibuMin, selectedStyle.ibuMax) })}
              </span>
            )}
          </label>
          <label>
            <FieldLabel required={required}>{t("ebc")}</FieldLabel>{" "}
            <input
              name="ebc"
              type="number"
              min="0"
              max="99999.999"
              step="0.001"
              required={required}
              defaultValue={entry?.ebc ?? ""}
              aria-describedby={ebcDescription}
            />
            {hasEbcRange && (
              <span className="hint" id="ebc-style-range">
                {t("styleSuggestedRange", { range: formatRange(selectedStyle.ebcMin, selectedStyle.ebcMax) })}
              </span>
            )}
          </label>
          <DateInput label={t("brewDate")} name="brewDate" required={required} defaultValue={entry?.brewDate ?? ""} />
        </>
      ) : (
        <>
          <DateInput
            label={t("productionDate")}
            name="productionDate"
            required={required}
            defaultValue={entry?.productionDate ?? ""}
          />
          <label>
            <FieldLabel required={required}>{t("sweetness")}</FieldLabel>{" "}
            <select name="sweetness" className={inputBox} required={required} defaultValue={entry?.sweetness ?? ""}>
              <option value="">{t("selectSweetness")}</option>
              {Object.entries(sweetnessLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <FieldLabel required={required}>{t("carbonation")}</FieldLabel>{" "}
            <select name="carbonation" className={inputBox} required={required} defaultValue={entry?.carbonation ?? ""}>
              <option value="">{t("selectCarbonation")}</option>
              {Object.entries(carbonationLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
    </fieldset>
  )
}
