from __future__ import annotations

import sys
import os
import tempfile
from pathlib import Path

from fastapi.testclient import TestClient

temp_db = Path(tempfile.gettempdir()) / "jalrakshak_smoke.db"
if temp_db.exists():
    temp_db.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{temp_db.as_posix()}"

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app


def main() -> None:
    with TestClient(app) as client:
        root = client.get("/")
        assert root.status_code == 200

        login = client.post(
            "/api/auth/login",
            json={"email": "admin@jalrakshak.in", "password": "Admin@123"},
        )
        assert login.status_code == 200, login.text
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        villages = client.get("/api/villages", headers=headers)
        assert villages.status_code == 200, villages.text
        village_id = villages.json()[0]["id"]

        dashboard = client.get("/api/dashboard-summary", headers=headers)
        assert dashboard.status_code == 200, dashboard.text

        predict = client.post(
            "/api/predict",
            headers=headers,
            json={
                "village_id": village_id,
                "pH": 7.2,
                "turbidity": 5.8,
                "TDS": 290,
                "temperature": 26.0,
                "DO": 7.5,
                "BOD": 3.4,
                "COD": 18.0,
                "nitrate": 10.8,
                "phosphate": 1.1,
                "conductivity": 330,
                "fecal_coliform": 35,
            },
        )
        assert predict.status_code == 200, predict.text

        report = client.post(
            "/api/syndromic-report",
            headers=headers,
            json={
                "village_id": village_id,
                "diarrhea_cases": 3,
                "fever_cases": 4,
                "vomiting_cases": 2,
                "water_source_details": "Community handpump",
                "location_hint": "Ward 2",
                "notes": "Smoke-test field submission",
            },
        )
        assert report.status_code == 200, report.text

        sensor = client.post(
            "/api/sensor-upload",
            headers=headers,
            json={
                "village_id": village_id,
                "ph": 7.0,
                "turbidity": 6.1,
                "tds": 310,
                "temperature": 26.4,
            },
        )
        assert sensor.status_code == 200, sensor.text

        alerts = client.get("/api/alerts", headers=headers)
        analytics = client.get("/api/analytics", headers=headers)
        assert alerts.status_code == 200, alerts.text
        assert analytics.status_code == 200, analytics.text

    print("JalRakshak smoke test passed")


if __name__ == "__main__":
    main()
