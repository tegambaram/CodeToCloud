from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import supabase

router = APIRouter(prefix="/vendor", tags=["vendor"])


def _vendor_order_items(vendor_id: str):
    """order_items whose product belongs to this vendor, joined to get vendor_id."""
    result = (
        supabase.table("order_items")
        .select("order_id, product_id, quantity, price_at_order, products!inner(vendor_id)")
        .eq("products.vendor_id", vendor_id)
        .execute()
    )
    return result.data


@router.get("/orders")
def vendor_orders(user=Depends(get_current_user)):
    """
    Orders containing at least one of this vendor's products. Items on each
    order are filtered to just this vendor's items (an order can span
    multiple vendors in this marketplace model).
    """
    items = _vendor_order_items(user.id)
    order_ids = list({row["order_id"] for row in items})
    if not order_ids:
        return []

    orders_result = (
        supabase.table("orders")
        .select("*")
        .in_("id", order_ids)
        .order("created_at", desc=True)
        .execute()
    )

    orders_by_id = {o["id"]: {**o, "items": []} for o in orders_result.data}
    for row in items:
        oid = row["order_id"]
        if oid in orders_by_id:
            orders_by_id[oid]["items"].append(
                {
                    "product_id": row["product_id"],
                    "quantity": row["quantity"],
                    "price_at_order": row["price_at_order"],
                }
            )

    return list(orders_by_id.values())


@router.get("/stats")
def vendor_stats(user=Depends(get_current_user)):
    products_result = (
        supabase.table("products").select("id", count="exact").eq("vendor_id", user.id).execute()
    )
    total_products = products_result.count or 0

    items = _vendor_order_items(user.id)
    total_revenue = round(sum(row["quantity"] * float(row["price_at_order"]) for row in items), 2)
    order_ids = list({row["order_id"] for row in items})

    pending_orders = 0
    completed_orders = 0
    if order_ids:
        orders_result = supabase.table("orders").select("id, status").in_("id", order_ids).execute()
        for o in orders_result.data:
            if o["status"] == "pending":
                pending_orders += 1
            else:
                completed_orders += 1

    return {
        "total_revenue": total_revenue,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "total_products": total_products,
    }
