import { useQueryClient } from "@tanstack/react-query"
import { type SubmitEvent, useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError, type OrganizationRecord } from "@/api/client"
import { t } from "@/i18n/messages"
import { dangerButton, primaryButton, secondaryButton } from "@/shared/buttonStyles"

import {
  invalidateOrganizations,
  invalidateOrganizationsQuery,
  useCreateOrganizationMutation,
  useDeleteOrganizationMutation,
  useOrganizationsQuery,
  useSetOrganizationLockedMutation,
  useUpdateOrganizationMutation,
} from "./organizationsApi"

export const Organizations = () => {
  const dispatch = useDispatch()
  const queryClient = useQueryClient()
  const organizationsQuery = useOrganizationsQuery()
  const createOrganizationMutation = useCreateOrganizationMutation()
  const updateOrganizationMutation = useUpdateOrganizationMutation()
  const lockOrganizationMutation = useSetOrganizationLockedMutation()
  const deleteOrganizationMutation = useDeleteOrganizationMutation()
  const [name, setName] = useState("")
  const [organizationNumber, setOrganizationNumber] = useState("")
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  const save = async (operation: () => Promise<unknown>, success: string) => {
    setBusy(true)
    setError("")
    setNotice("")
    try {
      await operation()
      dispatch(invalidateOrganizations())
      await invalidateOrganizationsQuery(queryClient)
      setNotice(success)
    } catch (failure) {
      setError(
        failure instanceof ApiRequestError && failure.status === 409
          ? t("organizationIsInUseOrNameExists")
          : t("couldNotSaveOrganization"),
      )
    } finally {
      setBusy(false)
    }
  }

  const create = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) return
    await save(
      () => createOrganizationMutation.mutateAsync({ name: nextName, organizationNumber, logoDataUrl }),
      t("organizationCreated"),
    )
    setName("")
    setOrganizationNumber("")
    setLogoDataUrl(null)
  }

  return (
    <section className="grid gap-5">
      <h1>{t("organizationAdministration")}</h1>
      {notice && <output className="notice">{notice}</output>}
      {(error || organizationsQuery.isError) && (
        <p className="error" role="alert">
          {error || t("couldNotLoadOrganizations")}
        </p>
      )}
      <form className="flex flex-wrap items-end gap-3" onSubmit={create}>
        <label className="grid gap-1">
          {t("organizationName")}
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={160} required />
        </label>
        <label className="grid gap-1">
          {t("organizationNumber")}
          <input
            value={organizationNumber}
            onChange={(event) => setOrganizationNumber(event.target.value.replace(/\D/g, "").slice(0, 9))}
            inputMode="numeric"
            pattern="[0-9]{9}"
            minLength={9}
            maxLength={9}
            required
          />
        </label>
        <OrganizationLogoInput value={logoDataUrl} onChange={setLogoDataUrl} />
        <button className={primaryButton} disabled={busy}>
          {t("createOrganization")}
        </button>
      </form>
      {organizationsQuery.isLoading ? (
        <output>{t("loadingOrganizations")}</output>
      ) : (
        <ul className="grid gap-3">
          {(organizationsQuery.data ?? []).map((organization) => (
            <OrganizationRow
              key={organization.id}
              organization={organization}
              busy={busy}
              save={save}
              update={(id, name, number, logo) =>
                updateOrganizationMutation.mutateAsync({ id, name, organizationNumber: number, logoDataUrl: logo })
              }
              setLocked={(id, locked) => lockOrganizationMutation.mutateAsync({ id, locked })}
              remove={(id) => deleteOrganizationMutation.mutateAsync(id)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

const OrganizationRow = ({
  organization,
  busy,
  save,
  update,
  setLocked,
  remove,
}: {
  organization: OrganizationRecord
  busy: boolean
  save: (operation: () => Promise<unknown>, success: string) => Promise<void>
  update: (id: string, name: string, number: string, logo: string | null) => Promise<unknown>
  setLocked: (id: string, locked: boolean) => Promise<unknown>
  remove: (id: string) => Promise<unknown>
}) => {
  const [name, setName] = useState(organization.name)
  const [organizationNumber, setOrganizationNumber] = useState(organization.organizationNumber)
  const [logoDataUrl, setLogoDataUrl] = useState(organization.logoDataUrl)
  return (
    <li className="flex flex-wrap items-end gap-3 rounded border border-line-subtle p-3">
      <label className="grid min-w-64 flex-1 gap-1">
        {t("organizationName")}
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={160} required />
      </label>
      <label className="grid gap-1">
        {t("organizationNumber")}
        <input
          value={organizationNumber}
          onChange={(event) => setOrganizationNumber(event.target.value.replace(/\D/g, "").slice(0, 9))}
          inputMode="numeric"
          pattern="[0-9]{9}"
          minLength={9}
          maxLength={9}
          required
        />
      </label>
      <OrganizationLogoInput value={logoDataUrl} onChange={setLogoDataUrl} />
      <button
        type="button"
        className={secondaryButton}
        disabled={
          busy ||
          (name.trim() === organization.name &&
            organizationNumber === organization.organizationNumber &&
            logoDataUrl === organization.logoDataUrl)
        }
        onClick={() =>
          void save(
            () => update(organization.id, name.trim(), organizationNumber, logoDataUrl),
            t("organizationUpdated"),
          )
        }
      >
        {t("saveChanges")}
      </button>
      <button
        type="button"
        className={secondaryButton}
        disabled={busy}
        onClick={() =>
          void save(
            () => setLocked(organization.id, !organization.locked),
            organization.locked ? t("organizationUnlocked") : t("organizationLocked"),
          )
        }
      >
        {t(organization.locked ? "unlockOrganization" : "lockOrganization")}
      </button>
      <button
        type="button"
        className={dangerButton}
        disabled={busy}
        onClick={() => void save(() => remove(organization.id), t("organizationDeleted"))}
      >
        {t("deleteAction")}
      </button>
    </li>
  )
}

const OrganizationLogoInput = ({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string | null) => void
}) => (
  <div className="grid gap-1">
    <label>
      {t("organizationLogo")}
      <input
        type="file"
        accept="image/png,image/jpeg"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (!file) return
          if (file.size > 2 * 1024 * 1024 || !["image/png", "image/jpeg"].includes(file.type)) {
            event.target.setCustomValidity(t("invalidOrganizationLogo"))
            event.target.reportValidity()
            return
          }
          event.target.setCustomValidity("")
          const reader = new FileReader()
          reader.onload = () => {
            if (typeof reader.result === "string") onChange(reader.result)
          }
          reader.readAsDataURL(file)
        }}
      />
    </label>
    {value && (
      <div className="flex items-center gap-2">
        <img className="size-10 object-contain" src={value} alt={t("organizationLogo")} />
        <button type="button" className={secondaryButton} onClick={() => onChange(null)}>
          {t("removeOrganizationLogo")}
        </button>
      </div>
    )}
  </div>
)
