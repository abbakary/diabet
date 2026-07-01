"use client"

import { useParams } from "next/navigation"
import Link from "next/link"
import { useStore } from "@/components/store-provider"
import { PatientOverview } from "@/components/patient-overview"
import { RecordsManager } from "@/components/records-manager"
import { PrescriptionsManager } from "@/components/prescriptions-manager"
import { VitalsManager } from "@/components/vitals-manager"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui-kit"
import { ArrowLeft, Users } from "lucide-react"

export default function PatientChartPage() {
  const params = useParams<{ id: string }>()
  const { currentUser, patients } = useStore()
  const doctorId = currentUser?.linkedId ?? ""
  const patient = patients.find((p) => p.id === params.id)

  if (!patient) {
    return (
      <EmptyState
        icon={<Users className="size-8" />}
        title="Patient not found"
        description="This patient may have been removed."
      />
    )
  }

  return (
    <div className="space-y-6">
      <Button 
        variant="ghost" 
        size="sm" 
        render={(props) => (
          <Link href="/doctor/patients" {...props}>
            <ArrowLeft className="size-4" /> Back to patients
          </Link>
        )} 
      />

      <PatientOverview patient={patient} doctorId={doctorId} />

      <VitalsManager patientId={patient.id} canManage={true} />

      <RecordsManager
        doctorId={doctorId}
        patientId={patient.id}
        title={`${patient.name.split(" ")[0]}'s Medical Records`}
      />

      <PrescriptionsManager
        doctorId={doctorId}
        patientId={patient.id}
        title={`${patient.name.split(" ")[0]}'s Prescriptions`}
      />
    </div>
  )
}
