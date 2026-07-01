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
import { Plus, Pencil, Trash2, CalendarDays, Loader2 } from "lucide-react"
import { initials, formatDate, formatTime } from "@/lib/utils-extra"

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; appt: Appointment }

export function AppointmentsManager({
  doctorId,
  title = "Appointments",
}: {
  doctorId?: string
  title?: string
}) {
  const {
    appointments,
    patients,
    doctors,
    addAppointment,
    updateAppointment,
    removeAppointment,
    loading,
  } = useStore()
  const [view, setView] = useState<View>({ mode: "list" })

  // The backend already filters appointments for the logged-in doctor,
  // so `appointments` only contains this doctor's data. We still apply
  // the client-side filter as a safeguard for the admin context.
  const scoped = doctorId
    ? appointments.filter((a) => a.doctorId === doctorId)
    : appointments

  // Patients shown in the appointment form dropdown. For doctor portal,
  // show only this doctor's assigned patients. For admin, show all.
  const scopedPatients = doctorId
    ? patients.filter((p) => p.doctorId === doctorId)
    : patients

  const patient = (id: string) => patients.find((p) => p.id === id)
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"

  if (view.mode === "add") {
    return (
      <AppointmentForm
        patients={scopedPatients}
        doctors={doctors}
        lockDoctorId={doctorId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await addAppointment(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <AppointmentForm
        initial={view.appt}
        patients={scopedPatients}
        doctors={doctors}
        lockDoctorId={doctorId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await updateAppointment(view.appt.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title={title}
        description="Schedule and track patient appointments."
        action={
          <Button onClick={() => setView({ mode: "add" })}>
            <Plus className="size-4" /> New Appointment
          </Button>
        }
      />
      <SectionCard title={loading ? "Appointments" : `${scoped.length} Appointments`}>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading appointments…</span>
          </div>
        ) : scoped.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="size-8" />}
            title="No appointments yet"
            description="Schedule a new appointment to get started."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">Patient</th>
                  {!doctorId ? <th className="pb-3 font-medium">Doctor</th> : null}
                  <th className="pb-3 font-medium">Date &amp; Time</th>
                  <th className="pb-3 font-medium">Reason</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {scoped.map((a) => {
                  const p = patient(a.patientId)
                  return (
                    <tr key={a.id}>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            <AvatarImage src={p?.avatar || "/placeholder.svg"} alt="" />
                            <AvatarFallback>{initials(p?.name ?? "?")}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-foreground">{p?.name ?? "—"}</span>
                        </div>
                      </td>
                      {!doctorId ? (
                        <td className="py-3 text-muted-foreground">{doctorName(a.doctorId)}</td>
                      ) : null}
                      <td className="py-3 text-muted-foreground">
                        {formatDate(a.date)} · {formatTime(a.time)}
                      </td>
                      <td className="py-3 text-muted-foreground">{a.reason || "—"}</td>
                      <td className="py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <IconBtn label="Edit" onClick={() => setView({ mode: "edit", appt: a })}>
                            <Pencil className="size-4" />
                          </IconBtn>
                          <IconBtn
                            label="Delete"
                            destructive
                            onClick={() => {
                              if (confirm("Remove this appointment?")) removeAppointment(a.id)
                            }}
                          >
                            <Trash2 className="size-4" />
                          </IconBtn>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}
