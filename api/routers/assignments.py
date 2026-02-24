from fastapi import APIRouter
from pydantic import BaseModel

from api.services.guide_recommender import RecommendRequest, recommend_guides

router = APIRouter(prefix="/api/assignments", tags=["assignments"])


class RecommendRequestWithData(BaseModel):
    request: RecommendRequest
    guides: list[dict]
    assignments: list[dict]


@router.post("/recommend")
def api_recommend_guides(req: RecommendRequestWithData):
    results = recommend_guides(req.request, req.guides, req.assignments)
    return {"recommendations": results}
