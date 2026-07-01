"use client"

import { useState } from "react"
import { useStore } from "@/components/store-provider"
import {
  PageHeader,
  SectionCard,
  StatusBadge,
  EmptyState,
  IconBtn,
} from "@/components/ui-kit"
import { AppointmentForm } from "@/components/forms/appointment-form"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Appointment } from "@/lib/types"
import { Plus, Pencil, XCircle, CalendarDays } from "lucide-react"
import { initials, formatDate, formatTime } from "@/lib/utils-extra"

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; appt: Appointment }

export default function PatientAppointmentsPage() {
  const {
    currentUser,
    patients,
    doctors,
    appointments,
    addAppointment,
    updateAppointment,
  } = useStore()
  const patientId = currentUser?.linkedId ?? ""
  const [view, setView] = useState<View>({ mode: "list" })

  const mine = appointments
    .filter((a) => a.patientId === patientId)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))

  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"
  const doctorAvatar = (id: string) => doctors.find((d) => d.id === id)?.avatar

  if (view.mode === "add") {
    return (
      <AppointmentForm
        patients={patients}
        doctors={doctors}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={(values) => {
          addAppointment(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <AppointmentForm
        initial={view.appt}
        patients={patients}
        doctors={doctors}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={(values) => {
          updateAppointment(view.appt.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title="My Appointments"
        description="Book, reschedule, or cancel your appointments."
        action={
          <Button onClick={() => setView({ mode: "add" })}>
            <Plus className="size-4" /> Book Appointment
          </Button>
        }
      />
      <SectionCard title={`${mine.length} Appointments`}>
        {mine.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="size-8" />}
            title="No appointments"
            description="Book your first appointment to get started."
          />
        ) : (
          <ul className="divide-y divide-border">
            {mine.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
              >
                <Avatar className="size-10">
                  <AvatarImage src={doctorAvatar(a.doctorId) || "/placeholder.svg"} alt="" />
                  <AvatarFallback>{initials(doctorName(a.doctorId))}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-foreground">
                    {doctorName(a.doctorId)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatDate(a.date)} · {formatTime(a.time)} · {a.reason || "Consultation"}
                  </div>
                </div>
                <StatusBadge status={a.status} />
                {a.status === "scheduled" ? (
                  <div className="flex gap-1">
                    <IconBtn
                      label="Reschedule"
                      onClick={() => setView({ mode: "edit", appt: a })}
                    >
                      <Pencil className="size-4" />
                    </IconBtn>
                    <IconBtn
                      label="Cancel"
                      destructive
                      onClick={() => {
                        if (confirm("Cancel this appointment?"))
                          updateAppointment(a.id, { status: "cancelled" })
                      }}
                    >
                      <XCircle className="size-4" />
                    </IconBtn>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}
