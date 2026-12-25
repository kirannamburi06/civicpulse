from functools import lru_cache

from langgraph.graph import END, START, StateGraph

from app.agents.civic_triage.model_advisor import run_model_advisory
from app.agents.civic_triage.priority import calculate_priority
from app.agents.civic_triage.state import TriageState
from app.agents.civic_triage.tools import inspect_evidence, validate_location

DEPARTMENT_BY_CATEGORY = {
    "pothole": "Roads",
    "damaged_road": "Roads",
    "garbage_overflow": "Sanitation",
    "drainage_overflow": "Drainage",
    "open_manhole": "Drainage",
    "other": "Municipal operations",
}


def validate_intake(state: TriageState) -> dict:
    return {
        "workflow_status": "triage_started",
        "rationale": ["Complaint fields passed API validation."],
    }


def verify_evidence(state: TriageState) -> dict:
    evidence = inspect_evidence(state.get("evidence_uri"))
    location = validate_location(state["latitude"], state["longitude"])
    needs_review = evidence["status"] != "verified" or location["status"] != "verified"

    return {
        "evidence_status": evidence["status"],
        "evidence_note": f'{evidence["detail"]} {location["detail"]}',
        "needs_human_review": needs_review,
        "rationale": [
            f'Evidence check: {evidence["status"]}.',
            f'Location check: {location["status"]}.',
        ],
    }


def model_advisory(state: TriageState) -> dict:
    advisory = run_model_advisory(
        category=state["category"],
        description=state["description"],
    )
    return {
        "model_advisory_status": advisory["status"],
        "model_advisory": advisory["summary"],
        "rationale": [f'Model advisory status: {advisory["status"]}.'],
    }


def calculate_priority_node(state: TriageState) -> dict:
    score, rationale = calculate_priority(
        category=state["category"],
        severity_score=state.get("severity_score", 2.5),
        safety_risk_score=state.get("safety_risk_score", 1.0),
        support_count=state.get("support_count", 0),
        independent_confirmations=state.get("independent_confirmations", 0),
        duration_days=state.get("duration_days", 0),
    )
    return {"priority_score": score, "rationale": rationale}


def recommend_department(state: TriageState) -> dict:
    category = state["category"]
    department = DEPARTMENT_BY_CATEGORY.get(category, "Municipal operations")
    critical_risk = category == "open_manhole" or state.get("safety_risk_score", 0.0) >= 4.5

    return {
        "department_recommendation": department,
        "needs_human_review": state.get("needs_human_review", True) or critical_risk,
        "rationale": [
            f"Suggested department: {department}.",
            "Department mapping is a configurable prototype rule, not an authority assignment.",
        ],
    }


def choose_review_path(state: TriageState) -> str:
    if state.get("needs_human_review", True):
        return "human_review"
    return "ready_for_assignment"


def human_review_gate(state: TriageState) -> dict:
    return {
        "workflow_status": "needs_human_review",
        "needs_human_review": True,
        "rationale": [
            "A human must review the evidence and location before the issue can proceed.",
            "The workflow does not create or assign a work order.",
        ],
    }


def ready_for_assignment(state: TriageState) -> dict:
    return {
        "workflow_status": "awaiting_authorized_assignment",
        "rationale": [
            "Configured checks passed. An authorized backend action is still required to create a work order."
        ],
    }


@lru_cache(maxsize=1)
def build_triage_graph():
    """Compile the complaint triage state graph."""

    graph = StateGraph(TriageState)
    graph.add_node("validate_intake", validate_intake)
    graph.add_node("verify_evidence", verify_evidence)
    graph.add_node("model_advisory", model_advisory)
    graph.add_node("calculate_priority", calculate_priority_node)
    graph.add_node("recommend_department", recommend_department)
    graph.add_node("human_review", human_review_gate)
    graph.add_node("ready_for_assignment", ready_for_assignment)

    graph.add_edge(START, "validate_intake")
    graph.add_edge("validate_intake", "verify_evidence")
    graph.add_edge("verify_evidence", "model_advisory")
    graph.add_edge("model_advisory", "calculate_priority")
    graph.add_edge("calculate_priority", "recommend_department")
    graph.add_conditional_edges(
        "recommend_department",
        choose_review_path,
        {
            "human_review": "human_review",
            "ready_for_assignment": "ready_for_assignment",
        },
    )
    graph.add_edge("human_review", END)
    graph.add_edge("ready_for_assignment", END)

    return graph.compile()


def run_triage_workflow(input_state: dict) -> TriageState:
    """Run triage without requiring an LLM API key or external side effects."""

    return build_triage_graph().invoke(input_state)
