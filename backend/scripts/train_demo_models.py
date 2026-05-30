from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor

try:
    from xgboost import XGBRegressor
except ImportError:  # pragma: no cover
    XGBRegressor = None


FEATURES = [
    "ph",
    "turbidity",
    "tds",
    "temperature",
    "dissolved_oxygen",
    "bod",
    "cod",
    "nitrate",
    "phosphate",
    "conductivity",
    "fecal_coliform",
]


def build_dataset(samples: int = 400) -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(42)
    ph = rng.uniform(6.2, 8.7, samples)
    turbidity = rng.uniform(1.0, 25.0, samples)
    tds = rng.uniform(120, 720, samples)
    temperature = rng.uniform(18, 34, samples)
    dissolved_oxygen = rng.uniform(4.2, 9.5, samples)
    bod = rng.uniform(1.2, 9.0, samples)
    cod = rng.uniform(8.0, 55.0, samples)
    nitrate = rng.uniform(2.0, 35.0, samples)
    phosphate = rng.uniform(0.2, 4.5, samples)
    conductivity = rng.uniform(150, 820, samples)
    fecal_coliform = rng.uniform(5, 220, samples)

    X = np.column_stack(
        [
            ph,
            turbidity,
            tds,
            temperature,
            dissolved_oxygen,
            bod,
            cod,
            nitrate,
            phosphate,
            conductivity,
            fecal_coliform,
        ]
    )

    wqi = (
        96
        - np.abs(ph - 7.0) * 6.5
        - np.maximum(turbidity - 5, 0) * 1.9
        - np.maximum(tds - 300, 0) * 0.035
        - np.maximum(bod - 3, 0) * 4.4
        - np.maximum(cod - 20, 0) * 0.72
        - np.maximum(nitrate - 10, 0) * 1.45
        - np.maximum(phosphate - 1.0, 0) * 5.8
        - np.maximum(fecal_coliform - 25, 0) * 0.24
        + np.maximum(dissolved_oxygen - 7.0, 0) * 1.8
    )
    y = np.clip(wqi, 5, 98)
    return X, y


def main() -> None:
    output_dir = Path(__file__).resolve().parents[1] / "app" / "static" / "models"
    output_dir.mkdir(parents=True, exist_ok=True)
    X, y = build_dataset()

    rf = RandomForestRegressor(n_estimators=120, random_state=42)
    rf.fit(X, y)
    rf_path = output_dir / "random_forest_model.pkl"
    joblib.dump(rf, rf_path)

    manifest: dict[str, object] = {
        "features": FEATURES,
        "random_forest_model": rf_path.name,
        "xgboost_model": None,
        "lstm_model": None,
        "note": "LSTM artifact is optional and not generated in this demo script.",
    }

    if XGBRegressor is not None:
        xgb = XGBRegressor(
            n_estimators=100,
            max_depth=4,
            learning_rate=0.08,
            subsample=0.9,
            colsample_bytree=0.9,
            objective="reg:squarederror",
            random_state=42,
        )
        xgb.fit(X, y)
        xgb_path = output_dir / "xgboost_model.pkl"
        joblib.dump(xgb, xgb_path)
        manifest["xgboost_model"] = xgb_path.name

    manifest_path = output_dir / "model_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Saved model artifacts to {output_dir}")


if __name__ == "__main__":
    main()
