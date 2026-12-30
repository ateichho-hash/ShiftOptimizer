from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from supabase import Client

from .supabase import get_supabase_client

router = APIRouter(prefix="/api", tags=["shifts-and-roles"])


# --- Pydantic Models ---
# Note: "roles" here refers to business/shift roles (shift_role),
# separate from system access roles (manager / employee).

class RoleCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    business_id: str = "default-business"


class RoleUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    is_active: bool | None = None


class ShiftRequirementItem(BaseModel):
    role_id: str
    required_count: int = Field(..., ge=1)


class ShiftCreate(BaseModel):
    business_id: str = "default-business"
    week_start: str  # YYYY-MM-DD
    day_of_week: int = Field(..., ge=0, le=6)
    shift_type: str = Field(..., min_length=1)
    start_time: str  # HH:MM or HH:MM:SS
    end_time: str    # HH:MM or HH:MM:SS
    requirements: list[ShiftRequirementItem] = []


class ShiftUpdate(BaseModel):
    shift_type: str | None = Field(default=None, min_length=1)
    start_time: str | None = None
    end_time: str | None = None
    is_active: bool | None = None
    requirements: list[ShiftRequirementItem] | None = None


# --- Roles Endpoints (shift_role) ---

@router.get("/roles")
def list_roles(
    business_id: str = Query("default-business"),
    include_inactive: bool = Query(False),
    supabase: Client = Depends(get_supabase_client),
):
    query = (
        supabase.table("roles")
        .select("*")
        .eq("business_id", business_id)
    )
    if not include_inactive:
        query = query.eq("is_active", True)

    res = query.order("created_at").execute()
    return res.data


@router.post("/roles", status_code=201)
def create_role(
    payload: RoleCreate,
    supabase: Client = Depends(get_supabase_client),
):
    try:
        res = supabase.table("roles").insert(payload.model_dump()).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/roles/{role_id}")
def update_role(
    role_id: str,
    payload: RoleUpdate,
    business_id: str = Query("default-business"),
    supabase: Client = Depends(get_supabase_client),
):
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(status_code=400, detail="No fields to update")
    res = (
        supabase.table("roles")
        .update(data)
        .eq("id", role_id)
        .eq("business_id", business_id)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Role not found")
    return res.data[0]


@router.delete("/roles/{role_id}")
def delete_role(
    role_id: str,
    business_id: str = Query("default-business"),
    supabase: Client = Depends(get_supabase_client),
):
    # Soft delete to preserve existing shift requirements
    res = (
        supabase.table("roles")
        .update({"is_active": False})
        .eq("id", role_id)
        .eq("business_id", business_id)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Role not found")
    return {"deactivated": True, "id": role_id}


# --- Shifts Endpoints ---

@router.get("/shifts")
def list_shifts(
    week_start: str = Query(..., description="Week start date in YYYY-MM-DD format"),
    business_id: str = Query("default-business"),
    include_inactive: bool = Query(False),
    supabase: Client = Depends(get_supabase_client),
):
    query = (
        supabase.table("shifts")
        .select("*, shift_requirements(id, role_id, required_count, roles(id, name, is_active))")
        .eq("business_id", business_id)
        .eq("week_start", week_start)
    )
    if not include_inactive:
        query = query.eq("is_active", True)

    res = query.order("day_of_week").order("start_time").execute()
    return res.data


@router.post("/shifts", status_code=201)
def create_shift(
    payload: ShiftCreate,
    supabase: Client = Depends(get_supabase_client),
):
    shift_data = payload.model_dump(exclude={"requirements"})
    try:
        shift_res = supabase.table("shifts").insert(shift_data).execute()
        shift = shift_res.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    if payload.requirements:
        req_rows = [
            {
                "shift_id": shift["id"],
                "role_id": r.role_id,
                "required_count": r.required_count,
            }
            for r in payload.requirements
        ]
        try:
            supabase.table("shift_requirements").insert(req_rows).execute()
        except Exception as e:
            supabase.table("shifts").delete().eq("id", shift["id"]).execute()
            raise HTTPException(status_code=400, detail=str(e))

    full_res = (
        supabase.table("shifts")
        .select("*, shift_requirements(id, role_id, required_count, roles(id, name, is_active))")
        .eq("id", shift["id"])
        .execute()
    )
    return full_res.data[0]


@router.put("/shifts/{shift_id}")
def update_shift(
    shift_id: str,
    payload: ShiftUpdate,
    business_id: str = Query("default-business"),
    supabase: Client = Depends(get_supabase_client),
):
    update_data = {
        k: v
        for k, v in payload.model_dump(exclude={"requirements"}).items()
        if v is not None
    }
    if update_data:
        try:
            res = (
                supabase.table("shifts")
                .update(update_data)
                .eq("id", shift_id)
                .eq("business_id", business_id)
                .execute()
            )
            if not res.data:
                raise HTTPException(status_code=404, detail="Shift not found")
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))

    if payload.requirements is not None:
        supabase.table("shift_requirements").delete().eq("shift_id", shift_id).execute()
        if payload.requirements:
            req_rows = [
                {
                    "shift_id": shift_id,
                    "role_id": r.role_id,
                    "required_count": r.required_count,
                }
                for r in payload.requirements
            ]
            try:
                supabase.table("shift_requirements").insert(req_rows).execute()
            except Exception as e:
                raise HTTPException(status_code=400, detail=str(e))

    full_res = (
        supabase.table("shifts")
        .select("*, shift_requirements(id, role_id, required_count, roles(id, name, is_active))")
        .eq("id", shift_id)
        .eq("business_id", business_id)
        .execute()
    )
    if not full_res.data:
        raise HTTPException(status_code=404, detail="Shift not found")
    return full_res.data[0]


@router.delete("/shifts/{shift_id}")
def delete_shift(
    shift_id: str,
    business_id: str = Query("default-business"),
    supabase: Client = Depends(get_supabase_client),
):
    # Soft delete to avoid leaving employee availability orphaned
    res = (
        supabase.table("shifts")
        .update({"is_active": False})
        .eq("id", shift_id)
        .eq("business_id", business_id)
        .execute()
    )
    if not res.data:
        raise HTTPException(status_code=404, detail="Shift not found")
    return {"deactivated": True, "id": shift_id}
