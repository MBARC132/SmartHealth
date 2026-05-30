from pathlib import Path
from typing import Any

import joblib

from app.core.config import get_settings

try:
    import xgboost as xgb  # type: ignore
except ImportError:
    xgb = None

try:
    from tensorflow import keras  # type: ignore
except ImportError:
    keras = None


class ModelRegistry:
    def __init__(self) -> None:
        settings = get_settings()
        self.random_forest = self._safe_joblib_load(settings.rf_model_path)
        self.xgboost = self._safe_joblib_load(settings.xgb_model_path) if xgb else None
        self.lstm = self._safe_keras_load(settings.lstm_model_path) if keras else None

    @staticmethod
    def _safe_joblib_load(path_str: str) -> Any | None:
        path = Path(path_str)
        if not path.exists():
            return None
        try:
            return joblib.load(path)
        except Exception:
            return None

    @staticmethod
    def _safe_keras_load(path_str: str) -> Any | None:
        path = Path(path_str)
        if keras is None or not path.exists():
            return None
        try:
            return keras.models.load_model(path)
        except Exception:
            return None


model_registry = ModelRegistry()
