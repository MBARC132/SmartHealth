from fastapi import APIRouter

from app.api.routes import alerts, analytics, auth, dashboard, predictions, reports, sensors, villages

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(predictions.router, tags=["predictions"])
api_router.include_router(reports.router, tags=["reports"])
api_router.include_router(sensors.router, tags=["sensors"])
api_router.include_router(alerts.router, tags=["alerts"])
api_router.include_router(villages.router, tags=["villages"])
api_router.include_router(analytics.router, tags=["analytics"])
api_router.include_router(dashboard.router, tags=["dashboard"])
