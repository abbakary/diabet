"use client"

import Link from "next/link"
import { useStore } from "@/components/store-provider"
import { StatTile } from "@/components/stat-tile"
import { SectionCard, EmptyState, StatusBadge } from "@/components/ui-kit"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Droplet,
  HeartPulse,
  Scale,
  Pill,
  Download,
  Eye,
  CalendarDays,
  CalendarClock,
} from "lucide-react"
import { initials, formatDate, formatTime } from "@/lib/utils-extra"

export default function PatientDashboard() {
  const {
    currentUser,
    patients,
    doctors,
    appointments,
    prescriptions,
    vitals,
    updateAppointment,
  } = useStore()
  const patientId = currentUser?.linkedId ?? ""
  const patient = patients.find((p) => p.id === patientId)

  const latest = vitals
    .filter((v) => v.patientId === patientId)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0]

  const next = appointments
    .filter((a) => a.patientId === patientId && a.status === "scheduled")
    .sort((a, b) => (a.date < b.date ? -1 : 1))[0]
  const nextDoctor = next ? doctors.find((d) => d.id === next.doctorId) : undefined

  const myRx = prescriptions
    .filter((rx) => rx.patientId === patientId)
    .slice(0, 4)

  const downloadRx = (med: string, body: string) => {
    const blob = new Blob([body], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `prescription-${med.toLowerCase().replace(/\s+/g, "-")}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Upcoming appointment */}
      <SectionCard
        title="Upcoming Appointment"
        action={
          <Link
            href="/patient/appointments"
            className="text-sm font-medium text-primary hover:underline"
          >
            Manage
          </Link>
        }
      >
        {next && nextDoctor ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-14">
              <AvatarImage src={nextDoctor.avatar || "/placeholder.svg"} alt="" />
              <AvatarFallback>{initials(nextDoctor.name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="text-lg font-semibold text-foreground">
                {nextDoctor.name}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <CalendarClock className="size-4" />
                {formatDate(next.date)}, {formatTime(next.time)} · {next.reason}
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                render={(props) => (
                  <Link href="/patient/appointments" {...props}>
                    Reschedule
                  </Link>
                )} 
              />
              <Button
                variant="ghost"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => {
                  if (confirm("Cancel this appointment?"))
                    updateAppointment(next.id, { status: "cancelled" })
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDays className="size-8" />}
            title="No upcoming appointments"
            description="Book an appointment with your care team."
          />
        )}
      </SectionCard>

      {/* Health tracking */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">Health Tracking</h3>
          <Link
            href="/patient/vitals"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatTile
            label="Blood Sugar (mg/dL)"
            value={latest ? latest.glucose : "—"}
            sub={latest ? `Updated ${formatDate(latest.date)}` : "No reading"}
            icon={Droplet}
            tone="teal"
          />
          <StatTile
            label="Blood Pressure"
            value={latest ? `${latest.systolic}/${latest.diastolic}` : "—"}
            sub="mmHg"
            icon={HeartPulse}
            tone="orange"
          />
          <StatTile
            label="Weight (kg)"
            value={latest ? latest.weight : "—"}
            sub={latest ? `BMI ${latest.bmi}` : "No reading"}
            icon={Scale}
            tone="blue"
          />
        </div>
      </div>

      {/* My prescriptions */}
      <SectionCard
        title="My Prescriptions"
        action={
          <Link
            href="/patient/prescriptions"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        }
      >
        {myRx.length === 0 ? (
          <EmptyState
            icon={<Pill className="size-8" />}
            title="No prescriptions"
            description="Your prescriptions will appear here."
          />
        ) : (
          <ul className="divide-y divide-border">
            {myRx.map((rx) => (
              <li
                key={rx.id}
                className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Pill className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-foreground">
                    {rx.medication} {rx.dosage}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {rx.frequency} · {rx.duration}
                  </div>
                </div>
                <StatusBadge status={rx.status} />
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadRx(
                        rx.medication,
                        `${rx.medication} ${rx.dosage}\n${rx.frequency} · ${rx.duration}\nPrescribed ${formatDate(rx.date)}`,
                      )
                    }
                  >
                    <Download className="size-4" /> Download
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    render={(props) => (
                      <Link href="/patient/prescriptions" {...props}>
                        <Eye className="size-4" /> View
                      </Link>
                    )} 
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {patient ? (
        <p className="text-center text-xs text-muted-foreground">
          Managing care for {patient.name} · {patient.diabetesType}
        </p>
      ) : null}
    </div>
  )
}
