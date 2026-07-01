from fastapi import APIRouter, Depends, HTTPException
import database as db
from auth import get_current_user
from models import Notification, NotificationCreate, AppUser
from utils import uid
from datetime import date

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[Notification])
def list_notifications(current: AppUser = Depends(get_current_user)):
    all_notifications = db.get_all_notifications()
    return [n for n in all_notifications if n.user_id == current.id]


@router.post("", response_model=Notification, status_code=201)
def create_notification(body: NotificationCreate,
                        _: AppUser = Depends(get_current_user)):
    n = Notification(id=uid("n"), read=False, **body.model_dump())
    created_n = db.create_notification(n)
    return created_n


@router.patch("/{notif_id}/read", response_model=Notification)
def mark_read(notif_id: str, _: AppUser = Depends(get_current_user)):
    updated = db.update_notification(notif_id, {"read": True})
    if not updated:
        raise HTTPException(404, "Notification not found")
    return updated


@router.post("/read-all", status_code=204)
def mark_all_read(current: AppUser = Depends(get_current_user)):
    all_notifications = db.get_all_notifications()
    for n in all_notifications:
        if n.user_id == current.id:
            db.update_notification(n.id, {"read": True})


@router.delete("/{notif_id}", status_code=204)
def delete_notification(notif_id: str, current: AppUser = Depends(get_current_user)):
    all_notifications = db.get_all_notifications()
    n = next((n for n in all_notifications if n.id == notif_id and n.user_id == current.id), None)
    if not n:
        raise HTTPException(404, "Notification not found")
    success = db.delete_notification(notif_id)
    if not success:
        raise HTTPException(404, "Notification not found")
