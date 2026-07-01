"use client"

import { useStore } from "@/components/store-provider"
import { PatientsManager } from "@/components/patients-manager"

export default function DoctorPatientsPage() {
  const { currentUser } = useStore()
  const doctorId = currentUser?.linkedId ?? ""
  return (
    <PatientsManager
      doctorId={doctorId}
      detailBasePath="/doctor/patients"
    />
  )
}
