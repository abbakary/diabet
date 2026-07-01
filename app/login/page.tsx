"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AuthShell } from "@/components/auth-shell"
import { useStore } from "@/components/store-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle } from "lucide-react"

const demoAccounts = [
  { role: "Admin",   email: "admin@dms.health",   password: "admin123" },
  { role: "Doctor",  email: "doctor@dms.health",  password: "doctor123" },
  { role: "Patient", email: "patient@dms.health", password: "patient123" },
]

export default function LoginPage() {
  const { login } = useStore()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSubmitting(true)
    const res = await login(email, password)
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error ?? "Unable to sign in.")
      return
    }
    router.push("/")
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access your diabetes care portal.">
      <form onSubmit={submit} className="space-y-4">
        {error ? (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">Create one</Link>
      </p>

      <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Demo accounts — click to fill</p>
        <div className="grid gap-2">
          {demoAccounts.map((a) => (
            <button
              key={a.email}
              type="button"
              onClick={() => { setEmail(a.email); setPassword(a.password) }}
              className="flex items-center justify-between rounded-md bg-card px-3 py-2 text-left text-sm hover:bg-accent"
            >
              <span className="font-medium text-foreground">{a.role}</span>
              <span className="text-xs text-muted-foreground">{a.email}</span>
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  )
}
