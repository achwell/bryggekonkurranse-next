import "server-only"

export const DEMO_ORGANIZATION_ID = "00000000-0000-0000-0000-000000000001"
export const DEMO_FIXTURE_USER_ID_PREFIX = "e1000000-0000-4000-8000-"

export const isDemoOrganization = (organizationId: string | null | undefined) =>
  organizationId?.toLowerCase() === DEMO_ORGANIZATION_ID

export const isDemoFixtureUser = (userId: string | null | undefined) =>
  userId?.toLowerCase().startsWith(DEMO_FIXTURE_USER_ID_PREFIX) === true

export const userMatchesTenant = (userId: string, organizationId: string | null | undefined) =>
  isDemoFixtureUser(userId) === isDemoOrganization(organizationId)

export const organizationsShareTenant = (
  sourceOrganizationId: string | null | undefined,
  targetOrganizationId: string | null | undefined,
) => isDemoOrganization(sourceOrganizationId) === isDemoOrganization(targetOrganizationId)
