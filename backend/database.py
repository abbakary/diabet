from __future__ import annotations
from typing import Optional
from db import (
    AppUserDB, DoctorDB, PatientDB, AppointmentDB, PrescriptionDB,
    MedicalRecordDB, VitalReadingDB, NotificationDB, ChatThreadDB, ChatMessageDB,
    SessionLocal, pwd_ctx
)
from models import (
    AppUser, Doctor, Patient, Appointment,
    Prescription, MedicalRecord, VitalReading,
    Notification, ChatThread, ChatMessage
)


# ── Helpers: DB ↔ Pydantic ──────────────────────────────────────────────────

def _user_from_db(db_user: AppUserDB) -> AppUser:
    return AppUser(
        id=db_user.id, name=db_user.name, email=db_user.email,
        password=db_user.password, role=db_user.role,
        avatar=db_user.avatar, linked_id=db_user.linked_id
    )


def _doctor_from_db(db_doctor: DoctorDB) -> Doctor:
    return Doctor(
        id=db_doctor.id, name=db_doctor.name, email=db_doctor.email,
        phone=db_doctor.phone, specialty=db_doctor.specialty,
        department=db_doctor.department, status=db_doctor.status,
        patients=db_doctor.patients, avatar=db_doctor.avatar,
        joined=db_doctor.joined
    )


def _patient_from_db(db_patient: PatientDB) -> Patient:
    return Patient(
        id=db_patient.id, name=db_patient.name, email=db_patient.email,
        phone=db_patient.phone, age=db_patient.age, gender=db_patient.gender,
        blood_type=db_patient.blood_type, diabetes_type=db_patient.diabetes_type,
        status=db_patient.status, doctor_id=db_patient.doctor_id,
        avatar=db_patient.avatar, last_visit=db_patient.last_visit,
        diagnosis=db_patient.diagnosis
    )


def _appointment_from_db(db_appt: AppointmentDB) -> Appointment:
    return Appointment(
        id=db_appt.id, patient_id=db_appt.patient_id, doctor_id=db_appt.doctor_id,
        date=db_appt.date, time=db_appt.time, reason=db_appt.reason,
        status=db_appt.status
    )


def _prescription_from_db(db_rx: PrescriptionDB) -> Prescription:
    return Prescription(
        id=db_rx.id, patient_id=db_rx.patient_id, doctor_id=db_rx.doctor_id,
        medication=db_rx.medication, dosage=db_rx.dosage, frequency=db_rx.frequency,
        duration=db_rx.duration, status=db_rx.status, date=db_rx.date
    )


def _record_from_db(db_record: MedicalRecordDB) -> MedicalRecord:
    return MedicalRecord(
        id=db_record.id, patient_id=db_record.patient_id, doctor_id=db_record.doctor_id,
        date=db_record.date, type=db_record.type, title=db_record.title, notes=db_record.notes
    )


def _vital_from_db(db_vital: VitalReadingDB) -> VitalReading:
    return VitalReading(
        id=db_vital.id, patient_id=db_vital.patient_id, date=db_vital.date,
        glucose=db_vital.glucose, systolic=db_vital.systolic, diastolic=db_vital.diastolic,
        weight=db_vital.weight, bmi=db_vital.bmi, hba1c=db_vital.hba1c
    )


def _notification_from_db(db_notif: NotificationDB) -> Notification:
    return Notification(
        id=db_notif.id, user_id=db_notif.user_id, title=db_notif.title,
        message=db_notif.message, type=db_notif.type, read=db_notif.read,
        date=db_notif.date
    )


def _chat_message_from_db(db_msg: ChatMessageDB) -> ChatMessage:
    return ChatMessage(
        id=db_msg.id, role=db_msg.role, content=db_msg.content, ts=db_msg.ts
    )


def _chat_thread_from_db(db_thread: ChatThreadDB) -> ChatThread:
    return ChatThread(
        id=db_thread.id, user_id=db_thread.user_id, title=db_thread.title,
        messages=[_chat_message_from_db(m) for m in db_thread.messages],
        updated_at=db_thread.updated_at
    )


