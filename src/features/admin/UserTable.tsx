import {
  type ColumnDef,
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"

import { t } from "@/i18n/messages"
import { ServerPagination } from "@/shared/tables/ServerPagination"
import { SortableHeader } from "@/shared/tables/SortableHeader"
import { TablePagination } from "@/shared/tables/TablePagination"
import { useListLocation, useListLocationPageLimit } from "@/shared/tables/useListLocation"
import type { AdminUser } from "@/types"

import { roleLabels } from "./roleLabels"
import {
  rolesFromSearch,
  rolesToSearch,
  type AdminRole,
  roleOptions,
  useRoleFilterPanel,
  UserRoleFilterButton,
  UserRoleFilterPanel,
} from "./UserRoleFilterPanel"

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})

const columns: ColumnDef<typeof features, AdminUser>[] = [
  { accessorKey: "displayName", header: t("name") },
  { id: "email", accessorFn: (user) => user.profile.email ?? "", header: t("email") },
  {
    id: "roles",
    accessorFn: (user) =>
      [...user.roles, ...(user.organizations ?? []).flatMap((org) => org.roles)]
        .map((role) => roleLabels[role])
        .join(", "),
    header: t("rolesLabel"),
    enableSorting: false,
    filterFn: (row, _columnId, selectedRoles: AdminRole[]) =>
      [...row.original.roles, ...(row.original.organizations ?? []).flatMap((org) => org.roles)].some((role) =>
        selectedRoles.includes(role),
      ),
  },
]

type UserTableProps = {
  users: AdminUser[]
  currentUserId: string
  onEdit: (user: AdminUser) => void
  onDelete: (user: AdminUser) => void
  onToggleJudgeActive: (user: AdminUser) => void
  onToggleLocked?: (user: AdminUser) => void
  canLockUsers?: boolean
  updatingJudgeId?: string
  updatingLockId?: string
  serverPage?: { page: number; size: number; totalPages: number; totalItems: number }
}

export const UserTable = ({
  users,
  currentUserId,
  onEdit,
  onDelete,
  onToggleJudgeActive,
  onToggleLocked,
  canLockUsers = false,
  updatingJudgeId,
  updatingLockId,
  serverPage,
}: UserTableProps) => {
  const { params, sorting, pagination, update, onSortingChange, onPaginationChange } = useListLocation("displayName", [
    "displayName",
    "email",
    "roles",
  ])
  const selectedRoles = rolesFromSearch(params.get("roller"))
  const roleFilter = useRoleFilterPanel()
  const table = useTable({
    features,
    data: users,
    columns,
    getRowId: (user) => user.id,
    globalFilterFn: filterFn_includesString,
    enableMultiSort: false,
    autoResetPageIndex: false,
    state: {
      sorting,
      pagination: serverPage ? { ...pagination, pageIndex: 0, pageSize: serverPage.size } : pagination,
      globalFilter: serverPage ? "" : (params.get("sok") ?? ""),
      columnFilters:
        serverPage || selectedRoles.length === roleOptions.length ? [] : [{ id: "roles", value: selectedRoles }],
    },
    onSortingChange,
    onPaginationChange,
  })
  useListLocationPageLimit(
    serverPage ? serverPage.page : table.state.pagination.pageIndex,
    serverPage?.totalPages ?? table.getPageCount(),
    update,
  )
  const rows = table.getRowModel().rows
  const matchCount = serverPage?.totalItems ?? table.getFilteredRowModel().rows.length

  return (
    <div className="grid gap-4">
      <label className="sm:max-w-sm">
        {t("searchUsers")}{" "}
        <input
          type="search"
          value={params.get("sok") ?? ""}
          onChange={(event) => {
            update({ sok: event.target.value, side: undefined }, true)
          }}
        />
      </label>
      <div className="overflow-x-auto rounded-xl border border-line-subtle">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{t("registeredUsers")}</caption>
          <thead className="bg-surface-subtle">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <SortableHeader
                    key={header.id}
                    sort={header.column.getIsSorted()}
                    onSort={header.column.getToggleSortingHandler()}
                    controls={
                      header.column.id === "roles" && (
                        <UserRoleFilterButton
                          selected={selectedRoles}
                          open={roleFilter.open}
                          id={roleFilter.id}
                          triggerRef={roleFilter.triggerRef}
                          onToggle={roleFilter.toggle}
                        />
                      )
                    }
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </SortableHeader>
                ))}
                <th scope="col" className="px-3">
                  {t("actions")}
                </th>
              </tr>
            ))}
          </thead>
          {roleFilter.open && (
            <UserRoleFilterPanel
              selected={selectedRoles}
              id={roleFilter.id}
              firstRoleRef={roleFilter.firstRoleRef}
              panelRef={roleFilter.panelRef}
              colSpan={columns.length + 1}
              onChange={(roles) => update({ roller: rolesToSearch(roles), side: undefined })}
            />
          )}
          <tbody className="divide-y divide-surface-highlight">
            {rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext()) || "–"}
                  </td>
                ))}
                <td className="px-3 py-3">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      className="underline"
                      aria-label={t("editNamedUser", {
                        name: row.original.profile.email ?? row.original.displayName,
                      })}
                      onClick={() => onEdit(row.original)}
                    >
                      {t("edit")}
                    </button>
                    {(row.original.organizations ?? []).some((org) => org.roles.includes("JUDGE")) && (
                      <button
                        type="button"
                        className="underline"
                        aria-label={t(!row.original.judgeActive ? "activateNamedJudge" : "deactivateNamedJudge", {
                          name: row.original.profile.email ?? row.original.displayName,
                        })}
                        disabled={updatingJudgeId === row.original.id}
                        aria-busy={updatingJudgeId === row.original.id}
                        onClick={() => onToggleJudgeActive(row.original)}
                      >
                        {t(!row.original.judgeActive ? "activateJudge" : "deactivateJudge")}
                      </button>
                    )}
                    {canLockUsers && row.original.id !== currentUserId && (
                      <button
                        type="button"
                        className="underline"
                        aria-label={t(row.original.locked ? "unlockNamedUser" : "lockNamedUser", {
                          name: row.original.profile.email ?? row.original.displayName,
                        })}
                        disabled={updatingLockId === row.original.id}
                        aria-busy={updatingLockId === row.original.id}
                        onClick={() => onToggleLocked?.(row.original)}
                      >
                        {t(row.original.locked ? "unlockUser" : "lockUser")}
                      </button>
                    )}
                    {row.original.id !== currentUserId && (
                      <button
                        type="button"
                        className="error underline"
                        aria-label={t("deleteNamedUser", {
                          name: row.original.profile.email ?? row.original.displayName,
                        })}
                        onClick={() => onDelete(row.original)}
                      >
                        {t("deleteAction")}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-3 py-4">
                  {t("noUsersFound")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <output>{t(matchCount === 1 ? "singleUserCount" : "userCount", { count: matchCount })}</output>
        {serverPage ? (
          <ServerPagination
            page={serverPage.page}
            totalPages={serverPage.totalPages}
            size={serverPage.size}
            onSizeChange={(size) => update({ size: String(size), side: undefined }, true)}
            onPageChange={(page) => update({ side: page ? String(page + 1) : undefined })}
          />
        ) : (
          matchCount > 0 && <TablePagination table={table} />
        )}
      </div>
    </div>
  )
}
