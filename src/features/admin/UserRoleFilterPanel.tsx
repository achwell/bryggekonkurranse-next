import { type RefObject, useEffect, useId, useRef, useState } from "react"

import { t } from "@/i18n/messages"
import { SelectionButtons } from "@/shared/forms/SelectionButtons"
import type { OrganizationRole, Role } from "@/types"

import { roleLabels } from "./roleLabels"

export type AdminRole = OrganizationRole | Role
export const roleOptions: AdminRole[] = ["ADMIN", "ORGANIZER", "BREWER", "JUDGE", "MASTER"]

export const rolesFromSearch = (value: string | null): AdminRole[] => {
  if (value === "ingen") return []
  const values = value?.split(",") ?? []
  const roles = roleOptions.filter((role) => values.includes(role))
  return roles.length ? roles : roleOptions
}

export const rolesToSearch = (roles: AdminRole[]) =>
  roles.length === roleOptions.length
    ? undefined
    : roleOptions.filter((role) => roles.includes(role)).join(",") || "ingen"

export const useRoleFilterPanel = () => {
  const [open, setOpen] = useState(false)
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const firstRoleRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLTableSectionElement>(null)

  useEffect(() => {
    if (!open) return
    firstRoleRef.current?.focus()
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !(event.target instanceof Node)) return
      if (event.target !== triggerRef.current && !panelRef.current?.contains(event.target)) return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener("keydown", dismiss)
    return () => document.removeEventListener("keydown", dismiss)
  }, [open])

  return {
    open,
    id,
    triggerRef,
    firstRoleRef,
    panelRef,
    toggle: () => setOpen((previous) => !previous),
  }
}

export const UserRoleFilterButton = ({
  selected,
  open,
  id,
  triggerRef,
  onToggle,
}: {
  selected: AdminRole[]
  open: boolean
  id: string
  triggerRef: RefObject<HTMLButtonElement | null>
  onToggle: () => void
}) => (
  <button
    type="button"
    className="mr-3 shrink-0 whitespace-nowrap text-accent-strong underline underline-offset-2"
    ref={triggerRef}
    aria-expanded={open}
    aria-controls={open ? id : undefined}
    onClick={onToggle}
  >
    {t("filterByRole")}
    {selected.length !== roleOptions.length && ` (${selected.length}/${roleOptions.length})`}
  </button>
)

export const UserRoleFilterPanel = ({
  selected,
  id,
  firstRoleRef,
  panelRef,
  colSpan,
  onChange,
}: {
  selected: AdminRole[]
  id: string
  firstRoleRef: RefObject<HTMLInputElement | null>
  panelRef: RefObject<HTMLTableSectionElement | null>
  colSpan: number
  onChange: (roles: AdminRole[]) => void
}) => (
  <tbody ref={panelRef} id={id} className="border-b border-line-subtle bg-surface-subtle">
    <tr>
      <td colSpan={colSpan} className="p-3">
        <fieldset aria-label={t("filterByRole")} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {roleOptions.map((role, index) => (
            <label key={role}>
              <input
                type="checkbox"
                value={role}
                ref={index === 0 ? firstRoleRef : undefined}
                checked={selected.includes(role)}
                onChange={(event) =>
                  onChange(event.target.checked ? [...selected, role] : selected.filter((value) => value !== role))
                }
              />
              {roleLabels[role]}
            </label>
          ))}
          <SelectionButtons selectAll={() => onChange(roleOptions)} clearAll={() => onChange([])} />
        </fieldset>
      </td>
    </tr>
  </tbody>
)
