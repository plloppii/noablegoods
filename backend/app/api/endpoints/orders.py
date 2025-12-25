from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...api.dependencies import get_current_active_user, get_current_admin_user
from ...models.user import User
from ...models.order import Order, OrderStatus
from ...models.print import Print
from ...schemas.order import OrderResponse, OrderCreate, OrderUpdate

router = APIRouter()


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Verify print exists and is available
    print_obj = db.query(Print).filter(Print.id == order_data.print_id).first()
    if not print_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Print not found"
        )

    if not print_obj.is_available:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Print is not available"
        )

    if print_obj.quantity_available < order_data.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {print_obj.quantity_available} items available"
        )

    # Calculate total price
    total_price = print_obj.price * order_data.quantity

    # Create order
    order = Order(
        buyer_id=current_user.id,
        print_id=order_data.print_id,
        quantity=order_data.quantity,
        total_price=total_price,
        shipping_address=order_data.shipping_address
    )
    db.add(order)

    # Update print quantity
    print_obj.quantity_available -= order_data.quantity
    if print_obj.quantity_available == 0:
        print_obj.is_available = False

    db.commit()
    db.refresh(order)
    return order


@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    orders = db.query(Order).filter(Order.buyer_id == current_user.id).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    # Check if user owns the order or is admin
    if order.buyer_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )

    return order


@router.patch("/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: int,
    order_update: OrderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)  # Only admins can update orders
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    # Update fields
    update_data = order_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(order, field, value)

    db.commit()
    db.refresh(order)
    return order


@router.get("/", response_model=List[OrderResponse])
def get_all_orders(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)  # Only admins can view all orders
):
    orders = db.query(Order).offset(skip).limit(limit).all()
    return orders
