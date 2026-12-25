from fastapi import APIRouter

from app.agents.civic_triage.workflow import run_triage_workflow
from app.schemas.triage import TriageRequest, TriageResponse

router = APIRouter(prefix="/complaints", tags=["complaints"])


@router.post("/triage", response_model=TriageResponse)
def triage_complaint(payload: TriageRequest) -> TriageResponse:
    """Run the guarded triage workflow and return its recommendation."""

    result = run_triage_workflow(payload.model_dump())
    return TriageResponse(
        complaint_id=result["complaint_id"],
        priority_score=result["priority_score"],
        department_recommendation=result["department_recommendation"],
        evidence_status=result["evidence_status"],
        model_advisory_status=result["model_advisory_status"],
        model_advisory=result["model_advisory"],
        workflow_status=result["workflow_status"],
        needs_human_review=result["needs_human_review"],
        rationale=result["rationale"],
    )
