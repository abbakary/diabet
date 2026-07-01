"use client"

import { useState } from "react"
import Link from "next/link"
import { useStore } from "@/components/store-provider"
import {
  PageHeader,
  SectionCard,
  StatusBadge,
  EmptyState,
  IconBtn,
  InfoCard,
} from "@/components/ui-kit"
import { PatientForm } from "@/components/forms/patient-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Patient } from "@/lib/types"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ArrowLeft,
  Mail,
  Phone,
  Droplet,
  Activity,
  CalendarDays,
  Loader2,
} from "lucide-react"
import { initials, formatDate } from "@/lib/utils-extra"
import { useAvatar } from "@/lib/avatar-store"

function PatientAvatar({ patient }: { patient: Patient }) {
  const src = useAvatar(patient.avatar)
  return (
    <Avatar className="size-9">
      <AvatarImage src={src} alt="" />
      <AvatarFallback>{initials(patient.name)}</AvatarFallback>
    </Avatar>
  )
}

function PatientAvatarLarge({ patient }: { patient: Patient }) {
  const src = useAvatar(patient.avatar)
  return (
    <Avatar className="size-28">
      <AvatarImage src={src} alt={patient.name} />
      <AvatarFallback className="text-2xl">{initials(patient.name)}</AvatarFallback>
    </Avatar>
  )
}

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; patient: Patient }
  | { mode: "view"; patient: Patient }

export function PatientsManager({
  /** restrict to a single doctor's patients (doctor portal) */
  doctorId,
  /** doctor portal hides the assigned-doctor column and add button optionally */
  canManage = true,
  /** base path for linking to detailed patient pages (doctor portal) */
  detailBasePath,
}: {
  doctorId?: string
  canManage?: boolean
  detailBasePath?: string
}) {
  const { patients, doctors, addPatient, updatePatient, removePatient, loading } = useStore()
  const [view, setView] = useState<View>({ mode: "list" })
  const [query, setQuery] = useState("")

  // The backend already filters patients for the logged-in doctor,
  // so `patients` only contains this doctor's data. We still apply
  // the client-side filter as a safeguard for the admin context.
  const scoped = doctorId ? patients.filter((p) => p.doctorId === doctorId) : patients
  const filtered = scoped.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.diabetesType.toLowerCase().includes(query.toLowerCase()),
  )

  const doctorName = (id: string) => doctors.find((d) => d.id === id)?.name ?? "—"

  if (view.mode === "add") {
    return (
      <PatientForm
        doctors={doctors}
        defaultDoctorId={doctorId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await addPatient(doctorId ? { ...values, doctorId } : values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <PatientForm
        initial={view.patient}
        doctors={doctors}
        defaultDoctorId={doctorId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await updatePatient(view.patient.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "view") {
    const p = view.patient
    return (
      <SectionCard
        title="Patient Profile"
        action={
          <Button variant="ghost" size="sm" onClick={() => setView({ mode: "list" })}>
            <ArrowLeft className="size-4" /> Back to list
          </Button>
        }
      >
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex flex-col items-center gap-3 md:w-64">
            <PatientAvatarLarge patient={p} />
            <div className="text-center">
              <div className="text-lg font-semibold text-foreground">{p.name}</div>
              <div className="text-sm text-muted-foreground">
                {p.gender}, Age {p.age}
              </div>
            </div>
            <StatusBadge status={p.status} />
          </div>
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoCard icon={<Mail className="size-4" />} label="Email" value={p.email} />
            <InfoCard icon={<Phone className="size-4" />} label="Phone" value={p.phone} />
            <InfoCard icon={<Droplet className="size-4" />} label="Blood type" value={p.bloodType} />
            <InfoCard icon={<Activity className="size-4" />} label="Diabetes type" value={p.diabetesType} />
            <InfoCard label="Assigned doctor" value={doctorName(p.doctorId)} />
            <InfoCard icon={<CalendarDays className="size-4" />} label="Last visit" value={formatDate(p.lastVisit)} />
            <div className="sm:col-span-2">
              <InfoCard label="Diagnosis" value={p.diagnosis} />
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {canManage ? (
            <Button onClick={() => setView({ mode: "edit", patient: p })}>
              <Pencil className="size-4" /> Edit patient
            </Button>
          ) : null}
          {detailBasePath ? (
            <Button 
              variant="outline" 
              render={(props) => (
                <Link href={`${detailBasePath}/${p.id}`} {...props}>
                  Open full chart
                </Link>
              )} 
            />
          ) : null}
        </div>
      </SectionCard>
    )
  }

  return (
    <div>
      <PageHeader
        title={doctorId ? "My Patients" : "Patients"}
        description="Manage patient records and care plans."
        action={
          canManage ? (
            <Button onClick={() => setView({ mode: "add" })}>
              <Plus className="size-4" /> Add Patient
            </Button>
          ) : undefined
        }
      />

      <SectionCard
        title={loading ? "Patients" : `${filtered.length} Patients`}
        action={
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients…"
              className="pl-9"
            />
          </div>
        }
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading patients…</span>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No patients found" description="Try adjusting your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Diabetes</th>
                  {!doctorId ? <th className="pb-3 font-medium">Doctor</th> : null}
                  <th className="pb-3 font-medium">Last visit</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <PatientAvatar patient={p} />
                        <div>
                          <div className="font-medium text-foreground">{p.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {p.gender}, Age {p.age}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">{p.diabetesType}</td>
                    {!doctorId ? (
                      <td className="py-3 text-muted-foreground">{doctorName(p.doctorId)}</td>
                    ) : null}
                    <td className="py-3 text-muted-foreground">{formatDate(p.lastVisit)}</td>
                    <td className="py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <IconBtn label="View" onClick={() => setView({ mode: "view", patient: p })}>
                          <Eye className="size-4" />
                        </IconBtn>
                        {canManage ? (
                          <>
                            <IconBtn label="Edit" onClick={() => setView({ mode: "edit", patient: p })}>
                              <Pencil className="size-4" />
                            </IconBtn>
                            <IconBtn
                              label="Delete"
                              destructive
                              onClick={() => {
                                if (confirm(`Remove ${p.name}?`)) removePatient(p.id)
                              }}
                            >
                              <Trash2 className="size-4" />
                            </IconBtn>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}
