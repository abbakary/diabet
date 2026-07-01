"use client"

import { useState, useRef } from "react"
import type { Doctor } from "@/lib/types"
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
import { AvatarUpload } from "@/components/avatar-upload"

export type DoctorFormValues = Omit<Doctor, "id" | "patients"> & {
  patients?: number
  password?: string
}

export function DoctorForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Doctor
  onSubmit: (values: Omit<Doctor, "id"> & { password?: string }) => void
  onCancel: () => void
}) {
  const entityId = useRef(initial?.id ?? `tmp-d-${Math.random().toString(36).slice(2, 9)}`).current
  const [name, setName] = useState(initial?.name ?? "")
  const [email, setEmail] = useState(initial?.email ?? "")
  const [phone, setPhone] = useState(initial?.phone ?? "")
  const [specialty, setSpecialty] = useState(initial?.specialty ?? "")
  const [department, setDepartment] = useState(initial?.department ?? "Diabetes Care")
  const [status, setStatus] = useState<Doctor["status"]>(initial?.status ?? "active")
  const [joined, setJoined] = useState(
    initial?.joined ?? new Date().toISOString().slice(0, 10),
  )
  const [avatar, setAvatar] = useState(initial?.avatar ?? "")
  const [password, setPassword] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name,
      email,
      phone,
      specialty,
      department,
      status,
      joined,
      patients: initial?.patients ?? 0,
      avatar: avatar || initial?.avatar,
      password: initial ? undefined : password,
    })
  }

  return (
    <SectionCard
      title={initial ? "Edit Doctor" : "Add New Doctor"}
      description="Fill in the details below."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back to list
        </Button>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex items-center gap-4 md:col-span-2">
          <AvatarUpload name={name} entityId={entityId} value={avatar} onChange={setAvatar} />
          <p className="text-sm text-muted-foreground">Click to upload a profile photo</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="specialty">Specialty</Label>
          <Input
            id="specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Endocrinology"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Input
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as Doctor["status"])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="on-leave">On leave</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="joined">Joined date</Label>
          <Input
            id="joined"
            type="date"
            value={joined}
            onChange={(e) => setJoined(e.target.value)}
          />
        </div>

        {!initial && (
          <div className="space-y-2">
            <Label htmlFor="password">Initial password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a temporary password"
              required
            />
          </div>
        )}

        <div className="flex items-center gap-3 md:col-span-2">
          <Button type="submit">{initial ? "Save changes" : "Add doctor"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
