"use client"

import { useState } from "react"
import { useStore } from "@/components/store-provider"
import {
  PageHeader,
  SectionCard,
  EmptyState,
  IconBtn,
} from "@/components/ui-kit"
import { RecordForm } from "@/components/forms/record-form"
import { Button } from "@/components/ui/button"
import type { MedicalRecord } from "@/lib/types"
import {
  Plus,
  Pencil,
  Trash2,
  FileText,
  FlaskConical,
  Stethoscope,
  ScanLine,
  Loader2,
} from "lucide-react"
import { formatDate } from "@/lib/utils-extra"

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; record: MedicalRecord }

const typeIcon: Record<MedicalRecord["type"], typeof FileText> = {
  "Lab Result": FlaskConical,
  "Visit Note": FileText,
  Diagnosis: Stethoscope,
  Imaging: ScanLine,
}

export function RecordsManager({
  doctorId,
  patientId,
  canManage = true,
  title = "Medical Records",
}: {
  doctorId?: string
  patientId?: string
  canManage?: boolean
  title?: string
}) {
  const { records, patients, doctors, addRecord, updateRecord, removeRecord, loading } =
    useStore()
  const [view, setView] = useState<View>({ mode: "list" })

  // Filter records by context:
  //   - Patient portal: show only this patient's records
  //   - Doctor portal:  backend already returns only this doctor's records;
  //                     client-side filter is a safeguard
  //   - Admin portal:   show all
  const scoped = records
    .filter((r) => {
      if (patientId) return r.patientId === patientId
      if (doctorId) return r.doctorId === doctorId
      return true
    })
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))

  // Patients shown in the record form dropdown.
  // For doctor portal, restrict to only this doctor's assigned patients.
  const scopedPatients = doctorId
    ? patients.filter((p) => p.doctorId === doctorId)
    : patients

  // Effective doctorId for the form
  const effectiveDoctorId = doctorId ?? doctors[0]?.id ?? ""

  const patientName = (id: string) =>
    patients.find((p) => p.id === id)?.name ?? "—"
  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"

  if (view.mode === "add") {
    return (
      <RecordForm
        patients={scopedPatients}
        doctors={doctors}
        doctorId={effectiveDoctorId}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await addRecord(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <RecordForm
        initial={view.record}
        patients={scopedPatients}
        doctors={doctors}
        doctorId={doctorId ?? view.record.doctorId}
        lockPatientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await updateRecord(view.record.id, values)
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
            ? "Document and review patient medical history."
            : "Review your medical history and test results."
        }
        action={
          canManage ? (
            <Button onClick={() => setView({ mode: "add" })}>
              <Plus className="size-4" /> Add Record
            </Button>
          ) : undefined
        }
      />

      <SectionCard title={loading ? "Medical Records" : `${scoped.length} Records`}>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading records…</span>
          </div>
        ) : scoped.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-8" />}
            title="No medical records"
            description={
              canManage
                ? "Add a record to start building the patient history."
                : "Your medical records will appear here."
            }
          />
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-6">
            {scoped.map((r) => {
              const Icon = typeIcon[r.type]
              return (
                <li key={r.id} className="relative">
                  <span className="absolute -left-[31px] flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary ring-4 ring-card">
                    <Icon className="size-3.5" />
                  </span>
                  <div className="rounded-lg border border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {r.title}
                          </span>
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                            {r.type}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {formatDate(r.date)} · {doctorName(r.doctorId)}
                          {!patientId ? ` · ${patientName(r.patientId)}` : ""}
                        </div>
                      </div>
                      {canManage ? (
                        <div className="flex gap-1">
                          <IconBtn
                            label="Edit"
                            onClick={() => setView({ mode: "edit", record: r })}
                          >
                            <Pencil className="size-4" />
                          </IconBtn>
                          <IconBtn
                            label="Delete"
                            destructive
                            onClick={() => {
                              if (confirm("Delete this record?"))
                                removeRecord(r.id)
                            }}
                          >
                            <Trash2 className="size-4" />
                          </IconBtn>
                        </div>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{r.notes}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </SectionCard>
    </div>
  )
}
