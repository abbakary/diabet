"use client"

import { useState } from "react"
import Link from "next/link"
import { useStore } from "@/components/store-provider"
import { StatTile } from "@/components/stat-tile"
import { SectionCard, StatusBadge, EmptyState } from "@/components/ui-kit"
import { PatientOverview } from "@/components/patient-overview"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, CalendarDays, Pill, FileText, ArrowRight, Loader2 } from "lucide-react"
import { initials, formatDate, formatTime } from "@/lib/utils-extra"
import { cn } from "@/lib/utils"

export default function DoctorDashboard() {
  const { currentUser, patients, appointments, prescriptions, records, loading } =
    useStore()
  const doctorId = currentUser?.linkedId ?? ""

  const myPatients = patients.filter((p) => p.doctorId === doctorId)
  const myAppointments = appointments.filter((a) => a.doctorId === doctorId)
  const myRx = prescriptions.filter((rx) => rx.doctorId === doctorId)
  const myRecords = records.filter((r) => r.doctorId === doctorId)

  const [selectedId, setSelectedId] = useState(myPatients[0]?.id ?? "")
  const selected = myPatients.find((p) => p.id === selectedId) ?? myPatients[0]

  const upcoming = myAppointments
    .filter((a) => a.status === "scheduled")
    .slice(0, 4)

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" />
        <span>Loading your dashboard…</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="My Patients" value={myPatients.length} icon={Users} tone="teal" />
        <StatTile
          label="Appointments"
          value={myAppointments.length}
          icon={CalendarDays}
          tone="orange"
        />
        <StatTile label="Prescriptions" value={myRx.length} icon={Pill} tone="blue" />
        <StatTile label="Records" value={myRecords.length} icon={FileText} tone="green" />
      </div>

      {selected ? (
        <PatientOverview patient={selected} doctorId={doctorId} />
      ) : (
        <SectionCard title="Patient Overview">
          <EmptyState
            icon={<Users className="size-8" />}
            title="No patients assigned"
            description="Patients assigned to you will appear here."
          />
        </SectionCard>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard title="My Patients" className="lg:col-span-1">
          {myPatients.length === 0 ? (
            <EmptyState title="No patients" />
          ) : (
            <ul className="space-y-1">
              {myPatients.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors",
                      p.id === selected?.id ? "bg-primary/10" : "hover:bg-muted",
                    )}
                  >
                    <Avatar className="size-9">
                      <AvatarImage src={p.avatar || "/placeholder.svg"} alt="" />
                      <AvatarFallback>{initials(p.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-foreground">
                        {p.name}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {p.diabetesType}
                      </div>
                    </div>
                    <StatusBadge status={p.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Upcoming Appointments"
          className="lg:col-span-2"
          action={
            <Link
              href="/doctor/appointments"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-8" />}
              title="No upcoming appointments"
            />
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((a) => {
                const p = patients.find((x) => x.id === a.patientId)
                return (
                  <li key={a.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar className="size-9">
                      <AvatarImage src={p?.avatar || "/placeholder.svg"} alt="" />
                      <AvatarFallback>{initials(p?.name ?? "?")}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-foreground">
                        {p?.name ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">{a.reason}</div>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>{formatDate(a.date)}</div>
                      <div className="text-xs">{formatTime(a.time)}</div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
