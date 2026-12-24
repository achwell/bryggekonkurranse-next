import { t } from "@/i18n/messages"
import { EditDialog, InputError, nameValue, textValue } from "@/shared/forms/EditDialog"
import { FieldLabel } from "@/shared/forms/FieldLabel"
import type { StyleCategoryData, StyleRow, VersionSnapshot } from "@/types"

import { readStyle, StyleFieldsForm } from "./StyleFieldsForm"
import { styleKey } from "./StyleTable"
import { withoutStyle } from "./versionChanges"

export type StyleChange =
  | { kind: "category"; category?: StyleCategoryData }
  | { kind: "style"; row?: StyleRow }
  | { kind: "deleteCategory"; category: StyleCategoryData }
  | { kind: "deleteStyle"; row: StyleRow }

export const VersionStyleEditor = ({
  change,
  snapshot,
  categoryNumber,
  selected,
  selectedRow,
  onClose,
  onApply,
  onCategoryFilter,
}: {
  change: StyleChange
  snapshot: VersionSnapshot
  categoryNumber?: number
  selected: string
  selectedRow?: StyleRow
  onClose: () => void
  onApply: (
    base: VersionSnapshot,
    categories: StyleCategoryData[],
    message: string,
    selection?: string,
  ) => Promise<void>
  onCategoryFilter: (category: string) => void
}) => {
  const entries = snapshot.version.categories
  switch (change.kind) {
    case "category": {
      const original = change.category
      return (
        <EditDialog
          title={original ? t("editCategory") : t("createCategory")}
          onClose={onClose}
          onSubmit={async (data) => {
            const number = Number(textValue(data, "number"))
            const name = nameValue(data, "name")
            if (entries.some((item) => item.number === number && item.number !== original?.number))
              throw new InputError(t("theCategoryNumberIsAlreadyUsedInThisVersion"))
            const value = { number, name, styles: original?.styles ?? [] }
            const categories = original
              ? entries.map((item) => (item.number === original.number ? value : item))
              : [...entries, value]
            const selection =
              selectedRow && selectedRow.categoryNumber === original?.number
                ? styleKey(number, selectedRow.style.code)
                : selected
            await onApply(snapshot, categories, original ? t("categoryUpdated") : t("categoryCreated"), selection)
            onCategoryFilter(String(number))
          }}
        >
          <label>
            <FieldLabel required>{t("categoryNumber")}</FieldLabel>{" "}
            <input
              name="number"
              type="number"
              min="1"
              max="2147483647"
              step="1"
              required
              defaultValue={original?.number}
            />
          </label>
          <label>
            <FieldLabel required>{t("categoryName")}</FieldLabel>{" "}
            <input name="name" maxLength={160} required defaultValue={original?.name} />
          </label>
        </EditDialog>
      )
    }
    case "deleteCategory": {
      const target = change.category
      return (
        <EditDialog
          title={t("deleteCategory")}
          submitLabel={t("deleteCategory")}
          destructive
          onClose={onClose}
          onSubmit={async () => {
            await onApply(
              snapshot,
              entries.filter((item) => item.number !== target.number),
              t("categoryDeleted"),
              selectedRow?.categoryNumber === target.number ? "" : selected,
            )
            onCategoryFilter("")
          }}
        >
          <p>
            {t("delete")} <strong>{target.name}</strong> {t("andAllStylesInTheCategoryFromThisVersion")}
          </p>
        </EditDialog>
      )
    }
    case "style": {
      const original = change.row
      return (
        <EditDialog
          title={original ? t("editStyle") : t("createStyle")}
          onClose={onClose}
          onSubmit={async (data) => {
            const target = Number(textValue(data, "category"))
            const style = readStyle(data)
            const remaining = entries.map((item) =>
              original?.categoryNumber === item.number ? withoutStyle(item, original.style.code) : item,
            )
            const targetCategory = remaining.find((item) => item.number === target)
            if (!targetCategory) throw new InputError(t("selectACategory"))
            if (targetCategory.styles.some((item) => item.code === style.code))
              throw new InputError(t("theStyleCodeIsAlreadyUsedInThisCategory"))
            const categories = remaining.map((item) =>
              item.number === target ? { ...item, styles: [...item.styles, style] } : item,
            )
            await onApply(
              snapshot,
              categories,
              original ? t("styleUpdated") : t("styleCreated"),
              styleKey(target, style.code),
            )
            if (categoryNumber !== undefined) onCategoryFilter(String(target))
          }}
        >
          <StyleFieldsForm
            categories={entries}
            categoryNumber={original?.categoryNumber ?? categoryNumber}
            style={original?.style}
          />
        </EditDialog>
      )
    }
    case "deleteStyle": {
      const { row } = change
      return (
        <EditDialog
          title={t("deleteStyle")}
          submitLabel={t("deleteStyle")}
          destructive
          onClose={onClose}
          onSubmit={() =>
            onApply(
              snapshot,
              entries.map((item) => (item.number === row.categoryNumber ? withoutStyle(item, row.style.code) : item)),
              t("styleDeleted"),
              selected === row.key ? "" : selected,
            )
          }
        >
          <p>
            {t("delete")} <strong>{row.style.name}</strong> {t("fromThisVersion")}
          </p>
        </EditDialog>
      )
    }
  }
}
