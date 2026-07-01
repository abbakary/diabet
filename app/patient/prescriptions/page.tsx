"use client"

import { useStore } from "@/components/store-provider"
import { PrescriptionsManager } from "@/components/prescriptions-manager"

export default function PatientPrescriptionsPage() {
  const { currentUser } = useStore()
  const patientId = currentUser?.linkedId ?? ""
  return (
    <PrescriptionsManager
      patientId={patientId}
      canManage={false}
      title="My Prescriptions"
    />
  )
}
