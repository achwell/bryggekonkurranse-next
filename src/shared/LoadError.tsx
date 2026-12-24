import type { FC, ReactNode } from "react"

import { t } from "@/i18n/messages"
import { secondaryButton } from "@/shared/buttonStyles"

interface Props {
  retry: () => void
  children: ReactNode
  className?: string
}

export const LoadError: FC<Props> = ({ retry, children, className = "flex flex-wrap items-center gap-3" }) => (
  <div className={className}>
    <p className="error" role="alert">
      {children}
    </p>
    <button className={secondaryButton} type="button" onClick={retry}>
      {t("tryAgain")}
    </button>
  </div>
)
