import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # API Keys
    OPENAI_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    
    # Context.dev API Key (Default provided in prompt)
    CONTEXT_DEV_API_KEY: str = "ctxt_secret_a035c02152e249c7b34321544dd5f4a8"
    
    # Other search integrations
    TAVILY_API_KEY: Optional[str] = None
    SERPER_API_KEY: Optional[str] = None
    
    # Database Configuration
    DATABASE_URL: str = "sqlite:///./research_os.db"
    
    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
