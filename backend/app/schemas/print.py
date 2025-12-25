from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class PrintBase(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    material: Optional[str] = None
    color: Optional[str] = None
    quantity_available: int = 1


class PrintCreate(PrintBase):
    model_id: int


class PrintUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    material: Optional[str] = None
    color: Optional[str] = None
    quantity_available: Optional[int] = None
    is_available: Optional[bool] = None


class PrintResponse(PrintBase):
    id: int
    model_id: int
    uploader_id: int
    is_available: bool
    print_time: Optional[int]
    created_at: datetime
    image_paths: Optional[str]

    class Config:
        from_attributes = True


class Print(PrintResponse):
    pass
