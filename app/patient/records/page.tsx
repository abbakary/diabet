"use client"

import { useStore } from "@/components/store-provider"
import { PageHeader } from "@/components/ui-kit"
import { VitalsManager } from "@/components/vitals-manager"
import { RecordsManager } from "@/components/records-manager"

export default function PatientRecordsPage() {
  const { currentUser } = useStore()
  const patientId = currentUser?.linkedId ?? ""

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Records"
        description="Track your daily readings and review your medical history."
      />
      <VitalsManager patientId={patientId} canManage={false} />
      <RecordsManager patientId={patientId} canManage={false} title="Medical History" />
    </div>
  )
}
