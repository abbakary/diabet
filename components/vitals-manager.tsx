"use client"

import { useState, useEffect } from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { useStore } from "@/components/store-provider"
import { SectionCard, EmptyState, IconBtn } from "@/components/ui-kit"
import { VitalForm } from "@/components/forms/vital-form"
import { Button } from "@/components/ui/button"
import type { VitalReading } from "@/lib/types"
import { Plus, Pencil, Trash2, Activity, Loader2 } from "lucide-react"
import { formatDate } from "@/lib/utils-extra"

type View =
  | { mode: "list" }
  | { mode: "add" }
  | { mode: "edit"; reading: VitalReading }

export function VitalsManager({
  patientId,
  canManage = false,
}: {
  patientId: string
  canManage?: boolean
}) {
  const { vitals, addVital, updateVital, removeVital, loading } = useStore()
  const [view, setView] = useState<View>({ mode: "list" })
  const [mounted, setMounted] = useState(false)

  // If not allowed to manage, force list view
  useEffect(() => {
    if (!canManage && view.mode !== "list") {
      setView({ mode: "list" })
    }
    setMounted(true)
  }, [canManage, view.mode])

  const scoped = vitals
    .filter((v) => v.patientId === patientId)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : 1))

  const chartData = scoped.map((v) => ({
    date: formatDate(v.date),
    glucose: v.glucose,
    systolic: v.systolic,
    diastolic: v.diastolic,
    hba1c: v.hba1c,
    bmi: v.bmi,
    weight: v.weight,
  }))

  if (view.mode === "add" && canManage) {
    return (
      <VitalForm
        patientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await addVital(values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  if (view.mode === "edit" && canManage) {
    return (
      <VitalForm
        initial={view.reading}
        patientId={patientId}
        onCancel={() => setView({ mode: "list" })}
        onSubmit={async (values) => {
          await updateVital(view.reading.id, values)
          setView({ mode: "list" })
        }}
      />
    )
  }

  const ChartSection = ({ 
    title, 
    dataKeys, 
    colors, 
    units,
    minHeight = 250 
  }: { 
    title: string,
    dataKeys: string[],
    colors: string[],
    units: string[],
    minHeight?: number
  }) => (
    <SectionCard title={title}>
      {chartData.length === 0 ? (
        <EmptyState icon={<Activity className="size-6" />} title="No data" />
      ) : (
        <div style={{ width: "100%", height: minHeight, minHeight: minHeight }}>
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height: minHeight }}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "var(--popover-foreground)",
                }}
              />
              {dataKeys.map((key, i) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={`${key.charAt(0).toUpperCase() + key.slice(1)} (${units[i]})`}
                  stroke={colors[i]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  )

  return (
    <div className="space-y-6">
      <SectionCard
        title={canManage ? "Vitals Management" : "Vitals & Health Readings"}
        description={canManage ? "Track blood sugar, HbA1c, blood pressure, BMI, and weight over time." : "View your blood sugar, HbA1c, blood pressure, BMI, and weight readings over time."}
        action={
          canManage ? (
            <Button onClick={() => setView({ mode: "add" })}>
              <Plus className="size-4" /> Log Reading
            </Button>
          ) : undefined
        }
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Loading vitals…</span>
          </div>
        ) : null}
      </SectionCard>

      {mounted && chartData.length > 0 && (
        <>
          <ChartSection
            title="Blood Glucose (Blood Sugar)"
            dataKeys={["glucose"]}
            colors={["var(--chart-1)"]}
            units={["mg/dL"]}
          />

          <ChartSection
            title="Blood Pressure"
            dataKeys={["systolic", "diastolic"]}
            colors={["var(--chart-4)", "var(--chart-3)"]}
            units={["mmHg", "mmHg"]}
          />

          <ChartSection
            title="HbA1c"
            dataKeys={["hba1c"]}
            colors={["var(--chart-2)"]}
            units={["%"]}
          />

          <ChartSection
            title="Weight & BMI"
            dataKeys={["weight", "bmi"]}
            colors={["var(--chart-5)", "var(--chart-6)"]}
            units={["kg", ""]}
          />
        </>
      )}

      <SectionCard title={`${scoped.length} Readings`}>
        {scoped.length === 0 ? (
          <EmptyState title="No readings logged" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Glucose</th>
                  <th className="pb-3 font-medium">Blood pressure</th>
                  <th className="pb-3 font-medium">Weight</th>
                  <th className="pb-3 font-medium">BMI</th>
                  <th className="pb-3 font-medium">HbA1c</th>
                  {canManage ? (
                    <th className="pb-3 text-right font-medium">Actions</th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {scoped
                  .slice()
                  .reverse()
                  .map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 text-foreground">{formatDate(v.date)}</td>
                      <td className="py-3 text-muted-foreground">{v.glucose} mg/dL</td>
                      <td className="py-3 text-muted-foreground">
                        {v.systolic}/{v.diastolic} mmHg
                      </td>
                      <td className="py-3 text-muted-foreground">{v.weight} kg</td>
                      <td className="py-3 text-muted-foreground">{v.bmi}</td>
                      <td className="py-3 text-muted-foreground">{v.hba1c}%</td>
                      {canManage ? (
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <IconBtn
                              label="Edit"
                              onClick={() => setView({ mode: "edit", reading: v })}
                            >
                              <Pencil className="size-4" />
                            </IconBtn>
                            <IconBtn
                              label="Delete"
                              destructive
                              onClick={() => {
                                if (confirm("Delete this reading?")) removeVital(v.id)
                              }}
                            >
                              <Trash2 className="size-4" />
                            </IconBtn>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  )
}
