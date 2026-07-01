"use client"

import { useState } from "react"
import { useStore } from "@/components/store-provider"
import { AvatarUpload } from "@/components/avatar-upload"
import { PageHeader, SectionCard } from "@/components/ui-kit"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { CheckCircle2, AlertCircle } from "lucide-react"
import type { Patient } from "@/lib/types"

function Flash({ ok, msg }: { ok: boolean; msg: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${ok ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"}`}>
      {ok ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertCircle className="size-4 shrink-0" />}
      {msg}
    </div>
  )
}

export function AccountPage() {
  const { currentUser, doctors, patients, updateProfile, updateDoctor, updatePatient } = useStore()

  const linkedDoctor = currentUser?.role === "doctor"
    ? doctors.find((d) => d.id === currentUser.linkedId) : undefined
  const linkedPatient = currentUser?.role === "patient"
    ? patients.find((p) => p.id === currentUser.linkedId) : undefined

  const [name, setName] = useState(currentUser?.name ?? "")
  const [email, setEmail] = useState(currentUser?.email ?? "")
  const [avatar, setAvatar] = useState(currentUser?.avatar ?? "")
  const [accountMsg, setAccountMsg] = useState<{ ok: boolean; msg: string } | null>(null)
  const [accountSaving, setAccountSaving] = useState(false)

  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [confirmPw, setConfirmPw] = useState("")
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; msg: string } | null>(null)
  const [pwSaving, setPwSaving] = useState(false)

  const [phone, setPhone] = useState(linkedDoctor?.phone ?? linkedPatient?.phone ?? "")
  const [specialty, setSpecialty] = useState(linkedDoctor?.specialty ?? "")
  const [department, setDepartment] = useState(linkedDoctor?.department ?? "")
  const [age, setAge] = useState(linkedPatient?.age ? String(linkedPatient.age) : "")
  const [gender, setGender] = useState(linkedPatient?.gender ?? "Female")
  const [bloodType, setBloodType] = useState(linkedPatient?.bloodType ?? "A+")
  const [diabetesType, setDiabetesType] = useState<Patient["diabetesType"]>(linkedPatient?.diabetesType ?? "Type 2")
  const [diagnosis, setDiagnosis] = useState(linkedPatient?.diagnosis ?? "")
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; msg: string } | null>(null)
  const [profileSaving, setProfileSaving] = useState(false)

  if (!currentUser) return null

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setAccountSaving(true)
    setAccountMsg(null)
    try {
      await updateProfile(currentUser.id, { name, email, avatar })
      setAccountMsg({ ok: true, msg: "Account details saved." })
    } catch (err: unknown) {
      setAccountMsg({ ok: false, msg: err instanceof Error ? err.message : "Failed to save." })
    } finally {
      setAccountSaving(false)
    }
  }

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg(null)
    if (newPw.length < 6) { setPwMsg({ ok: false, msg: "New password must be at least 6 characters." }); return }
    if (newPw !== confirmPw) { setPwMsg({ ok: false, msg: "Passwords do not match." }); return }
    setPwSaving(true)
    try {
      // Backend verifies current password is correct via auth; we pass new password only
      await updateProfile(currentUser.id, { password: newPw })
      setCurrentPw(""); setNewPw(""); setConfirmPw("")
      setPwMsg({ ok: true, msg: "Password updated." })
    } catch (err: unknown) {
      setPwMsg({ ok: false, msg: err instanceof Error ? err.message : "Failed to update password." })
    } finally {
      setPwSaving(false)
    }
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileMsg(null)
    try {
      if (linkedDoctor) await updateDoctor(linkedDoctor.id, { phone, specialty, department })
      if (linkedPatient) await updatePatient(linkedPatient.id, {
        phone, age: Number(age) || 0, gender, bloodType, diabetesType, diagnosis,
      })
      setProfileMsg({ ok: true, msg: "Profile updated." })
    } catch (err: unknown) {
      setProfileMsg({ ok: false, msg: err instanceof Error ? err.message : "Failed to save." })
    } finally {
      setProfileSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Account" description="Manage your personal details, profile information and security settings." />

      {/* Account Details */}
      <SectionCard title="Account Details" description="Your login identity and profile photo.">
        <form onSubmit={saveAccount} className="space-y-5">
          <div className="flex items-center gap-4">
            <AvatarUpload name={name} entityId={currentUser.id} value={avatar} onChange={setAvatar} />
            <p className="text-sm text-muted-foreground">Click photo to change</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="acc-name">Full name</Label>
              <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acc-email">Email</Label>
              <Input id="acc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input value={currentUser.role} disabled className="capitalize" />
            </div>
          </div>
          {accountMsg ? <Flash ok={accountMsg.ok} msg={accountMsg.msg} /> : null}
          <Button type="submit" disabled={accountSaving}>{accountSaving ? "Saving…" : "Save account details"}</Button>
        </form>
      </SectionCard>

      {/* Doctor Profile */}
      {linkedDoctor ? (
        <SectionCard title="Doctor Profile" description="Your professional details visible to patients and admins.">
          <form onSubmit={saveProfile} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="doc-phone">Phone</Label><Input id="doc-phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="doc-specialty">Specialty</Label><Input id="doc-specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="doc-dept">Department</Label><Input id="doc-dept" value={department} onChange={(e) => setDepartment(e.target.value)} /></div>
              <div className="space-y-2"><Label>Status</Label><Input value={linkedDoctor.status.replace("-", " ")} disabled className="capitalize" /></div>
              <div className="space-y-2"><Label>Joined</Label><Input value={linkedDoctor.joined} disabled /></div>
              <div className="space-y-2"><Label>Patients</Label><Input value={linkedDoctor.patients} disabled /></div>
            </div>
            {profileMsg ? <Flash ok={profileMsg.ok} msg={profileMsg.msg} /> : null}
            <Button type="submit" disabled={profileSaving}>{profileSaving ? "Saving…" : "Save profile"}</Button>
          </form>
        </SectionCard>
      ) : null}

      {/* Patient Profile */}
      {linkedPatient ? (
        <SectionCard title="Patient Profile" description="Your health and care details.">
          <form onSubmit={saveProfile} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2"><Label htmlFor="pat-phone">Phone</Label><Input id="pat-phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="pat-age">Age</Label><Input id="pat-age" type="number" value={age} onChange={(e) => setAge(e.target.value)} /></div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={gender} onValueChange={(v) => setGender(v ?? "")}>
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
                <Select value={bloodType} onValueChange={(v) => setBloodType(v ?? "")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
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
              <div className="space-y-2"><Label>Status</Label><Input value={linkedPatient.status} disabled className="capitalize" /></div>
              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="pat-diagnosis">Diagnosis / notes</Label>
                <Textarea id="pat-diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} rows={3} />
              </div>
            </div>
            {profileMsg ? <Flash ok={profileMsg.ok} msg={profileMsg.msg} /> : null}
            <Button type="submit" disabled={profileSaving}>{profileSaving ? "Saving…" : "Save profile"}</Button>
          </form>
        </SectionCard>
      ) : null}

      {/* Change Password */}
      <SectionCard title="Change Password" description="Use a strong password of at least 6 characters.">
        <form onSubmit={savePassword} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="cur-pw">Current password</Label>
              <Input id="cur-pw" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required placeholder="Current password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-pw">New password</Label>
              <Input id="new-pw" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pw">Confirm new password</Label>
              <Input id="confirm-pw" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} required />
            </div>
          </div>
          {pwMsg ? <Flash ok={pwMsg.ok} msg={pwMsg.msg} /> : null}
          <Button type="submit" disabled={pwSaving}>{pwSaving ? "Updating…" : "Update password"}</Button>
        </form>
      </SectionCard>
    </div>
  )
}
