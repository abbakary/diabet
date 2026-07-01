from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user, require_role, hash_password
from models import Doctor, DoctorCreate, DoctorUpdate, AppUser
from utils import uid

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.get("", response_model=list[Doctor])
def list_doctors(_: AppUser = Depends(get_current_user)):
    return db.get_all_doctors()


@router.get("/{doctor_id}", response_model=Doctor)
def get_doctor(doctor_id: str, _: AppUser = Depends(get_current_user)):
    d = db.get_doctor_by_id(doctor_id)
    if not d:
        raise HTTPException(404, "Doctor not found")
    return d


@router.post("", response_model=Doctor, status_code=201)
def create_doctor(body: DoctorCreate, _: AppUser = Depends(require_role("admin"))):
    doctor_id = uid("d")
    doctor = Doctor(
        id=doctor_id,
        name=body.name,
        email=body.email,
        phone=body.phone,
        specialty=body.specialty,
        department=body.department,
        status=body.status,
        patients=body.patients,
        avatar=body.avatar,
        joined=body.joined
    )
    created_doctor = db.create_doctor(doctor)
    
    # Also create the corresponding AppUser
    user = AppUser(
        id=uid("u"),
        name=body.name,
        email=body.email,
        password=hash_password(body.password),
        role="doctor",
        avatar=body.avatar,
        linked_id=doctor_id
    )
    db.create_user(user)
    
    return created_doctor


@router.patch("/{doctor_id}", response_model=Doctor)
def update_doctor(doctor_id: str, body: DoctorUpdate,
                  current: AppUser = Depends(get_current_user)):
    if current.role not in ("admin", "doctor"):
        raise HTTPException(403, "Insufficient permissions")
    if current.role == "doctor" and current.linked_id != doctor_id:
        raise HTTPException(403, "Can only edit your own profile")
    update_data = body.model_dump(exclude_none=True)
    updated = db.update_doctor(doctor_id, update_data)
    if not updated:
        raise HTTPException(404, "Doctor not found")
    return updated


@router.delete("/{doctor_id}", status_code=204)
def delete_doctor(doctor_id: str, _: AppUser = Depends(require_role("admin"))):
    success = db.delete_doctor(doctor_id)
    if not success:
        raise HTTPException(404, "Doctor not found")
