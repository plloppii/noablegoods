from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ModelBase(BaseModel):
    title: str
    description: Optional[str] = None


class ModelCreate(ModelBase):
    pass


class ModelResponse(ModelBase):
    id: int
    file_name: str
    file_size: Optional[int]
    file_type: Optional[str]
    preview_image: Optional[str]
    owner_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class Model(ModelResponse):
    pass
