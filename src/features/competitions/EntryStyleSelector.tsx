import { useState } from "react"

import { getLocale } from "@/i18n/language"
import { t } from "@/i18n/messages"
import { formatStyleCode } from "@/shared/formatStyleCode"
import { inputBox } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import { LoadError } from "@/shared/LoadError"
import type { BeerEntryDetails, BeerEntryStyle, EntryStyleOption } from "@/types"

const styleName = (style: BeerEntryStyle) => `${formatStyleCode(style.categoryNumber, style.code)} · ${style.name}`

type Props = {
  styles?: EntryStyleOption[]
  isFetching: boolean
  isError: boolean
  retry: () => void
  entryStyle?: BeerEntryDetails["style"]
  selectedStyleId: string
  onSelect: (styleId: string) => void
}

export const EntryStyleSelector = ({
  styles,
  isFetching,
  isError,
  retry,
  entryStyle,
  selectedStyleId,
  onSelect,
}: Props) => {
  const [search, setSearch] = useState("")
  const term = search.trim().toLocaleLowerCase(getLocale())
  const groups = new Map<string, EntryStyleOption[]>()
  for (const style of styles ?? []) {
    const group = `${style.guidelineName} · ${style.versionLabel} · ${style.categoryNumber}. ${style.categoryName}`
    if (
      style.styleId === selectedStyleId ||
      `${styleName(style)} ${group}`.toLocaleLowerCase(getLocale()).includes(term)
    ) {
      const choices = groups.get(group) ?? []
      choices.push(style)
      groups.set(group, choices)
    }
  }
  const originalMissing = entryStyle && styles && !styles.some((style) => style.styleId === entryStyle.styleId)

  return (
    <fieldset className="grid gap-3 rounded-xl border border-line-subtle p-3">
      <legend className="px-1 font-semibold">{t("styleLabel")}</legend>
      {isFetching && <output>{t("loadingStyles")}</output>}
      {isError && <LoadError retry={retry}>{t("couldNotLoadTheStyles")}</LoadError>}
      {styles?.length === 0 && <p>{t("noStylesAreAvailableForEntryInThisCompetition")}</p>}
      {!!styles?.length && (
        <label>
          {t("searchStyles")}{" "}
          <input
            type="search"
            placeholder={t("searchByNameCodeOrCollection")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      )}
      {(entryStyle || !!styles?.length) && (
        <label>
          <FieldLabel required>{t("selectAStyle")}</FieldLabel>{" "}
          <select
            name="styleId"
            className={inputBox}
            required
            value={selectedStyleId}
            onChange={(event) => onSelect(event.target.value)}
          >
            <option value="" disabled>
              {t("selectAStyle")}
            </option>
            {entryStyle && (originalMissing || !styles) && (
              <option value={entryStyle.styleId}>{t("alreadyEnteredStyle", { style: styleName(entryStyle) })}</option>
            )}
            {[...groups].map(([group, choices]) => (
              <optgroup key={group} label={group}>
                {choices.map((style) => (
                  <option key={style.styleId} value={style.styleId}>
                    {styleName(style)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      {term && groups.size === 0 && <p>{t("noStylesMatchYourSearch")}</p>}
    </fieldset>
  )
}