# ── Users ──────────────────────────────────────────────────────────────────
def get_all_users() -> list[AppUser]:
    db = SessionLocal()
    try:
        db_users = db.query(AppUserDB).all()
        return [_user_from_db(u) for u in db_users]
    finally:
        db.close()


def get_user_by_id(user_id: str) -> Optional[AppUser]:
    db = SessionLocal()
    try:
        db_user = db.query(AppUserDB).filter(AppUserDB.id == user_id).first()
        return _user_from_db(db_user) if db_user else None
    finally:
        db.close()


def get_user_by_email(email: str) -> Optional[AppUser]:
    db = SessionLocal()
    try:
        db_user = db.query(AppUserDB).filter(AppUserDB.email == email).first()
        return _user_from_db(db_user) if db_user else None
    finally:
        db.close()


def create_user(user: AppUser) -> AppUser:
    db = SessionLocal()
    try:
        hashed_password = pwd_ctx.hash(user.password) if not user.password.startswith("$2b$") else user.password
        db_user = AppUserDB(
            id=user.id, name=user.name, email=user.email, password=hashed_password,
            role=user.role, avatar=user.avatar, linked_id=user.linked_id
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return _user_from_db(db_user)
    finally:
        db.close()


def update_user(user_id: str, data: dict) -> Optional[AppUser]:
    db = SessionLocal()
    try:
        db_user = db.query(AppUserDB).filter(AppUserDB.id == user_id).first()
        if not db_user:
            return None
        for key, value in data.items():
            if key == "password" and value:
                setattr(db_user, key, pwd_ctx.hash(value))
            elif value is not None:
                setattr(db_user, key, value)
        db.commit()
        db.refresh(db_user)
        return _user_from_db(db_user)
    finally:
        db.close()


def delete_user(user_id: str) -> bool:
    db = SessionLocal()
    try:
        db_user = db.query(AppUserDB).filter(AppUserDB.id == user_id).first()
        if not db_user:
            return False
        db.delete(db_user)
        db.commit()
        return True
    finally:
        db.close()


# ── Doctors ────────────────────────────────────────────────────────────────
def get_all_doctors() -> list[Doctor]:
    db = SessionLocal()
    try:
        db_doctors = db.query(DoctorDB).all()
        return [_doctor_from_db(d) for d in db_doctors]
    finally:
        db.close()


def get_doctor_by_id(doctor_id: str) -> Optional[Doctor]:
    db = SessionLocal()
    try:
        db_doctor = db.query(DoctorDB).filter(DoctorDB.id == doctor_id).first()
        return _doctor_from_db(db_doctor) if db_doctor else None
    finally:
        db.close()


def create_doctor(doctor: Doctor) -> Doctor:
    db = SessionLocal()
    try:
        db_doctor = DoctorDB(
            id=doctor.id, name=doctor.name, email=doctor.email, phone=doctor.phone,
            specialty=doctor.specialty, department=doctor.department, status=doctor.status,
            patients=doctor.patients, avatar=doctor.avatar, joined=doctor.joined
        )
        db.add(db_doctor)
        db.commit()
        db.refresh(db_doctor)
        return _doctor_from_db(db_doctor)
    finally:
        db.close()


def update_doctor(doctor_id: str, data: dict) -> Optional[Doctor]:
    db = SessionLocal()
    try:
        db_doctor = db.query(DoctorDB).filter(DoctorDB.id == doctor_id).first()
        if not db_doctor:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_doctor, key, value)
        db.commit()
        db.refresh(db_doctor)
        return _doctor_from_db(db_doctor)
    finally:
        db.close()


def delete_doctor(doctor_id: str) -> bool:
    db = SessionLocal()
    try:
        db_doctor = db.query(DoctorDB).filter(DoctorDB.id == doctor_id).first()
        if not db_doctor:
            return False
        db.delete(db_doctor)
        db.commit()
        return True
    finally:
        db.close()


