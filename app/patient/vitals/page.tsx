"use client"

import { useStore } from "@/components/store-provider"
import { VitalsManager } from "@/components/vitals-manager"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui-kit"
import Link from "next/link"
import { ArrowLeft, Users } from "lucide-react"

export default function PatientVitalsPage() {
  const { currentUser, patients } = useStore()
  const patientId = currentUser?.linkedId ?? ""
  const patient = patients.find((p) => p.id === patientId)

  if (!patient) {
    return (
      <EmptyState
        icon={<Users className="size-8" />}
        title="Patient profile not found"
        description="Your patient profile may not be linked to your account."
      />
    )
  }

  return (
    <div className="space-y-6">
      <Button 
        variant="ghost" 
        size="sm" 
        render={(props) => (
          <Link href="/patient" {...props}>
            <ArrowLeft className="size-4" /> Back to dashboard
          </Link>
        )} 
      />
      <VitalsManager patientId={patient.id} canManage={false} />
    </div>
  )
}
