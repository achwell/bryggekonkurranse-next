import type { FetchBaseQueryError } from "@reduxjs/toolkit/query"
import { useQuery } from "@tanstack/react-query"

import { authApi, queryError } from "@/features/auth/sessionApi"

const lookupCity = async (zip: string, signal?: AbortSignal): Promise<string | null> => {
  const response = await fetch(`https://webapi.no/api/v1/zipcode/${zip}`, { signal })
  if (!response.ok) return null
  const result: unknown = await response.json()
  if (
    typeof result !== "object" ||
    result === null ||
    !("data" in result) ||
    typeof result.data !== "object" ||
    result.data === null ||
    !("zipCode" in result.data) ||
    result.data.zipCode !== zip ||
    !("city" in result.data) ||
    typeof result.data.city !== "string"
  ) {
    return null
  }
  return result.data.city.toLocaleLowerCase("nb-NO").replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase("nb-NO"))
}

export const postalCodeQueryKey = (zip: string) => ["postal-code-city", zip] as const

export const usePostalCodeLookupQuery = (zip: string, enabled = /^\d{4}$/.test(zip)) =>
  useQuery({
    queryKey: postalCodeQueryKey(zip),
    enabled: enabled && /^\d{4}$/.test(zip),
    queryFn: ({ signal }) => lookupCity(zip, signal),
  })

export const postalCodeApi = authApi.injectEndpoints({
  endpoints: (build) => ({
    postalCodeCity: build.query<string | null, string>({
      async queryFn(zip, { signal }): Promise<{ data: string | null } | { error: FetchBaseQueryError }> {
        try {
          return { data: await lookupCity(zip, signal) }
        } catch (failure) {
          return { error: queryError(failure) }
        }
      },
    }),
  }),
})

export const { usePostalCodeCityQuery: useRtkPostalCodeCityQuery } = postalCodeApi