# ── Patients ───────────────────────────────────────────────────────────────
def get_all_patients() -> list[Patient]:
    db = SessionLocal()
    try:
        db_patients = db.query(PatientDB).all()
        return [_patient_from_db(p) for p in db_patients]
    finally:
        db.close()


def get_patient_by_id(patient_id: str) -> Optional[Patient]:
    db = SessionLocal()
    try:
        db_patient = db.query(PatientDB).filter(PatientDB.id == patient_id).first()
        return _patient_from_db(db_patient) if db_patient else None
    finally:
        db.close()


def create_patient(patient: Patient) -> Patient:
    db = SessionLocal()
    try:
        db_patient = PatientDB(
            id=patient.id, name=patient.name, email=patient.email, phone=patient.phone,
            age=patient.age, gender=patient.gender, blood_type=patient.blood_type,
            diabetes_type=patient.diabetes_type, status=patient.status,
            doctor_id=patient.doctor_id, avatar=patient.avatar,
            last_visit=patient.last_visit, diagnosis=patient.diagnosis
        )
        db.add(db_patient)
        db.commit()
        db.refresh(db_patient)
        return _patient_from_db(db_patient)
    finally:
        db.close()


def update_patient(patient_id: str, data: dict) -> Optional[Patient]:
    db = SessionLocal()
    try:
        db_patient = db.query(PatientDB).filter(PatientDB.id == patient_id).first()
        if not db_patient:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_patient, key, value)
        db.commit()
        db.refresh(db_patient)
        return _patient_from_db(db_patient)
    finally:
        db.close()


def delete_patient(patient_id: str) -> bool:
    db = SessionLocal()
    try:
        db_patient = db.query(PatientDB).filter(PatientDB.id == patient_id).first()
        if not db_patient:
            return False
        db.delete(db_patient)
        db.commit()
        return True
    finally:
        db.close()


# ── Appointments ───────────────────────────────────────────────────────────
def get_all_appointments() -> list[Appointment]:
    db = SessionLocal()
    try:
        db_appts = db.query(AppointmentDB).all()
        return [_appointment_from_db(a) for a in db_appts]
    finally:
        db.close()


def create_appointment(appointment: Appointment) -> Appointment:
    db = SessionLocal()
    try:
        db_appt = AppointmentDB(
            id=appointment.id, patient_id=appointment.patient_id,
            doctor_id=appointment.doctor_id, date=appointment.date,
            time=appointment.time, reason=appointment.reason,
            status=appointment.status
        )
        db.add(db_appt)
        db.commit()
        db.refresh(db_appt)
        return _appointment_from_db(db_appt)
    finally:
        db.close()


def update_appointment(appt_id: str, data: dict) -> Optional[Appointment]:
    db = SessionLocal()
    try:
        db_appt = db.query(AppointmentDB).filter(AppointmentDB.id == appt_id).first()
        if not db_appt:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_appt, key, value)
        db.commit()
        db.refresh(db_appt)
        return _appointment_from_db(db_appt)
    finally:
        db.close()


def delete_appointment(appt_id: str) -> bool:
    db = SessionLocal()
    try:
        db_appt = db.query(AppointmentDB).filter(AppointmentDB.id == appt_id).first()
        if not db_appt:
            return False
        db.delete(db_appt)
        db.commit()
        return True
    finally:
        db.close()


# ── Prescriptions ──────────────────────────────────────────────────────────
def get_all_prescriptions() -> list[Prescription]:
    db = SessionLocal()
    try:
        db_rxs = db.query(PrescriptionDB).all()
        return [_prescription_from_db(r) for r in db_rxs]
    finally:
        db.close()


def create_prescription(prescription: Prescription) -> Prescription:
    db = SessionLocal()
    try:
        db_rx = PrescriptionDB(
            id=prescription.id, patient_id=prescription.patient_id,
            doctor_id=prescription.doctor_id, medication=prescription.medication,
            dosage=prescription.dosage, frequency=prescription.frequency,
            duration=prescription.duration, status=prescription.status,
            date=prescription.date
        )
        db.add(db_rx)
        db.commit()
        db.refresh(db_rx)
        return _prescription_from_db(db_rx)
    finally:
        db.close()


