"use client"

import { useEffect, useRef, useState } from "react"
import { usersApi, type AdminUser } from "@/lib/api-client"
import { useAvatar } from "@/lib/avatar-store"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  PageHeader, SectionCard, IconBtn, EmptyState,
} from "@/components/ui-kit"
import { AvatarUpload } from "@/components/avatar-upload"
import {
  Plus, Search, Pencil, Trash2, ArrowLeft,
  Shield, Stethoscope, User, CheckCircle2, AlertCircle,
} from "lucide-react"
import { initials } from "@/lib/utils-extra"
import { cn } from "@/lib/utils"

// ── small helpers ──────────────────────────────────────────────────────────

const roleMeta: Record<string, { label: string; color: string; Icon: typeof User }> = {
  admin:   { label: "Admin",   color: "bg-purple-500/15 text-purple-600", Icon: Shield },
  doctor:  { label: "Doctor",  color: "bg-blue-500/15 text-blue-600",     Icon: Stethoscope },
  patient: { label: "Patient", color: "bg-teal-500/15 text-teal-600",     Icon: User },
}

function RoleBadge({ role }: { role: string }) {
  const meta = roleMeta[role] ?? { label: role, color: "bg-muted text-muted-foreground", Icon: User }
  const Icon = meta.Icon
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", meta.color)}>
      <Icon className="size-3" />{meta.label}
    </span>
  )
}

function UserAvatar({ user }: { user: AdminUser }) {
  const src = useAvatar(user.avatar)
  return (
    <Avatar className="size-9">
      <AvatarImage src={src} alt="" />
      <AvatarFallback>{initials(user.name)}</AvatarFallback>
    </Avatar>
  )
}

function Flash({ ok, msg }: { ok: boolean; msg: string }) {
  return (
    <div className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm", ok ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive")}>
      {ok ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertCircle className="size-4 shrink-0" />}
      {msg}
    </div>
  )
}

// ── form ───────────────────────────────────────────────────────────────────

function UserForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: AdminUser
  onDone: (u: AdminUser) => void
  onCancel: () => void
}) {
  const entityId = useRef(initial?.id ?? `tmp-u-${Math.random().toString(36).slice(2, 9)}`).current
  const [name, setName] = useState(initial?.name ?? "")
  const [email, setEmail] = useState(initial?.email ?? "")
  const [role, setRole] = useState(initial?.role ?? "patient")
  const [password, setPassword] = useState("")
  const [avatar, setAvatar] = useState(initial?.avatar ?? "")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      let result: AdminUser
      if (initial) {
        result = await usersApi.update(initial.id, {
          name, email, role,
          ...(password ? { password } : {}),
          ...(avatar ? { avatar } : {}),
        })
      } else {
        if (!password) { setError("Password is required."); setSaving(false); return }
        result = await usersApi.create({ name, email, password, role, avatar: avatar || undefined })
      }
      onDone(result)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit User" : "Add New User"}
      description="Fill in the user details below."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back to list
        </Button>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-center gap-4">
          <AvatarUpload name={name} entityId={entityId} value={avatar} onChange={setAvatar} />
          <p className="text-sm text-muted-foreground">Click to upload profile photo</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="u-name">Full name</Label>
            <Input id="u-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="u-email">Email</Label>
            <Input id="u-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select value={role} onValueChange={(v) => setRole((v ?? "patient") as "admin" | "doctor" | "patient")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="doctor">Doctor</SelectItem>
                <SelectItem value="patient">Patient</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="u-pw">{initial ? "New password (leave blank to keep)" : "Password"}</Label>
            <Input
              id="u-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={initial ? "••••••••" : "Min 6 characters"}
              required={!initial}
            />
          </div>
        </div>

        {error ? <Flash ok={false} msg={error} /> : null}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : initial ? "Save changes" : "Create user"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </SectionCard>
  )
}

// ── main page ──────────────────────────────────────────────────────────────

type View = { mode: "list" } | { mode: "add" } | { mode: "edit"; user: AdminUser }

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<View>({ mode: "list" })
  const [query, setQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [error, setError] = useState("")

  useEffect(() => {
    usersApi.list()
      .then(setUsers)
      .catch(() => setError("Failed to load users."))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter((u) => {
    const matchQuery = u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase())
    const matchRole = roleFilter === "all" || u.role === roleFilter
    return matchQuery && matchRole
  })

  const handleDone = (updated: AdminUser) => {
    setUsers((prev) => {
      const idx = prev.findIndex((u) => u.id === updated.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = updated; return next }
      return [updated, ...prev]
    })
    setView({ mode: "list" })
  }

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Delete user "${user.name}"? This cannot be undone.`)) return
    try {
      await usersApi.delete(user.id)
      setUsers((prev) => prev.filter((u) => u.id !== user.id))
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete user.")
    }
  }

  if (view.mode === "add") {
    return <UserForm onDone={handleDone} onCancel={() => setView({ mode: "list" })} />
  }
  if (view.mode === "edit") {
    return (
      <UserForm
        initial={view.user}
        onDone={handleDone}
        onCancel={() => setView({ mode: "list" })}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title="User Management"
        description="Create, edit, and manage all system user accounts."
        action={
          <Button onClick={() => setView({ mode: "add" })}>
            <Plus className="size-4" /> Add User
          </Button>
        }
      />

      {error ? <Flash ok={false} msg={error} /> : null}

      <SectionCard
        title={`${filtered.length} Users`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v ?? "all")}>
              <SelectTrigger className="h-9 w-32">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="doctor">Doctor</SelectItem>
                <SelectItem value="patient">Patient</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search users…"
                className="pl-9"
              />
            </div>
          </div>
        }
      >
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <EmptyState title="No users found" description="Try adjusting your search or filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Linked profile</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={u} />
                        <div>
                          <div className="font-medium text-foreground">{u.name}</div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="py-3 text-xs text-muted-foreground">
                      {u.linked_id ?? "—"}
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <IconBtn label="Edit" onClick={() => setView({ mode: "edit", user: u })}>
                          <Pencil className="size-4" />
                        </IconBtn>
                        <IconBtn label="Delete" destructive onClick={() => handleDelete(u)}>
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
