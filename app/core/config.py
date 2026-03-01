from pydantic_settings import BaseSettings
from typing import List, Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "RADAR Recon API"
    API_V1_STR: str = "/api/v1"
    CORS_ORIGINS: List[str] = ["*"]

    # External APIs (Optional/Free Tier)
    # These will be loaded from environment variables if present
    URLSCAN_API_KEY: Optional[str] = None
    GITHUB_TOKEN: Optional[str] = None

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