def update_prescription(rx_id: str, data: dict) -> Optional[Prescription]:
    db = SessionLocal()
    try:
        db_rx = db.query(PrescriptionDB).filter(PrescriptionDB.id == rx_id).first()
        if not db_rx:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_rx, key, value)
        db.commit()
        db.refresh(db_rx)
        return _prescription_from_db(db_rx)
    finally:
        db.close()


def delete_prescription(rx_id: str) -> bool:
    db = SessionLocal()
    try:
        db_rx = db.query(PrescriptionDB).filter(PrescriptionDB.id == rx_id).first()
        if not db_rx:
            return False
        db.delete(db_rx)
        db.commit()
        return True
    finally:
        db.close()


# ── Medical Records ────────────────────────────────────────────────────────
def get_all_records() -> list[MedicalRecord]:
    db = SessionLocal()
    try:
        db_records = db.query(MedicalRecordDB).all()
        return [_record_from_db(r) for r in db_records]
    finally:
        db.close()


def create_record(record: MedicalRecord) -> MedicalRecord:
    db = SessionLocal()
    try:
        db_record = MedicalRecordDB(
            id=record.id, patient_id=record.patient_id, doctor_id=record.doctor_id,
            date=record.date, type=record.type, title=record.title, notes=record.notes
        )
        db.add(db_record)
        db.commit()
        db.refresh(db_record)
        return _record_from_db(db_record)
    finally:
        db.close()


def update_record(record_id: str, data: dict) -> Optional[MedicalRecord]:
    db = SessionLocal()
    try:
        db_record = db.query(MedicalRecordDB).filter(MedicalRecordDB.id == record_id).first()
        if not db_record:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_record, key, value)
        db.commit()
        db.refresh(db_record)
        return _record_from_db(db_record)
    finally:
        db.close()


def delete_record(record_id: str) -> bool:
    db = SessionLocal()
    try:
        db_record = db.query(MedicalRecordDB).filter(MedicalRecordDB.id == record_id).first()
        if not db_record:
            return False
        db.delete(db_record)
        db.commit()
        return True
    finally:
        db.close()


# ── Vitals ─────────────────────────────────────────────────────────────────
def get_all_vitals() -> list[VitalReading]:
    db = SessionLocal()
    try:
        db_vitals = db.query(VitalReadingDB).all()
        return [_vital_from_db(v) for v in db_vitals]
    finally:
        db.close()


def create_vital(vital: VitalReading) -> VitalReading:
    db = SessionLocal()
    try:
        db_vital = VitalReadingDB(
            id=vital.id, patient_id=vital.patient_id, date=vital.date,
            glucose=vital.glucose, systolic=vital.systolic, diastolic=vital.diastolic,
            weight=vital.weight, bmi=vital.bmi, hba1c=vital.hba1c
        )
        db.add(db_vital)
        db.commit()
        db.refresh(db_vital)
        return _vital_from_db(db_vital)
    finally:
        db.close()


def update_vital(vital_id: str, data: dict) -> Optional[VitalReading]:
    db = SessionLocal()
    try:
        db_vital = db.query(VitalReadingDB).filter(VitalReadingDB.id == vital_id).first()
        if not db_vital:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_vital, key, value)
        db.commit()
        db.refresh(db_vital)
        return _vital_from_db(db_vital)
    finally:
        db.close()


def delete_vital(vital_id: str) -> bool:
    db = SessionLocal()
    try:
        db_vital = db.query(VitalReadingDB).filter(VitalReadingDB.id == vital_id).first()
        if not db_vital:
            return False
        db.delete(db_vital)
        db.commit()
        return True
    finally:
        db.close()


