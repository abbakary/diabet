import type { ReactNode } from "react"
import { Activity, ShieldCheck, HeartPulse, Bot } from "lucide-react"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="size-6" />
          </div>
          <div>
            <div className="text-lg font-semibold">Diabetes</div>
            <div className="text-sm text-sidebar-foreground/70">
              Management System
            </div>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight text-balance">
            Coordinated diabetes care for every role.
          </h2>
          <ul className="space-y-4 text-sidebar-foreground/85">
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-5 text-sidebar-primary-foreground" />
              Role-based access for admins, doctors, and patients
            </li>
            <li className="flex items-center gap-3">
              <HeartPulse className="size-5 text-sidebar-primary-foreground" />
              Track vitals, prescriptions, and appointments
            </li>
            <li className="flex items-center gap-3">
              <Bot className="size-5 text-sidebar-primary-foreground" />
              AI assistant for diabetes guidance
            </li>
          </ul>
        </div>

        <p className="text-xs text-sidebar-foreground/60">
          © {new Date().getFullYear()} Diabetes Management System
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Activity className="size-5" />
            </div>
            <span className="font-semibold text-foreground">
              Diabetes Management System
            </span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
