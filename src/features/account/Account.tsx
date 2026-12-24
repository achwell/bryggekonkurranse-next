import type { FC } from "react"

import { ProfileForm } from "@/features/profile/ProfileForm"
import { t } from "@/i18n/messages"
import type { Profile } from "@/types"

import { ProfilePictureSettings } from "./ProfilePictureSettings"

const roleNames = {
  ADMIN: t("administrator"),
  ORGANIZER: t("organizer"),
  BREWER: t("brewer"),
  JUDGE: t("judge"),
  MASTER: t("masterRole"),
}
const organizationRoleNames = {
  ADMIN: t("administrator"),
  ORGANIZER: t("organizer"),
  JUDGE: t("judge"),
}

type AccountProps = {
  profile: Profile
  checkingSession: boolean
  refreshSession: () => Promise<void>
}

export const Account: FC<AccountProps> = ({ profile, checkingSession, refreshSession }) => {
  const judgeQualifications = profile.organizations.some((org) => org.roles.includes("JUDGE"))
    ? (profile.judgeQualifications ?? [])
    : undefined

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 sm:gap-8">
      <header className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-accent-strong to-accent px-5 py-7 text-white shadow-lg sm:px-8 sm:py-9">
        <div aria-hidden="true" className="absolute -right-12 -top-20 -z-10 size-64 rounded-full border-[32px] border-white/10" />
        <div className="flex items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/75">{t("myAccount")}</p>
            <h1 className="mt-2 break-words font-serif text-3xl font-bold sm:text-4xl">{profile.name}</h1>
            {profile.roles.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("roles")}>
                {profile.roles.map((role) => (
                  <li key={role} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-semibold text-white">
                    {roleNames[role]}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {profile.pictureUrl && (
            <img
              key={profile.pictureUrl}
              className="size-16 shrink-0 rounded-full border-4 border-white/30 object-cover shadow-md sm:size-20"
              src={profile.pictureUrl}
              alt={t("profilePicture")}
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.hidden = true
              }}
            />
          )}
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)] lg:gap-6">
        <section className="min-w-0 rounded-2xl border border-line-subtle bg-white p-5 shadow-sm sm:p-7" aria-label={t("profileInformation")}>
          <div className="mb-5 border-b border-line-subtle pb-4">
            <h2 className="font-serif text-2xl font-bold">{t("profileInformation")}</h2>
          {!profile.profileComplete && <p className="hint mb-3">{t("completeTheRequiredProfileFields")}</p>}
          </div>
          <ProfileForm profile={profile.profile} judgeQualifications={judgeQualifications} onSaved={refreshSession} />
        </section>
        <div className="grid gap-5">
          <ProfilePictureSettings
            source={profile.pictureSource}
            customAvailable={profile.customPictureAvailable}
            disabled={checkingSession}
            onSaved={refreshSession}
          />
          {profile.organizations.length > 0 && (
            <section className="rounded-2xl border border-line-subtle bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-serif text-xl font-bold">Organisasjoner</h2>
              <ul className="mt-4 grid gap-3">
                {profile.organizations.map((organization) => (
                  <li key={organization.id} className="flex items-center gap-3 rounded-xl bg-surface-subtle p-3">
                    {organization.logoDataUrl ? (
                      <img src={organization.logoDataUrl} alt="" className="size-10 rounded-lg bg-white object-contain p-1" />
                    ) : (
                      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-highlight font-serif font-bold text-accent-strong">
                        {organization.name.slice(0, 1).toLocaleUpperCase("nb")}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block break-words font-semibold">{organization.name}</span>
                      <span className="block text-sm text-ink-muted">{organization.roles.map((role) => organizationRoleNames[role]).join(", ")}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
