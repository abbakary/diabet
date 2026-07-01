from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user, require_role
from models import VitalReading, VitalCreate, VitalUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/vitals", tags=["vitals"])


@router.get("", response_model=list[VitalReading])
def list_vitals(current: AppUser = Depends(get_current_user)):
    all_vitals = db.get_all_vitals()
    all_patients = db.get_all_patients()
    if current.role == "patient":
        return [v for v in all_vitals if v.patient_id == current.linked_id]
    if current.role == "doctor":
        linked_ids = {p.id for p in all_patients if p.doctor_id == current.linked_id}
        return [v for v in all_vitals if v.patient_id in linked_ids]
    return all_vitals


@router.get("/{vital_id}", response_model=VitalReading)
def get_vital(vital_id: str, _: AppUser = Depends(get_current_user)):
    all_vitals = db.get_all_vitals()
    v = next((v for v in all_vitals if v.id == vital_id), None)
    if not v:
        raise HTTPException(404, "Vital not found")
    return v


@router.post("", response_model=VitalReading, status_code=201)
def create_vital(body: VitalCreate, _: AppUser = Depends(get_current_user)):
    vital = VitalReading(id=uid("v"), **body.model_dump())
    created_vital = db.create_vital(vital)
    return created_vital


@router.patch("/{vital_id}", response_model=VitalReading)
def update_vital(vital_id: str, body: VitalUpdate,
                 _: AppUser = Depends(get_current_user)):
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_vital(vital_id, update_data)
    if not updated:
        raise HTTPException(404, "Vital not found")
    return updated


@router.delete("/{vital_id}", status_code=204)
def delete_vital(vital_id: str, _: AppUser = Depends(require_role("admin", "doctor"))):
    success = db.delete_vital(vital_id)
    if not success:
        raise HTTPException(404, "Vital not found")
