from langchain.agents import create_agent
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

from app.core.config import get_settings

ISSUE_GUIDANCE = {
    "pothole": "Consider road-user exposure, depth, traffic speed and proximity to schools or crossings.",
    "damaged_road": "Consider road-user exposure, obstruction size and whether pedestrians must enter traffic.",
    "garbage_overflow": "Consider duration, proximity to homes or food vendors, pests and blocked access.",
    "drainage_overflow": "Consider water depth, contamination risk, pedestrian access and nearby electrical hazards.",
    "open_manhole": "Treat as a critical safety concern and route for prompt human review.",
    "other": "Ask for a clear description and supporting evidence before making a recommendation.",
}


@tool
def get_issue_handling_guidance(category: str) -> str:
    """Get read-only civic safety guidance for a supported issue category."""

    return ISSUE_GUIDANCE.get(category, ISSUE_GUIDANCE["other"])


@tool
def get_evidence_review_checklist(category: str) -> str:
    """Return a read-only checklist of evidence that a human reviewer should inspect."""

    common = (
        "Check that the original upload is preserved, review available provenance and metadata, "
        "compare the submitted location with available independent sources, and record uncertainty."
    )
    specific = {
        "pothole": "A location-matched road image and a safe view of the road surface are useful.",
        "garbage_overflow": "A location-matched image showing the collection point and surrounding area is useful.",
        "drainage_overflow": "Record visible water extent and any immediate access or electrical hazards.",
        "open_manhole": "Escalate for human safety review; do not ask a citizen to approach the hazard.",
    }
    return f"{common} {specific.get(category, '')}".strip()


def run_model_advisory(category: str, description: str) -> dict[str, str]:
    """Run an optional read-only tool-calling agent. Its output is never policy authority."""

    settings = get_settings()
    if (
        settings.llm_provider != "openai_compatible"
        or not settings.llm_api_key
        or not settings.llm_model
    ):
        return {
            "status": "disabled",
            "summary": "Model advisory is disabled; deterministic triage continues.",
        }

    try:
        model_kwargs = {
            "model": settings.llm_model,
            "api_key": settings.llm_api_key,
            "temperature": 0,
        }
        if settings.llm_base_url:
            model_kwargs["base_url"] = settings.llm_base_url

        model = ChatOpenAI(**model_kwargs)
        agent = create_agent(
            model=model,
            tools=[get_issue_handling_guidance, get_evidence_review_checklist],
            system_prompt=(
                "You are the CivicPulse triage advisory assistant. Use the read-only tools "
                "to summarize relevant review considerations. Do not claim an image or location "
                "is verified. Do not calculate or override the official priority score. Do not "
                "assign officers, create work orders, reject complaints or close issues. Clearly "
                "state uncertainty and keep the response concise."
            ),
        )
        result = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": (
                            f"Issue category: {category}\n"
                            f"Citizen description: {description}\n"
                            "Provide a short advisory summary for a human reviewer."
                        ),
                    }
                ]
            }
        )
        content = result["messages"][-1].content
        summary = content if isinstance(content, str) else str(content)
        return {"status": "completed", "summary": summary[:3000]}
    except Exception:
        return {
            "status": "failed",
            "summary": "Model advisory failed. Deterministic triage and review safeguards remain active.",
        }
