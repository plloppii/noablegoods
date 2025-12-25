from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
from pathlib import Path
from ...core.database import get_db
from ...core.config import settings
from ...api.dependencies import get_current_active_user
from ...models.user import User
from ...models.model import Model
from ...schemas.model import ModelResponse, ModelCreate

router = APIRouter()


def save_upload_file(upload_file: UploadFile, user_id: int) -> tuple[str, str, int]:
    """Save uploaded file and return (file_path, file_name, file_size)"""
    # Create upload directory if it doesn't exist
    upload_dir = Path(settings.UPLOAD_DIR) / "models" / str(user_id)
    upload_dir.mkdir(parents=True, exist_ok=True)

    # Get file extension
    file_ext = Path(upload_file.filename).suffix.lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type {file_ext} not allowed. Allowed types: {settings.ALLOWED_EXTENSIONS}"
        )

    # Save file
    file_path = upload_dir / upload_file.filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)

    file_size = file_path.stat().st_size

    return str(file_path), upload_file.filename, file_size


@router.post("/upload", response_model=ModelResponse, status_code=status.HTTP_201_CREATED)
async def upload_model(
    title: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Save file
    file_path, file_name, file_size = save_upload_file(file, current_user.id)
    file_ext = Path(file_name).suffix.lower()

    # Create model entry
    model = Model(
        title=title,
        description=description,
        file_path=file_path,
        file_name=file_name,
        file_size=file_size,
        file_type=file_ext,
        owner_id=current_user.id
    )
    db.add(model)
    db.commit()
    db.refresh(model)
    return model


@router.get("/", response_model=List[ModelResponse])
def get_models(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    models = db.query(Model).offset(skip).limit(limit).all()
    return models


@router.get("/my-models", response_model=List[ModelResponse])
def get_my_models(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    models = db.query(Model).filter(Model.owner_id == current_user.id).all()
    return models


@router.get("/{model_id}", response_model=ModelResponse)
def get_model(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    model = db.query(Model).filter(Model.id == model_id).first()
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )
    return model


@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_model(
    model_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    model = db.query(Model).filter(Model.id == model_id).first()
    if not model:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found"
        )

    # Check if user owns the model
    if model.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    # Delete file
    if os.path.exists(model.file_path):
        os.remove(model.file_path)

    db.delete(model)
    db.commit()
    return None
