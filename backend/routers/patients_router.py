from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user, require_role
from models import Patient, PatientCreate, PatientUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/patients", tags=["patients"])


@router.get("", response_model=list[Patient])
def list_patients(current: AppUser = Depends(get_current_user)):
    all_patients = db.get_all_patients()
    if current.role == "doctor":
        return [p for p in all_patients if p.doctor_id == current.linked_id]
    if current.role == "patient":
        return [p for p in all_patients if p.id == current.linked_id]
    return all_patients


@router.get("/{patient_id}", response_model=Patient)
def get_patient(patient_id: str, current: AppUser = Depends(get_current_user)):
    p = db.get_patient_by_id(patient_id)
    if not p:
        raise HTTPException(404, "Patient not found")
    if current.role == "patient" and p.id != current.linked_id:
        raise HTTPException(403, "Access denied")
    return p


@router.post("", response_model=Patient, status_code=201)
def create_patient(body: PatientCreate,
                   current: AppUser = Depends(get_current_user)):
    if current.role not in ("admin", "doctor"):
        raise HTTPException(403, "Insufficient permissions")
    patient = Patient(id=uid("p"), **body.model_dump())
    created_patient = db.create_patient(patient)
    return created_patient


@router.patch("/{patient_id}", response_model=Patient)
def update_patient(patient_id: str, body: PatientUpdate,
                   current: AppUser = Depends(get_current_user)):
    if current.role == "patient" and current.linked_id != patient_id:
        raise HTTPException(403, "Can only edit your own profile")
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_patient(patient_id, update_data)
    if not updated:
        raise HTTPException(404, "Patient not found")
    return updated


@router.delete("/{patient_id}", status_code=204)
def delete_patient(patient_id: str, _: AppUser = Depends(require_role("admin"))):
    success = db.delete_patient(patient_id)
    if not success:
        raise HTTPException(404, "Patient not found")
