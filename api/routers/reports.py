from fastapi import APIRouter, Query

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/pnl")
def api_get_pnl(
    period: str = Query("month", description="month | quarter | year"),
    region: str | None = Query(None),
    guide_id: str | None = Query(None),
):
    # Placeholder - 실제로는 Supabase에서 집계
    return {
        "period": period,
        "region": region,
        "guide_id": guide_id,
        "data": [],
    }
