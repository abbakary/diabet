"use client"

import { useRouter } from "next/navigation"
import { Menu, Bell, LogOut, ChevronDown, Trash2, Check } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useStore } from "@/components/store-provider"
import { initials, formatDate } from "@/lib/utils-extra"
import { useAvatar } from "@/lib/avatar-store"
import type { Notification } from "@/lib/types"
import { cn } from "@/lib/utils"

function NotificationItem({ n }: { n: Notification }) {
  const { markNotificationRead, removeNotification } = useStore()

  const typeColors: Record<Notification["type"], string> = {
    appointment: "bg-blue-100 text-blue-700",
    prescription: "bg-purple-100 text-purple-700",
    medication: "bg-green-100 text-green-700",
    system: "bg-gray-100 text-gray-700",
  }

  return (
    <div className={cn(
      "flex flex-col gap-1 p-3 transition-colors hover:bg-muted",
      !n.read && "bg-primary/5"
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{n.title}</span>
          <span className="text-xs text-muted-foreground">{n.message}</span>
          <span className="text-[11px] text-muted-foreground mt-1">{formatDate(n.date)}</span>
        </div>
        <div className="flex gap-1">
          {!n.read && (
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => markNotificationRead(n.id)}
            >
              <Check className="size-3" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-destructive"
            onClick={() => removeNotification(n.id)}
          >
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>
      <div className="flex gap-2">
        <span className={cn(
          "text-[10px] px-2 py-0.5 rounded-full font-medium",
          typeColors[n.type]
        )}>
          {n.type}
        </span>
      </div>
    </div>
  )
}

export function AppTopbar({
  title,
  onMenu,
}: {
  title: string
  onMenu: () => void
}) {
  const { 
    currentUser, 
    logout, 
    userNotifications, 
    unreadNotificationsCount, 
    markAllNotificationsRead 
  } = useStore()
  const avatarSrc = useAvatar(currentUser?.avatar)
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const sortedNotifications = [...userNotifications].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card px-4 lg:px-6">
      <button
        onClick={onMenu}
        aria-label="Open menu"
        className="rounded-md p-2 text-muted-foreground hover:bg-muted lg:hidden"
      >
        <Menu className="size-5" />
      </button>
      <h1 className="truncate text-lg font-semibold text-foreground">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Notifications"
            className="relative rounded-md p-2 text-muted-foreground hover:bg-muted"
          >
            <Bell className="size-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                {unreadNotificationsCount}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex items-center justify-between">
                Notifications
                {unreadNotificationsCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </Button>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
            </DropdownMenuGroup>
            <ScrollArea className="h-[400px]">
              {sortedNotifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No notifications
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {sortedNotifications.map((n) => (
                    <NotificationItem key={n.id} n={n} />
                  ))}
                </div>
              )}
            </ScrollArea>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-muted">
            <Avatar className="size-8">
              <AvatarImage src={avatarSrc} alt="" />
              <AvatarFallback>{initials(currentUser?.name ?? "U")}</AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium text-foreground sm:block">
              {currentUser?.name}
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="font-medium">{currentUser?.name}</div>
                <div className="text-xs font-normal capitalize text-muted-foreground">
                  {currentUser?.role}
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
