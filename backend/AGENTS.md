# Backend workspace guidance

- Use Python 3.12+ and manage dependencies with uv.
- Keep API handlers thin. Put domain logic in services or agent workflow modules.
- Validate all external input with Pydantic schemas.
- Keep LangGraph state typed and nodes small, testable and side-effect aware.
- Never let an LLM decide authorization, final evidence authenticity, priority policy overrides or work-order creation on its own.
- Treat missing metadata, unavailable imagery and unconfigured tools as inconclusive, not as proof of fraud.
- Keep evidence bytes in object storage; persist references and audit metadata in PostgreSQL.
- Do not log credentials, citizen personal details or exact home locations.
- Do not add automatic work-order creation until deterministic policies and authorization are implemented and reviewed.