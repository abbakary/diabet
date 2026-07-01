"use client"

import { useState } from "react"
import { useStore } from "@/components/store-provider"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { StatusBadge, EmptyState } from "@/components/ui-kit"
import { PrescriptionForm } from "@/components/forms/prescription-form"
import { RecordForm } from "@/components/forms/record-form"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Patient } from "@/lib/types"
import {
  Droplet,
  Activity,
  HeartPulse,
  Scale,
  Stethoscope,
  Pill,
  FlaskConical,
  CalendarDays,
} from "lucide-react"
import { initials, formatDate } from "@/lib/utils-extra"
import { cn } from "@/lib/utils"
import { useAvatar } from "@/lib/avatar-store"

function Vital({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Droplet
  label: string
  value: string
  tone: string
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-xl px-4 py-3 text-white", tone)}>
      <div className="flex size-9 items-center justify-center rounded-lg bg-white/20">
        <Icon className="size-[18px]" />
      </div>
      <div className="min-w-0">
        <div className="text-lg font-bold leading-none">{value}</div>
        <div className="truncate text-xs text-white/90">{label}</div>
      </div>
    </div>
  )
}

export function PatientOverview({
  patient,
  doctorId,
}: {
  patient: Patient
  doctorId: string
}) {
  const { vitals, records, prescriptions, addRecord, addPrescription, patients, doctors } =
    useStore()
  const [pane, setPane] = useState<"none" | "diagnosis" | "prescription">("none")

  const avatarSrc = useAvatar(patient.avatar)

  const latest = vitals
    .filter((v) => v.patientId === patient.id)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0]

  const patientRecords = records
    .filter((r) => r.patientId === patient.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
  const patientRx = prescriptions.filter((rx) => rx.patientId === patient.id)

  if (pane === "diagnosis") {
    return (
      <RecordForm
        patients={patients}
        doctors={doctors}
        doctorId={doctorId}
        lockPatientId={patient.id}
        onCancel={() => setPane("none")}
        onSubmit={(values) => {
          addRecord(values)
          setPane("none")
        }}
      />
    )
  }
  if (pane === "prescription") {
    return (
      <PrescriptionForm
        patients={patients}
        doctors={doctors}
        doctorId={doctorId}
        lockPatientId={patient.id}
        onCancel={() => setPane("none")}
        onSubmit={(values) => {
          addPrescription(values)
          setPane("none")
        }}
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* Header with patient photo */}
      <div className="flex flex-col items-start justify-between gap-4 bg-gradient-to-r from-primary/10 to-accent/40 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            Patient Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold text-foreground">
            {patient.name}
            <span className="ml-2 text-base font-normal text-muted-foreground">
              Age {patient.age}
            </span>
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            Last visit: {formatDate(patient.lastVisit)}
          </p>
          <div className="mt-2">
            <StatusBadge status={patient.status} />
          </div>
        </div>
        <Avatar className="size-24 rounded-2xl ring-4 ring-card sm:size-28">
          <AvatarImage src={avatarSrc} alt={patient.name} className="object-cover" />
          <AvatarFallback className="rounded-2xl text-2xl">
            {initials(patient.name)}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Vital tiles */}
      <div className="grid grid-cols-2 gap-3 p-6 pb-0 lg:grid-cols-4">
        <Vital
          icon={Droplet}
          label="Blood Sugar"
          value={latest ? `${latest.glucose}` : "—"}
          tone="bg-tile-teal"
        />
        <Vital
          icon={Activity}
          label="HbA1c"
          value={latest ? `${latest.hba1c}%` : "—"}
          tone="bg-tile-orange"
        />
        <Vital
          icon={HeartPulse}
          label="Blood Pressure"
          value={latest ? `${latest.systolic}/${latest.diastolic}` : "—"}
          tone="bg-tile-blue"
        />
        <Vital
          icon={Scale}
          label="BMI"
          value={latest ? `${latest.bmi}` : "—"}
          tone="bg-tile-green"
        />
      </div>

      {/* Tabs */}
      <div className="p-6">
        <Tabs defaultValue="vitals">
          <TabsList variant="line" className="mb-4">
            <TabsTrigger value="vitals">Vitals &amp; Labs</TabsTrigger>
            <TabsTrigger value="diagnosis">Diagnosis</TabsTrigger>
            <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          </TabsList>

          <TabsContent value="vitals">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Droplet className="size-4 text-tile-teal" /> Blood Sugar
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latest ? `${latest.glucose} mg/dL` : "No reading"}
                </p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <HeartPulse className="size-4 text-tile-blue" /> Blood Pressure
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latest ? `${latest.systolic}/${latest.diastolic} mmHg` : "No reading"}
                </p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Scale className="size-4 text-tile-green" /> Weight & BMI
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latest ? `${latest.weight} kg · BMI ${latest.bmi}` : "No reading"}
                </p>
              </div>
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <FlaskConical className="size-4 text-tile-orange" /> HbA1c
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {latest ? `${latest.hba1c}%` : "No reading"}
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="diagnosis">
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm font-medium text-foreground">Current diagnosis</p>
              <p className="mt-1 text-sm text-muted-foreground">{patient.diagnosis}</p>
            </div>
            {patientRecords.filter((r) => r.type === "Diagnosis").length > 0 ? (
              <ul className="mt-3 space-y-2">
                {patientRecords
                  .filter((r) => r.type === "Diagnosis")
                  .map((r) => (
                    <li
                      key={r.id}
                      className="rounded-lg border border-border p-3 text-sm"
                    >
                      <div className="font-medium text-foreground">{r.title}</div>
                      <div className="text-muted-foreground">{r.notes}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {formatDate(r.date)}
                      </div>
                    </li>
                  ))}
              </ul>
            ) : null}
          </TabsContent>

          <TabsContent value="prescriptions">
            {patientRx.length === 0 ? (
              <EmptyState
                icon={<Pill className="size-7" />}
                title="No prescriptions"
                description="Use Prescribe Medication to add one."
              />
            ) : (
              <ul className="space-y-2">
                {patientRx.map((rx) => (
                  <li
                    key={rx.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {rx.medication} {rx.dosage}
                      </span>
                      <div className="text-muted-foreground">
                        {rx.frequency} · {rx.duration}
                      </div>
                    </div>
                    <StatusBadge status={rx.status} />
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        </Tabs>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => setPane("diagnosis")}>
            <Stethoscope className="size-4" /> Add Diagnosis
          </Button>
          <Button variant="outline" onClick={() => setPane("prescription")}>
            <Pill className="size-4" /> Prescribe Medication
          </Button>
        </div>
      </div>
    </div>
  )
}
