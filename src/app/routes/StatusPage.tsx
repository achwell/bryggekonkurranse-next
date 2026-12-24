import Link from "next/link"

import { paths } from "@/app/paths"
import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"

export const StatusPage = ({
  statusCode,
  title,
  message,
  actionPath = paths.home,
  actionLabel = t("backToHome"),
}: {
  statusCode?: 401 | 403 | 404
  title: string
  message: string
  actionPath?: string
  actionLabel?: string
}) => (
  <>
    {statusCode && (
      <p className="mb-1 text-sm font-semibold uppercase tracking-wide text-accent">
        {t("httpStatus", { statusCode })}
      </p>
    )}
    <h1>{title}</h1>
    <p className="mb-4">{message}</p>
    <Link href={actionPath} className={secondaryButton}>
      {actionLabel}
    </Link>
  </>
)
