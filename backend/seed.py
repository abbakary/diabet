from __future__ import annotations
from dotenv import load_dotenv
from passlib.context import CryptContext
from models import (
    AppUser, Doctor, Patient, Appointment,
    Prescription, MedicalRecord, VitalReading,
    Notification, ChatThread
)
import database as db

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
load_dotenv()

def _h(plain: str) -> str:
    return pwd_ctx.hash(plain)


def seed_database():
    print("Seeding database...")
    
    # Users
    users = [
        AppUser(id="u-admin", name="Alex Carter", email="admin@dms.health", password=_h("admin123"), role="admin", avatar="/doctors/michael-brown.png"),
        AppUser(id="u-doc-1", name="Dr. James Wilson", email="doctor@dms.health", password=_h("doctor123"), role="doctor", avatar="/doctors/james-wilson.png", linked_id="d-1"),
        AppUser(id="u-pat-1", name="Emily Johnson", email="patient@dms.health", password=_h("patient123"), role="patient", avatar="/patients/emily-johnson.png", linked_id="p-1"),
    ]
    for user in users:
        if not db.get_user_by_id(user.id):
            db.create_user(user)
            print(f"Created user: {user.email}")

    # Doctors
    doctors = [
        Doctor(id="d-1", name="Dr. James Wilson", email="james.wilson@dms.health", phone="+1 (555) 201-3398", specialty="Endocrinology", department="Diabetes Care", status="active", patients=84, avatar="/doctors/james-wilson.png", joined="2019-03-12"),
        Doctor(id="d-2", name="Dr. Sarah Chen", email="sarah.chen@dms.health", phone="+1 (555) 778-1122", specialty="Internal Medicine", department="Primary Care", status="active", patients=62, avatar="/doctors/sarah-chen.png", joined="2020-07-01"),
        Doctor(id="d-3", name="Dr. Michael Brown", email="michael.brown@dms.health", phone="+1 (555) 449-7781", specialty="Nutrition & Dietetics", department="Diabetes Care", status="on-leave", patients=41, avatar="/doctors/michael-brown.png", joined="2021-11-23"),
    ]
    for doctor in doctors:
        if not db.get_doctor_by_id(doctor.id):
            db.create_doctor(doctor)
            print(f"Created doctor: {doctor.name}")

    # Patients
    patients = [
        Patient(id="p-1", name="Emily Johnson", email="emily.johnson@example.com", phone="+1 (555) 134-9087", age=54, gender="Female", blood_type="A+", diabetes_type="Type 2", status="active", doctor_id="d-1", avatar="/patients/emily-johnson.png", last_visit="2023-12-12", diagnosis="Type 2 Diabetes Mellitus, well-controlled with medication."),
        Patient(id="p-2", name="John Doe", email="john.doe@example.com", phone="+1 (555) 222-8841", age=61, gender="Male", blood_type="O-", diabetes_type="Type 2", status="active", doctor_id="d-1", avatar="/patients/john-doe.png", last_visit="2024-01-04", diagnosis="Type 2 Diabetes with early neuropathy."),
        Patient(id="p-3", name="Mary Smith", email="mary.smith@example.com", phone="+1 (555) 661-2090", age=47, gender="Female", blood_type="B+", diabetes_type="Type 1", status="active", doctor_id="d-2", avatar="/patients/mary-smith.png", last_visit="2023-11-28", diagnosis="Type 1 Diabetes, insulin-dependent."),
        Patient(id="p-4", name="David Lee", email="david.lee@example.com", phone="+1 (555) 883-4471", age=58, gender="Male", blood_type="AB+", diabetes_type="Type 2", status="monitoring", doctor_id="d-3", avatar="/patients/david-lee.png", last_visit="2024-01-15", diagnosis="Pre-diabetes, lifestyle management."),
    ]
    for patient in patients:
        if not db.get_patient_by_id(patient.id):
            db.create_patient(patient)
            print(f"Created patient: {patient.name}")

    # Appointments
    appointments = [
        Appointment(id="a-1", patient_id="p-2", doctor_id="d-1", date="2024-04-20", time="10:00", reason="Quarterly check-up", status="scheduled"),
        Appointment(id="a-2", patient_id="p-3", doctor_id="d-2", date="2024-04-18", time="14:30", reason="Insulin adjustment", status="completed"),
        Appointment(id="a-3", patient_id="p-4", doctor_id="d-3", date="2024-04-22", time="09:15", reason="Diet consultation", status="scheduled"),
        Appointment(id="a-4", patient_id="p-1", doctor_id="d-1", date="2024-04-20", time="11:30", reason="Lab review", status="scheduled"),
    ]
    for appointment in appointments:
        if not any(a.id == appointment.id for a in db.get_all_appointments()):
            db.create_appointment(appointment)
            print(f"Created appointment: {appointment.id}")

    # Prescriptions
    prescriptions = [
        Prescription(id="rx-1", patient_id="p-1", doctor_id="d-1", medication="Metformin", dosage="500 mg", frequency="Twice daily", duration="90 days", status="active", date="2023-12-12"),
        Prescription(id="rx-2", patient_id="p-1", doctor_id="d-1", medication="Lisinopril", dosage="10 mg", frequency="Once daily", duration="90 days", status="active", date="2023-12-12"),
        Prescription(id="rx-3", patient_id="p-2", doctor_id="d-1", medication="Gabapentin", dosage="300 mg", frequency="Three times daily", duration="30 days", status="active", date="2024-01-04"),
    ]
    for prescription in prescriptions:
        if not any(rx.id == prescription.id for rx in db.get_all_prescriptions()):
            db.create_prescription(prescription)
            print(f"Created prescription: {prescription.id}")

    # Records
    records = [
        MedicalRecord(id="mr-1", patient_id="p-1", doctor_id="d-1", date="2023-12-12", type="Lab Result", title="HbA1c Panel", notes="HbA1c at 7.2%. Continue current medication regimen."),
        MedicalRecord(id="mr-2", patient_id="p-1", doctor_id="d-1", date="2023-09-10", type="Visit Note", title="Routine Follow-up", notes="Blood pressure stable. Patient reports good adherence."),
        MedicalRecord(id="mr-3", patient_id="p-2", doctor_id="d-1", date="2024-01-04", type="Diagnosis", title="Neuropathy Screening", notes="Early signs of peripheral neuropathy. Started Gabapentin."),
    ]
    for record in records:
        if not any(mr.id == record.id for mr in db.get_all_records()):
            db.create_record(record)
            print(f"Created record: {record.id}")

    # Vitals
    vitals = [
        VitalReading(id="v-1", patient_id="p-1", date="2024-01-01", glucose=142, systolic=140, diastolic=85, weight=76, bmi=28.5, hba1c=7.2),
        VitalReading(id="v-2", patient_id="p-1", date="2024-01-08", glucose=138, systolic=138, diastolic=84, weight=75, bmi=28.2, hba1c=7.1),
        VitalReading(id="v-3", patient_id="p-1", date="2024-01-15", glucose=131, systolic=135, diastolic=82, weight=75, bmi=28.0, hba1c=7.0),
        VitalReading(id="v-4", patient_id="p-1", date="2024-01-22", glucose=128, systolic=132, diastolic=80, weight=74, bmi=27.8, hba1c=6.9),
        VitalReading(id="v-5", patient_id="p-1", date="2024-01-29", glucose=124, systolic=130, diastolic=80, weight=74, bmi=27.6, hba1c=6.8),
    ]
    for vital in vitals:
        if not any(v.id == vital.id for v in db.get_all_vitals()):
            db.create_vital(vital)
            print(f"Created vital: {vital.id}")

    # Notifications
    notifications = [
        Notification(id="n-1", user_id="u-pat-1", title="Upcoming appointment", message="You have a lab review with Dr. James Wilson on Apr 20, 11:30 AM.", type="appointment", read=False, date="2024-04-15"),
        Notification(id="n-2", user_id="u-pat-1", title="Medication reminder", message="Remember to take Metformin 500 mg with your evening meal.", type="medication", read=False, date="2024-04-14"),
        Notification(id="n-3", user_id="u-pat-1", title="Prescription refilled", message="Your Lisinopril 10 mg prescription is ready for the next 90 days.", type="prescription", read=True, date="2024-04-10"),
        Notification(id="n-4", user_id="u-doc-1", title="New appointment booked", message="John Doe scheduled a quarterly check-up for Apr 20, 10:00 AM.", type="appointment", read=False, date="2024-04-12"),
        Notification(id="n-5", user_id="u-doc-1", title="Lab results available", message="Emily Johnson's HbA1c panel results are ready for review.", type="system", read=False, date="2024-04-11"),
        Notification(id="n-6", user_id="u-admin", title="System backup complete", message="Nightly database backup finished successfully.", type="system", read=True, date="2024-04-13"),
    ]
    for notification in notifications:
        if not any(n.id == notification.id for n in db.get_all_notifications()):
            db.create_notification(notification)
            print(f"Created notification: {notification.id}")

    print("Database seeded successfully!")


if __name__ == "__main__":
    seed_database()
