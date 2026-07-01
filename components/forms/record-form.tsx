"use client"

import { useState, useEffect } from "react"
import type { MedicalRecord, Patient, Doctor } from "@/lib/types"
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

const recordTypes: MedicalRecord["type"][] = [
  "Lab Result",
  "Visit Note",
  "Diagnosis",
  "Imaging",
]

export function RecordForm({
  initial,
  patients,
  doctors,
  doctorId,
  lockPatientId,
  onSubmit,
  onCancel,
}: {
  initial?: MedicalRecord
  patients: Patient[]
  doctors: Doctor[]
  doctorId: string
  lockPatientId?: string
  onSubmit: (values: Omit<MedicalRecord, "id">) => Promise<void> | void
  onCancel: () => void
}) {
  const [patientId, setPatientId] = useState(
    lockPatientId ?? initial?.patientId ?? patients[0]?.id ?? "",
  )
  const [type, setType] = useState<MedicalRecord["type"]>(
    initial?.type ?? "Visit Note",
  )
  const [title, setTitle] = useState(initial?.title ?? "")
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10),
  )
  const [notes, setNotes] = useState(initial?.notes ?? "")

  // Sync patientId when patients prop loads after async store fetch
  useEffect(() => {
    if (!lockPatientId && !initial?.patientId && patientId === "" && patients.length > 0) {
      setPatientId(patients[0].id)
    }
  }, [patients, lockPatientId, initial?.patientId, patientId])

  // Find doctor name for static display
  const doctorName = (doctors || []).find((d) => d.id === doctorId)?.name ?? "Doctor"

  const isValid =
    patientId !== "" &&
    doctorId !== "" &&
    title !== ""

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    try {
      await onSubmit({
        patientId,
        doctorId: initial?.doctorId ?? doctorId,
        type,
        title,
        date,
        notes,
      })
    } catch (err) {
      console.error("Error saving record:", err)
      alert("Failed to save record: " + (err as Error).message)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit Medical Record" : "Add Medical Record"}
      description="Document a diagnosis, visit note, lab result, or imaging study."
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
          <Label>Type</Label>
          <Select
            value={type}
            onValueChange={(v) => setType((v ?? "Visit Note") as MedicalRecord["type"])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {recordTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="HbA1c Panel"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Clinical findings, observations, and follow-up plan…"
          />
        </div>

        <div className="flex items-center gap-3 md:col-span-2">
          <Button type="submit" disabled={!isValid}>
            {initial ? "Save changes" : "Add record"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
