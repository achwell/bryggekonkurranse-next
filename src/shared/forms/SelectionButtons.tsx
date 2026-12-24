import type { MouseEvent } from "react"

import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"

export const SelectionButtons = ({
  selectAll,
  clearAll,
}: {
  selectAll: (event: MouseEvent<HTMLButtonElement>) => void
  clearAll: (event: MouseEvent<HTMLButtonElement>) => void
}) => (
  <div className="flex flex-wrap gap-2">
    <button type="button" className={secondaryButton} onClick={selectAll}>
      {t("selectAll")}
    </button>
    <button type="button" className={secondaryButton} onClick={clearAll}>
      {t("clearAllSelections")}
    </button>
  </div>
)

export const CheckboxSelectionButtons = ({ name }: { name: string }) => {
  const setChecked = (event: MouseEvent<HTMLButtonElement>, checked: boolean) => {
    const controls = event.currentTarget.form?.elements
    if (!controls) return
    for (const input of Array.from(controls)) {
      if (
        input instanceof HTMLInputElement &&
        input.type === "checkbox" &&
        input.name === name &&
        !input.matches(":disabled") &&
        input.checked !== checked
      ) {
        input.click()
      }
    }
  }

  return (
    <SelectionButtons selectAll={(event) => setChecked(event, true)} clearAll={(event) => setChecked(event, false)} />
  )
}
