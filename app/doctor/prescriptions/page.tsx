"use client"

import { useStore } from "@/components/store-provider"
import { PrescriptionsManager } from "@/components/prescriptions-manager"

export default function DoctorPrescriptionsPage() {
  const { currentUser } = useStore()
  const doctorId = currentUser?.linkedId ?? ""
  return <PrescriptionsManager doctorId={doctorId} />
}
