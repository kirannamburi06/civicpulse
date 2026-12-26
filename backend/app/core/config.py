from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_prefix="CIVICPULSE_",
        extra="ignore",
    )

    app_name: str = "CivicPulse API"
    app_env: str = "local"
    api_cors_origins: str = "http://localhost:5173,http://localhost:8081"
    database_url: str | None = None
    llm_provider: str = "none"
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    llm_model: str | None = None

    # JWT configuration
    jwt_secret: str | None = None
    jwt_expiry_minutes: int = 30

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.api_cors_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()