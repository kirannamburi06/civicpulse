# CivicPulse agent workflow

## Why LangGraph

The triage flow combines deterministic business rules, read-only tools, an optional model advisor and an explicit human-review gate. LangGraph provides the state and control-flow runtime for these steps.

## Current graph

```text
START
  |
  v
validate_intake
  |
  v
verify_evidence ----> tool status: missing / not_configured
  |
  v
model_advisory -----> disabled by default
  |                    optional tool-calling advisor
  v
calculate_priority -> deterministic 0-100 score
  |
  v
recommend_department
  |
  +---- needs review ----> human_review ----> END
  |
  +---- checks verified -> ready_for_assignment ----> END
```

## Optional model configuration

The agent is disabled unless all of the following are set:

- `CIVICPULSE_LLM_PROVIDER=openai_compatible`
- `CIVICPULSE_LLM_API_KEY`
- `CIVICPULSE_LLM_MODEL`
- Optional `CIVICPULSE_LLM_BASE_URL` for a compatible endpoint

When enabled, the model uses LangChain's `create_agent` with two read-only tools: category guidance and evidence-review checklist. The model receives the issue category and description, not uploaded image bytes or exact coordinates.

Use synthetic data until provider terms, privacy controls and data minimization are reviewed. Do not configure the model against real citizen complaints by default.

## Deterministic priority

Initial score:

`P = 100 × (0.35S + 0.30R + 0.20C + 0.10D + 0.05T)`

Where each input is normalized to 0–1:

- `S`: severity (0–5)
- `R`: safety risk (0–5)
- `C`: community support (capped at 5)
- `D`: independent confirmations (capped at 5)
- `T`: duration (capped at 30 days)

Open manholes receive a prototype critical-risk floor. Weights and thresholds are assumptions and must be evaluated before real-world use.

## Tool implementation contract

Replace each placeholder with a small function that:
- validates its inputs;
- returns a typed result with status, confidence and rationale;
- records provider/model/source version and timestamps where applicable;
- distinguishes `verified`, `inconclusive`, `failed` and `not_configured`;
- never performs hidden state changes or high-impact side effects.

## Human approval

Evidence verification and location validation are currently unconfigured. The workflow therefore routes every complaint to human review. Do not relax this gate simply to make a demo look automated.
