import type { CompetitionDetails, Profile } from "@/types"

export const useCompetitionAccess = (profile: Profile) => {
  const organizations = profile.organizations ?? []
  const rolesFor = (competition: CompetitionDetails) =>
    organizations.find((org) => org.id === competition.organizationId)?.roles ?? []
  const canManage = (competition: CompetitionDetails) => {
    if (profile.roles.includes("MASTER")) return true
    const roles = rolesFor(competition)
    return (
      roles.includes("ADMIN") ||
      (roles.includes("ORGANIZER") &&
        (competition.organizerId === profile.id || competition.coOrganizerIds.includes(profile.id)))
    )
  }

  const canManageOrganizers = (competition: CompetitionDetails) =>
    profile.roles.includes("MASTER") ||
    rolesFor(competition).includes("ADMIN") ||
    (rolesFor(competition).includes("ORGANIZER") && competition.organizerId === profile.id)

  const canCreate =
    profile.roles.includes("MASTER") ||
    organizations.some((org) => org.roles.includes("ADMIN") || org.roles.includes("ORGANIZER"))
  return { canCreate, canManage, canManageOrganizers }
}
