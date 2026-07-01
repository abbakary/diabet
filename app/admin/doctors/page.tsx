"use client"

import { useState } from "react"
import { useStore } from "@/components/store-provider"
import {
  PageHeader,
  SectionCard,
  StatusBadge,
  EmptyState,
  IconBtn,
  InfoCard,
} from "@/components/ui-kit"
import { DoctorForm } from "@/components/forms/doctor-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Doctor } from "@/lib/types"
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ArrowLeft,
  Mail,
  Phone,
  Stethoscope,
  CalendarDays,
} from "lucide-react"
import { initials, formatDate } from "@/lib/utils-extra"
import { useAvatar } from "@/lib/avatar-store"

function DoctorAvatar({ doctor }: { doctor: Doctor }) {
  const src = useAvatar(doctor.avatar)
  return (
    <Avatar className="size-9">
      <AvatarImage src={src} alt="" />
      <AvatarFallback>{initials(doctor.name)}</AvatarFallback>
    </Avatar>
  )
}

function DoctorAvatarLarge({ doctor }: { doctor: Doctor }) {
  const src = useAvatar(doctor.avatar)
  return (
    <Avatar className="size-28">
      <AvatarImage src={src} alt={doctor.name} />
      <AvatarFallback className="text-2xl">{initials(doctor.name)}</AvatarFallback>
    </Avatar>
  )
}

type View = { mode: "list" } | { mode: "add" } | { mode: "edit"; doctor: Doctor } | { mode: "view"; doctor: Doctor }

export default function DoctorsPage() {
  const { doctors, addDoctor, updateDoctor, removeDoctor } = useStore()
  const [view, setView] = useState<View>({ mode: "list" })
  const [query, setQuery] = useState("")

  const filtered = doctors.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.specialty.toLowerCase().includes(query.toLowerCase()),
  )

  if (view.mode === "add") {
    return (
      <DoctorForm
        onCancel={() => setView({ mode: "list" })}
        onSubmit={(values) => {
          addDoctor(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit") {
    return (
      <DoctorForm
        initial={view.doctor}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={(values) => {
          updateDoctor(view.doctor.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "view") {
    const d = view.doctor
    return (
      <SectionCard
        title="Doctor Profile"
        action={
          <Button variant="ghost" size="sm" onClick={() => setView({ mode: "list" })}>
            <ArrowLeft className="size-4" /> Back to list
          </Button>
        }
      >
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex flex-col items-center gap-3 md:w-64">
            <DoctorAvatarLarge doctor={d} />
            <div className="text-center">
              <div className="text-lg font-semibold text-foreground">{d.name}</div>
              <div className="text-sm text-muted-foreground">{d.specialty}</div>
            </div>
            <StatusBadge status={d.status} />
          </div>
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoCard icon={<Mail className="size-4" />} label="Email" value={d.email} />
            <InfoCard icon={<Phone className="size-4" />} label="Phone" value={d.phone} />
            <InfoCard icon={<Stethoscope className="size-4" />} label="Department" value={d.department} />
            <InfoCard icon={<CalendarDays className="size-4" />} label="Joined" value={formatDate(d.joined)} />
            <InfoCard label="Active patients" value={String(d.patients)} />
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => setView({ mode: "edit", doctor: d })}>
            <Pencil className="size-4" /> Edit doctor
          </Button>
        </div>
      </SectionCard>
    )
  }

  return (
    <div>
      <PageHeader
        title="Doctors"
        description="Manage doctors and their specialties."
        action={
          <Button onClick={() => setView({ mode: "add" })}>
            <Plus className="size-4" /> Add Doctor
          </Button>
        }
      />

      <SectionCard
        action={
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search doctors…"
              className="pl-9"
            />
          </div>
        }
        title={`${filtered.length} Doctors`}
      >
        {filtered.length === 0 ? (
          <EmptyState title="No doctors found" description="Try adjusting your search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">Doctor</th>
                  <th className="pb-3 font-medium">Specialty</th>
                  <th className="pb-3 font-medium">Patients</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <DoctorAvatar doctor={d} />
                        <div>
                          <div className="font-medium text-foreground">{d.name}</div>
                          <div className="text-xs text-muted-foreground">{d.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground">{d.specialty}</td>
                    <td className="py-3 text-muted-foreground">{d.patients}</td>
                    <td className="py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <IconBtn label="View" onClick={() => setView({ mode: "view", doctor: d })}>
                          <Eye className="size-4" />
                        </IconBtn>
                        <IconBtn label="Edit" onClick={() => setView({ mode: "edit", doctor: d })}>
                          <Pencil className="size-4" />
                        </IconBtn>
                        <IconBtn
                          label="Delete"
                          destructive
                          onClick={() => {
                            if (confirm(`Remove ${d.name}?`)) removeDoctor(d.id)
                          }}
                        >
                          <Trash2 className="size-4" />
                        </IconBtn>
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


