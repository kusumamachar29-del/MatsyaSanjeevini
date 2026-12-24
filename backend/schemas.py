from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator


def parse_utc_iso(value: str) -> datetime:
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Timestamp must be a non-empty ISO 8601 string")
    raw = value.strip()
    if raw.endswith("Z"):
        raw = raw[:-1] + "+00:00"
    dt = datetime.fromisoformat(raw)
    if dt.tzinfo is None:
        raise ValueError("Timestamp must include timezone (UTC Z or offset)")
    return dt.astimezone(timezone.utc)


def ensure_finite(v: Optional[float], name: str, min_val: Optional[float] = None, max_val: Optional[float] = None) -> Optional[float]:
    if v is None:
        return None
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        raise ValueError(f"{name} must be a finite number")
    if min_val is not None and v < min_val:
        raise ValueError(f"{name} must be >= {min_val}")
    if max_val is not None and v > max_val:
        raise ValueError(f"{name} must be <= {max_val}")
    return float(v)


class AeratorPayload(BaseModel):
    request: Optional[bool] = None
    feedback: Literal["running", "off", "tripped", "unknown", "absent"]


class ManualFieldPayload(BaseModel):
    value: float
    measuredAt: str

    @field_validator("value")
    @classmethod
    def check_finite(cls, v: float) -> float:
        out = ensure_finite(v, "manual value")
        assert out is not None
        return out

    @field_validator("measuredAt")
    @classmethod
    def check_ts(cls, v: str) -> str:
        parse_utc_iso(v)
        return v


class TelemetryFrameIn(BaseModel):
    version: int
    source: str
    pondId: str = Field(min_length=1, max_length=64)
    deviceId: str = Field(min_length=1, max_length=64)
    bootId: str = Field(min_length=1, max_length=64)
    seq: int = Field(ge=0)
    measuredAt: str
    doMgL: Optional[float] = None
    doQuality: Literal["valid", "missing", "uncalibrated", "fault"]
    tempC: Optional[float] = None
    forecast30MgL: Optional[float] = None
    modelId: Optional[str] = None
    primary: AeratorPayload
    backup: AeratorPayload
    currentA: Optional[float] = None
    load: Optional[Literal["normal", "monitor", "critical"]] = None
    ph: Optional[ManualFieldPayload] = None
    tdsMgL: Optional[ManualFieldPayload] = None
    energyKWh: Optional[float] = None
    energySource: Optional[Literal["metered", "estimated"]] = None

    @field_validator("version")
    @classmethod
    def check_version(cls, v: int) -> int:
        if v != 1:
            raise ValueError("Unsupported schema version (expected 1)")
        return v

    @field_validator("source")
    @classmethod
    def check_source(cls, v: str) -> str:
        if v != "device":
            raise ValueError("Live ingestion only accepts source='device'")
        return v

    @field_validator("measuredAt")
    @classmethod
    def check_measured_at(cls, v: str) -> str:
        parse_utc_iso(v)
        return v

    @model_validator(mode="after")
    def validate_semantics(self) -> "TelemetryFrameIn":
        ensure_finite(self.doMgL, "doMgL", min_val=0.0)
        ensure_finite(self.tempC, "tempC", min_val=0.0, max_val=50.0)
        ensure_finite(self.forecast30MgL, "forecast30MgL", min_val=0.0)
        ensure_finite(self.currentA, "currentA", min_val=0.0)
        ensure_finite(self.energyKWh, "energyKWh", min_val=0.0)

        if self.doQuality != "valid":
            if self.doMgL is not None or self.forecast30MgL is not None:
                raise ValueError(
                    "Non-valid doQuality requires null doMgL and null forecast30MgL"
                )
        if self.forecast30MgL is not None and not (self.modelId and self.modelId.strip()):
            raise ValueError("forecast30MgL requires a non-empty modelId")
        if self.energyKWh is not None and self.energySource is None:
            raise ValueError("energyKWh requires energySource ('metered' or 'estimated')")
        if self.ph is not None:
            ensure_finite(self.ph.value, "ph.value", min_val=0.0, max_val=14.0)
        if self.tdsMgL is not None:
            ensure_finite(self.tdsMgL.value, "tdsMgL.value", min_val=0.0)
        return self


class ManualCheckIn(BaseModel):
    type: Literal["ph", "tdsMgL"]
    value: float
    measuredAt: str
    instrumentId: str = Field(min_length=1, max_length=64)

    @field_validator("measuredAt")
    @classmethod
    def check_ts(cls, v: str) -> str:
        parse_utc_iso(v)
        return v

    @model_validator(mode="after")
    def check_range(self) -> "ManualCheckIn":
        if self.type == "ph":
            ensure_finite(self.value, "ph", min_val=0.0, max_val=14.0)
        else:
            ensure_finite(self.value, "tdsMgL", min_val=0.0)
        return self


class LoginRequest(BaseModel):
    username: str
    password: str
    pondId: str = "pond-01"
