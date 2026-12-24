import { useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { paths } from "@/app/paths"
import { JudgeAssignments } from "@/features/judging/JudgeAssignments"
import { OrganizerJudging } from "@/features/judging/OrganizerJudging"
import { CompetitionResults } from "@/features/results/CompetitionResults"
import { t } from "@/i18n/messages"
import { dangerButton, secondaryButton } from "@/shared/buttonStyles"
import { formatDate } from "@/shared/formatDate"
import { useOsloToday } from "@/shared/useOsloToday"
import type { CompetitionDetails } from "@/types"

import { BeerEntries } from "./BeerEntries"
import { competitionStatusLabel, type CompetitionStatus } from "./competitionStatus"
import { getCompetitionTabs, type CompetitionTab } from "./competitionTabs"
import type { CompetitionWorkspaceContext, CompetitionWorkspaceEditorSelection } from "./CompetitionWorkspace"
import { useCompetitionAccess } from "./useCompetitionAccess"
type DetailContext = Omit<CompetitionWorkspaceContext, "selected"> & {
  selected: CompetitionDetails
  onEdit: (editor: Exclude<CompetitionWorkspaceEditorSelection, { kind: "create" }>) => void
  onStatusChange: (status: CompetitionStatus) => Promise<void>
}
type Props = { context: DetailContext }

export const CompetitionDetailView = (props: Props) => {
  const { selected, profile, onBack, onEdit, onStatusChange, refreshSession, ownEntryIds } = props.context
  const searchParams = useSearchParams()
  const { canManage, canManageOrganizers } = useCompetitionAccess(profile)
  const [activeTab, setActiveTab] = useState<CompetitionTab>(() => {
    if (searchParams.get("mobil") === "dommer") return "judging"
    if (searchParams.get("mobil") === "brygger") return "entries"
    return "results"
  })
  const [statusChangeError, setStatusChangeError] = useState(false)
  const today = useOsloToday()
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())
  const tabs = getCompetitionTabs({
    canOrganize: canManage(selected) && selected.status !== "ARCHIVED" && selected.status !== "COMPLETED",
    profile,
    status: selected.status,
    organizationId: selected.organizationId,
  })
  const selectedTab = tabs.some(({ id }) => id === activeTab) ? activeTab : "results"
  const statusActions: Record<
    CompetitionStatus,
    { status: CompetitionStatus; label: () => string; disabled?: boolean }[]
  > = {
    PLANNING: [{ status: "REGISTRATION", label: () => t("startRegistration") }],
    REGISTRATION: [
      { status: "JUDGING", label: () => t("startJudging"), disabled: !selected.readyForJudging },
      { status: "PLANNING", label: () => t("returnToPlanning"), disabled: selected.hasEntries },
    ],
    JUDGING: [
      { status: "COMPLETED", label: () => t("endJudging") },
      {
        status: "REGISTRATION",
        label: () => t("returnToRegistration"),
        disabled:
          selected.hasJudgingBeenDone || (!!selected.registrationDeadline && selected.registrationDeadline < today),
      },
    ],
    COMPLETED: [
      { status: "JUDGING", label: () => t("returnToJudging") },
      { status: "ARCHIVED", label: () => t("archiveCompetition") },
    ],
    ARCHIVED: [{ status: "COMPLETED", label: () => t("reopenCompetition") }],
  }

  return (
    <section
      className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-line-subtle bg-surface-subtle p-4 sm:p-6"
      aria-label={selected.name}
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:flex-wrap">
        <div>
          <h2 className="wrap-anywhere font-serif text-2xl">{selected.name}</h2>
          {selected.eventDate && (
            <time className="text-sm" dateTime={selected.eventDate}>
              {formatDate(selected.eventDate)}
            </time>
          )}
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          {canManage(selected) && selected.status !== "ARCHIVED" && selected.status !== "COMPLETED" && (
            <>
              <button
                type="button"
                className={secondaryButton}
                onClick={() => onEdit({ kind: "edit", competition: selected })}
              >
                {t("editCompetition")}
              </button>
            </>
          )}
          {canManage(selected) && selected.status === "PLANNING" && (
            <>
              <button
                type="button"
                className={dangerButton}
                onClick={() => onEdit({ kind: "delete", competition: selected })}
              >
                {t("deleteCompetition")}
              </button>
            </>
          )}
          {canManageOrganizers(selected) && selected.status === "PLANNING" && (
            <button
              type="button"
              className={secondaryButton}
              onClick={() => onEdit({ kind: "organizers", competition: selected })}
            >
              {t("manageOrganizers")}
            </button>
          )}
          <button type="button" className={secondaryButton} onClick={onBack}>
            {t("backToCompetitions")}
          </button>
        </div>
      </div>
      <p>
        {t("competitionStatus")}: <strong>{competitionStatusLabel(selected.status)}</strong>
      </p>
      {canManage(selected) && (
        <div className="flex flex-wrap gap-2" aria-label={t("competitionStatusActions")}>
          {(statusActions[selected.status] ?? []).map(({ status, label, disabled }) => (
            <button
              key={status}
              type="button"
              className={secondaryButton}
              disabled={disabled}
              onClick={() => {
                setStatusChangeError(false)
                void onStatusChange(status).catch(() => setStatusChangeError(true))
              }}
            >
              {label()}
            </button>
          ))}
        </div>
      )}
      {selected.status === "REGISTRATION" && !selected.readyForJudging && (
        <p>{t("judgingRequiresCompleteFlights")}</p>
      )}
      {statusChangeError && <p role="alert">{t("competitionStatusChangeFailed")}</p>}
      {selected.registrationDeadline && (
        <p>
          {t("registrationDeadline")} ·{" "}
          <time dateTime={selected.registrationDeadline}>{formatDate(selected.registrationDeadline)}</time>
        </p>
      )}
      {selected.description && <p className="wrap-anywhere whitespace-pre-wrap">{selected.description}</p>}
      <div>
        <h3 className="font-semibold">{t("styleGuidelines")}</h3>
        {selected.styleVersions.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {selected.styleVersions.map((version) => (
              <li key={version.versionId} className="max-w-full wrap-anywhere">
                <Link
                  className={secondaryButton}
                  href={`${paths.styleGuidelines}?samling=${version.guidelineId}&versjon=${version.versionId}`}
                >
                  {version.guidelineName} · {version.versionLabel}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("noVersionsSelected")}</p>
        )}
      </div>
      <div className="grid gap-4">
        <nav className="mobile__role-home grid gap-2 sm:hidden" aria-label={t("competitionStatus")}>
          {tabs.some(({ id }) => id === "judging") && (
            <button type="button" className="mobile__card mobile__role-action" onClick={() => setActiveTab("judging")}>
              <span className="mobile__role-icon" aria-hidden="true">
                ✦
              </span>
              <span>
                <strong>{t("myJudgingAssignments")}</strong>
                <small>{t("reviewEntry")}</small>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          )}
          {tabs.some(({ id }) => id === "entries") && (
            <button type="button" className="mobile__card mobile__role-action" onClick={() => setActiveTab("entries")}>
              <span className="mobile__role-icon" aria-hidden="true">
                ◉
              </span>
              <span>
                <strong>{t("myEntries")}</strong>
                <small>{t("enterAnItem")}</small>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          )}
        </nav>
        <div
          role="tablist"
          aria-label={selected.name}
          className="competition__tabs flex gap-2 overflow-x-auto border-b border-line-subtle"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) tabRefs.current.set(tab.id, node)
                else tabRefs.current.delete(tab.id)
              }}
              id={`competition-tab-${tab.id}`}
              role="tab"
              aria-controls="competition-panel"
              aria-selected={selectedTab === tab.id}
              tabIndex={selectedTab === tab.id ? 0 : -1}
              className="min-h-11 whitespace-nowrap px-3 font-semibold aria-selected:border-b-2 aria-selected:border-malt-400"
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => {
                let direction = 0
                if (event.key === "ArrowRight") direction = 1
                if (event.key === "ArrowLeft") direction = -1
                if (!direction && event.key !== "Home" && event.key !== "End") return
                event.preventDefault()
                let targetIndex = (index + direction + tabs.length) % tabs.length
                if (event.key === "Home") targetIndex = 0
                if (event.key === "End") targetIndex = tabs.length - 1
                const target = tabs[targetIndex]
                setActiveTab(target.id)
                tabRefs.current.get(target.id)?.focus()
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="competition-panel" aria-labelledby={`competition-tab-${selectedTab}`} tabIndex={0}>
          {selectedTab === "results" && (
            <CompetitionResults
              key={`results-${selected.id}`}
              competitionId={selected.id}
              canPublish={canManage(selected) && selected.status === "JUDGING"}
              canDownloadReport={canManage(selected)}
              ownEntryIds={ownEntryIds}
              refreshSession={refreshSession}
            />
          )}
          {selectedTab === "organizing" && canManage(selected) && (
            <OrganizerJudging
              key={`organizer-${selected.id}`}
              competitionId={selected.id}
              versions={selected.styleVersions}
              competition={selected}
              refreshSession={refreshSession}
            />
          )}
          {selectedTab === "judging" && tabs.some(({ id }) => id === "judging") && (
            <JudgeAssignments
              key={`judge-${selected.id}`}
              competitionId={selected.id}
              competitionName={selected.name}
              refreshSession={refreshSession}
            />
          )}
          {selectedTab === "entries" && tabs.some(({ id }) => id === "entries") && (
            <BeerEntries key={selected.id} competition={selected} refreshSession={refreshSession} />
          )}
        </div>
      </div>
    </section>
  )
}
