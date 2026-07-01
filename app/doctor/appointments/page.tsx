"use client"

import { useStore } from "@/components/store-provider"
import { AppointmentsManager } from "@/components/appointments-manager"

export default function DoctorAppointmentsPage() {
  const { currentUser } = useStore()
  const doctorId = currentUser?.linkedId ?? ""
  return <AppointmentsManager doctorId={doctorId} title="My Appointments" />
}
