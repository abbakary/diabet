/**
 * Typed API client for the FastAPI backend.
 * All functions read/write the JWT from localStorage automatically.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

// ── helpers ────────────────────────────────────────────────────────────────

function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("dms-token")
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const token = getToken()
  const url = `${BASE}${path}`
  console.log("API request:", { method, url, body, token })
  const res = await fetch(url, {
    method,
    signal,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? "Request failed")
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

const get  = <T>(path: string, signal?: AbortSignal) => request<T>("GET",    path, undefined, signal)
const post = <T>(path: string, body: unknown)        => request<T>("POST",   path, body)
const patch= <T>(path: string, body: unknown)        => request<T>("PATCH",  path, body)
const del  = <T>(path: string)                       => request<T>("DELETE", path)

// ── Users (admin) ────────────────────────────────────────────────────────

export interface AdminUser {
  id: string
  name: string
  email: string
  role: "admin" | "doctor" | "patient"
  avatar?: string
  linked_id?: string
}

export const usersApi = {
  list:   ()                          => get<AdminUser[]>("/users"),
  get:    (id: string)                => get<AdminUser>(`/users/${id}`),
  create: (u: { name: string; email: string; password: string; role: string; avatar?: string }) =>
    post<AdminUser>("/users", u),
  update: (id: string, u: { name?: string; email?: string; password?: string; role?: string; avatar?: string }) =>
    patch<AdminUser>(`/users/${id}`, u),
  delete: (id: string)                => del<void>(`/users/${id}`),
}

// ── Auth ───────────────────────────────────────────────────────────────────

export interface UserOut {
  id: string
  name: string
  email: string
  role: "admin" | "doctor" | "patient"
  avatar?: string
  linked_id?: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: UserOut
}

export const authApi = {
  login: (email: string, password: string) =>
    post<TokenResponse>("/auth/login", { email, password }),

  register: (data: {
    name: string; email: string; password: string
    role: string; avatar?: string
  }) => post<TokenResponse>("/auth/register", data),

  me: () => get<UserOut>("/auth/me"),

  updateMe: (data: {
    name?: string; email?: string; avatar?: string; password?: string
  }) => patch<UserOut>("/auth/me", data),
}

// ── Doctors ────────────────────────────────────────────────────────────────

export const doctorsApi = {
  list:   ()                       => get<Doctor[]>("/doctors"),
  get:    (id: string)             => get<Doctor>(`/doctors/${id}`),
  create: (d: DoctorCreate)        => post<Doctor>("/doctors", d),
  update: (id: string, d: Partial<DoctorCreate>) => patch<Doctor>(`/doctors/${id}`, d),
  delete: (id: string)             => del<void>(`/doctors/${id}`),
}

// ── Patients ───────────────────────────────────────────────────────────────

export const patientsApi = {
  list:   ()                        => get<Patient[]>("/patients"),
  get:    (id: string)              => get<Patient>(`/patients/${id}`),
  create: (p: PatientCreate)        => post<Patient>("/patients", p),
  update: (id: string, p: Partial<PatientCreate>) => patch<Patient>(`/patients/${id}`, p),
  delete: (id: string)              => del<void>(`/patients/${id}`),
}

// ── Appointments ───────────────────────────────────────────────────────────

export const appointmentsApi = {
  list:   ()                            => get<Appointment[]>("/appointments"),
  create: (a: AppointmentCreate)        => post<Appointment>("/appointments", a),
  update: (id: string, a: Partial<AppointmentCreate>) =>
    patch<Appointment>(`/appointments/${id}`, a),
  delete: (id: string)                  => del<void>(`/appointments/${id}`),
}

// ── Prescriptions ──────────────────────────────────────────────────────────

export const prescriptionsApi = {
  list:   ()                               => get<Prescription[]>("/prescriptions"),
  create: (p: PrescriptionCreate)          => post<Prescription>("/prescriptions", p),
  update: (id: string, p: Partial<PrescriptionCreate>) =>
    patch<Prescription>(`/prescriptions/${id}`, p),
  delete: (id: string)                     => del<void>(`/prescriptions/${id}`),
}

// ── Records ────────────────────────────────────────────────────────────────

export const recordsApi = {
  list:   ()                          => get<MedicalRecord[]>("/records"),
  create: (r: RecordCreate)           => post<MedicalRecord>("/records", r),
  update: (id: string, r: Partial<RecordCreate>) =>
    patch<MedicalRecord>(`/records/${id}`, r),
  delete: (id: string)                => del<void>(`/records/${id}`),
}

// ── Vitals ─────────────────────────────────────────────────────────────────

export const vitalsApi = {
  list:   ()                         => get<VitalReading[]>("/vitals"),
  create: (v: VitalCreate)           => post<VitalReading>("/vitals", v),
  update: (id: string, v: Partial<VitalCreate>) =>
    patch<VitalReading>(`/vitals/${id}`, v),
  delete: (id: string)               => del<void>(`/vitals/${id}`),
}

// ── Notifications ──────────────────────────────────────────────────────────

export const notificationsApi = {
  list:       ()          => get<Notification[]>("/notifications"),
  markRead:   (id: string)=> patch<Notification>(`/notifications/${id}/read`, {}),
  markAllRead:()          => post<void>("/notifications/read-all", {}),
  delete:     (id: string)=> del<void>(`/notifications/${id}`),
}

// ── Chat ───────────────────────────────────────────────────────────────────

export const chatApi = {
  threads:      ()               => get<ChatThread[]>("/chat/threads"),
  deleteThread: (id: string)     => del<void>(`/chat/threads/${id}`),
  renameThread: (id: string, title: string) =>
    patch<ChatThread>(`/chat/threads/${id}/rename`, { title }),

  send: (message: string, thread_id?: string, history: ChatHistoryItem[] = []) =>
    post<ChatApiResponse>("/chat", { message, thread_id, history }),

  /** Returns a native EventSource for streaming. Caller must close it. */
  stream: (message: string, thread_id?: string) => {
    const token = getToken()
    // We use fetch + ReadableStream because EventSource doesn't support POST
    return fetch(`${BASE}/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message, thread_id }),
    })
  },
}

// ── Shared types (mirror backend models) ──────────────────────────────────

export interface Doctor {
  id: string; name: string; email: string; phone: string
  specialty: string; department: string
  status: "active" | "on-leave" | "inactive"
  patients: number; avatar?: string; joined: string
}
export type DoctorCreate = Omit<Doctor, "id"> & { password?: string }

export interface Patient {
  id: string; name: string; email: string; phone: string
  age: number; gender: string; blood_type: string
  diabetes_type: "Type 1" | "Type 2" | "Gestational" | "Pre-diabetes"
  status: "active" | "monitoring" | "inactive"
  doctor_id: string; avatar?: string; last_visit: string; diagnosis: string
}
export type PatientCreate = Omit<Patient, "id">

export interface Appointment {
  id: string; patient_id: string; doctor_id: string
  date: string; time: string; reason: string
  status: "scheduled" | "completed" | "cancelled"
}
export type AppointmentCreate = Omit<Appointment, "id">

export interface Prescription {
  id: string; patient_id: string; doctor_id: string
  medication: string; dosage: string; frequency: string
  duration: string; status: "active" | "completed" | "discontinued"; date: string
}
export type PrescriptionCreate = Omit<Prescription, "id">

export interface MedicalRecord {
  id: string; patient_id: string; doctor_id: string; date: string
  type: "Lab Result" | "Visit Note" | "Diagnosis" | "Imaging"
  title: string; notes: string
}
export type RecordCreate = Omit<MedicalRecord, "id">

export interface VitalReading {
  id: string; patient_id: string; date: string
  glucose: number; systolic: number; diastolic: number
  weight: number; bmi: number; hba1c: number
}
export type VitalCreate = Omit<VitalReading, "id">

export interface Notification {
  id: string; user_id: string; title: string; message: string
  type: "appointment" | "prescription" | "medication" | "system"
  read: boolean; date: string
}

export interface ChatMessage { id: string; role: "user" | "assistant"; content: string; ts: number }
export interface ChatThread  { id: string; user_id: string; title: string; messages: ChatMessage[]; updated_at: number }
export interface ChatHistoryItem { role: string; content: string }
export interface ChatApiResponse { response: string; thread_id: string }
