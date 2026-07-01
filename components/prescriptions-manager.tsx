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
import { PrescriptionForm } from "@/components/forms/prescription-form"
import { Button } from "@/components/ui/button"
import type { Prescription } from "@/lib/types"
import { Plus, Pencil, Trash2, Pill, Download, CheckCircle2, Loader2 } from "lucide-react"
import { formatDate } from "@/lib/utils-extra"

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; rx: Prescription }

export function PrescriptionsManager({
  doctorId,
  patientId,
  canManage = true,
  title = "Prescriptions",
}: {
  doctorId?: string
  patientId?: string
  canManage?: boolean
  title?: string
}) {
  const {
    prescriptions,
    patients,
    doctors,
    addPrescription,
    updatePrescription,
    removePrescription,
    loading,
  } = useStore()
  const [view, setView] = useState<View>({ mode: "list" })

  // Filter prescriptions by context:
  //   - Patient portal: show only this patient's prescriptions
  //   - Doctor portal:  backend already returns only this doctor's prescriptions;
  //                     client-side filter is a safeguard
  //   - Admin portal:   show all
  const scoped = prescriptions.filter((rx) => {
    if (patientId) return rx.patientId === patientId
    if (doctorId) return rx.doctorId === doctorId
    return true
  })

  // Patients shown in the prescription form dropdown.
  // For doctor portal, restrict to only this doctor's assigned patients.
  const scopedPatients = doctorId
    ? patients.filter((p) => p.doctorId === doctorId)
    : patients

  // Resolve the effective doctorId to pass into the form.
  // Doctor portal: always use the logged-in doctor's ID.
  // Admin portal: use the first available doctor as default.
  const effectiveDoctorId = doctorId ?? doctors[0]?.id ?? ""

  const patientName = (id: string) =>
    patients.find((p) => p.id === id)?.name ?? "—"
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"

  const download = (rx: Prescription) => {
    const content = [
      "DIABETES MANAGEMENT SYSTEM — PRESCRIPTION",
      "----------------------------------------",
      `Patient:     ${patientName(rx.patientId)}`,
      `Prescriber:  ${doctorName(rx.doctorId)}`,
      `Date:        ${formatDate(rx.date)}`,
      "",
      `Medication:  ${rx.medication}`,
      `Dosage:      ${rx.dosage}`,
      `Frequency:   ${rx.frequency}`,
      `Duration:    ${rx.duration}`,
      `Status:      ${rx.status}`,
    ].join("\n")
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `prescription-${rx.medication.toLowerCase().replace(/\s+/g, "-")}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (view.mode === "add") {
    return (
      <PrescriptionForm
        patients={scopedPatients}
        doctors={doctors}
        doctorId={effectiveDoctorId}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await addPrescription(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <PrescriptionForm
        initial={view.rx}
        patients={scopedPatients}
        doctors={doctors}
        doctorId={doctorId ?? view.rx.doctorId}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await updatePrescription(view.rx.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title={title}
        description={
          canManage
            ? "Create and manage patient prescriptions."
            : "View and download your active prescriptions."
        }
        action={
          canManage ? (
            <Button onClick={() => setView({ mode: "add" })}>
              <Plus className="size-4" /> New Prescription
            </Button>
          ) : undefined
        }
      />

      <SectionCard title={loading ? "Prescriptions" : `${scoped.length} Prescriptions`}>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading prescriptions…</span>
          </div>
        ) : scoped.length === 0 ? (
          <EmptyState
            icon={<Pill className="size-8" />}
            title="No prescriptions"
            description={
              canManage
                ? "Prescribe medication to get started."
                : "You have no prescriptions on file yet."
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {scoped.map((rx) => (
              <li
                key={rx.id}
                className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Pill className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {rx.medication} {rx.dosage}
                    </span>
                    <StatusBadge status={rx.status} />
                  </div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {rx.frequency} · {rx.duration}
                    {!patientId ? ` · ${patientName(rx.patientId)}` : ""} ·{" "}
                    {formatDate(rx.date)}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => download(rx)}
                  >
                    <Download className="size-4" /> Download
                  </Button>
                  {canManage ? (
                    <>
                      <IconBtn
                        label="Edit"
                        onClick={() => setView({ mode: "edit", rx })}
                      >
                        <Pencil className="size-4" />
                      </IconBtn>
                      <IconBtn
                        label="Delete"
                        destructive
                        onClick={() => {
                          if (confirm(`Remove ${rx.medication}?`))
                            removePrescription(rx.id)
                        }}
                      >
                        <Trash2 className="size-4" />
                      </IconBtn>
                    </>
                  ) : (
                    <span className="hidden items-center gap-1 text-xs text-success sm:flex">
                      <CheckCircle2 className="size-4" /> Verified
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}
