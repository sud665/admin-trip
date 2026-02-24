from decimal import Decimal
from pydantic import BaseModel


class GuideScore(BaseModel):
    guide_id: str
    guide_name: str
    score: Decimal
    reasons: list[str]


class RecommendRequest(BaseModel):
    event_type: str  # "shopping" | "no_option" | "premium" | "standard"
    start_date: str
    end_date: str
    region: str


def recommend_guides(
    req: RecommendRequest,
    guides: list[dict],
    assignments: list[dict],
) -> list[GuideScore]:
    weights: dict[str, float]
    if req.event_type == "shopping":
        weights = {"shopping": 0.5, "option": 0.1, "rating": 0.2, "complaint": 0.2}
    elif req.event_type == "no_option":
        weights = {"shopping": 0.1, "option": 0.1, "rating": 0.5, "complaint": 0.3}
    elif req.event_type == "premium":
        weights = {"shopping": 0.1, "option": 0.2, "rating": 0.5, "complaint": 0.2}
    else:
        weights = {"shopping": 0.3, "option": 0.2, "rating": 0.3, "complaint": 0.2}

    results: list[GuideScore] = []
    for guide in guides:
        if guide.get("region") != req.region:
            continue

        has_conflict = any(
            a.get("guide_id") == guide["id"]
            and a.get("start_date", "") <= req.end_date
            and a.get("end_date", "") >= req.start_date
            for a in assignments
        )
        if has_conflict:
            continue

        shopping = Decimal(str(guide.get("shopping_performance", 0)))
        tours = Decimal(str(guide.get("total_tours", 0)))
        rating = Decimal(str(guide.get("rating", 0)))
        complaints = Decimal(str(guide.get("complaint_count", 0)))

        score = (
            shopping * Decimal(str(weights["shopping"]))
            + (tours / 100) * Decimal(str(weights["option"]))
            + rating * Decimal(str(weights["rating"]))
            - (complaints / 10) * Decimal(str(weights["complaint"]))
        )

        reasons: list[str] = []
        if shopping > 80:
            reasons.append("쇼핑 성과 우수")
        if rating >= Decimal("4.5"):
            reasons.append("높은 평점")
        if complaints == 0:
            reasons.append("컴플레인 없음")
        if tours > 50:
            reasons.append("풍부한 경험")

        results.append(
            GuideScore(
                guide_id=guide["id"],
                guide_name=guide.get("name", ""),
                score=round(score, 2),
                reasons=reasons,
            )
        )

    results.sort(key=lambda x: x.score, reverse=True)
    return results[:5]
