from __future__ import annotations

from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, DateTime, Enum as SqlEnum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class UserRole(str, Enum):
    admin = "Admin"
    asha = "Health Worker (ASHA)"
    district_officer = "District Officer"
    volunteer = "Village Volunteer"


class RiskLevel(str, Enum):
    safe = "Safe"
    moderate = "Moderate"
    high = "High"


class AlertLevel(str, Enum):
    green = "Green"
    amber = "Amber"
    red = "Red"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(SqlEnum(UserRole), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    reports: Mapped[list[SyndromicReport]] = relationship(back_populates="reporter")


class Village(Base):
    __tablename__ = "villages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    district: Mapped[str] = mapped_column(String(120), nullable=False)
    state: Mapped[str] = mapped_column(String(120), nullable=False)
    population: Mapped[int] = mapped_column(Integer, default=0)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    water_source: Mapped[str] = mapped_column(String(120), default="Handpump")
    connectivity_status: Mapped[str] = mapped_column(String(50), default="Intermittent")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    sensor_readings: Mapped[list[SensorReading]] = relationship(
        back_populates="village", cascade="all, delete-orphan"
    )
    syndromic_reports: Mapped[list[SyndromicReport]] = relationship(
        back_populates="village", cascade="all, delete-orphan"
    )
    alerts: Mapped[list[Alert]] = relationship(back_populates="village", cascade="all, delete-orphan")
    predictions: Mapped[list[Prediction]] = relationship(
        back_populates="village", cascade="all, delete-orphan"
    )
    outbreak_logs: Mapped[list[OutbreakLog]] = relationship(
        back_populates="village", cascade="all, delete-orphan"
    )


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    village_id: Mapped[int] = mapped_column(ForeignKey("villages.id"), nullable=False)
    ph: Mapped[float] = mapped_column(Float, nullable=False)
    turbidity: Mapped[float] = mapped_column(Float, nullable=False)
    tds: Mapped[float] = mapped_column(Float, nullable=False)
    temperature: Mapped[float] = mapped_column(Float, default=26.0)
    dissolved_oxygen: Mapped[float] = mapped_column(Float, default=7.5)
    bod: Mapped[float] = mapped_column(Float, default=3.0)
    cod: Mapped[float] = mapped_column(Float, default=18.0)
    nitrate: Mapped[float] = mapped_column(Float, default=12.0)
    phosphate: Mapped[float] = mapped_column(Float, default=1.3)
    conductivity: Mapped[float] = mapped_column(Float, default=320.0)
    fecal_coliform: Mapped[float] = mapped_column(Float, default=45.0)
    recorded_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    village: Mapped[Village] = relationship(back_populates="sensor_readings")


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    village_id: Mapped[int] = mapped_column(ForeignKey("villages.id"), nullable=False)
    model_name: Mapped[str] = mapped_column(String(120), default="random_forest")
    wqi_score: Mapped[float] = mapped_column(Float, nullable=False)
    contamination_probability: Mapped[float] = mapped_column(Float, nullable=False)
    risk_classification: Mapped[RiskLevel] = mapped_column(SqlEnum(RiskLevel), nullable=False)
    recommended_action: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    village: Mapped[Village] = relationship(back_populates="predictions")


class SyndromicReport(Base):
    __tablename__ = "syndromic_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    village_id: Mapped[int] = mapped_column(ForeignKey("villages.id"), nullable=False)
    reporter_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    diarrhea_cases: Mapped[int] = mapped_column(Integer, default=0)
    fever_cases: Mapped[int] = mapped_column(Integer, default=0)
    vomiting_cases: Mapped[int] = mapped_column(Integer, default=0)
    water_source_details: Mapped[str] = mapped_column(String(120), default="Community tap")
    notes: Mapped[str] = mapped_column(Text, default="")
    location_hint: Mapped[str] = mapped_column(String(120), default="")
    reported_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    village: Mapped[Village] = relationship(back_populates="syndromic_reports")
    reporter: Mapped[User | None] = relationship(back_populates="reports")


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    village_id: Mapped[int] = mapped_column(ForeignKey("villages.id"), nullable=False)
    level: Mapped[AlertLevel] = mapped_column(SqlEnum(AlertLevel), nullable=False)
    title: Mapped[str] = mapped_column(String(140), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sms_sent: Mapped[bool] = mapped_column(Boolean, default=False)
    voice_call_triggered: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    village: Mapped[Village] = relationship(back_populates="alerts")


class OutbreakLog(Base):
    __tablename__ = "outbreak_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    village_id: Mapped[int] = mapped_column(ForeignKey("villages.id"), nullable=False)
    moving_average: Mapped[float] = mapped_column(Float, default=0.0)
    standard_deviation: Mapped[float] = mapped_column(Float, default=0.0)
    cusum_score: Mapped[float] = mapped_column(Float, default=0.0)
    outbreak_score: Mapped[float] = mapped_column(Float, default=0.0)
    risk_label: Mapped[AlertLevel] = mapped_column(SqlEnum(AlertLevel), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    village: Mapped[Village] = relationship(back_populates="outbreak_logs")
