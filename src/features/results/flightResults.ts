import type {
  CompetitionResultsPreview,
  JudgingStage,
  OwnBeerResult,
  PublishedCompetitionResults,
  RankedBeerResult,
} from "@/types"

export type FlightResult = {
  id: string
  name: string
  stage?: JudgingStage | null
  open?: boolean
  results: RankedBeerResult[]
  resultCount?: number
  myResults: OwnBeerResult[]
  categoryReviews: OwnBeerResult[]
  publishedReviewRoundId?: string
}

export const flightResults = (result?: PublishedCompetitionResults, draft?: CompetitionResultsPreview) => {
  const flights = new Map<string, FlightResult>()
  const closed = result?.closedRounds ?? []
  for (const round of draft?.rounds ?? []) {
    flights.set(round.id, {
      id: round.id,
      name: round.name,
      stage: round.stage,
      open: !round.closed,
      results: round.results,
      myResults: [],
      categoryReviews: [],
    })
  }

  for (const round of result?.publishedRounds ?? []) {
    // Older publications may only have a name. Match it when it identifies a single flight.
    const matches = round.id.startsWith("legacy:") ? closed.filter((flight) => flight.roundName === round.name) : []
    const matchingFlight = matches.length === 1 ? matches[0] : undefined
    const id = matchingFlight?.roundId ?? round.id
    flights.set(id, {
      ...(flights.get(id) ?? {
        id,
        name: round.name,
        stage: round.stage ?? matchingFlight?.stage,
        results: round.results,
        resultCount: round.resultCount,
      }),
      resultCount: round.resultCount,
      myResults: round.myResults ?? [],
      categoryReviews: round.categoryReviews ?? [],
      publishedReviewRoundId: round.myResults !== undefined ? round.id : undefined,
    })
  }

  for (const round of closed) {
    const existing = flights.get(round.roundId)
    const flight = existing ?? {
      id: round.roundId,
      name: round.roundName,
      stage: round.stage,
      results: round.results,
      myResults: [],
      categoryReviews: [],
    }
    if (flight.publishedReviewRoundId === undefined) {
      flight.myResults.push(...round.myResults)
      flight.categoryReviews.push(...(round.categoryReviews ?? []))
    }
    flights.set(flight.id, flight)
  }

  return [...flights.values()].sort((a, b) => Number(a.stage === "OVERALL_FINAL") - Number(b.stage === "OVERALL_FINAL"))
}
