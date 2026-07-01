"use client"

import { useState, useEffect, useRef } from "react"
import type { Patient, Doctor } from "@/lib/types"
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
import { AvatarUpload } from "@/components/avatar-upload"

export function PatientForm({
  initial,
  doctors,
  defaultDoctorId,
  onSubmit,
  onCancel,
}: {
  initial?: Patient
  doctors: Doctor[]
  defaultDoctorId?: string
  onSubmit: (values: Omit<Patient, "id">) => Promise<void> | void
  onCancel: () => void
}) {
  const entityId = useRef(initial?.id ?? `tmp-p-${Math.random().toString(36).slice(2, 9)}`).current
  const [name, setName] = useState(initial?.name ?? "")
  const [email, setEmail] = useState(initial?.email ?? "")
  const [phone, setPhone] = useState(initial?.phone ?? "")
  const [age, setAge] = useState(initial?.age ? String(initial.age) : "")
  const [gender, setGender] = useState(initial?.gender ?? "Female")
  const [bloodType, setBloodType] = useState(initial?.bloodType ?? "A+")
  const [diabetesType, setDiabetesType] = useState<Patient["diabetesType"]>(
    initial?.diabetesType ?? "Type 2",
  )
  const [status, setStatus] = useState<Patient["status"]>(initial?.status ?? "active")
  const [doctorId, setDoctorId] = useState(
    defaultDoctorId ?? initial?.doctorId ?? doctors[0]?.id ?? ""
  )
  const [lastVisit, setLastVisit] = useState(
    initial?.lastVisit ?? new Date().toISOString().slice(0, 10),
  )
  const [diagnosis, setDiagnosis] = useState(initial?.diagnosis ?? "")
  const [avatar, setAvatar] = useState(initial?.avatar ?? "")

  // Sync doctorId when doctors prop loads after async store fetch
  // (only when not locked by defaultDoctorId and not pre-filled from initial)
  useEffect(() => {
    if (!defaultDoctorId && !initial?.doctorId && doctorId === "" && doctors.length > 0) {
      setDoctorId(doctors[0].id)
    }
  }, [doctors, defaultDoctorId, initial?.doctorId, doctorId])

  // The "locked" doctor: either from defaultDoctorId prop OR from the initial record's doctor
  // in edit mode when the context is doctor portal (defaultDoctorId set)
  const lockedDoctorId = defaultDoctorId
  const lockedDoctor = lockedDoctorId ? (doctors || []).find(d => d.id === lockedDoctorId) : null

  // Show edit-mode locked doctor name even if doctors list isn't fully loaded yet
  const lockedDoctorName = lockedDoctor?.name ?? (lockedDoctorId ? "Your account" : null)

  const isValid = doctorId !== "" && doctorId !== undefined && name !== "" && email !== ""

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    try {
      await onSubmit({
        name,
        email,
        phone,
        age: Number(age) || 0,
        gender,
        bloodType,
        diabetesType,
        status,
        doctorId,
        lastVisit,
        diagnosis,
        avatar: avatar || initial?.avatar,
      })
    } catch (err) {
      console.error("Error saving patient:", err)
      alert("Failed to save patient: " + (err as Error).message)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit Patient" : "Add New Patient"}
      description="Fill in the patient details below."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back to list
        </Button>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-4 md:col-span-2 lg:col-span-3">
          <AvatarUpload name={name} entityId={entityId} value={avatar} onChange={setAvatar} />
          <p className="text-sm text-muted-foreground">Click to upload a profile photo</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="age">Age</Label>
          <Input id="age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Gender</Label>
          <Select value={gender} onValueChange={(v) => setGender(v ?? "Female")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Blood type</Label>
          <Select value={bloodType} onValueChange={(v) => setBloodType(v ?? "A+")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Diabetes type</Label>
          <Select value={diabetesType} onValueChange={(v) => setDiabetesType((v ?? "Type 2") as Patient["diabetesType"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Type 1">Type 1</SelectItem>
              <SelectItem value="Type 2">Type 2</SelectItem>
              <SelectItem value="Gestational">Gestational</SelectItem>
              <SelectItem value="Pre-diabetes">Pre-diabetes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Assigned doctor: locked in doctor portal, selectable in admin portal */}
        <div className="space-y-2">
          <Label>Assigned doctor</Label>
          {lockedDoctorId ? (
            /* Doctor portal: locked to the logged-in doctor */
            <div className="text-sm font-medium text-foreground border border-input rounded-md px-3 py-2 bg-muted/50">
              {lockedDoctorName}
            </div>
          ) : doctors.length === 0 ? (
            <div className="text-sm text-destructive">
              No doctors available. Please ask an admin to create a doctor first.
            </div>
          ) : (
            /* Admin portal: freely selectable from all doctors */
            <Select
              value={doctorId}
              onValueChange={(v) => setDoctorId(v ?? "")}
            >
              <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus((v ?? "active") as Patient["status"])}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="monitoring">Monitoring</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastVisit">Last visit</Label>
          <Input id="lastVisit" type="date" value={lastVisit} onChange={(e) => setLastVisit(e.target.value)} />
        </div>
        <div className="space-y-2 md:col-span-2 lg:col-span-3">
          <Label htmlFor="diagnosis">Diagnosis / notes</Label>
          <Textarea
            id="diagnosis"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
            rows={3}
          />
        </div>

        <div className="flex items-center gap-3 md:col-span-2 lg:col-span-3">
          <Button type="submit" disabled={!isValid}>{initial ? "Save changes" : "Add patient"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </SectionCard>
  )
}
