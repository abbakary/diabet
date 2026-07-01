"use client"

import { useState, useEffect } from "react"
import type { Appointment, Patient, Doctor } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SectionCard } from "@/components/ui-kit"
import { ArrowLeft } from "lucide-react"

export function AppointmentForm({
  initial,
  patients,
  doctors,
  lockDoctorId,
  lockPatientId,
  onSubmit,
  onCancel,
}: {
  initial?: Appointment
  patients: Patient[]
  doctors: Doctor[]
  lockDoctorId?: string
  lockPatientId?: string
  onSubmit: (values: Omit<Appointment, "id">) => Promise<void> | void
  onCancel: () => void
}) {
  const [patientId, setPatientId] = useState(
    lockPatientId ?? initial?.patientId ?? patients[0]?.id ?? "",
  )
  const [doctorId, setDoctorId] = useState(
    lockDoctorId ?? initial?.doctorId ?? doctors[0]?.id ?? "",
  )
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10))
  const [time, setTime] = useState(initial?.time ?? "10:00")
  const [reason, setReason] = useState(initial?.reason ?? "")
  const [status, setStatus] = useState<Appointment["status"]>(initial?.status ?? "scheduled")

  // Sync patientId when patients prop loads after async store fetch
  useEffect(() => {
    if (!lockPatientId && !initial?.patientId && patientId === "" && patients.length > 0) {
      setPatientId(patients[0].id)
    }
  }, [patients, lockPatientId, initial?.patientId, patientId])

  // Sync doctorId when doctors prop loads after async store fetch
  useEffect(() => {
    if (!lockDoctorId && !initial?.doctorId && doctorId === "" && doctors.length > 0) {
      setDoctorId(doctors[0].id)
    }
  }, [doctors, lockDoctorId, initial?.doctorId, doctorId])

  const doctorName = (doctors || []).find((d) => d.id === (lockDoctorId ?? doctorId))?.name ?? "Doctor"
  const isValid =
    patientId !== "" &&
    doctorId !== "" &&
    date !== "" &&
    time !== ""

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    try {
      await onSubmit({ patientId, doctorId, date, time, reason, status })
    } catch (err) {
      console.error("Error saving appointment:", err)
      alert("Failed to save appointment: " + (err as Error).message)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit Appointment" : "Schedule Appointment"}
      description="Set the patient, doctor, and time."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back to list
        </Button>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Patient dropdown – only shown when not locked */}
        {!lockPatientId ? (
          <div className="space-y-2">
            <Label>Patient</Label>
            {patients.length === 0 ? (
              <div className="rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                Loading patients…
              </div>
            ) : (
              <Select value={patientId} onValueChange={(v) => setPatientId(v ?? "")}>
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ) : null}

        {/* Doctor: locked display or full dropdown */}
        {lockDoctorId ? (
          <div className="space-y-2">
            <Label>Doctor</Label>
            <div className="text-sm font-medium text-foreground border border-input rounded-md px-3 py-2 bg-muted/50">
              {doctorName}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Label>Doctor</Label>
            {doctors.length === 0 ? (
              <div className="rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                Loading doctors…
              </div>
            ) : (
              <Select value={doctorId} onValueChange={(v) => setDoctorId(v ?? "")}>
                <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                <SelectContent>
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="time">Time</Label>
          <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus((v ?? "scheduled") as Appointment["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="reason">Reason</Label>
          <Textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="Quarterly check-up, lab review, etc."
          />
        </div>

        <div className="flex items-center gap-3 md:col-span-2">
          <Button type="submit" disabled={!isValid}>{initial ? "Save changes" : "Schedule"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </SectionCard>
  )
}
