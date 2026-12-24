import { t } from "@/i18n/messages"
import type { OrganizationRole, Role } from "@/types"

export const roleLabels: Record<OrganizationRole | Role, string> = {
  ADMIN: t("administrator"),
  ORGANIZER: t("competitionOrganizer"),
  JUDGE: t("judge"),
  BREWER: t("brewer"),
  MASTER: t("masterRole"),
}
