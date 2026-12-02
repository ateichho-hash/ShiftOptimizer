import os

from fastapi import HTTPException, Request
from supabase import Client, create_client


def create_supabase_client() -> Client | None:
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")

    if not url and not key:
        return None
    if not url or not key:
        raise RuntimeError("Both SUPABASE_URL and SUPABASE_KEY must be configured.")

    return create_client(url, key)


def get_supabase_client(request: Request) -> Client:
    client: Client | None = getattr(request.app.state, "supabase", None)
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_KEY.",
        )
    return client
