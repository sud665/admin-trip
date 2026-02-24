from decimal import Decimal
from fastapi import APIRouter
from pydantic import BaseModel

from api.services.commission_calculator import (
    CommissionItem,
    calculate_commission,
)
from api.services.expense_classifier import classify_expense

router = APIRouter(prefix="/api/settlements", tags=["settlements"])


class SettlementCalculateRequest(BaseModel):
    revenue_items: list[CommissionItem]
    expense_items: list[CommissionItem]


@router.post("/calculate")
def api_calculate_settlement(req: SettlementCalculateRequest):
    return calculate_commission(req.revenue_items, req.expense_items)


class ExpenseClassifyRequest(BaseModel):
    category: str
    amount: Decimal


@router.post("/classify")
def api_classify_expense(req: ExpenseClassifyRequest):
    auto_approved = classify_expense(req.category, req.amount)
    return {"auto_approved": auto_approved, "category": req.category, "amount": req.amount}
