from decimal import Decimal
from pydantic import BaseModel


DEFAULT_RATES: dict[str, dict[str, Decimal]] = {
    "shopping": {"company": Decimal("0.70"), "guide": Decimal("0.30")},
    "option": {"company": Decimal("0.60"), "guide": Decimal("0.40")},
}


class CommissionItem(BaseModel):
    category: str
    amount: Decimal


class CommissionResult(BaseModel):
    total_revenue: Decimal
    total_expense: Decimal
    company_commission: Decimal
    guide_commission: Decimal
    profit: Decimal
    profit_rate: Decimal


def calculate_commission(
    revenue_items: list[CommissionItem],
    expense_items: list[CommissionItem],
) -> CommissionResult:
    total_revenue = Decimal(0)
    company_commission = Decimal(0)
    guide_commission = Decimal(0)

    for item in revenue_items:
        total_revenue += item.amount
        rates = DEFAULT_RATES.get(item.category, DEFAULT_RATES["shopping"])
        company_commission += item.amount * rates["company"]
        guide_commission += item.amount * rates["guide"]

    total_expense = sum((item.amount for item in expense_items), Decimal(0))
    profit = total_revenue - total_expense
    profit_rate = (profit / total_revenue * 100) if total_revenue > 0 else Decimal(0)

    return CommissionResult(
        total_revenue=round(total_revenue, 2),
        total_expense=round(total_expense, 2),
        company_commission=round(company_commission, 2),
        guide_commission=round(guide_commission, 2),
        profit=round(profit, 2),
        profit_rate=round(profit_rate, 2),
    )
