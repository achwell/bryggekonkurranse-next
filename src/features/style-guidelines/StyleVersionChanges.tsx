import { type ReactNode, useState } from "react"

import type { BeerStyleData, StyleCategoryData } from "@/api/generated/types.gen"
import { t } from "@/i18n/messages"
import { formatDate } from "@/shared/formatDate"
import { formatStyleCode } from "@/shared/formatStyleCode"

import { StyleDescription, type StyleValueRenderer } from "./StyleDetails"
import { changedText, withoutWhitespace } from "./styleTextDiff"
import { compareStyleVersions } from "./styleVersionComparison"

export { styleList } from "./styleVersionComparison"

const renderChange =
  (side: "before" | "after"): StyleValueRenderer =>
  (value, other) =>
    changedText(value, other ?? "").map(({ text, changed }, index) => {
      const className =
        side === "before"
          ? "bg-danger-soft text-danger-strong line-through"
          : "bg-success-soft text-success-strong underline"
      return changed ? (
        <mark key={index} className={className}>
          {text}
        </mark>
      ) : (
        text
      )
    })

const beforeValue = renderChange("before")
const afterValue = renderChange("after")

export const PreviewBlock = ({
  title,
  children,
  initiallyOpen = false,
  onOpen,
}: {
  title: ReactNode
  children: ReactNode
  initiallyOpen?: boolean
  onOpen?: () => void
}) => {
  const [open, setOpen] = useState(initiallyOpen)
  return (
    <details
      className="rounded-lg border border-line-subtle p-2"
      open={open}
      onToggle={(event) => {
        setOpen(event.currentTarget.open)
        if (event.currentTarget.open) {
          onOpen?.()
        }
      }}
    >
      <summary className="cursor-pointer font-semibold">{title}</summary>
      {open && <div className="mt-2 grid gap-2">{children}</div>}
    </details>
  )
}

export const styleTitle = (number: number, style: BeerStyleData) =>
  `${formatStyleCode(number, style.code)} · ${style.name}`

export const PreviewStyleDescription = ({
  style,
  other,
  renderValue = (value) => value,
}: {
  style: BeerStyleData
  other?: BeerStyleData
  renderValue?: StyleValueRenderer
}) => (
  <>
    {style.updated && (
      <p>
        {t("lastUpdated")}{" "}
        <time dateTime={style.updated}>
          {renderValue(formatDate(style.updated), other?.updated && formatDate(other.updated))}
        </time>
      </p>
    )}
    <StyleDescription style={style} other={other} renderValue={renderValue} />
    {style.entryFields.length > 0 && (
      <div>
        <p className="font-semibold">{t("entryFields")}</p>
        <ul className="list-disc pl-5">
          {style.entryFields.map((field) => {
            const prior = other?.entryFields.find(({ id }) => field.id === id)
            const fieldText = (item: typeof field) =>
              [
                item.label,
                item.type === "TEXT" ? t("freeText") : t("styleFromTheSameCollection"),
                item.required ? t("required") : "",
              ]
                .filter(Boolean)
                .join(" · ")
            return <li key={field.id}>{renderValue(fieldText(field), prior && fieldText(prior))}</li>
          })}
        </ul>
      </div>
    )}
  </>
)

export const StyleVersionChanges = ({
  before,
  after,
  positionalCodes,
  beforeLabel = t("styleImportBefore"),
  afterLabel = t("styleImportAfter"),
}: {
  before: StyleCategoryData[]
  after: StyleCategoryData[]
  positionalCodes: boolean
  beforeLabel?: string
  afterLabel?: string
}) => {
  const changes = compareStyleVersions(before, after, positionalCodes)
  if (!changes.length) {
    return <p>{t("styleImportNoChanges")}</p>
  }

  return changes.map(({ key, category, oldCategory, newCategory, styles, change }) => (
    <PreviewBlock key={key} title={`${category.number}. ${category.name} · ${t(change)}`}>
      {oldCategory && newCategory && withoutWhitespace(oldCategory.name) !== withoutWhitespace(newCategory.name) && (
        <p>
          {beforeValue(oldCategory.name, newCategory.name)} → {afterValue(newCategory.name, oldCategory.name)}
        </p>
      )}
      {styles.map(({ styleId, style, oldStyle, newStyle, change }) => (
        <PreviewBlock
          key={styleId}
          title={
            <>
              {oldStyle && newStyle && oldStyle.code !== newStyle.code ? (
                <>
                  {beforeValue(
                    formatStyleCode(category.number, oldStyle.code),
                    formatStyleCode(category.number, newStyle.code),
                  )}
                  {" → "}
                  {afterValue(
                    formatStyleCode(category.number, newStyle.code),
                    formatStyleCode(category.number, oldStyle.code),
                  )}
                  {` · ${style.name} · ${t(change)}`}
                </>
              ) : (
                `${styleTitle(category.number, style)} · ${t(change)}`
              )}
            </>
          }
        >
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <section className="grid min-w-0 gap-2 wrap-anywhere rounded-md bg-surface-subtle p-3">
              <h4 className="font-semibold">
                {beforeLabel}
                {oldStyle && <> · {beforeValue(oldStyle.name, newStyle?.name)}</>}
              </h4>
              {oldStyle ? (
                <PreviewStyleDescription style={oldStyle} other={newStyle} renderValue={beforeValue} />
              ) : (
                <p>–</p>
              )}
            </section>
            <section className="grid min-w-0 gap-2 wrap-anywhere rounded-md bg-surface-subtle p-3">
              <h4 className="font-semibold">
                {afterLabel}
                {newStyle && <> · {afterValue(newStyle.name, oldStyle?.name)}</>}
              </h4>
              {newStyle ? (
                <PreviewStyleDescription style={newStyle} other={oldStyle} renderValue={afterValue} />
              ) : (
                <p>–</p>
              )}
            </section>
          </div>
        </PreviewBlock>
      ))}
    </PreviewBlock>
  ))
}
