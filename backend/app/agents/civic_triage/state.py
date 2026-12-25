from operator import add
from typing import Annotated, TypedDict


class TriageState(TypedDict, total=False):
    complaint_id: str
    category: str
    description: str
    latitude: float
    longitude: float
    evidence_uri: str | None
    severity_score: float
    safety_risk_score: float
    support_count: int
    independent_confirmations: int
    duration_days: int
    evidence_status: str
    evidence_note: str
    model_advisory_status: str
    model_advisory: str
    priority_score: int
    department_recommendation: str
    workflow_status: str
    needs_human_review: bool
    rationale: Annotated[list[str], add]
