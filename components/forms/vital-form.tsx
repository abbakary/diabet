"use client"

import { useState } from "react"
import type { VitalReading } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SectionCard } from "@/components/ui-kit"
import { ArrowLeft } from "lucide-react"

function bmiFrom(weightKg: number, heightCm: number) {
  if (!weightKg || !heightCm) return 0
  const m = heightCm / 100
  return Math.round((weightKg / (m * m)) * 10) / 10
}

export function VitalForm({
  initial,
  patientId,
  onSubmit,
  onCancel,
}: {
  initial?: VitalReading
  patientId: string
  onSubmit: (values: Omit<VitalReading, "id">) => Promise<void> | void
  onCancel: () => void
}) {
  const [date, setDate] = useState(
    initial?.date ?? new Date().toISOString().slice(0, 10),
  )
  const [glucose, setGlucose] = useState(initial ? String(initial.glucose) : "")
  const [systolic, setSystolic] = useState(initial ? String(initial.systolic) : "")
  const [diastolic, setDiastolic] = useState(
    initial ? String(initial.diastolic) : "",
  )
  const [weight, setWeight] = useState(initial ? String(initial.weight) : "")
  const [height, setHeight] = useState("170")
  const [hba1c, setHba1c] = useState(initial ? String(initial.hba1c) : "")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const w = Number(weight) || 0
    const values = {
      patientId,
      date,
      glucose: Number(glucose) || 0,
      systolic: Number(systolic) || 0,
      diastolic: Number(diastolic) || 0,
      weight: w,
      bmi: initial?.bmi ?? bmiFrom(w, Number(height)),
      hba1c: Number(hba1c) || 0,
    }
    console.log("Submitting vital reading:", values)
    try {
      await onSubmit(values)
    } catch (err) {
      console.error("Error adding vital reading:", err)
      alert("Failed to add vital reading: " + (err as Error).message)
    }
  }

  return (
    <SectionCard
      title={initial ? "Edit Reading" : "Log Health Reading"}
      description="Record your blood sugar, blood pressure, and weight."
      action={
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="size-4" /> Back
        </Button>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="glucose">Blood sugar (mg/dL)</Label>
          <Input
            id="glucose"
            type="number"
            value={glucose}
            onChange={(e) => setGlucose(e.target.value)}
            placeholder="120"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="systolic">Systolic (mmHg)</Label>
          <Input
            id="systolic"
            type="number"
            value={systolic}
            onChange={(e) => setSystolic(e.target.value)}
            placeholder="120"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="diastolic">Diastolic (mmHg)</Label>
          <Input
            id="diastolic"
            type="number"
            value={diastolic}
            onChange={(e) => setDiastolic(e.target.value)}
            placeholder="80"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (kg)</Label>
          <Input
            id="weight"
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="74"
          />
        </div>
        {!initial ? (
          <div className="space-y-2">
            <Label htmlFor="height">Height (cm)</Label>
            <Input
              id="height"
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="170"
            />
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="hba1c">HbA1c (%)</Label>
          <Input
            id="hba1c"
            type="number"
            step="0.1"
            value={hba1c}
            onChange={(e) => setHba1c(e.target.value)}
            placeholder="6.8"
          />
        </div>

        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit">{initial ? "Save changes" : "Save reading"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}
