from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/applications", tags=["applications"])


@router.get("/", response_model=List[schemas.ApplicationOut])
def list_applications(
    status: Optional[models.ApplicationStatus] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    query = db.query(models.Application).filter(
        models.Application.owner_id == current_user.id
    )
    if status:
        query = query.filter(models.Application.status == status)
    if search:
        like = f"%{search}%"
        query = query.filter(
            (models.Application.company.ilike(like))
            | (models.Application.role.ilike(like))
        )
    return query.order_by(models.Application.applied_date.desc()).all()


@router.post("/", response_model=schemas.ApplicationOut)
def create_application(
    app_in: schemas.ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    new_app = models.Application(**app_in.model_dump(), owner_id=current_user.id)
    db.add(new_app)
    db.commit()
    db.refresh(new_app)
    return new_app


@router.get("/stats", response_model=schemas.StatsOut)
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    rows = (
        db.query(models.Application.status, func.count(models.Application.id))
        .filter(models.Application.owner_id == current_user.id)
        .group_by(models.Application.status)
        .all()
    )
    by_status = {status.value: count for status, count in rows}
    total = sum(by_status.values())
    return {"total": total, "by_status": by_status}


@router.get("/{app_id}", response_model=schemas.ApplicationOut)
def get_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    app_obj = (
        db.query(models.Application)
        .filter(models.Application.id == app_id, models.Application.owner_id == current_user.id)
        .first()
    )
    if not app_obj:
        raise HTTPException(status_code=404, detail="Application not found")
    return app_obj


@router.put("/{app_id}", response_model=schemas.ApplicationOut)
def update_application(
    app_id: int,
    app_in: schemas.ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    app_obj = (
        db.query(models.Application)
        .filter(models.Application.id == app_id, models.Application.owner_id == current_user.id)
        .first()
    )
    if not app_obj:
        raise HTTPException(status_code=404, detail="Application not found")

    for field, value in app_in.model_dump(exclude_unset=True).items():
        setattr(app_obj, field, value)

    db.commit()
    db.refresh(app_obj)
    return app_obj


@router.delete("/{app_id}")
def delete_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    app_obj = (
        db.query(models.Application)
        .filter(models.Application.id == app_id, models.Application.owner_id == current_user.id)
        .first()
    )
    if not app_obj:
        raise HTTPException(status_code=404, detail="Application not found")

    db.delete(app_obj)
    db.commit()
    return {"ok": True}
