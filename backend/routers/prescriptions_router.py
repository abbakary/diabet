from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user, require_role
from models import Prescription, PrescriptionCreate, PrescriptionUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/prescriptions", tags=["prescriptions"])


@router.get("", response_model=list[Prescription])
def list_prescriptions(current: AppUser = Depends(get_current_user)):
    all_prescriptions = db.get_all_prescriptions()
    if current.role == "doctor":
        return [rx for rx in all_prescriptions if rx.doctor_id == current.linked_id]
    if current.role == "patient":
        return [rx for rx in all_prescriptions if rx.patient_id == current.linked_id]
    return all_prescriptions


@router.get("/{rx_id}", response_model=Prescription)
def get_prescription(rx_id: str, _: AppUser = Depends(get_current_user)):
    all_prescriptions = db.get_all_prescriptions()
    rx = next((r for r in all_prescriptions if r.id == rx_id), None)
    if not rx:
        raise HTTPException(404, "Prescription not found")
    return rx


@router.post("", response_model=Prescription, status_code=201)
def create_prescription(body: PrescriptionCreate,
                        _: AppUser = Depends(require_role("admin", "doctor"))):
    rx = Prescription(id=uid("rx"), **body.model_dump())
    created_rx = db.create_prescription(rx)
    return created_rx


@router.patch("/{rx_id}", response_model=Prescription)
def update_prescription(rx_id: str, body: PrescriptionUpdate,
                        _: AppUser = Depends(require_role("admin", "doctor"))):
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_prescription(rx_id, update_data)
    if not updated:
        raise HTTPException(404, "Prescription not found")
    return updated


@router.delete("/{rx_id}", status_code=204)
def delete_prescription(rx_id: str,
                        _: AppUser = Depends(require_role("admin", "doctor"))):
    success = db.delete_prescription(rx_id)
    if not success:
        raise HTTPException(404, "Prescription not found")
