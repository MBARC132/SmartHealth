import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass
class Settings:
    app_name: str = os.getenv("APP_NAME", "JalRakshak API")
    api_prefix: str = os.getenv("API_PREFIX", "/api")
    secret_key: str = os.getenv("SECRET_KEY", "jalrakshak-super-secret-key")
    algorithm: str = os.getenv("ALGORITHM", "HS256")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720"))
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./jalrakshak.db")
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    environment: str = os.getenv("ENVIRONMENT", "development")
    rf_model_path: str = os.getenv("RF_MODEL_PATH", "app/static/models/random_forest_model.pkl")
    xgb_model_path: str = os.getenv("XGB_MODEL_PATH", "app/static/models/xgboost_model.pkl")
    lstm_model_path: str = os.getenv("LSTM_MODEL_PATH", "app/static/models/lstm_model.keras")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
