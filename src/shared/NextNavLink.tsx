"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ComponentProps } from "react"

type Props = Omit<ComponentProps<typeof Link>, "href" | "className"> & {
  href: string
  className?: string | ((state: { isActive: boolean }) => string)
}

export function NextNavLink({ href, className, ...props }: Props) {
  const pathname = usePathname()
  const isActive = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
  return <Link href={href} aria-current={isActive ? "page" : undefined} className={typeof className === "function" ? className({ isActive }) : className} {...props} />
}
