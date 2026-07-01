export type Role = "admin" | "doctor" | "patient"

export interface AppUser {
  id: string
  name: string
  email: string
  password: string
  role: Role
  avatar?: string
  /** id of the linked Doctor or Patient record */
  linkedId?: string
}

export interface Doctor {
  id: string
  name: string
  email: string
  phone: string
  specialty: string
  department: string
  status: "active" | "on-leave" | "inactive"
  patients: number
  avatar?: string
  joined: string
}

export interface Patient {
  id: string
  name: string
  email: string
  phone: string
  age: number
  gender: string
  bloodType: string
  diabetesType: "Type 1" | "Type 2" | "Gestational" | "Pre-diabetes"
  status: "active" | "monitoring" | "inactive"
  doctorId: string
  avatar?: string
  lastVisit: string
  diagnosis: string
}

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  date: string
  time: string
  reason: string
  status: "scheduled" | "completed" | "cancelled"
}

export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  medication: string
  dosage: string
  frequency: string
  duration: string
  status: "active" | "completed" | "discontinued"
  date: string
}

export interface MedicalRecord {
  id: string
  patientId: string
  doctorId: string
  date: string
  type: "Lab Result" | "Visit Note" | "Diagnosis" | "Imaging"
  title: string
  notes: string
}

export interface VitalReading {
  id: string
  patientId: string
  date: string
  glucose: number
  systolic: number
  diastolic: number
  weight: number
  bmi: number
  hba1c: number
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  ts: number
}

export interface ChatThread {
  id: string
  userId: string
  title: string
  messages: ChatMessage[]
  updatedAt: number
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: "appointment" | "prescription" | "medication" | "system"
  read: boolean
  date: string
}
