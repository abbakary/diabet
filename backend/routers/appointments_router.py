from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user
from models import Appointment, AppointmentCreate, AppointmentUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.get("", response_model=list[Appointment])
def list_appointments(current: AppUser = Depends(get_current_user)):
    all_appointments = db.get_all_appointments()
    if current.role == "doctor":
        return [a for a in all_appointments if a.doctor_id == current.linked_id]
    if current.role == "patient":
        return [a for a in all_appointments if a.patient_id == current.linked_id]
    return all_appointments


@router.get("/{appt_id}", response_model=Appointment)
def get_appointment(appt_id: str, _: AppUser = Depends(get_current_user)):
    all_appointments = db.get_all_appointments()
    a = next((a for a in all_appointments if a.id == appt_id), None)
    if not a:
        raise HTTPException(404, "Appointment not found")
    return a


@router.post("", response_model=Appointment, status_code=201)
def create_appointment(body: AppointmentCreate, _: AppUser = Depends(get_current_user)):
    appt = Appointment(id=uid("a"), **body.model_dump())
    created_appt = db.create_appointment(appt)
    return created_appt


@router.patch("/{appt_id}", response_model=Appointment)
def update_appointment(appt_id: str, body: AppointmentUpdate,
                       _: AppUser = Depends(get_current_user)):
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_appointment(appt_id, update_data)
    if not updated:
        raise HTTPException(404, "Appointment not found")
    return updated


@router.delete("/{appt_id}", status_code=204)
def delete_appointment(appt_id: str, _: AppUser = Depends(get_current_user)):
    success = db.delete_appointment(appt_id)
    if not success:
        raise HTTPException(404, "Appointment not found")
