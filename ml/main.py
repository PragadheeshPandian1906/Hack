from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="ScholarAI Recommendation Service")


class Profile(BaseModel):
    cgpa: Optional[float] = None
    annual_income: Optional[float] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    state: Optional[str] = None
    interests: List[str] = []
    gender: Optional[str] = None


class Scholarship(BaseModel):
    id: str
    name: str
    category: Optional[str] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    state: Optional[str] = None
    minimum_cgpa: Optional[float] = None
    maximum_income: Optional[float] = None
    gender_eligibility: str = "All genders"


class RecommendationRequest(BaseModel):
    profile: Profile
    scholarships: List[Scholarship]


@app.get("/health")
def health():
    return {"ok": True, "service": "ScholarAI recommendation service"}


def similarity(left: Optional[str], right: Optional[str]) -> float:
    if not left or not right:
        return 0.0
    return 1.0 if left.lower() in right.lower() or right.lower() in left.lower() else 0.0


@app.post("/recommend")
def recommend(request: RecommendationRequest):
    recommendations = []
    profile = request.profile

    for scholarship in request.scholarships:
        gender_requirement = scholarship.gender_eligibility
        if gender_requirement != "All genders":
            if not profile.gender or profile.gender == "Prefer not to say":
                continue
            if gender_requirement == "Women only" and profile.gender != "Female":
                continue
            if gender_requirement == "Men only" and profile.gender != "Male":
                continue
            if gender_requirement == "Transgender-specific" and profile.gender != "Transgender":
                continue
        if profile.cgpa is not None and scholarship.minimum_cgpa is not None:
            if profile.cgpa < scholarship.minimum_cgpa:
                continue
        if profile.annual_income is not None and scholarship.maximum_income is not None:
            if profile.annual_income > scholarship.maximum_income:
                continue

        academic = 100.0 if profile.cgpa is not None and scholarship.minimum_cgpa is not None and profile.cgpa >= scholarship.minimum_cgpa else 50.0
        financial = 100.0
        if profile.annual_income is not None and scholarship.maximum_income:
            ratio = profile.annual_income / scholarship.maximum_income
            financial = max(0.0, min(100.0, 100.0 * (1.0 - ratio)))

        course = max(
            similarity(profile.degree, scholarship.degree),
            similarity(profile.department, scholarship.department),
        ) * 100.0
        location = similarity(profile.state, scholarship.state) * 100.0
        interest = 100.0 if scholarship.category and scholarship.category.lower() in [x.lower() for x in profile.interests] else 50.0

        match = round(academic * 0.30 + financial * 0.25 + course * 0.25 + location * 0.10 + interest * 0.10, 1)
        recommendations.append({
            "id": scholarship.id,
            "name": scholarship.name,
            "match_score": match,
            "factors": {
                "academic_relevance": round(academic, 1),
                "financial_relevance": round(financial, 1),
                "course_relevance": round(course, 1),
                "location_relevance": round(location, 1),
                "interest_relevance": round(interest, 1),
            },
        })

    recommendations.sort(key=lambda item: item["match_score"], reverse=True)
    return {"recommendations": recommendations, "note": "Profile relevance score, not probability of receiving the scholarship."}
