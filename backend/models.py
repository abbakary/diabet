from __future__ import annotations
from typing import Literal, Optional
from pydantic import BaseModel


Role = Literal["admin", "doctor", "patient"]


# ── Domain models (stored in DB) ───────────────────────────────────────────

class AppUser(BaseModel):
    id: str
    name: str
    email: str
    password: str          # hashed
    role: Role
    avatar: Optional[str] = None
    linked_id: Optional[str] = None


class Doctor(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    specialty: str
    department: str
    status: Literal["active", "on-leave", "inactive"]
    patients: int
    avatar: Optional[str] = None
    joined: str            # ISO date


class Patient(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    age: int
    gender: str
    blood_type: str
    diabetes_type: Literal["Type 1", "Type 2", "Gestational", "Pre-diabetes"]
    status: Literal["active", "monitoring", "inactive"]
    doctor_id: str
    avatar: Optional[str] = None
    last_visit: str
    diagnosis: str


class Appointment(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    date: str
    time: str
    reason: str
    status: Literal["scheduled", "completed", "cancelled"]


class Prescription(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    medication: str
    dosage: str
    frequency: str
    duration: str
    status: Literal["active", "completed", "discontinued"]
    date: str


class MedicalRecord(BaseModel):
    id: str
    patient_id: str
    doctor_id: str
    date: str
    type: Literal["Lab Result", "Visit Note", "Diagnosis", "Imaging"]
    title: str
    notes: str


class VitalReading(BaseModel):
    id: str
    patient_id: str
    date: str
    glucose: float
    systolic: float
    diastolic: float
    weight: float
    bmi: float
    hba1c: float


class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    ts: int   # epoch ms


class ChatThread(BaseModel):
    id: str
    user_id: str
    title: str
    messages: list[ChatMessage] = []
    updated_at: int   # epoch ms


class Notification(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    type: Literal["appointment", "prescription", "medication", "system"]
    read: bool
    date: str


# ── Request / Response schemas ─────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: Role
    avatar: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: Role
    avatar: Optional[str] = None
    linked_id: Optional[str] = None


# fix forward ref
TokenResponse.model_rebuild()


class DoctorCreate(BaseModel):
    name: str
    email: str
    phone: str
    specialty: str
    department: str
    status: Literal["active", "on-leave", "inactive"] = "active"
    patients: int = 0
    avatar: Optional[str] = None
    joined: str
    password: str


class DoctorUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    specialty: Optional[str] = None
    department: Optional[str] = None
    status: Optional[Literal["active", "on-leave", "inactive"]] = None
    patients: Optional[int] = None
    avatar: Optional[str] = None
    joined: Optional[str] = None


class PatientCreate(BaseModel):
    name: str
    email: str
    phone: str
    age: int
    gender: str
    blood_type: str
    diabetes_type: Literal["Type 1", "Type 2", "Gestational", "Pre-diabetes"]
    status: Literal["active", "monitoring", "inactive"] = "active"
    doctor_id: str
    avatar: Optional[str] = None
    last_visit: str
    diagnosis: str


class PatientUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_type: Optional[str] = None
    diabetes_type: Optional[Literal["Type 1", "Type 2", "Gestational", "Pre-diabetes"]] = None
    status: Optional[Literal["active", "monitoring", "inactive"]] = None
    doctor_id: Optional[str] = None
    avatar: Optional[str] = None
    last_visit: Optional[str] = None
    diagnosis: Optional[str] = None


class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: str
    date: str
    time: str
    reason: str
    status: Literal["scheduled", "completed", "cancelled"] = "scheduled"


class AppointmentUpdate(BaseModel):
    patient_id: Optional[str] = None
    doctor_id: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    reason: Optional[str] = None
    status: Optional[Literal["scheduled", "completed", "cancelled"]] = None


class PrescriptionCreate(BaseModel):
    patient_id: str
    doctor_id: str
    medication: str
    dosage: str
    frequency: str
    duration: str
    status: Literal["active", "completed", "discontinued"] = "active"
    date: str


class PrescriptionUpdate(BaseModel):
    patient_id: Optional[str] = None
    doctor_id: Optional[str] = None
    medication: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    status: Optional[Literal["active", "completed", "discontinued"]] = None
    date: Optional[str] = None


class RecordCreate(BaseModel):
    patient_id: str
    doctor_id: str
    date: str
    type: Literal["Lab Result", "Visit Note", "Diagnosis", "Imaging"]
    title: str
    notes: str


class RecordUpdate(BaseModel):
    patient_id: Optional[str] = None
    doctor_id: Optional[str] = None
    date: Optional[str] = None
    type: Optional[Literal["Lab Result", "Visit Note", "Diagnosis", "Imaging"]] = None
    title: Optional[str] = None
    notes: Optional[str] = None


class VitalCreate(BaseModel):
    patient_id: str
    date: str
    glucose: float
    systolic: float
    diastolic: float
    weight: float
    bmi: float
    hba1c: float


class VitalUpdate(BaseModel):
    date: Optional[str] = None
    glucose: Optional[float] = None
    systolic: Optional[float] = None
    diastolic: Optional[float] = None
    weight: Optional[float] = None
    bmi: Optional[float] = None
    hba1c: Optional[float] = None


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    avatar: Optional[str] = None
    password: Optional[str] = None   # plain-text new password


class NotificationCreate(BaseModel):
    user_id: str
    title: str
    message: str
    type: Literal["appointment", "prescription", "medication", "system"]
    date: str


class ChatRequest(BaseModel):
    message: str
    thread_id: Optional[str] = None
    history: list[dict] = []


class ChatResponse(BaseModel):
    response: str
    thread_id: str
