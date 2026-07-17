from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class Product(BaseModel):
    id: str
    vendor_id: str
    name: str
    description: str = ""
    price: float
    stock: int
    category: str
    image_url: str = ""
    created_at: datetime


class ProductCreate(BaseModel):
    name: str
    description: str = ""
    price: float = Field(ge=0)
    stock: int = Field(ge=0)
    category: str
    image_url: str = ""


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(default=None, ge=0)
    stock: Optional[int] = Field(default=None, ge=0)
    category: Optional[str] = None
    image_url: Optional[str] = None


class OrderItemIn(BaseModel):
    product_id: str
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    items: List[OrderItemIn]


class OrderItemOut(BaseModel):
    product_id: str
    quantity: int
    price_at_order: float


class Order(BaseModel):
    id: str
    customer_id: str
    items: List[OrderItemOut]
    total: float
    status: str
    created_at: datetime


class VendorStats(BaseModel):
    total_revenue: float
    pending_orders: int
    completed_orders: int
    total_products: int
