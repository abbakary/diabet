"use client"

import { useStore } from "@/components/store-provider"
import { RecordsManager } from "@/components/records-manager"

export default function DoctorRecordsPage() {
  const { currentUser } = useStore()
  const doctorId = currentUser?.linkedId ?? ""
  return <RecordsManager doctorId={doctorId} />
}
