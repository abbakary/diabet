"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useStore } from "@/components/store-provider"
import { AppSidebar } from "@/components/app-sidebar"
import { AppTopbar } from "@/components/app-topbar"
import { navByRole, roleHome, roleTitle } from "@/lib/nav"
import type { Role } from "@/lib/types"
import { Activity } from "lucide-react"

export function PortalShell({
  role,
  title,
  children,
}: {
  role: Role
  title?: string
  children: ReactNode
}) {
  const { currentUser, loading } = useStore()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const derivedTitle =
    navByRole[role]
      .slice()
      .sort((a, b) => b.href.length - a.href.length)
      .find((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
      ?.label ?? roleTitle[role]

  useEffect(() => {
    if (loading) return
    if (!currentUser) {
      router.replace("/login")
    } else if (currentUser.role !== role) {
      router.replace(roleHome[currentUser.role])
    }
  }, [loading, currentUser, role, router])

  if (loading || !currentUser || currentUser.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Activity className="size-5 animate-pulse" />
          Loading your portal…
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar role={role} open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar title={title ?? derivedTitle} onMenu={() => setOpen(true)} />
        <main className="flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  )
}
