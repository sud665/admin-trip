from fastapi import APIRouter
from fastapi.responses import Response

from api.services.quote_calculator import QuoteCalculateRequest, calculate_quote
from api.services.quote_validator import QuoteValidateRequest, validate_quote
from api.services.pdf_generator import generate_quote_pdf

router = APIRouter(prefix="/api/quotes", tags=["quotes"])


@router.post("/calculate")
def api_calculate_quote(req: QuoteCalculateRequest):
    return calculate_quote(req)


@router.post("/validate")
def api_validate_quote(req: QuoteValidateRequest):
    errors = validate_quote(req)
    return {"errors": errors, "valid": len([e for e in errors if e.severity == "error"]) == 0}


@router.post("/pdf")
def api_generate_pdf(quote_data: dict):
    pdf_bytes = generate_quote_pdf(quote_data)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=quote.pdf"},
    )
