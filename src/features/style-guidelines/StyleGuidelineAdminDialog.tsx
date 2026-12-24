import { useQueryClient } from "@tanstack/react-query"

import { refreshSessionOnError } from "@/features/auth/sessionErrors"
import type { StyleGuidelineDetails, StyleVersionSummary, VersionSnapshot } from "@/types"

import { CollectionAdminDialogs } from "./CollectionAdminDialogs"
import { VersionAdminDialogs } from "./VersionAdminDialogs"
import { invalidateStyleGuidelineQueries, invalidateStyleVersion } from "./versionChanges"

export type StyleGuidelineAdminAction =
  | { kind: "createGuideline" }
  | { kind: "editGuideline"; guideline: StyleGuidelineDetails }
  | { kind: "deleteGuideline"; guideline: StyleGuidelineDetails }
  | { kind: "setDefault"; guideline: StyleGuidelineDetails }
  | { kind: "setDefaultVersion"; guideline: StyleGuidelineDetails; version: StyleVersionSummary }
  | { kind: "createVersion"; guideline: StyleGuidelineDetails; source?: VersionSnapshot }
  | { kind: "importVersion"; guideline: StyleGuidelineDetails }
  | { kind: "uploadSource"; guideline: StyleGuidelineDetails; snapshot: VersionSnapshot }
  | { kind: "editVersion"; guideline: StyleGuidelineDetails; snapshot: VersionSnapshot }
  | { kind: "deleteVersion"; guideline: StyleGuidelineDetails; snapshot: VersionSnapshot }

type StyleGuidelineAdminDialogProps = {
  editor: StyleGuidelineAdminAction
  guidelines?: readonly { id: string }[]
  select: (guidelineId: string, versionId?: string) => void
  setNotice: (message: string) => void
  close: () => void
  refreshSession: () => Promise<void>
}

export const StyleGuidelineAdminDialog = ({
  editor,
  guidelines,
  select,
  setNotice,
  close,
  refreshSession,
}: StyleGuidelineAdminDialogProps) => {
  const queryClient = useQueryClient()
  const refreshLists = () => void invalidateStyleGuidelineQueries(queryClient)

  const run = async (action: () => Promise<void>) => {
    try {
      await action()
    } catch (failure) {
      await refreshSessionOnError(failure, refreshSession)
      throw failure
    }
  }

  if (
    editor.kind === "createGuideline" ||
    editor.kind === "editGuideline" ||
    editor.kind === "deleteGuideline" ||
    editor.kind === "setDefault"
  ) {
    return (
      <CollectionAdminDialogs
        editor={editor}
        guidelines={guidelines}
        close={close}
        select={select}
        setNotice={setNotice}
        refreshLists={refreshLists}
        run={run}
      />
    )
  }

  return (
    <VersionAdminDialogs
      editor={editor}
      close={close}
      select={select}
      setNotice={setNotice}
      refreshLists={refreshLists}
      refreshSession={refreshSession}
      run={run}
      invalidateVersion={(versionId) => void invalidateStyleVersion(queryClient, versionId)}
    />
  )
}
