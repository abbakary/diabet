export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("")
}

export function formatDate(iso: string) {
  if (!iso) return "—"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatTime(time: string) {
  if (!time) return ""
  const [h, m] = time.split(":").map(Number)
  const period = h >= 12 ? "PM" : "AM"
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, "0")} ${period}`
}

const statusStyles: Record<string, string> = {
  active: "bg-success/15 text-success",
  scheduled: "bg-primary/15 text-primary",
  completed: "bg-success/15 text-success",
  cancelled: "bg-destructive/15 text-destructive",
  discontinued: "bg-destructive/15 text-destructive",
  monitoring: "bg-warning/20 text-[oklch(0.45_0.12_65)]",
  "on-leave": "bg-warning/20 text-[oklch(0.45_0.12_65)]",
  inactive: "bg-muted text-muted-foreground",
  pending: "bg-warning/20 text-[oklch(0.45_0.12_65)]",
}

export function statusClass(status: string) {
  return statusStyles[status] ?? "bg-muted text-muted-foreground"
}
