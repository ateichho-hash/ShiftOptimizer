from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.supabase import create_supabase_client
from app.shifts import router as shifts_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.supabase = create_supabase_client()
    yield


app = FastAPI(title="ShiftOptimizer API", lifespan=lifespan)
app.include_router(shifts_router)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "ShiftOptimizer API",
        "supabase": (
            "configured"
            if getattr(app.state, "supabase", None) is not None
            else "not_configured"
        ),
    }


@app.get("/api/greeting")
def greeting() -> dict[str, str]:
    supabase_status = (
        "configured"
        if getattr(app.state, "supabase", None) is not None
        else "not_configured"
    )
    return {
        "message": "Hello from ShiftOptimizer API (Yuval's test)",
        "supabase": supabase_status,
    }
