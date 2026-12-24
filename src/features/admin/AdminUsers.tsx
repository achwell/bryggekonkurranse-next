import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import { isSessionError } from "@/features/auth/sessionErrors"
import { t } from "@/i18n/messages"
import { dangerButton, primaryButton, secondaryButton } from "@/shared/buttonStyles"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"
import type { AdminUser } from "@/types"

import {
  useDeleteAdminUserMutation,
  useSetAdminJudgeActiveMutation,
  useSetAdminUserLockedMutation,
} from "./adminUserMutationsApi"
import { invalidateAdminUsers, invalidateAdminUsersQueries, useAdminUsersPageQuery } from "./adminUsersApi"
import { UserEditor } from "./UserEditor"
import { UserTable } from "./UserTable"

type View = { kind: "list" } | { kind: "create" } | { kind: "edit" | "delete"; user: AdminUser }

export const AdminUsers = ({
  currentUserId,
  isMaster,
  refreshSession,
  organizations = [],
}: {
  currentUserId: string
  isMaster?: boolean
  refreshSession: () => Promise<void>
  organizations?: { id: string; name: string; roles: string[] }[]
}) => {
  const [organizationId, setOrganizationId] = useState(
    organizations.find((org) => org.roles.includes("ADMIN"))?.id ?? organizations[0]?.id ?? "",
  )
  const [view, setView] = useState<View>({ kind: "list" })
  const deleteUserMutation = useDeleteAdminUserMutation()
  const judgeActiveMutation = useSetAdminJudgeActiveMutation()
  const userLockedMutation = useSetAdminUserLockedMutation()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const dispatch = useDispatch()
  const [notice, setNotice] = useState("")
  const [deleteError, setDeleteError] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [updatingJudgeId, setUpdatingJudgeId] = useState<string>()
  const [updatingLockId, setUpdatingLockId] = useState<string>()
  const list = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const requestedSize = Number(searchParams.get("size"))
  const pageSize = [10, 25, 50, 100].includes(requestedSize) ? requestedSize : 10
  const requestedPage = Math.max(0, Number(searchParams.get("side") ?? "1") - 1)
  const [sortColumn, sortDirection] = (searchParams.get("sortering") ?? "displayName.asc").split(".")
  const query = useAdminUsersPageQuery({
    page: Number.isSafeInteger(requestedPage) ? requestedPage : 0,
    size: pageSize,
    search: searchParams.get("sok") ?? "",
    roles: searchParams.get("roller") ?? "",
    sort: sortColumn === "email" ? "email" : "displayName",
    direction: sortDirection === "desc" ? "desc" : "asc",
  })

  useEffect(() => {
    if (view.kind !== "list" || query.isLoading || !returnFocus.current) {
      return
    }
    const previous = returnFocus.current
    returnFocus.current = null
    if (query.data && previous.isConnected) {
      previous.focus()
    } else {
      list.current?.querySelector<HTMLElement>('input[type="search"], button')?.focus()
    }
  }, [query.data, query.isLoading, view.kind])

  const close = () => {
    setView({ kind: "list" })
    setDeleteError("")
  }

  const saved = (message: string) => {
    setNotice(message)
    if (view.kind === "edit" && view.user.id === currentUserId) {
      void refreshSession().catch(() => {})
    }
    dispatch(invalidateAdminUsers())
    void invalidateAdminUsersQueries(queryClient)
    close()
  }

  const accessLost = () => {
    setNotice("")
    close()
    void refreshSession().catch(() => {})
  }

  const remove = async (user: AdminUser) => {
    setDeleting(true)
    setDeleteError("")
    try {
      await deleteUserMutation.mutateAsync({ path: { id: user.id }, throwOnError: true })
      saved(t("userDeleted"))
    } catch (error_) {
      if (isSessionError(error_)) {
        accessLost()
      } else if (error_ instanceof ApiRequestError && error_.status === 404) {
        saved(t("thisUserNoLongerExists"))
      } else {
        setDeleteError(t("couldNotDeleteTheUserPleaseTryAgain"))
      }
    } finally {
      setDeleting(false)
    }
  }

  const toggleJudgeActive = async (user: AdminUser) => {
    setUpdatingJudgeId(user.id)
    try {
      await judgeActiveMutation.mutateAsync({
        path: { id: user.id },
        body: { active: !user.judgeActive },
        throwOnError: true,
      })
      saved(!user.judgeActive ? t("judgeMarkedActive") : t("judgeMarkedInactive"))
    } catch (error_) {
      if (isSessionError(error_)) {
        accessLost()
      } else if (error_ instanceof ApiRequestError && error_.status === 404) {
        saved(t("thisUserNoLongerExists"))
      } else {
        setNotice(t("couldNotUpdateJudgeStatus"))
      }
    } finally {
      setUpdatingJudgeId(undefined)
    }
  }

  const toggleLocked = async (user: AdminUser) => {
    setUpdatingLockId(user.id)
    try {
      await userLockedMutation.mutateAsync({ id: user.id, locked: !user.locked })
      saved(!user.locked ? t("userLocked") : t("userUnlocked"))
    } catch (error_) {
      if (isSessionError(error_)) accessLost()
      else setNotice(t("couldNotUpdateUserLock"))
    } finally {
      setUpdatingLockId(undefined)
    }
  }

  const open = (next: View) => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setView(next)
  }

  const tableUsers = query.data?.items
  const accessDenied = query.isError && isSessionError(query.error)
  return (
    <>
      {(view.kind === "create" || view.kind === "edit") && (
        <UserEditor
          user={view.kind === "edit" ? view.user : undefined}
          onSaved={saved}
          onCancel={close}
          onAccessLost={accessLost}
          organizationId={organizationId}
        />
      )}
      {view.kind === "delete" && (
        <>
          <h1>{t("deleteUser")}</h1>
          <p>
            {t("permanentlyDeleteTheAccountBelongingTo")}{" "}
            <strong>{view.user.profile.email ?? view.user.displayName}</strong> {t("permanently")}
          </p>
          {deleteError && (
            <p role="alert" className="error mt-3">
              {deleteError}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3" aria-busy={deleting}>
            <button type="button" className={dangerButton} disabled={deleting} onClick={() => remove(view.user)}>
              {t("deleteUser")}
            </button>
            <button type="button" className={secondaryButton} disabled={deleting} onClick={close}>
              {t("cancel")}
            </button>
          </div>
        </>
      )}
      <div ref={list} hidden={view.kind !== "list"}>
        <h1>{t("userAdministration")}</h1>
        {organizations.length > 0 && (
          <label className="mb-4 block">
            {t("organization")}
            <select
              className="ml-3 rounded border p-2"
              value={organizationId}
              onChange={(event) => setOrganizationId(event.target.value)}
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {query.data && (
          <button type="button" className={`${primaryButton} mb-4 block`} onClick={() => open({ kind: "create" })}>
            {t("createUser")}
          </button>
        )}
        {notice && <output className="notice mb-4 block">{notice}</output>}
        {query.isLoading && <output>{t("loadingUsers")}</output>}
        {query.isError && (
          <>
            <p className="error" role="alert">
              {accessDenied ? t("youDoNotHaveAccessToUserAdministration") : t("couldNotLoadUsers")}
            </p>
            {!accessDenied && (
              <button type="button" className="switch" onClick={() => void query.refetch()}>
                {t("tryAgain")}
              </button>
            )}
          </>
        )}
        {tableUsers && (
          <div>
            <UserTable
              users={tableUsers}
              currentUserId={currentUserId}
              onEdit={(user) => open({ kind: "edit", user })}
              onDelete={(user) => open({ kind: "delete", user })}
              onToggleJudgeActive={toggleJudgeActive}
              onToggleLocked={toggleLocked}
              canLockUsers={isMaster}
              updatingJudgeId={updatingJudgeId}
              updatingLockId={updatingLockId}
              serverPage={{
                page: tableUsers ? (query.data?.page ?? 0) : 0,
                size: pageSize,
                totalPages: query.data?.totalPages ?? 0,
                totalItems: query.data?.totalItems ?? 0,
              }}
            />
          </div>
        )}
      </div>
    </>
  )
}
