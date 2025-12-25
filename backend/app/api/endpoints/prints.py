from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import json
from pathlib import Path
from ...core.database import get_db
from ...core.config import settings
from ...api.dependencies import get_current_active_user, get_current_admin_user
from ...models.user import User
from ...models.print import Print
from ...models.model import Model
from ...schemas.print import PrintResponse, PrintCreate, PrintUpdate

router = APIRouter()


@router.post("/", response_model=PrintResponse, status_code=status.HTTP_201_CREATED)
async def create_print(
    print_data: PrintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Verify model exists
    model = db.query(Model).filter(Model.id == print_data.model_id).first()
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )

    # Create print
    print_obj = Print(
        title=print_data.title,
        description=print_data.description,
        price=print_data.price,
        model_id=print_data.model_id,
        uploader_id=current_user.id,
        material=print_data.material,
        color=print_data.color,
        quantity_available=print_data.quantity_available
    )
    db.add(print_obj)
    db.commit()
    db.refresh(print_obj)
    return print_obj


@router.get("/", response_model=List[PrintResponse])
def get_prints(
    skip: int = 0,
    limit: int = 100,
    available_only: bool = True,
    db: Session = Depends(get_db)
):
    query = db.query(Print)
    if available_only:
        query = query.filter(Print.is_available == True)
    prints = query.offset(skip).limit(limit).all()
    return prints


@router.get("/my-prints", response_model=List[PrintResponse])
def get_my_prints(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    prints = db.query(Print).filter(Print.uploader_id == current_user.id).all()
    return prints


@router.get("/{print_id}", response_model=PrintResponse)
def get_print(
    print_id: int,
    db: Session = Depends(get_db)
):
    print_obj = db.query(Print).filter(Print.id == print_id).first()
    if not print_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Print not found"
        )
    return print_obj


@router.patch("/{print_id}", response_model=PrintResponse)
def update_print(
    print_id: int,
    print_update: PrintUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    print_obj = db.query(Print).filter(Print.id == print_id).first()
    if not print_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Print not found"
        )

    # Check if user owns the print or is admin
    if print_obj.uploader_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    # Update fields
    update_data = print_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(print_obj, field, value)

    db.commit()
    db.refresh(print_obj)
    return print_obj


@router.delete("/{print_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_print(
    print_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    print_obj = db.query(Print).filter(Print.id == print_id).first()
    if not print_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Print not found"
        )

    # Check if user owns the print or is admin
    if print_obj.uploader_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    db.delete(print_obj)
    db.commit()
    return None


# Admin endpoint to re-upload a print from existing model
@router.post("/admin/reupload", response_model=PrintResponse, status_code=status.HTTP_201_CREATED)
async def admin_reupload_print(
    print_data: PrintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    # Verify model exists
    model = db.query(Model).filter(Model.id == print_data.model_id).first()
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )

    # Admin can re-upload any model as a print
    print_obj = Print(
        title=print_data.title,
        description=print_data.description,
        price=print_data.price,
        model_id=print_data.model_id,
        uploader_id=current_user.id,
        material=print_data.material,
        color=print_data.color,
        quantity_available=print_data.quantity_available
    )
    db.add(print_obj)
    db.commit()
    db.refresh(print_obj)
    return print_obj
