from __future__ import annotations
from typing import Optional, Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

import database as db
from auth import require_role, hash_password
from models import AppUser
from utils import uid

router = APIRouter(prefix="/users", tags=["users"])


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: Literal["admin", "doctor", "patient"]
    avatar: Optional[str] = None
    linked_id: Optional[str] = None


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: Literal["admin", "doctor", "patient"]
    avatar: Optional[str] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role: Optional[Literal["admin", "doctor", "patient"]] = None
    avatar: Optional[str] = None


def _out(u: AppUser) -> UserOut:
    return UserOut(id=u.id, name=u.name, email=u.email, role=u.role,
                   avatar=u.avatar, linked_id=u.linked_id)


@router.get("", response_model=list[UserOut])
def list_users(_: AppUser = Depends(require_role("admin"))):
    all_users = db.get_all_users()
    return [_out(u) for u in all_users]


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: str, _: AppUser = Depends(require_role("admin"))):
    u = db.get_user_by_id(user_id)
    if not u:
        raise HTTPException(404, "User not found")
    return _out(u)


import datetime
from models import AppUser, Doctor, Patient

@router.post("", response_model=UserOut, status_code=201)
def create_user(body: UserCreate, _: AppUser = Depends(require_role("admin"))):
    existing_user = db.get_user_by_email(body.email.lower())
    if existing_user:
        raise HTTPException(409, "Email already registered")
    
    linked_id = None
    if body.role == "doctor":
        doctor_id = uid("d")
        doctor = Doctor(
            id=doctor_id,
            name=body.name,
            email=body.email,
            phone="",
            specialty="General Practice",
            department="Diabetes Care",
            status="active",
            patients=0,
            avatar=body.avatar,
            joined=datetime.date.today().isoformat()
        )
        db.create_doctor(doctor)
        linked_id = doctor_id
    elif body.role == "patient":
        patient_id = uid("p")
        all_docs = db.get_all_doctors()
        doc_id = all_docs[0].id if all_docs else ""
        patient = Patient(
            id=patient_id,
            name=body.name,
            email=body.email,
            phone="",
            age=30,
            gender="Female",
            blood_type="O+",
            diabetes_type="Type 2",
            status="active",
            doctor_id=doc_id,
            avatar=body.avatar,
            last_visit=datetime.date.today().isoformat(),
            diagnosis="Initial assessment"
        )
        db.create_patient(patient)
        linked_id = patient_id

    new_user = AppUser(
        id=uid("u"), name=body.name, email=body.email,
        password=hash_password(body.password), role=body.role, avatar=body.avatar,
        linked_id=linked_id
    )
    created_user = db.create_user(new_user)
    return _out(created_user)


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: str, body: UserUpdate,
                _: AppUser = Depends(require_role("admin"))):
    u = db.get_user_by_id(user_id)
    if not u:
        raise HTTPException(404, "User not found")
    update_data = body.model_dump(exclude_none=True)
    if "email" in update_data:
        existing_user = db.get_user_by_email(update_data["email"].lower())
        if existing_user and existing_user.id != user_id:
            raise HTTPException(409, "Email already in use")
    if "password" in update_data:
        update_data["password"] = hash_password(update_data["password"])
    updated_user = db.update_user(user_id, update_data)
    
    # Sync linked doctor or patient record
    if updated_user.linked_id:
        if updated_user.role == "doctor":
            doc_update = {}
            if "name" in update_data:
                doc_update["name"] = update_data["name"]
            if "email" in update_data:
                doc_update["email"] = update_data["email"]
            if "avatar" in update_data:
                doc_update["avatar"] = update_data["avatar"]
            if doc_update:
                db.update_doctor(updated_user.linked_id, doc_update)
        elif updated_user.role == "patient":
            pat_update = {}
            if "name" in update_data:
                pat_update["name"] = update_data["name"]
            if "email" in update_data:
                pat_update["email"] = update_data["email"]
            if "avatar" in update_data:
                pat_update["avatar"] = update_data["avatar"]
            if pat_update:
                db.update_patient(updated_user.linked_id, pat_update)

    return _out(updated_user)


@router.delete("/{user_id}", status_code=204)
def delete_user(user_id: str, current: AppUser = Depends(require_role("admin"))):
    if user_id == current.id:
        raise HTTPException(400, "Cannot delete your own account")
    success = db.delete_user(user_id)
    if not success:
        raise HTTPException(404, "User not found")
