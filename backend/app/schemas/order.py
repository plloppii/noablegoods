from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.order import OrderStatus


class OrderBase(BaseModel):
    print_id: int
    quantity: int = 1
    shipping_address: Optional[str] = None


class OrderCreate(OrderBase):
    pass


class OrderUpdate(BaseModel):
    status: Optional[OrderStatus] = None
    tracking_number: Optional[str] = None


class OrderResponse(OrderBase):
    id: int
    buyer_id: int
    total_price: float
    status: OrderStatus
    tracking_number: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class Order(OrderResponse):
    pass
