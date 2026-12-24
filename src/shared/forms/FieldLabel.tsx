import type { ReactNode } from "react"

export const FieldLabel = ({ children, required = false }: { children: ReactNode; required?: boolean }) => (
  <span>
    {children}
    {required && <span aria-hidden="true"> *</span>}
  </span>
)
