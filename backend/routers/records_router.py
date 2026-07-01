from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user, require_role
from models import MedicalRecord, RecordCreate, RecordUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/records", tags=["records"])


@router.get("", response_model=list[MedicalRecord])
def list_records(current: AppUser = Depends(get_current_user)):
    all_records = db.get_all_records()
    if current.role == "doctor":
        return [r for r in all_records if r.doctor_id == current.linked_id]
    if current.role == "patient":
        return [r for r in all_records if r.patient_id == current.linked_id]
    return all_records


@router.get("/{record_id}", response_model=MedicalRecord)
def get_record(record_id: str, _: AppUser = Depends(get_current_user)):
    all_records = db.get_all_records()
    r = next((r for r in all_records if r.id == record_id), None)
    if not r:
        raise HTTPException(404, "Record not found")
    return r


@router.post("", response_model=MedicalRecord, status_code=201)
def create_record(body: RecordCreate,
                  _: AppUser = Depends(require_role("admin", "doctor"))):
    record = MedicalRecord(id=uid("mr"), **body.model_dump())
    created_record = db.create_record(record)
    return created_record


@router.patch("/{record_id}", response_model=MedicalRecord)
def update_record(record_id: str, body: RecordUpdate,
                  _: AppUser = Depends(require_role("admin", "doctor"))):
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_record(record_id, update_data)
    if not updated:
        raise HTTPException(404, "Record not found")
    return updated


@router.delete("/{record_id}", status_code=204)
def delete_record(record_id: str,
                  _: AppUser = Depends(require_role("admin", "doctor"))):
    success = db.delete_record(record_id)
    if not success:
        raise HTTPException(404, "Record not found")
