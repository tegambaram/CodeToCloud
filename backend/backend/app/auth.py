from fastapi import Header, HTTPException
from app.database import supabase


async def get_current_user(authorization: str = Header(None)):
    """
    Verifies the Supabase-issued JWT sent by the frontend as
    `Authorization: Bearer <token>`. Delegates verification to Supabase's
    own auth API rather than manually decoding the JWT, so it stays correct
    even if Supabase rotates signing keys.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = authorization.split(" ", 1)[1]

    try:
        response = supabase.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if not response or not response.user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return response.user
