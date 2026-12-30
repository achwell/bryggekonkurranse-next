export const MAX_PAGE_INDEX = 10_000

export const normalizePageIndex = (page: number) => {
  if (!Number.isFinite(page)) return 0
  return Math.min(MAX_PAGE_INDEX, Math.max(0, Math.trunc(page)))
}
