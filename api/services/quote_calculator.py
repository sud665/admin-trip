from decimal import Decimal
from pydantic import BaseModel


MARGIN_RATES: dict[str, Decimal] = {
    "save": Decimal("0.15"),
    "standard": Decimal("0.20"),
    "premium": Decimal("0.25"),
    "incentive": Decimal("0.30"),
}


class QuoteItemInput(BaseModel):
    item_type: str
    item_name: str
    unit_cost: Decimal
    quantity: int


class QuoteCalculateRequest(BaseModel):
    package_type: str
    pax: int
    items: list[QuoteItemInput]
    custom_margin_rate: Decimal | None = None


class QuoteCalculateResponse(BaseModel):
    total_cost: Decimal
    total_price: Decimal
    margin_amount: Decimal
    margin_rate: Decimal
    items_subtotals: list[Decimal]


def calculate_quote(req: QuoteCalculateRequest) -> QuoteCalculateResponse:
    margin_rate = req.custom_margin_rate or MARGIN_RATES.get(
        req.package_type, Decimal("0.20")
    )
    items_subtotals = [item.unit_cost * item.quantity for item in req.items]
    per_person_cost = sum(items_subtotals)
    total_cost = per_person_cost * req.pax
    if margin_rate >= 1:
        total_price = total_cost
    else:
        total_price = total_cost / (1 - margin_rate)
    margin_amount = total_price - total_cost
    return QuoteCalculateResponse(
        total_cost=round(total_cost, 2),
        total_price=round(total_price, 2),
        margin_amount=round(margin_amount, 2),
        margin_rate=margin_rate,
        items_subtotals=[round(s, 2) for s in items_subtotals],
    )
