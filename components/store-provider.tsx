"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import type {
  AppUser, Doctor, Patient, Appointment, Prescription,
  MedicalRecord, VitalReading, Notification, ChatThread, ChatMessage, Role,
} from "@/lib/types"
import {
  authApi, doctorsApi, patientsApi, appointmentsApi,
  prescriptionsApi, recordsApi, vitalsApi, notificationsApi,
  type UserOut,
} from "@/lib/api-client"

// ── field-name mappers (snake_case ↔ camelCase) ───────────────────────────

function userFromApi(u: UserOut): AppUser {
  return { id: u.id, name: u.name, email: u.email, password: "", role: u.role, avatar: u.avatar, linkedId: u.linked_id }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function doctorFromApi(d: any): Doctor {
  return { id: d.id, name: d.name, email: d.email, phone: d.phone, specialty: d.specialty, department: d.department, status: d.status, patients: d.patients, avatar: d.avatar, joined: d.joined }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function patientFromApi(p: any): Patient {
  return { id: p.id, name: p.name, email: p.email, phone: p.phone, age: p.age, gender: p.gender, bloodType: p.blood_type, diabetesType: p.diabetes_type, status: p.status, doctorId: p.doctor_id, avatar: p.avatar, lastVisit: p.last_visit, diagnosis: p.diagnosis }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function appointmentFromApi(a: any): Appointment {
  return { id: a.id, patientId: a.patient_id, doctorId: a.doctor_id, date: a.date, time: a.time, reason: a.reason, status: a.status }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function prescriptionFromApi(p: any): Prescription {
  return { id: p.id, patientId: p.patient_id, doctorId: p.doctor_id, medication: p.medication, dosage: p.dosage, frequency: p.frequency, duration: p.duration, status: p.status, date: p.date }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function recordFromApi(r: any): MedicalRecord {
  return { id: r.id, patientId: r.patient_id, doctorId: r.doctor_id, date: r.date, type: r.type, title: r.title, notes: r.notes }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function vitalFromApi(v: any): VitalReading {
  return { id: v.id, patientId: v.patient_id, date: v.date, glucose: v.glucose, systolic: v.systolic, diastolic: v.diastolic, weight: v.weight, bmi: v.bmi, hba1c: v.hba1c }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function notifFromApi(n: any): Notification {
  return { id: n.id, userId: n.user_id, title: n.title, message: n.message, type: n.type, read: n.read, date: n.date }
}

// ── context types ──────────────────────────────────────────────────────────

interface StoreContextValue {
  currentUser: AppUser | null
  doctors: Doctor[]
  currentDoctor: Doctor | null // For logged-in doctors
  patients: Patient[]
  appointments: Appointment[]
  prescriptions: Prescription[]
  records: MedicalRecord[]
  vitals: VitalReading[]
  notifications: Notification[]
  userNotifications: Notification[] // Only current user's notifications
  unreadNotificationsCount: number
  chatThreads: ChatThread[]
  users: AppUser[]
  loading: boolean

  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  register: (data: { name: string; email: string; password: string; role: Role; avatar?: string }) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  refresh: () => Promise<void>

  addDoctor: (d: Omit<Doctor, "id">) => Promise<void>
  updateDoctor: (id: string, d: Partial<Doctor>) => Promise<void>
  removeDoctor: (id: string) => Promise<void>

  addPatient: (p: Omit<Patient, "id">) => Promise<void>
  updatePatient: (id: string, p: Partial<Patient>) => Promise<void>
  removePatient: (id: string) => Promise<void>

  addAppointment: (a: Omit<Appointment, "id">) => Promise<void>
  updateAppointment: (id: string, a: Partial<Appointment>) => Promise<void>
  removeAppointment: (id: string) => Promise<void>

  addPrescription: (p: Omit<Prescription, "id">) => Promise<void>
  updatePrescription: (id: string, p: Partial<Prescription>) => Promise<void>
  removePrescription: (id: string) => Promise<void>

  addRecord: (r: Omit<MedicalRecord, "id">) => Promise<void>
  updateRecord: (id: string, r: Partial<MedicalRecord>) => Promise<void>
  removeRecord: (id: string) => Promise<void>

  addVital: (v: Omit<VitalReading, "id">) => Promise<void>
  updateVital: (id: string, v: Partial<VitalReading>) => Promise<void>
  removeVital: (id: string) => Promise<void>

  markNotificationRead: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>
  removeNotification: (id: string) => Promise<void>
  addNotification: (n: Omit<Notification, "id">) => void

  updateProfile: (userId: string, data: Partial<AppUser> & { password?: string }) => Promise<void>

  // kept for chat-assistant (managed locally, synced via chat router)
  createThread: (userId: string, title?: string) => string
  addMessage: (threadId: string, message: Omit<ChatMessage, "id" | "ts">) => void
  renameThread: (id: string, title: string) => void
  removeThread: (id: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)
const TOKEN_KEY = "dms-token"

export function StoreProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [vitals, setVitals] = useState<VitalReading[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([])
  const [loading, setLoading] = useState(true)

  // ── bootstrap: restore session then load all data ────────────────────────
  const refresh = useCallback(async () => {
    try {
      const [d, p, a, rx, r, v, n] = await Promise.all([
        doctorsApi.list(),
        patientsApi.list(),
        appointmentsApi.list(),
        prescriptionsApi.list(),
        recordsApi.list(),
        vitalsApi.list(),
        notificationsApi.list(),
      ])
      setDoctors(d.map(doctorFromApi))
      setPatients(p.map(patientFromApi))
      setAppointments(a.map(appointmentFromApi))
      setPrescriptions(rx.map(prescriptionFromApi))
      setRecords(r.map(recordFromApi))
      setVitals(v.map(vitalFromApi))
      setNotifications(n.map(notifFromApi))
    } catch {
      // backend offline — silently keep empty state
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) { setLoading(false); return }
    authApi.me()
      .then((u) => { setCurrentUser(userFromApi(u)); return refresh() })
      .catch(() => { localStorage.removeItem(TOKEN_KEY) })
      .finally(() => setLoading(false))
  }, [refresh])

  // ── auth ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await authApi.login(email, password)
      localStorage.setItem(TOKEN_KEY, res.access_token)
      setCurrentUser(userFromApi(res.user))
      await refresh()
      return { ok: true }
    } catch (e: unknown) {
      return { ok: false, error: e instanceof Error ? e.message : "Login failed" }
    }
  }, [refresh])

  const register = useCallback(async (data: { name: string; email: string; password: string; role: Role; avatar?: string }) => {
    try {
      const res = await authApi.register(data)
      localStorage.setItem(TOKEN_KEY, res.access_token)
      setCurrentUser(userFromApi(res.user))
      await refresh()
      return { ok: true }
    } catch (e: unknown) {
      return { ok: false, error: e instanceof Error ? e.message : "Registration failed" }
    }
  }, [refresh])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setCurrentUser(null)
    setDoctors([]); setPatients([]); setAppointments([])
    setPrescriptions([]); setRecords([]); setVitals([])
    setNotifications([]); setChatThreads([])
  }, [])

  // ── profile ───────────────────────────────────────────────────────────────
  const updateProfile = useCallback(async (
    _userId: string,
    data: Partial<AppUser> & { password?: string }
  ) => {
    const updated = await authApi.updateMe({
      name: data.name,
      email: data.email,
      avatar: data.avatar,
      password: data.password,
    })
    setCurrentUser(userFromApi(updated))
  }, [])

  // ── doctors ───────────────────────────────────────────────────────────────
  const addDoctor = useCallback(async (d: Omit<Doctor, "id">) => {
    const created = await doctorsApi.create({ ...d, patients: d.patients ?? 0 })
    setDoctors((prev) => [...prev, doctorFromApi(created)])
  }, [])

  const updateDoctor = useCallback(async (id: string, d: Partial<Doctor>) => {
    const updated = await doctorsApi.update(id, {
      name: d.name, email: d.email, phone: d.phone,
      specialty: d.specialty, department: d.department,
      status: d.status, patients: d.patients, avatar: d.avatar, joined: d.joined,
    })
    setDoctors((prev) => prev.map((x) => x.id === id ? doctorFromApi(updated) : x))
  }, [])

  const removeDoctor = useCallback(async (id: string) => {
    await doctorsApi.delete(id)
    setDoctors((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── patients ──────────────────────────────────────────────────────────────
  const addPatient = useCallback(async (p: Omit<Patient, "id">) => {
    const created = await patientsApi.create({
      name: p.name, email: p.email, phone: p.phone, age: p.age,
      gender: p.gender, blood_type: p.bloodType, diabetes_type: p.diabetesType,
      status: p.status, doctor_id: p.doctorId, avatar: p.avatar,
      last_visit: p.lastVisit, diagnosis: p.diagnosis,
    })
    setPatients((prev) => [...prev, patientFromApi(created)])
  }, [])

  const updatePatient = useCallback(async (id: string, p: Partial<Patient>) => {
    const updated = await patientsApi.update(id, {
      name: p.name, email: p.email, phone: p.phone, age: p.age,
      gender: p.gender, blood_type: p.bloodType, diabetes_type: p.diabetesType,
      status: p.status, doctor_id: p.doctorId, avatar: p.avatar,
      last_visit: p.lastVisit, diagnosis: p.diagnosis,
    })
    setPatients((prev) => prev.map((x) => x.id === id ? patientFromApi(updated) : x))
  }, [])

  const removePatient = useCallback(async (id: string) => {
    await patientsApi.delete(id)
    setPatients((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── appointments ──────────────────────────────────────────────────────────
  const addAppointment = useCallback(async (a: Omit<Appointment, "id">) => {
    const created = await appointmentsApi.create({
      patient_id: a.patientId, doctor_id: a.doctorId,
      date: a.date, time: a.time, reason: a.reason, status: a.status,
    })
    setAppointments((prev) => [...prev, appointmentFromApi(created)])
  }, [])

  const updateAppointment = useCallback(async (id: string, a: Partial<Appointment>) => {
    const updated = await appointmentsApi.update(id, {
      patient_id: a.patientId, doctor_id: a.doctorId,
      date: a.date, time: a.time, reason: a.reason, status: a.status,
    })
    setAppointments((prev) => prev.map((x) => x.id === id ? appointmentFromApi(updated) : x))
  }, [])

  const removeAppointment = useCallback(async (id: string) => {
    await appointmentsApi.delete(id)
    setAppointments((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── prescriptions ─────────────────────────────────────────────────────────
  const addPrescription = useCallback(async (p: Omit<Prescription, "id">) => {
    const created = await prescriptionsApi.create({
      patient_id: p.patientId, doctor_id: p.doctorId,
      medication: p.medication, dosage: p.dosage, frequency: p.frequency,
      duration: p.duration, status: p.status, date: p.date,
    })
    setPrescriptions((prev) => [...prev, prescriptionFromApi(created)])
  }, [])

  const updatePrescription = useCallback(async (id: string, p: Partial<Prescription>) => {
    const updated = await prescriptionsApi.update(id, {
      patient_id: p.patientId, doctor_id: p.doctorId,
      medication: p.medication, dosage: p.dosage, frequency: p.frequency,
      duration: p.duration, status: p.status, date: p.date,
    })
    setPrescriptions((prev) => prev.map((x) => x.id === id ? prescriptionFromApi(updated) : x))
  }, [])

  const removePrescription = useCallback(async (id: string) => {
    await prescriptionsApi.delete(id)
    setPrescriptions((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── records ───────────────────────────────────────────────────────────────
  const addRecord = useCallback(async (r: Omit<MedicalRecord, "id">) => {
    const created = await recordsApi.create({
      patient_id: r.patientId, doctor_id: r.doctorId,
      date: r.date, type: r.type, title: r.title, notes: r.notes,
    })
    setRecords((prev) => [...prev, recordFromApi(created)])
  }, [])

  const updateRecord = useCallback(async (id: string, r: Partial<MedicalRecord>) => {
    const updated = await recordsApi.update(id, {
      patient_id: r.patientId, doctor_id: r.doctorId,
      date: r.date, type: r.type, title: r.title, notes: r.notes,
    })
    setRecords((prev) => prev.map((x) => x.id === id ? recordFromApi(updated) : x))
  }, [])

  const removeRecord = useCallback(async (id: string) => {
    await recordsApi.delete(id)
    setRecords((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── vitals ────────────────────────────────────────────────────────────────
  const addVital = useCallback(async (v: Omit<VitalReading, "id">) => {
    const created = await vitalsApi.create({
      patient_id: v.patientId, date: v.date,
      glucose: v.glucose, systolic: v.systolic, diastolic: v.diastolic,
      weight: v.weight, bmi: v.bmi, hba1c: v.hba1c,
    })
    setVitals((prev) => [...prev, vitalFromApi(created)])
  }, [])

  const updateVital = useCallback(async (id: string, v: Partial<VitalReading>) => {
    const updated = await vitalsApi.update(id, {
      date: v.date, glucose: v.glucose, systolic: v.systolic, diastolic: v.diastolic,
      weight: v.weight, bmi: v.bmi, hba1c: v.hba1c,
    })
    setVitals((prev) => prev.map((x) => x.id === id ? vitalFromApi(updated) : x))
  }, [])

  const removeVital = useCallback(async (id: string) => {
    await vitalsApi.delete(id)
    setVitals((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── notifications ─────────────────────────────────────────────────────────
  const addNotification = useCallback((n: Omit<Notification, "id">) => {
    const local: Notification = { ...n, id: `local-${Date.now()}` }
    setNotifications((prev) => [local, ...prev])
  }, [])

  const markNotificationRead = useCallback(async (id: string) => {
    await notificationsApi.markRead(id)
    setNotifications((prev) => prev.map((x) => x.id === id ? { ...x, read: true } : x))
  }, [])

  const removeNotification = useCallback(async (id: string) => {
    await notificationsApi.delete(id)
    setNotifications((prev) => prev.filter((x) => x.id !== id))
  }, [])

  // ── chat threads (local, synced by chat-assistant component) ──────────────
  const createThread = useCallback((userId: string, title = "New conversation") => {
    const id = `th-${Math.random().toString(36).slice(2, 9)}`
    const thread: ChatThread = { id, userId, title, messages: [], updatedAt: Date.now() }
    setChatThreads((prev) => [thread, ...prev])
    return id
  }, [])

  const addMessage = useCallback((threadId: string, message: Omit<ChatMessage, "id" | "ts">) => {
    setChatThreads((prev) => prev.map((t) =>
      t.id === threadId
        ? { ...t, messages: [...t.messages, { ...message, id: `m-${Date.now()}`, ts: Date.now() }], updatedAt: Date.now() }
        : t
    ))
  }, [])

  const renameThread = useCallback((id: string, title: string) => {
    setChatThreads((prev) => prev.map((t) => t.id === id ? { ...t, title } : t))
  }, [])

  const removeThread = useCallback((id: string) => {
    setChatThreads((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Derived values for notifications and current doctor
  const userNotifications = useMemo(() => {
    if (!currentUser) return []
    return notifications.filter((n) => n.userId === currentUser.id)
  }, [currentUser, notifications])

  const unreadNotificationsCount = useMemo(() => {
    return userNotifications.filter((n) => !n.read).length
  }, [userNotifications])

  const currentDoctor = useMemo(() => {
    if (!currentUser || currentUser.role !== "doctor" || !currentUser.linkedId) return null
    return doctors.find((d) => d.id === currentUser.linkedId) || null
  }, [currentUser, doctors])

  // Fix markAllNotificationsRead to not require userId
  const markAllNotificationsRead = useCallback(async () => {
    await notificationsApi.markAllRead()
    setNotifications((prev) => prev.map((x) => ({ ...x, read: true })))
  }, [])

  const value = useMemo<StoreContextValue>(() => ({
    currentUser, doctors, currentDoctor, patients, appointments, prescriptions,
    records, vitals, notifications, userNotifications, unreadNotificationsCount, chatThreads, loading,
    users: currentUser ? [currentUser] : [],
    login, register, logout, refresh,
    addDoctor, updateDoctor, removeDoctor,
    addPatient, updatePatient, removePatient,
    addAppointment, updateAppointment, removeAppointment,
    addPrescription, updatePrescription, removePrescription,
    addRecord, updateRecord, removeRecord,
    addVital, updateVital, removeVital,
    addNotification, markNotificationRead, markAllNotificationsRead, removeNotification,
    updateProfile,
    createThread, addMessage, renameThread, removeThread,
  }), [
    currentUser, doctors, patients, appointments, prescriptions,
    records, vitals, notifications, userNotifications, unreadNotificationsCount, chatThreads, loading,
    login, register, logout, refresh,
    addDoctor, updateDoctor, removeDoctor,
    addPatient, updatePatient, removePatient,
    addAppointment, updateAppointment, removeAppointment,
    addPrescription, updatePrescription, removePrescription,
    addRecord, updateRecord, removeRecord,
    addVital, updateVital, removeVital,
    addNotification, markNotificationRead, markAllNotificationsRead, removeNotification,
    updateProfile,
    createThread, addMessage, renameThread, removeThread,
  ])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}
