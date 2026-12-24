import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { t } from "@/i18n/messages"
import { dangerButton, secondaryButton } from "@/shared/buttonStyles"
import type { StyleCategoryData, VersionSnapshot } from "@/types"

import { StyleDetails } from "./StyleDetails"
import { styleKey, StyleTable } from "./StyleTable"
import { useSaveStyleVersionMutation } from "./styleVersionMutationsApi"
import { invalidateStyleVersion, needsVersionRefresh } from "./versionChanges"
import { type StyleChange, VersionStyleEditor } from "./VersionStyleEditor"

type VersionStylesProps = {
  guidelineId: string
  snapshot: VersionSnapshot
  isAdmin: boolean
  selected: string
  onSelection: (key: string) => void
  onSaved: (message: string) => void
  refreshSession: () => Promise<void>
}

export const VersionStyles = ({
  guidelineId,
  snapshot,
  isAdmin,
  selected,
  onSelection,
  onSaved,
  refreshSession,
}: VersionStylesProps) => {
  const [categoryFilter, setCategoryFilter] = useState("")
  const [edit, setEdit] = useState<{ change: StyleChange; snapshot: VersionSnapshot }>()
  const queryClient = useQueryClient()
  const saveVersionMutation = useSaveStyleVersionMutation()
  const { version } = snapshot
  const category = version.categories.find((item) => String(item.number) === categoryFilter)
  const selectedRow = version.categories
    .flatMap((item) =>
      item.styles.map((style) => ({
        key: styleKey(item.number, style.code),
        categoryNumber: item.number,
        categoryName: item.name,
        style,
      })),
    )
    .find((row) => row.key === selected)

  const open = (change: StyleChange) => setEdit({ change, snapshot })
  const close = () => setEdit(undefined)

  const apply = async (
    base: VersionSnapshot,
    categories: StyleCategoryData[],
    message: string,
    selection = selected,
  ) => {
    try {
      await saveVersionMutation.mutateAsync({
        guidelineId,
        snapshot: base,
        body: { label: base.version.label, categories },
      })
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (needsVersionRefresh(failure)) void invalidateStyleVersion(queryClient, base.version.id)
      throw failure
    }
    void invalidateStyleVersion(queryClient, base.version.id)
    onSelection(selection)
    onSaved(message)
  }

  return (
    <section className="mt-7 grid gap-4" aria-labelledby="style-heading">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="style-heading" className="font-serif text-2xl">
          {t("styleList")}
        </h2>
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryButton} onClick={() => open({ kind: "category" })}>
              {t("createCategory")}
            </button>
            {version.categories.length > 0 && (
              <button type="button" className={secondaryButton} onClick={() => open({ kind: "style" })}>
                {t("createStyle")}
              </button>
            )}
          </div>
        )}
      </div>
      {isAdmin && category && (
        <div className="flex flex-wrap gap-2" aria-label={t("categoryAdministration")}>
          <button type="button" className={secondaryButton} onClick={() => open({ kind: "category", category })}>
            {t("editCategory")}
          </button>
          <button type="button" className={dangerButton} onClick={() => open({ kind: "deleteCategory", category })}>
            {t("deleteCategory")}
          </button>
        </div>
      )}
      <StyleTable
        categories={version.categories}
        category={category ? categoryFilter : ""}
        selected={selected}
        onCategory={setCategoryFilter}
        onSelect={(row) => onSelection(selected === row.key ? "" : row.key)}
      />
      {selectedRow && (
        <StyleDetails
          key={selectedRow.key}
          row={selectedRow}
          onClose={() => {
            document.getElementById(`style-row-${selectedRow.key}`)?.focus()
            onSelection("")
          }}
          onEdit={isAdmin ? () => open({ kind: "style", row: selectedRow }) : undefined}
          onDelete={isAdmin ? () => open({ kind: "deleteStyle", row: selectedRow }) : undefined}
        />
      )}
      {isAdmin && edit && (
        <VersionStyleEditor
          change={edit.change}
          snapshot={edit.snapshot}
          categoryNumber={category?.number}
          selected={selected}
          selectedRow={selectedRow}
          onClose={close}
          onApply={apply}
          onCategoryFilter={setCategoryFilter}
        />
      )}
    </section>
  )
}
