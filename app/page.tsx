"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useStore } from "@/components/store-provider"
import { roleHome } from "@/lib/nav"
import { Activity } from "lucide-react"

export default function Home() {
  const { currentUser, loading } = useStore()
  const router = useRouter()

  useEffect(() => {
    if (loading) return
    if (currentUser) router.replace(roleHome[currentUser.role])
    else router.replace("/login")
  }, [loading, currentUser, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-muted-foreground">
        <Activity className="size-5 animate-pulse" />
        Loading…
      </div>
    </div>
  )
}
