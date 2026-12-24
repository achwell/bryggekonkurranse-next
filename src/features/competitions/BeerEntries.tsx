import { useState } from "react"
import { useDispatch } from "react-redux"

import { ApiRequestError } from "@/api/client"
import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import { t } from "@/i18n/messages"
import { dangerButton, primaryButton, secondaryButton } from "@/shared/buttonStyles"
import { DisqualificationNotice } from "@/shared/DisqualificationNotice"
import { formatStyleCode } from "@/shared/formatStyleCode"
import { EditDialog, InputError } from "@/shared/forms/EditDialog"
import { LoadError } from "@/shared/LoadError"
import { ServerPagination } from "@/shared/tables/ServerPagination"
import { useOsloToday } from "@/shared/useOsloToday"
import type { BeerEntryDetails, CompetitionDetails } from "@/types"

import { useBeerEntriesPageQuery } from "./beerEntriesApi"
import { BeerEntryEditor } from "./BeerEntryEditor"
import {
  useCreateBeerEntryMutation,
  useDeleteBeerEntryMutation,
  useUpdateBeerEntryMutation,
} from "./beerEntryMutationsApi"
import { invalidateEntryChange } from "./competitionChanges"
import { EntryMeasurementsDetails, EntryStyleFieldsDetails } from "./EntrySubmittedDetails"

type Editor = { kind: "create" } | { kind: "edit" | "delete"; entry: BeerEntryDetails }

export const BeerEntries = ({
  competition,
  refreshSession,
}: {
  competition: CompetitionDetails
  refreshSession: () => Promise<void>
}) => {
  const dispatch = useDispatch()
  const createEntryMutation = useCreateBeerEntryMutation()
  const updateEntryMutation = useUpdateBeerEntryMutation()
  const deleteEntryMutation = useDeleteBeerEntryMutation()
  const competitionId = competition.id
  const today = useOsloToday()
  const registrationClosed = !!competition.registrationDeadline && competition.registrationDeadline < today
  const canEditEntries = competition.status === "REGISTRATION" && !registrationClosed
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [search, setSearch] = useState("")
  const [direction, setDirection] = useState<"asc" | "desc">("asc")
  const query = useBeerEntriesPageQuery({ competitionId, page, size, search, direction })
  const [editor, setEditor] = useState<Editor>()
  const [notice, setNotice] = useState("")
  const closeEditor = () => setEditor(undefined)

  const save = async (action: () => Promise<unknown>, message: string) => {
    try {
      await action()
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      if (failure instanceof ApiRequestError) {
        if (failure.status === 404) void query.refetch()
        if (failure.status === 422) {
          throw new InputError(t("thisStyleIsNoLongerAvailableReopenTheForm"))
        }
      }
      throw failure
    }
    dispatch(invalidateEntryChange(competitionId))
    setNotice(message)
  }

  return (
    <section className="grid gap-3 border-t border-line-subtle pt-4" aria-label={t("myEntries")}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-serif text-xl">{t("myEntries")}</h3>
        {canEditEntries && competition.styleVersions.length > 0 && (
          <button type="button" className={primaryButton} onClick={() => setEditor({ kind: "create" })}>
            {t("enterAnItem")}
          </button>
        )}
      </div>
      {!canEditEntries && (
        <p>{registrationClosed ? t("registrationDeadlinePassed") : t("entriesOnlyDuringRegistration")}</p>
      )}
      {notice && <output className="notice">{notice}</output>}
      {query.isLoading && <output>{t("loadingEntries")}</output>}
      {query.isError && <LoadError retry={query.refetch}>{t("couldNotLoadTheEntries")}</LoadError>}
      {competition.styleVersions.length === 0 && <p>{t("noStyleGuidelinesHaveBeenSelectedForThisCompetition")}</p>}
      {query.data && (
        <div className="grid gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <label>
              {t("searchEntries")}{" "}
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(0)
                }}
              />
            </label>
            <label>
              {t("name")}{" "}
              <select
                value={direction}
                onChange={(event) => {
                  setDirection(event.target.value as "asc" | "desc")
                  setPage(0)
                }}
              >
                <option value="asc">↑</option>
                <option value="desc">↓</option>
              </select>
            </label>
            <span className="text-sm">{query.data.totalItems}</span>
          </div>
          {query.data.totalItems === 0 ? (
            <p>{search ? t("noCompetitionEntries") : t("youHaveNoEntriesInThisCompetition")}</p>
          ) : (
            <ul className="divide-y divide-line-subtle rounded-xl border border-line-subtle bg-white">
              {query.data.items.map((entry) => (
                <li className="flex flex-wrap items-start justify-between gap-3 p-3" key={entry.id}>
                  <div className="max-w-full break-words">
                    <h4 className="font-semibold">{entry.name}</h4>
                    <p className="text-sm text-accent-strong">
                      {formatStyleCode(entry.style.categoryNumber, entry.style.code)} · {entry.style.name} ·{" "}
                      {entry.style.guidelineName} {entry.style.versionLabel}
                    </p>
                    {entry.description && <p className="mt-1 whitespace-pre-wrap text-sm">{entry.description}</p>}
                    {entry.disqualificationComment && (
                      <DisqualificationNotice comment={entry.disqualificationComment} />
                    )}
                    <EntryStyleFieldsDetails fields={entry.customFields} />
                    <EntryMeasurementsDetails measurements={entry} />
                  </div>
                  {canEditEntries && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() => setEditor({ kind: "edit", entry })}
                      >
                        {t("editEntry")}
                      </button>
                      <button
                        type="button"
                        className={dangerButton}
                        onClick={() => setEditor({ kind: "delete", entry })}
                      >
                        {t("deleteEntry")}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ServerPagination
            page={page}
            totalPages={query.data.totalPages}
            size={size}
            onSizeChange={(nextSize) => {
              setSize(nextSize)
              setPage(0)
            }}
            onPageChange={setPage}
          />
        </div>
      )}
      {editor?.kind === "create" && (
        <BeerEntryEditor
          competitionId={competitionId}
          conflictMessage={t("entriesAreClosedBecauseTheFinalsHaveStartedOr")}
          onClose={closeEditor}
          onSave={(body) =>
            save(
              () => createEntryMutation.mutateAsync({ path: { competitionId }, body, throwOnError: true }),
              t("entrySubmitted"),
            )
          }
        />
      )}
      {editor?.kind === "edit" && (
        <BeerEntryEditor
          competitionId={competitionId}
          entry={editor.entry}
          conflictMessage={t("theStyleCannotBeChangedIfTheEntryIs")}
          onClose={closeEditor}
          onSave={(body) =>
            save(
              () =>
                updateEntryMutation.mutateAsync({
                  path: { competitionId, entryId: editor.entry.id },
                  body,
                  throwOnError: true,
                }),
              t("entryUpdated"),
            )
          }
        />
      )}
      {canEditEntries && editor?.kind === "delete" && (
        <EditDialog
          title={t("deleteEntry")}
          submitLabel={t("deleteEntry")}
          conflictMessage={t("registrationDeadlinePassed")}
          destructive
          onClose={closeEditor}
          onSubmit={() =>
            save(
              () =>
                deleteEntryMutation.mutateAsync({
                  path: { competitionId, entryId: editor.entry.id },
                  throwOnError: true,
                }),
              t("entryDeleted"),
            )
          }
        >
          <p>
            {t("withdrawTheEntry")} <strong>{editor.entry.name}</strong>?
          </p>
        </EditDialog>
      )}
    </section>
  )
}
