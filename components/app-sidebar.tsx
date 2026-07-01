"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Activity, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { navByRole, roleTitle } from "@/lib/nav"
import type { Role } from "@/lib/types"

export function AppSidebar({
  role,
  open,
  onClose,
}: {
  role: Role
  open: boolean
  onClose: () => void
}) {
  const pathname = usePathname()
  const items = navByRole[role]

  return (
    <>
      {open ? (
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
        />
      ) : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="size-5" aria-hidden />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Diabetes</div>
            <div className="text-xs text-sidebar-foreground/70">
              {roleTitle[role]}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto rounded-md p-1 hover:bg-sidebar-accent lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== `/${role}` && pathname.startsWith(item.href))
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-[18px] shrink-0" aria-hidden />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="px-5 py-4 text-xs text-sidebar-foreground/60">
          Diabetes Management System
        </div>
      </aside>
    </>
  )
}
