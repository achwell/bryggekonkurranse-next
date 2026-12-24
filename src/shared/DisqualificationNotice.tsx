import { FC } from "react"

import { t } from "@/i18n/messages"

interface Props {
  comment: string
}
export const DisqualificationNotice: FC<Props> = ({ comment }) => (
  <p className="error whitespace-pre-wrap">
    {t("disqualified")}: {comment}
  </p>
)
