from decimal import Decimal
from pydantic import BaseModel


class ValidationError(BaseModel):
    field: str
    message: str
    severity: str  # "error" | "warning"


class QuoteValidateRequest(BaseModel):
    client_name: str | None = None
    pax: int | None = None
    travel_date: str | None = None
    items: list[dict] = []
    total_cost: Decimal = Decimal(0)
    total_price: Decimal = Decimal(0)
    margin_amount: Decimal = Decimal(0)


def validate_quote(req: QuoteValidateRequest) -> list[ValidationError]:
    errors: list[ValidationError] = []

    if not req.client_name:
        errors.append(
            ValidationError(
                field="client_name",
                message="고객명은 필수입니다",
                severity="error",
            )
        )

    if not req.pax or req.pax <= 0:
        errors.append(
            ValidationError(
                field="pax",
                message="인원수는 1명 이상이어야 합니다",
                severity="error",
            )
        )

    if not req.travel_date:
        errors.append(
            ValidationError(
                field="travel_date",
                message="여행일은 필수입니다",
                severity="error",
            )
        )

    if not req.items:
        errors.append(
            ValidationError(
                field="items",
                message="견적 항목이 최소 1개 이상 필요합니다",
                severity="error",
            )
        )

    if req.margin_amount < 0:
        errors.append(
            ValidationError(
                field="margin",
                message="마이너스 마진입니다. 승인이 필요합니다.",
                severity="warning",
            )
        )

    for i, item in enumerate(req.items):
        if not item.get("item_name"):
            errors.append(
                ValidationError(
                    field=f"items[{i}].item_name",
                    message="항목명은 필수입니다",
                    severity="error",
                )
            )
        if item.get("unit_cost", 0) <= 0:
            errors.append(
                ValidationError(
                    field=f"items[{i}].unit_cost",
                    message="단가는 0보다 커야 합니다",
                    severity="error",
                )
            )

    return errors
