from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List


app = FastAPI(title="AI Health & Fitness Service", version="0.1.0")


class RecommendationRequest(BaseModel):
    user_id: str
    goals: List[str] = []
    recent_workouts: List[str] = []
    dietary_preferences: List[str] = []


class RecommendationResponse(BaseModel):
    workouts: List[str]
    calories: int
    nutrition_tips: List[str]


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/recommendations", response_model=RecommendationResponse)
def generate_recommendations(payload: RecommendationRequest) -> RecommendationResponse:
    if not payload.user_id:
        raise HTTPException(status_code=400, detail="user_id is required")

    workouts = [
        "30-minute HIIT session",
        "Yoga flow for flexibility",
        "Light jog (3km)",
    ]

    tips = [
        "Stay hydrated",
        "Include lean protein in meals",
        "Aim for 7-8 hours of sleep",
    ]

    return RecommendationResponse(
        workouts=workouts,
        calories=2200,
        nutrition_tips=tips,
    )

