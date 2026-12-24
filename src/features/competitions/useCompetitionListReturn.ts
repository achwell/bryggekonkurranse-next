import { useEffect, useRef } from "react"
import { useNavigate } from "@/shared/nextRouterHooks"
import { useNextSearchParams as useSearchParams } from "@/shared/useNextSearchParams"

import { competitionLink } from "./CompetitionTable"

export const useCompetitionListReturn = (selectedId: string | null) => {
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const listRef = useRef<HTMLDivElement>(null)
  const returnFocusId = useRef<string | null>(null)

  useEffect(() => {
    if (selectedId || !returnFocusId.current) return

    const links = listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-competition-id]")
    const target =
      Array.from(links ?? []).find((link) => link.dataset.competitionId === returnFocusId.current) ??
      listRef.current?.querySelector<HTMLInputElement>('input[type="search"]')
    target?.focus()
    returnFocusId.current = null
  }, [selectedId])

  const returnToList = (competitionId: string) => {
    returnFocusId.current = competitionId
    void navigate(competitionLink(null, search), { preventScrollReset: true })
  }

  return { listRef, returnToList }
}
