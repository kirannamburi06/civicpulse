from enum import StrEnum

from pydantic import BaseModel, Field


class IssueCategory(StrEnum):
    POTHOLE = "pothole"
    DAMAGED_ROAD = "damaged_road"
    GARBAGE_OVERFLOW = "garbage_overflow"
    DRAINAGE_OVERFLOW = "drainage_overflow"
    OPEN_MANHOLE = "open_manhole"
    OTHER = "other"


class TriageRequest(BaseModel):
    complaint_id: str = Field(min_length=1, max_length=80)
    category: IssueCategory
    description: str = Field(min_length=8, max_length=2000)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    evidence_uri: str | None = Field(default=None, max_length=2048)
    severity_score: float = Field(default=2.5, ge=0, le=5)
    safety_risk_score: float = Field(default=1.0, ge=0, le=5)
    support_count: int = Field(default=0, ge=0)
    independent_confirmations: int = Field(default=0, ge=0)
    duration_days: int = Field(default=0, ge=0)


class TriageResponse(BaseModel):
    complaint_id: str
    priority_score: int
    department_recommendation: str
    evidence_status: str
    model_advisory_status: str
    model_advisory: str
    workflow_status: str
    needs_human_review: bool
    rationale: list[str]
