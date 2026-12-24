import { getApiBaseUrl } from "@/api/apiBaseUrl"
import { csrf } from "@/api/generated"
import { client } from "@/api/generated/client.gen"
import { getLocale } from "@/i18n/language"

export {
  getCompetitionResults,
  previewCompetitionResults,
  publishCompetitionResults,
  assignJudge,
  closeJudgingRound,
  createJudgingPanel,
  createJudgingRound,
  deleteJudgingPanel,
  deleteJudgingRound,
  disqualifyAssignedEntry,
  disqualifyEntry,
  reinstateEntry,
  updateJudgingPanel,
  updateJudgingPanelDetails,
  updateJudgingSite,
  getJudgingWorkspace,
  getCompetitionOrganizers,
  updateCompetitionOrganizers,
  listJudgeAssignments,
  removeJudgeAssignment,
  saveJudgeReview,
  createBeerEntry,
  deleteBeerEntry,
  listBeerEntries,
  listEntryStyles,
  getEntryStyleFields,
  updateBeerEntry,
  createCompetition,
  deleteCompetition,
  listCompetitions,
  updateCompetition,
  createStyleGuideline,
  createStyleGuidelineVersion,
  importStyleGuidelineVersion,
  uploadStyleGuidelineVersionSource,
  previewStyleGuidelineImport,
  deleteStyleGuideline,
  deleteStyleGuidelineVersion,
  getStyleGuideline,
  getStyleGuidelineVersion,
  listStyleGuidelines,
  setDefaultStyleGuideline,
  setDefaultStyleVersion,
  updateStyleGuideline,
  updateStyleGuidelineVersion,
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  choosePicture,
  logout,
  profile,
  login,
  register,
  registerOrganization,
  updateProfile,
  uploadPicture,
} from "@/api/generated"

export const setJudgeActive = (options: { path: { id: string }; body: { active: boolean }; throwOnError: true }) =>
  client.put({
    url: "/api/v1/admin/users/{id}/judge-active",
    ...options,
    headers: { "Content-Type": "application/json" },
  })

export const setUserLocked = (id: string, locked: boolean) =>
  client.put({
    url: "/api/v1/admin/users/{id}/lock",
    path: { id },
    body: { locked },
    headers: { "Content-Type": "application/json" },
    throwOnError: true,
  })

export const setOrganizationMembership = (
  organizationId: string,
  userId: string,
  roles: Array<"ADMIN" | "ORGANIZER" | "JUDGE">,
  member: boolean,
) =>
  client.put({
    url: "/api/v1/admin/users/organizations/{organizationId}/memberships",
    path: { organizationId },
    body: { userId, roles, member },
    headers: { "Content-Type": "application/json" },
    throwOnError: true,
  })

export type OrganizationRecord = {
  id: string
  name: string
  organizationNumber: string
  logoDataUrl: string | null
  locked: boolean
}

export const listOrganizations = async (signal?: AbortSignal): Promise<OrganizationRecord[]> => {
  const response = (await client.get({
    url: "/api/v1/admin/organizations",
    signal,
    cache: "no-store",
    throwOnError: true,
  })) as unknown as {
    data: OrganizationRecord[]
  }
  return response.data
}

export const createOrganization = (
  name: string,
  organizationNumber: string,
  logoDataUrl: string | null,
  signal?: AbortSignal,
) =>
  client.post({
    url: "/api/v1/admin/organizations",
    body: { name, organizationNumber, logoDataUrl },
    headers: { "Content-Type": "application/json" },
    signal,
    throwOnError: true,
  })

export const createOrganizationWithAdminAccount = (body: {
  account: { profile: unknown; password: string }
  organization: { name: string; organizationNumber: string; logoDataUrl: string | null }
}) =>
  client.post({
    url: "/api/v1/auth/register-organization",
    body,
    headers: { "Content-Type": "application/json" },
    throwOnError: true,
  })

export const updateOrganization = (
  id: string,
  name: string,
  organizationNumber: string,
  logoDataUrl: string | null,
  signal?: AbortSignal,
) =>
  client.put({
    url: "/api/v1/admin/organizations/{id}",
    path: { id },
    body: { name, organizationNumber, logoDataUrl },
    headers: { "Content-Type": "application/json" },
    signal,
    throwOnError: true,
  })

export const setOrganizationLocked = (id: string, locked: boolean, signal?: AbortSignal) =>
  client.put({
    url: "/api/v1/admin/organizations/{id}/lock",
    path: { id },
    body: { locked },
    headers: { "Content-Type": "application/json" },
    signal,
    throwOnError: true,
  })

export const deleteOrganization = (id: string, signal?: AbortSignal) =>
  client.delete({
    url: "/api/v1/admin/organizations/{id}",
    path: { id },
    signal,
    throwOnError: true,
  })

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "ApiRequestError"
  }
}

client.setConfig({ baseUrl: getApiBaseUrl(window.location), credentials: "include" })
let csrfCache: { sessionKey: number; token: string; headerName: string } | undefined
let csrfRequest: { sessionKey: number; promise: Promise<{ token: string; headerName: string }> } | undefined
let sessionKey = 0

const invalidateCsrf = () => {
  sessionKey += 1
  csrfCache = undefined
  csrfRequest = undefined
}

const getCsrf = async () => {
  const key = sessionKey
  if (csrfCache?.sessionKey === key) return csrfCache
  if (csrfRequest?.sessionKey === key) return csrfRequest.promise

  const promise = csrf({ cache: "no-store", throwOnError: true })
    .then(({ data }) => {
      const value = { sessionKey: key, token: data.token, headerName: data.headerName }
      if (sessionKey === key) csrfCache = value
      return value
    })
    .finally(() => {
      if (csrfRequest?.sessionKey === key) csrfRequest = undefined
    })
  csrfRequest = { sessionKey: key, promise }
  return promise
}

client.interceptors.request.use(async (request) => {
  request.headers.set("Accept-Language", getLocale())
  if (["GET", "HEAD", "OPTIONS", "TRACE"].includes(request.method)) return request

  const token = await getCsrf()
  if (request.signal.aborted) throw new DOMException("The request was aborted", "AbortError")
  request.headers.set(token.headerName, token.token)
  return request
})
client.interceptors.response.use(async (response) => {
  const isSessionTransition = /\/api\/v1\/auth\/(?:login|logout)(?:\?|$)/u.test(response.url)
  if (isSessionTransition) invalidateCsrf()
  if (!response.ok) {
    if (response.status === 403) invalidateCsrf()
    const body = await response.clone().text()
    let message = body.trim()
    if (message) {
      try {
        const json: unknown = JSON.parse(message)
        if (typeof json === "object" && json !== null) {
          const payload = json as Record<string, unknown>
          const candidate = payload.detail ?? payload.message ?? payload.title
          if (typeof candidate === "string") message = candidate
        }
      } catch {
        // Keep a plain text error body as the message.
      }
    }
    throw new ApiRequestError(response.status, message || `API request failed (${response.status})`)
  }
  return response
})