# ── Notifications ──────────────────────────────────────────────────────────
def get_all_notifications() -> list[Notification]:
    db = SessionLocal()
    try:
        db_notifs = db.query(NotificationDB).all()
        return [_notification_from_db(n) for n in db_notifs]
    finally:
        db.close()


def get_notifications_by_user(user_id: str) -> list[Notification]:
    db = SessionLocal()
    try:
        db_notifs = db.query(NotificationDB).filter(NotificationDB.user_id == user_id).all()
        return [_notification_from_db(n) for n in db_notifs]
    finally:
        db.close()


def create_notification(notification: Notification) -> Notification:
    db = SessionLocal()
    try:
        db_notif = NotificationDB(
            id=notification.id, user_id=notification.user_id, title=notification.title,
            message=notification.message, type=notification.type, read=notification.read,
            date=notification.date
        )
        db.add(db_notif)
        db.commit()
        db.refresh(db_notif)
        return _notification_from_db(db_notif)
    finally:
        db.close()


def update_notification(notif_id: str, data: dict) -> Optional[Notification]:
    db = SessionLocal()
    try:
        db_notif = db.query(NotificationDB).filter(NotificationDB.id == notif_id).first()
        if not db_notif:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_notif, key, value)
        db.commit()
        db.refresh(db_notif)
        return _notification_from_db(db_notif)
    finally:
        db.close()


def delete_notification(notif_id: str) -> bool:
    db = SessionLocal()
    try:
        db_notif = db.query(NotificationDB).filter(NotificationDB.id == notif_id).first()
        if not db_notif:
            return False
        db.delete(db_notif)
        db.commit()
        return True
    finally:
        db.close()


# ── Chat Threads ───────────────────────────────────────────────────────────
def get_all_chat_threads() -> list[ChatThread]:
    db = SessionLocal()
    try:
        db_threads = db.query(ChatThreadDB).all()
        return [_chat_thread_from_db(t) for t in db_threads]
    finally:
        db.close()


def get_chat_thread_by_id(thread_id: str) -> Optional[ChatThread]:
    db = SessionLocal()
    try:
        db_thread = db.query(ChatThreadDB).filter(ChatThreadDB.id == thread_id).first()
        return _chat_thread_from_db(db_thread) if db_thread else None
    finally:
        db.close()


def create_chat_thread(thread: ChatThread) -> ChatThread:
    db = SessionLocal()
    try:
        db_thread = ChatThreadDB(
            id=thread.id, user_id=thread.user_id, title=thread.title,
            updated_at=thread.updated_at
        )
        db.add(db_thread)
        db.commit()
        db.refresh(db_thread)
        return _chat_thread_from_db(db_thread)
    finally:
        db.close()


def update_chat_thread(thread_id: str, data: dict) -> Optional[ChatThread]:
    db = SessionLocal()
    try:
        db_thread = db.query(ChatThreadDB).filter(ChatThreadDB.id == thread_id).first()
        if not db_thread:
            return None
        for key, value in data.items():
            if value is not None:
                setattr(db_thread, key, value)
        db.commit()
        db.refresh(db_thread)
        return _chat_thread_from_db(db_thread)
    finally:
        db.close()


def delete_chat_thread(thread_id: str) -> bool:
    db = SessionLocal()
    try:
        db_thread = db.query(ChatThreadDB).filter(ChatThreadDB.id == thread_id).first()
        if not db_thread:
            return False
        db.delete(db_thread)
        db.commit()
        return True
    finally:
        db.close()


def add_chat_message(thread_id: str, message: ChatMessage) -> Optional[ChatThread]:
    db = SessionLocal()
    try:
        db_thread = db.query(ChatThreadDB).filter(ChatThreadDB.id == thread_id).first()
        if not db_thread:
            return None
        db_msg = ChatMessageDB(
            id=message.id, thread_id=thread_id, role=message.role,
            content=message.content, ts=message.ts
        )
        db.add(db_msg)
        db_thread.updated_at = message.ts
        db.commit()
        db.refresh(db_thread)
        return _chat_thread_from_db(db_thread)
    finally:
        db.close()
