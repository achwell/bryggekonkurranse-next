import type {
  CompetitionDetails,
  CompetitionStyleVersion,
  JudgingEntry,
  JudgingRound,
  JudgingSite,
  JudgingWorkspace,
  OrganizerAssignment,
} from "@/types"

export type OrganizerEditorState =
  | { kind: "site"; site: JudgingSite }
  | { kind: "round" }
  | { kind: "close" | "deleteRound"; round: JudgingRound }
  | { kind: "createPanel" }
  | { kind: "editPanel" | "deletePanel"; panel: JudgingWorkspace["panels"][number] }
  | { kind: "panel"; round: JudgingRound }
  | { kind: "remove"; entry: JudgingEntry; assignment: OrganizerAssignment }
  | { kind: "disqualify" | "reinstate"; entry: JudgingEntry }

export type OrganizerEditorSave = (
  action: () => Promise<unknown>,
  message: string,
  changes?: { entries?: boolean; ranking?: boolean },
) => Promise<void>

export type OrganizerEditorProps = {
  editor: OrganizerEditorState
  workspace: JudgingWorkspace
  competitionId: string
  competition: CompetitionDetails
  versions: CompetitionStyleVersion[]
  close: () => void
  save: OrganizerEditorSave
}
