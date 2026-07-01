from __future__ import annotations
from datetime import date

from fastapi import APIRouter, HTTPException, Depends

import database as db
from auth import verify_password, hash_password, create_access_token, get_current_user
from models import (
    LoginRequest, RegisterRequest, TokenResponse, UserOut,
    ProfileUpdate, Patient, AppUser,
)
from utils import uid

router = APIRouter(prefix="/auth", tags=["auth"])


def _user_out(u: AppUser) -> UserOut:
    return UserOut(id=u.id, name=u.name, email=u.email, role=u.role,
                   avatar=u.avatar, linked_id=u.linked_id)


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest):
    user = db.get_user_by_email(body.email.lower())
    if not user or not verify_password(body.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user.id)
    return TokenResponse(access_token=token, user=_user_out(user))


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(body: RegisterRequest):
    # Only allow patient registration via this public endpoint
    if body.role != "patient":
        raise HTTPException(status_code=403, detail="Only patient registration is allowed via this endpoint")
    
    existing_user = db.get_user_by_email(body.email.lower())
    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")

    user_id = uid("u")
    new_user = AppUser(
        id=user_id, name=body.name, email=body.email,
        password=hash_password(body.password), role=body.role, avatar=body.avatar,
    )

    pid = uid("p")
    new_user.linked_id = pid
    doctors = db.get_all_doctors()
    db.create_patient(Patient(
        id=pid, name=body.name, email=body.email, phone="",
        age=0, gender="", blood_type="", diabetes_type="Type 2",
        status="active", doctor_id=doctors[0].id if doctors else "",
        avatar=body.avatar, last_visit=str(date.today()),
        diagnosis="Pending initial assessment.",
    ))

    created_user = db.create_user(new_user)
    token = create_access_token(user_id)
    return TokenResponse(access_token=token, user=_user_out(created_user))


@router.get("/me", response_model=UserOut)
def me(current: AppUser = Depends(get_current_user)):
    return _user_out(current)


@router.patch("/me", response_model=UserOut)
def update_me(body: ProfileUpdate, current: AppUser = Depends(get_current_user)):
    update_data = body.model_dump(exclude_none=True)
    if "password" in update_data and update_data["password"]:
        update_data["password"] = hash_password(update_data["password"])
    if "email" in update_data:
        existing_user = db.get_user_by_email(update_data["email"].lower())
        if existing_user and existing_user.id != current.id:
            raise HTTPException(status_code=409, detail="Email already in use")
    updated_user = db.update_user(current.id, update_data)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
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
    # Refresh user to get latest data
    updated_user = db.get_user_by_id(current.id)
    return _user_out(updated_user) if updated_user else None
