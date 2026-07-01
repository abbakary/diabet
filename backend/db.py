from __future__ import annotations
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, Column, String, Integer, Float, Boolean, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from passlib.context import CryptContext

load_dotenv()

MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "dms_db")

DATABASE_URL = f"mysql+mysqlconnector://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class AppUserDB(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # admin, doctor, patient
    avatar = Column(String(255), nullable=True)
    linked_id = Column(String(50), nullable=True)


class DoctorDB(Base):
    __tablename__ = "doctors"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=False)
    specialty = Column(String(100), nullable=False)
    department = Column(String(100), nullable=False)
    status = Column(String(20), nullable=False)  # active, on-leave, inactive
    patients = Column(Integer, default=0)
    avatar = Column(String(255), nullable=True)
    joined = Column(String(20), nullable=False)  # ISO date


class PatientDB(Base):
    __tablename__ = "patients"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    blood_type = Column(String(10), nullable=False)
    diabetes_type = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False)  # active, monitoring, inactive
    doctor_id = Column(String(50), ForeignKey("doctors.id"), nullable=False)
    avatar = Column(String(255), nullable=True)
    last_visit = Column(String(20), nullable=False)
    diagnosis = Column(Text, nullable=False)


class AppointmentDB(Base):
    __tablename__ = "appointments"

    id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(String(50), ForeignKey("doctors.id"), nullable=False)
    date = Column(String(20), nullable=False)
    time = Column(String(10), nullable=False)
    reason = Column(String(255), nullable=False)
    status = Column(String(20), nullable=False)  # scheduled, completed, cancelled


class PrescriptionDB(Base):
    __tablename__ = "prescriptions"

    id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(String(50), ForeignKey("doctors.id"), nullable=False)
    medication = Column(String(100), nullable=False)
    dosage = Column(String(50), nullable=False)
    frequency = Column(String(50), nullable=False)
    duration = Column(String(50), nullable=False)
    status = Column(String(20), nullable=False)  # active, completed, discontinued
    date = Column(String(20), nullable=False)


class MedicalRecordDB(Base):
    __tablename__ = "medical_records"

    id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(String(50), ForeignKey("doctors.id"), nullable=False)
    date = Column(String(20), nullable=False)
    type = Column(String(50), nullable=False)  # Lab Result, Visit Note, Diagnosis, Imaging
    title = Column(String(100), nullable=False)
    notes = Column(Text, nullable=False)


class VitalReadingDB(Base):
    __tablename__ = "vital_readings"

    id = Column(String(50), primary_key=True, index=True)
    patient_id = Column(String(50), ForeignKey("patients.id"), nullable=False)
    date = Column(String(20), nullable=False)
    glucose = Column(Float, nullable=False)
    systolic = Column(Float, nullable=False)
    diastolic = Column(Float, nullable=False)
    weight = Column(Float, nullable=False)
    bmi = Column(Float, nullable=False)
    hba1c = Column(Float, nullable=False)


class NotificationDB(Base):
    __tablename__ = "notifications"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    title = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(20), nullable=False)  # appointment, prescription, medication, system
    read = Column(Boolean, default=False)
    date = Column(String(20), nullable=False)


class ChatThreadDB(Base):
    __tablename__ = "chat_threads"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id"), nullable=False)
    title = Column(String(100), nullable=False)
    updated_at = Column(Integer, nullable=False)  # epoch ms
    messages = relationship("ChatMessageDB", back_populates="thread", cascade="all, delete-orphan")


class ChatMessageDB(Base):
    __tablename__ = "chat_messages"

    id = Column(String(50), primary_key=True, index=True)
    thread_id = Column(String(50), ForeignKey("chat_threads.id"), nullable=False)
    role = Column(String(20), nullable=False)  # user, assistant
    content = Column(Text, nullable=False)
    ts = Column(Integer, nullable=False)  # epoch ms

    thread = relationship("ChatThreadDB", back_populates="messages")
