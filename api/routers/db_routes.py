from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from datetime import date
from decimal import Decimal

from api.database import execute_query, execute_one

router = APIRouter(prefix="/api/db", tags=["database"])


# ── Pydantic models ──────────────────────────────────────────

class QuoteCreate(BaseModel):
    package_id: str
    created_by: str
    client_name: str
    client_company: Optional[str] = None
    pax: int = Field(gt=0)
    travel_date: date
    total_cost: Decimal = Decimal("0")
    total_price: Decimal = Decimal("0")
    margin_amount: Decimal = Decimal("0")
    currency: str = "KRW"
    status: str = "draft"


class SettlementCreate(BaseModel):
    assignment_id: str
    guide_id: str
    total_revenue: Decimal = Decimal("0")
    total_expense: Decimal = Decimal("0")
    company_commission: Decimal = Decimal("0")
    guide_commission: Decimal = Decimal("0")
    profit: Decimal = Decimal("0")
    profit_rate: Decimal = Decimal("0")


# ── GET routes ────────────────────────────────────────────────

@router.get("/packages")
def list_packages():
    rows = execute_query(
        """
        SELECT id, name, type, region, duration_days,
               base_cost, margin_rate, description, created_at
        FROM public.packages
        ORDER BY created_at DESC
        """
    )
    return rows or []


@router.get("/quotes")
def list_quotes():
    rows = execute_query(
        """
        SELECT q.id, q.client_name, q.client_company, q.pax,
               q.travel_date, q.total_cost, q.total_price,
               q.margin_amount, q.currency, q.status, q.created_at,
               p.name   AS package_name,
               p.region AS package_region,
               u.name   AS created_by_name
        FROM public.quotes q
        LEFT JOIN public.packages p ON p.id = q.package_id
        LEFT JOIN public.users u    ON u.id = q.created_by
        ORDER BY q.created_at DESC
        """
    )
    return rows or []


@router.get("/guides")
def list_guides():
    rows = execute_query(
        """
        SELECT g.id, g.region, g.languages, g.specialties,
               g.rating, g.total_tours, g.shopping_performance,
               g.complaint_count,
               u.name  AS user_name,
               u.email AS user_email
        FROM public.guides g
        JOIN public.users u ON u.id = g.user_id
        ORDER BY g.rating DESC
        """
    )
    return rows or []


@router.get("/assignments")
def list_assignments():
    rows = execute_query(
        """
        SELECT a.id, a.status, a.start_date, a.end_date, a.notes,
               a.created_at,
               q.client_name,
               q.pax,
               p.name   AS package_name,
               p.region AS package_region,
               u.name   AS guide_name
        FROM public.assignments a
        JOIN public.quotes q  ON q.id = a.quote_id
        JOIN public.guides g  ON g.id = a.guide_id
        JOIN public.users u   ON u.id = g.user_id
        LEFT JOIN public.packages p ON p.id = q.package_id
        ORDER BY a.start_date DESC
        """
    )
    return rows or []


@router.get("/settlements")
def list_settlements():
    rows = execute_query(
        """
        SELECT s.id, s.status, s.total_revenue, s.total_expense,
               s.company_commission, s.guide_commission,
               s.profit, s.profit_rate, s.created_at,
               u.name       AS guide_name,
               q.client_name,
               p.name       AS package_name
        FROM public.settlements s
        JOIN public.guides g      ON g.id = s.guide_id
        JOIN public.users u       ON u.id = g.user_id
        JOIN public.assignments a ON a.id = s.assignment_id
        JOIN public.quotes q      ON q.id = a.quote_id
        LEFT JOIN public.packages p ON p.id = q.package_id
        ORDER BY s.created_at DESC
        """
    )
    return rows or []


@router.get("/exchange-rates")
def list_exchange_rates():
    rows = execute_query(
        """
        SELECT id, base_currency, target_currency, rate,
               effective_date, created_at
        FROM public.exchange_rates
        ORDER BY base_currency, target_currency
        """
    )
    return rows or []


@router.get("/dashboard-stats")
def dashboard_stats():
    total_quotes = execute_one(
        "SELECT COUNT(*) AS count FROM public.quotes"
    )
    approved_quotes = execute_one(
        "SELECT COUNT(*) AS count FROM public.quotes WHERE status = 'approved'"
    )
    pending_quotes = execute_one(
        "SELECT COUNT(*) AS count FROM public.quotes WHERE status = 'pending'"
    )
    total_guides = execute_one(
        "SELECT COUNT(*) AS count FROM public.guides"
    )
    active_assignments = execute_one(
        "SELECT COUNT(*) AS count FROM public.assignments WHERE status = 'assigned'"
    )
    completed_assignments = execute_one(
        "SELECT COUNT(*) AS count FROM public.assignments WHERE status = 'completed'"
    )
    pending_settlements = execute_one(
        "SELECT COUNT(*) AS count FROM public.settlements WHERE status = 'pending'"
    )
    revenue_sum = execute_one(
        """
        SELECT COALESCE(SUM(total_revenue), 0) AS total
        FROM public.settlements
        WHERE status = 'approved'
        """
    )
    profit_sum = execute_one(
        """
        SELECT COALESCE(SUM(profit), 0) AS total
        FROM public.settlements
        WHERE status = 'approved'
        """
    )

    return {
        "total_quotes": total_quotes["count"] if total_quotes else 0,
        "approved_quotes": approved_quotes["count"] if approved_quotes else 0,
        "pending_quotes": pending_quotes["count"] if pending_quotes else 0,
        "total_guides": total_guides["count"] if total_guides else 0,
        "active_assignments": active_assignments["count"] if active_assignments else 0,
        "completed_assignments": completed_assignments["count"] if completed_assignments else 0,
        "pending_settlements": pending_settlements["count"] if pending_settlements else 0,
        "total_revenue": float(revenue_sum["total"]) if revenue_sum else 0,
        "total_profit": float(profit_sum["total"]) if profit_sum else 0,
    }


# ── POST routes ───────────────────────────────────────────────

@router.post("/quotes")
def create_quote(body: QuoteCreate):
    row = execute_one(
        """
        INSERT INTO public.quotes
            (package_id, created_by, client_name, client_company,
             pax, travel_date, total_cost, total_price,
             margin_amount, currency, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
        """,
        (
            body.package_id,
            body.created_by,
            body.client_name,
            body.client_company,
            body.pax,
            body.travel_date,
            body.total_cost,
            body.total_price,
            body.margin_amount,
            body.currency,
            body.status,
        ),
    )
    if not row:
        raise HTTPException(status_code=500, detail="Failed to create quote")
    return row


@router.post("/settlements")
def create_settlement(body: SettlementCreate):
    row = execute_one(
        """
        INSERT INTO public.settlements
            (assignment_id, guide_id, total_revenue, total_expense,
             company_commission, guide_commission, profit, profit_rate)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
        """,
        (
            body.assignment_id,
            body.guide_id,
            body.total_revenue,
            body.total_expense,
            body.company_commission,
            body.guide_commission,
            body.profit,
            body.profit_rate,
        ),
    )
    if not row:
        raise HTTPException(status_code=500, detail="Failed to create settlement")
    return row
