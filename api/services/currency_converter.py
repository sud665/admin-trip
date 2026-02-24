from decimal import Decimal
from pydantic import BaseModel


class ConvertRequest(BaseModel):
    amount: Decimal
    from_currency: str
    to_currency: str
    rate: Decimal


class ConvertResponse(BaseModel):
    original_amount: Decimal
    converted_amount: Decimal
    from_currency: str
    to_currency: str
    rate: Decimal


def convert_currency(req: ConvertRequest) -> ConvertResponse:
    converted = req.amount * req.rate
    return ConvertResponse(
        original_amount=req.amount,
        converted_amount=round(converted, 2),
        from_currency=req.from_currency,
        to_currency=req.to_currency,
        rate=req.rate,
    )
