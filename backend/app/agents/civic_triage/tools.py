from typing import TypedDict


class EvidenceToolResult(TypedDict):
    status: str
    detail: str


def inspect_evidence(evidence_uri: str | None) -> EvidenceToolResult:
    """Placeholder for the provenance, metadata and image-verification pipeline."""

    if not evidence_uri:
        return {
            "status": "missing",
            "detail": "No evidence file was supplied with this triage request.",
        }

    return {
        "status": "not_configured",
        "detail": (
            "Evidence storage and verification providers are not configured yet. "
            "No authenticity claim has been made."
        ),
    }


def validate_location(latitude: float, longitude: float) -> EvidenceToolResult:
    """Placeholder for reverse-geocoding and external imagery corroboration."""

    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        return {
            "status": "invalid",
            "detail": "Coordinates are outside valid latitude/longitude ranges.",
        }

    return {
        "status": "not_configured",
        "detail": "Jurisdiction and external imagery checks are not configured yet.",
    }