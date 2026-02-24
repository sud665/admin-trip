from decimal import Decimal

AUTO_APPROVE_CATEGORIES = ["fuel", "toll", "parking", "meal_staff", "water", "ice"]
AUTO_APPROVE_THRESHOLD = Decimal("50000")  # KRW 기준


def classify_expense(category: str, amount: Decimal) -> bool:
    """True이면 자동 승인, False이면 검토 대상."""
    return category in AUTO_APPROVE_CATEGORIES and amount <= AUTO_APPROVE_THRESHOLD
