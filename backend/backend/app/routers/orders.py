import re

from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user
from app.database import supabase
from app.schemas import OrderCreate

router = APIRouter(prefix="/orders", tags=["orders"])

INSUFFICIENT_STOCK_RE = re.compile(r"INSUFFICIENT_STOCK:([0-9a-fA-F-]+):(\d+)")
PRODUCT_NOT_FOUND_RE = re.compile(r"PRODUCT_NOT_FOUND:([0-9a-fA-F-]+)")


@router.post("", status_code=201)
def create_order(payload: OrderCreate, user=Depends(get_current_user)):
    """
    Calls the place_order() Postgres function (see schema.sql), which locks
    the relevant product rows and validates stock INSIDE the database
    transaction. This is what prevents two simultaneous checkouts from both
    succeeding on the last unit of a product — it is not re-implemented in
    Python because a Python-level check-then-decrement has a race condition
    the database-level lock does not.
    """
    items = [item.model_dump() for item in payload.items]

    try:
        result = supabase.rpc(
            "place_order",
            {"p_customer_id": user.id, "p_items": items},
        ).execute()
    except Exception as e:
        message = str(e)

        m = INSUFFICIENT_STOCK_RE.search(message)
        if m:
            raise HTTPException(
                status_code=409,
                detail={
                    "error": "insufficient_stock",
                    "product_id": m.group(1),
                    "available": int(m.group(2)),
                },
            )

        m = PRODUCT_NOT_FOUND_RE.search(message)
        if m:
            raise HTTPException(status_code=404, detail=f"Product {m.group(1)} not found")

        raise HTTPException(status_code=500, detail="Could not place order")

    return result.data
