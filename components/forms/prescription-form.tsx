"use client"

import { useState, useEffect } from "react"
import type { Prescription, Patient, Doctor } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SectionCard } from "@/components/ui-kit"
import { ArrowLeft } from "lucide-react"

export function PrescriptionForm({
  initial,
  patients,
  doctors,
  doctorId,
  lockPatientId,
  onSubmit,
  onCancel,
}: {
  initial?: Prescription
  patients: Patient[]
  doctors: Doctor[]
  doctorId: string
  lockPatientId?: string
  onSubmit: (values: Omit<Prescription, "id">) => Promise<void> | void
  onCancel: () => void
}) {
  const [patientId, setPatientId] = useState(
    lockPatientId ?? initial?.patientId ?? patients[0]?.id ?? "",
  )
  const [medication, setMedication] = useState(initial?.medication ?? "")
  const [dosage, setDosage] = useState(initial?.dosage ?? "")
  const [frequency, setFrequency] = useState(initial?.frequency ?? "Once daily")
  const [duration, setDuration] = useState(initial?.duration ?? "30 days")
  const [status, setStatus] = useState<Prescription["status"]>(
    initial?.status ?? "active",
  )
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10),
  )

  // Sync patientId when patients prop loads after async store fetch
  useEffect(() => {
    if (!lockPatientId && !initial?.patientId && patientId === "" && patients.length > 0) {
      setPatientId(patients[0].id)
    }
  }, [patients, lockPatientId, initial?.patientId, patientId])

  // Resolve the doctor name for display
  const doctorName = (doctors || []).find((d) => d.id === doctorId)?.name ?? "Doctor"

  const isValid =
    patientId !== "" &&
    doctorId !== "" &&
    medication !== "" &&
    dosage !== "" &&
    frequency !== ""

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    try {
      await onSubmit({
        patientId,
        doctorId: initial?.doctorId ?? doctorId,
        medication,
        dosage,
        frequency,
        duration,
        status,
        date,
      })
    } catch (err) {
      console.error("Error saving prescription:", err)
      alert("Failed to save prescription: " + (err as Error).message)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit Prescription" : "Prescribe Medication"}
      description="Enter the medication details below."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back
        </Button>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Patient dropdown – only shown when not locked to a specific patient */}
        {!lockPatientId ? (
          <div className="space-y-2">
            <Label>Patient</Label>
            {patients.length === 0 ? (
              <div className="rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                Loading patients…
              </div>
            ) : (
              <Select value={patientId} onValueChange={(v) => setPatientId(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ) : null}

        {/* Doctor – always shown as static read-only label (pre-set by context) */}
        {doctorId ? (
          <div className="space-y-2">
            <Label>Doctor</Label>
            <div className="text-sm font-medium text-foreground border border-input rounded-md px-3 py-2 bg-muted/50">
              {doctorName}
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="medication">Medication</Label>
          <Input
            id="medication"
            value={medication}
            onChange={(e) => setMedication(e.target.value)}
            placeholder="Metformin"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dosage">Dosage</Label>
          <Input
            id="dosage"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder="500 mg"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Frequency</Label>
          <Select value={frequency} onValueChange={(v) => setFrequency(v ?? "Once daily")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[
                "Once daily",
                "Twice daily",
                "Three times daily",
                "Every 8 hours",
                "As needed",
                "Weekly",
              ].map((f) => (
                <SelectItem key={f} value={f}>
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration</Label>
          <Input
            id="duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="90 days"
          />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus((v ?? "active") as Prescription["status"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="discontinued">Discontinued</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date prescribed</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 md:col-span-2">
          <Button type="submit" disabled={!isValid}>
            {initial ? "Save changes" : "Add prescription"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
