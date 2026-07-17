from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.auth import get_current_user
from app.database import supabase
from app.schemas import ProductCreate, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


@router.get("")
def list_products(category: Optional[str] = Query(None), search: Optional[str] = Query(None)):
    """Public. Powers the Storefront page — no auth required to browse."""
    query = supabase.table("products").select("*").order("created_at", desc=True)
    if category and category != "All":
        query = query.eq("category", category)
    if search:
        query = query.ilike("name", f"%{search}%")
    result = query.execute()
    return result.data


@router.get("/{product_id}")
def get_product(product_id: str):
    result = supabase.table("products").select("*").eq("id", product_id).maybe_single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Product not found")
    return result.data


@router.post("", status_code=201)
def create_product(payload: ProductCreate, user=Depends(get_current_user)):
    data = payload.model_dump()
    data["vendor_id"] = user.id
    result = supabase.table("products").insert(data).execute()
    return result.data[0]


@router.put("/{product_id}")
def update_product(product_id: str, payload: ProductUpdate, user=Depends(get_current_user)):
    existing = supabase.table("products").select("vendor_id").eq("id", product_id).maybe_single().execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Product not found")
    if existing.data["vendor_id"] != user.id:
        raise HTTPException(status_code=403, detail="You can only edit your own listings")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = supabase.table("products").update(updates).eq("id", product_id).execute()
    return result.data[0]


@router.delete("/{product_id}")
def delete_product(product_id: str, user=Depends(get_current_user)):
    existing = supabase.table("products").select("vendor_id").eq("id", product_id).maybe_single().execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Product not found")
    if existing.data["vendor_id"] != user.id:
        raise HTTPException(status_code=403, detail="You can only delete your own listings")

    supabase.table("products").delete().eq("id", product_id).execute()
    return {"success": True}
