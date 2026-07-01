import type { ReactNode } from "react"
import { PortalShell } from "@/components/portal-shell"

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return <PortalShell role="doctor">{children}</PortalShell>
}
