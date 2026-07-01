"use client"

import Link from "next/link"
import { useStore } from "@/components/store-provider"
import { StatTile } from "@/components/stat-tile"
import { SectionCard, StatusBadge } from "@/components/ui-kit"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Stethoscope,
  Users,
  CalendarDays,
  Pill,
  BarChart3,
  CalendarClock,
  FileText,
  Bot,
  ArrowRight,
} from "lucide-react"
import { initials, formatDate } from "@/lib/utils-extra"

const reports = [
  { label: "Patient Statistics", icon: BarChart3, href: "/admin/reports" },
  { label: "Appointment Overview", icon: CalendarClock, href: "/admin/reports" },
  { label: "Prescription Overview", icon: FileText, href: "/admin/reports" },
  { label: "AI Chatbot Usage", icon: Bot, href: "/admin/reports" },
]

export default function AdminDashboard() {
  const { doctors, patients, appointments, prescriptions } = useStore()

  const recent = appointments.slice(0, 5)
  const patientName = (id: string) => patients.find((p) => p.id === id)?.name ?? "—"
  const patientAvatar = (id: string) => patients.find((p) => p.id === id)?.avatar
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Doctors" value={doctors.length} icon={Stethoscope} tone="indigo" />
        <StatTile label="Patients" value={patients.length} icon={Users} tone="teal" />
        <StatTile
          label="Appointments"
          value={appointments.length}
          icon={CalendarDays}
          tone="green"
        />
        <StatTile
          label="Prescriptions"
          value={prescriptions.length}
          icon={Pill}
          tone="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          title="Recent Appointments"
          className="lg:col-span-2"
          action={
            <Link
              href="/admin/appointments"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Doctor</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarImage src={patientAvatar(a.patientId) || "/placeholder.svg"} alt="" />
                          <AvatarFallback>{initials(patientName(a.patientId))}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-foreground">
                          {patientName(a.patientId)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">{doctorName(a.doctorId)}</td>
                    <td className="py-3 text-muted-foreground">{formatDate(a.date)}</td>
                    <td className="py-3">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="System Reports">
          <div className="space-y-2">
            {reports.map((r) => {
              const Icon = r.icon
              return (
                <Link
                  key={r.label}
                  href={r.href}
                  className="flex items-center gap-3 rounded-lg border border-border px-3 py-3 transition-colors hover:bg-accent"
                >
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-[18px]" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{r.label}</span>
                  <ArrowRight className="ml-auto size-4 text-muted-foreground" />
                </Link>
              )
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
