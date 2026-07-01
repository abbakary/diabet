import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Tone = "indigo" | "teal" | "green" | "red" | "orange" | "blue"

const toneMap: Record<Tone, string> = {
  indigo: "bg-tile-indigo",
  teal: "bg-tile-teal",
  green: "bg-tile-green",
  red: "bg-tile-red",
  orange: "bg-tile-orange",
  blue: "bg-tile-blue",
}

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
  tone = "blue",
}: {
  label: string
  value: string | number
  sub?: string
  icon: LucideIcon
  tone?: Tone
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl px-5 py-4 text-white shadow-sm",
        toneMap[tone],
      )}
    >
      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-white/20">
        <Icon className="size-5" aria-hidden />
      </div>
      <div className="min-w-0">
        <div className="text-2xl font-bold leading-tight">{value}</div>
        <div className="truncate text-sm font-medium text-white/90">{label}</div>
        {sub ? <div className="truncate text-xs text-white/75">{sub}</div> : null}
      </div>
    </div>
  )
}
