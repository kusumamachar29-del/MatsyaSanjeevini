from __future__ import annotations

import csv
import io
import json
import math
import os
import secrets
import sqlite3
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Literal, Optional

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request, Response
from fastapi.responses import JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from db import ensure_server_secrets, get_connection, hash_secret, init_db
from schemas import LoginRequest, ManualCheckIn, TelemetryFrameIn, parse_utc_iso
from tts import (
    SpeedPreset,
    VoiceGender,
    fetch_live_azure_voice_list,
    get_tts_capabilities,
    synthesize_speech,
)

IST = timezone(timedelta(hours=5, minutes=30))
USB_BRIDGE_URL = os.environ.get("MATSYA_USB_BRIDGE_URL", "http://127.0.0.1:8765/latest")
CLOCK_TOLERANCE_SEC = 10
DO_LIMIT_MGL = 5.0
MAX_GAP_SEC = 15

SERVER_SECRETS = ensure_server_secrets()


def get_db() -> sqlite3.Connection:
    conn = get_connection()
    init_db(conn, SERVER_SECRETS)
    return conn


@asynccontextmanager
async def lifespan(_: FastAPI):
    conn = get_connection()
    init_db(conn, SERVER_SECRETS)
    conn.close()
    yield


app = FastAPI(title="MatsyaSanjeevini Telemetry API", version="1.0.0", lifespan=lifespan)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso_z(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sync_alerts_for_frame(
    conn: sqlite3.Connection,
    frame: TelemetryFrameIn,
    now_iso: str,
) -> None:
    """Evaluate active pond conditions without overwriting acknowledgement state."""
    conditions: dict[str, tuple[str, str]] = {}

    if frame.primary.feedback == "tripped" or frame.load == "critical":
        conditions["PRIMARY_TRIPPED"] = (
            "critical",
            f"Primary aerator feedback={frame.primary.feedback}, load={frame.load}, currentA={frame.currentA}",
        )
    if frame.backup.request is True and frame.backup.feedback == "unknown":
        conditions["BACKUP_UNCONFIRMED"] = (
            "warning",
            "Backup aerator requested, feedback unknown — verify physically.",
        )
    if frame.doQuality != "valid" or frame.doMgL is None:
        conditions["DO_PROBE_FAULT"] = (
            "critical",
            f"Dissolved oxygen probe status is '{frame.doQuality}'.",
        )
    elif frame.doMgL <= DO_LIMIT_MGL:
        conditions["LOW_DO"] = (
            "critical",
            f"Dissolved oxygen {frame.doMgL} mg/L is at or below {DO_LIMIT_MGL} mg/L limit.",
        )
    elif (
        frame.forecast30MgL is not None
        and frame.modelId
        and frame.forecast30MgL <= DO_LIMIT_MGL
    ):
        conditions["PREDICTIVE_LOW_DO"] = (
            "warning",
            f"30-min forecast {frame.forecast30MgL} mg/L <= {DO_LIMIT_MGL} mg/L (measured {frame.doMgL} mg/L).",
        )

    open_rows = conn.execute(
        "SELECT id, code FROM alerts WHERE pond_id = ? AND cleared_at IS NULL",
        (frame.pondId,),
    ).fetchall()
    open_by_code = {row["code"]: row["id"] for row in open_rows}

    for code, alert_id in open_by_code.items():
        if code not in conditions:
            conn.execute(
                "UPDATE alerts SET cleared_at = ? WHERE id = ?",
                (now_iso, alert_id),
            )

    for code, (severity, detail) in conditions.items():
        if code in open_by_code:
            conn.execute(
                "UPDATE alerts SET severity = ?, detail = ? WHERE id = ?",
                (severity, detail, open_by_code[code]),
            )
        else:
            alert_id = f"{frame.pondId}-{code.lower()}-{secrets.token_hex(4)}"
            conn.execute(
                """
                INSERT INTO alerts (id, pond_id, code, severity, detail, opened_at, cleared_at, acknowledged_at)
                VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)
                """,
                (alert_id, frame.pondId, code, severity, detail, now_iso),
            )


def authenticate_session_optional(
    authorization: Optional[str],
    conn: sqlite3.Connection,
) -> Optional[sqlite3.Row]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    raw_token = authorization.split(" ", 1)[1].strip()
    if not raw_token:
        return None
    row = conn.execute(
        "SELECT * FROM sessions WHERE token_hash = ?",
        (hash_secret(raw_token),),
    ).fetchone()
    if not row:
        return None
    if parse_utc_iso(row["expires_at"]) < utc_now():
        return None
    return row


def is_local_request(request: Request) -> bool:
    host = request.client.host if request.client else ""
    return host in ("127.0.0.1", "::1", "localhost", "testclient")


def require_pond_read_access(
    pond_id: str,
    request: Request,
    authorization: Optional[str] = Header(default=None),
    conn: sqlite3.Connection = Depends(get_db),
) -> None:
    session = authenticate_session_optional(authorization, conn)
    if session:
        if session["pond_id"] != pond_id:
            raise HTTPException(status_code=403, detail="Pond access denied")
        return
    # Localhost development allows read-only pond access; LAN requires login session
    if is_local_request(request) and not os.environ.get("MATSYA_REQUIRE_READ_AUTH"):
        return
    raise HTTPException(status_code=401, detail="Login required")


def require_operator_access(
    pond_id: str,
    authorization: Optional[str] = Header(default=None),
    x_operator_token: Optional[str] = Header(default=None),
    conn: sqlite3.Connection = Depends(get_db),
) -> str:
    if x_operator_token and x_operator_token == SERVER_SECRETS["operator_password"]:
        return SERVER_SECRETS["operator_username"]

    session = authenticate_session_optional(authorization, conn)
    if not session:
        raise HTTPException(status_code=401, detail="Operator authentication required")
    if session["role"] != "operator" or session["pond_id"] != pond_id:
        raise HTTPException(status_code=403, detail="Operator role required")
    return str(session["username"])


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "time": iso_z(utc_now())}


class TtsRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2500)
    lang: str = Field(min_length=2, max_length=16)
    gender: VoiceGender = "female"
    speed: SpeedPreset = "normal"
    allowEspeakFallback: bool = False
    allowCache: bool = False
    clipKey: Optional[str] = None


@app.get("/api/v1/tts/capabilities")
def tts_capabilities() -> dict[str, Any]:
    return get_tts_capabilities()


@app.get("/api/v1/tts/azure-voices")
async def tts_azure_voices() -> dict[str, Any]:
    live = await fetch_live_azure_voice_list()
    caps = get_tts_capabilities()
    return {
        "azureConfigured": caps["azureConfigured"],
        "verifiedLiveCount": len(live) if live is not None else 0,
        "verifiedOnline": live is not None,
        "languages": {
            code: {
                **info,
                "femaleVerified": live is not None and info["femaleVoice"] in live,
                "maleVerified": live is not None and info["maleVoice"] in live,
            }
            for code, info in caps["languages"].items()
        },
    }


@app.post("/api/v1/tts")
async def tts_synthesize(body: TtsRequest) -> Response:
    try:
        result = await synthesize_speech(
            text=body.text,
            bcp47=body.lang,
            gender=body.gender,
            speed=body.speed,
            allow_espeak_fallback=body.allowEspeakFallback,
            allow_cache=body.allowCache,
            clip_key=body.clipKey,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except PermissionError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    return Response(
        content=result.audio_bytes,
        media_type=result.media_type,
        headers={
            "Cache-Control": "no-store",
            "X-TTS-Engine": result.engine,
            "X-TTS-Voice": result.voice,
            "X-TTS-Sample-Rate": str(result.sample_rate_hz),
            "X-TTS-Duration": str(result.duration_sec),
            "X-TTS-Cached": "true" if result.from_cache else "false",
        },
    )


@app.post("/api/v1/auth/login")
def login(body: LoginRequest, conn: sqlite3.Connection = Depends(get_db)) -> dict[str, Any]:
    role: Optional[str] = None
    if (
        body.username == SERVER_SECRETS["operator_username"]
        and body.password == SERVER_SECRETS["operator_password"]
    ):
        role = "operator"
    elif (
        body.username == SERVER_SECRETS["farmer_username"]
        and body.password == SERVER_SECRETS["farmer_pin"]
    ):
        role = "farmer"

    if not role:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    raw_token = secrets.token_urlsafe(24)
    expires_at = iso_z(utc_now() + timedelta(hours=12))
    conn.execute(
        """
        INSERT INTO sessions (token_hash, role, pond_id, username, expires_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (hash_secret(raw_token), role, body.pondId, body.username, expires_at),
    )
    conn.commit()
    return {
        "token": raw_token,
        "role": role,
        "pondId": body.pondId,
        "expiresAt": expires_at,
    }


@app.get("/api/usb/latest")
async def usb_latest() -> dict[str, Any]:
    """Server-side adapter polling bridge.py on http://127.0.0.1:8765/latest."""
    try:
        async with httpx.AsyncClient(timeout=1.5) as client:
            res = await client.get(USB_BRIDGE_URL)
            if res.status_code != 200:
                return {"data": {"tempC": None}, "age": None, "bridgeConnected": False}
            payload = res.json()
            raw_temp = payload.get("data", {}).get("tempC")
            raw_age = payload.get("age")
            valid_temp: Optional[float] = None
            if (
                raw_temp is not None
                and not isinstance(raw_temp, bool)
                and isinstance(raw_temp, (int, float))
                and math.isfinite(raw_temp)
                and 0.0 <= raw_temp <= 50.0
            ):
                valid_temp = float(raw_temp)
            valid_age = (
                int(raw_age)
                if isinstance(raw_age, (int, float))
                and not isinstance(raw_age, bool)
                and raw_age >= 0
                else None
            )
            return {
                "data": {"tempC": valid_temp},
                "age": valid_age,
                "bridgeConnected": True,
            }
    except Exception:
        return {"data": {"tempC": None}, "age": None, "bridgeConnected": False}


@app.post("/api/v1/frames")
async def ingest_frame(
    request: Request,
    authorization: Optional[str] = Header(default=None),
    conn: sqlite3.Connection = Depends(get_db),
) -> JSONResponse:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing device Bearer token")

    raw_token = authorization.split(" ", 1)[1].strip()
    dev_row = conn.execute(
        "SELECT * FROM devices WHERE token_hash = ?",
        (hash_secret(raw_token),),
    ).fetchone()
    if not dev_row:
        raise HTTPException(status_code=403, detail="Invalid device token")

    raw_body = await request.body()
    try:
        body_dict = json.loads(raw_body.decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=422, detail="Invalid JSON body")

    try:
        frame = TelemetryFrameIn.model_validate(body_dict)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    if frame.deviceId != dev_row["device_id"] or frame.pondId != dev_row["pond_id"]:
        raise HTTPException(
            status_code=409,
            detail="Device identity or pond binding conflict",
        )

    now = utc_now()
    now_iso = iso_z(now)
    measured_dt = parse_utc_iso(frame.measuredAt)

    # Clock tolerance check -> quarantine unsynchronized / future records
    if (measured_dt - now).total_seconds() > CLOCK_TOLERANCE_SEC:
        conn.execute(
            """
            INSERT INTO quarantined_frames (pond_id, device_id, reason, raw_json, received_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                frame.pondId,
                frame.deviceId,
                "future_timestamp_exceeds_tolerance",
                json.dumps(body_dict, sort_keys=True),
                now_iso,
            ),
        )
        conn.commit()
        raise HTTPException(
            status_code=422,
            detail="Future timestamp exceeds 10 s clock tolerance; frame quarantined",
        )

    canonical_json = json.dumps(body_dict, sort_keys=True, separators=(",", ":"))
    payload_digest = hash_secret(canonical_json)

    existing = conn.execute(
        "SELECT pond_id, payload_hash FROM frames WHERE device_id = ? AND boot_id = ? AND seq = ?",
        (frame.deviceId, frame.bootId, frame.seq),
    ).fetchone()

    if existing:
        if existing["payload_hash"] == payload_digest and existing["pond_id"] == frame.pondId:
            return JSONResponse(
                status_code=200,
                content={"status": "replay", "receivedAt": now_iso},
            )
        raise HTTPException(
            status_code=409,
            detail="Conflicting frame for existing (deviceId, bootId, seq)",
        )

    newest_row = conn.execute(
        "SELECT measured_at FROM frames WHERE pond_id = ? ORDER BY measured_at DESC LIMIT 1",
        (frame.pondId,),
    ).fetchone()
    is_newest = newest_row is None or measured_dt >= parse_utc_iso(newest_row["measured_at"])

    conn.execute(
        """
        INSERT INTO frames (
            pond_id, device_id, boot_id, seq, measured_at, received_at,
            payload_json, payload_hash, do_mg_l, do_quality, temp_c,
            forecast_30_mg_l, model_id, primary_request, primary_feedback,
            backup_request, backup_feedback, current_a, load_level,
            energy_kwh, energy_source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            frame.pondId,
            frame.deviceId,
            frame.bootId,
            frame.seq,
            iso_z(measured_dt),
            now_iso,
            canonical_json,
            payload_digest,
            frame.doMgL,
            frame.doQuality,
            frame.tempC,
            frame.forecast30MgL,
            frame.modelId,
            None if frame.primary.request is None else int(frame.primary.request),
            frame.primary.feedback,
            None if frame.backup.request is None else int(frame.backup.request),
            frame.backup.feedback,
            frame.currentA,
            frame.load,
            frame.energyKWh,
            frame.energySource,
        ),
    )

    if is_newest:
        sync_alerts_for_frame(conn, frame, now_iso)

    conn.commit()
    return JSONResponse(
        status_code=201,
        content={"status": "accepted", "receivedAt": now_iso, "isNewest": is_newest},
    )


def merge_manual_checks(
    conn: sqlite3.Connection,
    pond_id: str,
    frame_dict: dict[str, Any],
) -> dict[str, Any]:
    for check_type in ("ph", "tdsMgL"):
        row = conn.execute(
            """
            SELECT value, measured_at, instrument_id
            FROM manual_checks
            WHERE pond_id = ? AND check_type = ?
            ORDER BY measured_at DESC, id DESC
            LIMIT 1
            """,
            (pond_id, check_type),
        ).fetchone()
        if row:
            existing = frame_dict.get(check_type)
            if not existing or parse_utc_iso(row["measured_at"]) >= parse_utc_iso(existing["measuredAt"]):
                frame_dict[check_type] = {
                    "value": row["value"],
                    "measuredAt": row["measured_at"],
                    "instrumentId": row["instrument_id"],
                }
    return frame_dict


@app.get("/api/v1/ponds/{pond_id}/latest")
def get_latest_pond_frame(
    pond_id: str,
    _: None = Depends(require_pond_read_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> Response:
    row = conn.execute(
        """
        SELECT * FROM frames
        WHERE pond_id = ?
        ORDER BY measured_at DESC, id DESC
        LIMIT 1
        """,
        (pond_id,),
    ).fetchone()

    if not row:
        return Response(status_code=204)

    now = utc_now()
    received_dt = parse_utc_iso(row["received_at"])
    age_sec = max(0, int((now - received_dt).total_seconds()))
    freshness = "offline" if age_sec > 60 else "stale" if age_sec > 15 else "fresh"

    frame_dict = json.loads(row["payload_json"])
    frame_dict = merge_manual_checks(conn, pond_id, frame_dict)

    alerts = [
        dict(a)
        for a in conn.execute(
            "SELECT id, code, severity, detail, opened_at AS openedAt, cleared_at AS clearedAt, acknowledged_at AS acknowledgedAt FROM alerts WHERE pond_id = ? AND cleared_at IS NULL ORDER BY opened_at DESC",
            (pond_id,),
        ).fetchall()
    ]

    return JSONResponse(
        content={
            "frame": frame_dict,
            "receivedAt": row["received_at"],
            "serverTime": iso_z(now),
            "ageSec": age_sec,
            "freshness": freshness,
            "alerts": alerts,
        }
    )


def compute_history_stats(
    rows: list[sqlite3.Row],
    window_start: datetime,
    window_end: datetime,
) -> dict[str, Any]:
    """Compute Contract.md time-below-5 (splitting day boundaries, gap<=15s) and 24h runtime."""
    below5_sec = 0.0
    covered_sec = 0.0
    primary_only_sec = 0.0
    backup_only_sec = 0.0
    both_sec = 0.0
    off_sec = 0.0
    unknown_sec = 0.0

    parsed = [(parse_utc_iso(r["measured_at"]), r) for r in rows]
    for i in range(len(parsed) - 1):
        t0, r0 = parsed[i]
        t1, _ = parsed[i + 1]
        gap = (t1 - t0).total_seconds()
        if gap <= 0 or gap > MAX_GAP_SEC:
            continue

        covered_sec += gap

        # Strictly below 5.0 mg/L contributes time; split across local midnight boundaries
        if r0["do_quality"] == "valid" and r0["do_mg_l"] is not None and r0["do_mg_l"] < DO_LIMIT_MGL:
            cur = t0
            while cur < t1:
                local_cur = cur.astimezone(IST)
                next_midnight_ist = (local_cur + timedelta(days=1)).replace(
                    hour=0, minute=0, second=0, microsecond=0
                )
                seg_end = min(t1, next_midnight_ist.astimezone(timezone.utc))
                below5_sec += (seg_end - cur).total_seconds()
                cur = seg_end

        p_fb = r0["primary_feedback"]
        b_fb = r0["backup_feedback"]
        p_on = p_fb == "running"
        b_on = b_fb == "running"
        if p_fb == "unknown" or b_fb == "unknown":
            unknown_sec += gap
        elif p_on and b_on:
            both_sec += gap
        elif p_on:
            primary_only_sec += gap
        elif b_on:
            backup_only_sec += gap
        else:
            off_sec += gap

    total_window_sec = max(1.0, (window_end - window_start).total_seconds())
    uncovered_sec = max(0.0, total_window_sec - covered_sec)
    unknown_total_sec = unknown_sec + uncovered_sec

    return {
        "timeBelow5Minutes": round(below5_sec / 60.0, 2),
        "measuredCoverageMinutes": round(covered_sec / 60.0, 2),
        "unknownMinutes": round(uncovered_sec / 60.0, 2),
        "runtime": {
            "primaryOnlyH": round(primary_only_sec / 3600.0, 2),
            "backupOnlyH": round(backup_only_sec / 3600.0, 2),
            "simultaneousH": round(both_sec / 3600.0, 2),
            "offH": round(off_sec / 3600.0, 2),
            "unknownH": round(unknown_total_sec / 3600.0, 2),
            "windowH": round(total_window_sec / 3600.0, 1),
        },
    }


@app.get("/api/v1/ponds/{pond_id}/history")
def get_pond_history(
    pond_id: str,
    hours: int = Query(default=6),
    _: None = Depends(require_pond_read_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    if hours not in (1, 6, 24):
        raise HTTPException(status_code=422, detail="hours must be 1, 6, or 24")

    now = utc_now()
    window_start = now - timedelta(hours=hours)
    rows = conn.execute(
        """
        SELECT * FROM frames
        WHERE pond_id = ? AND measured_at >= ?
        ORDER BY measured_at ASC, id ASC
        """,
        (pond_id, iso_z(window_start)),
    ).fetchall()

    points = []
    gaps = []
    prev_dt: Optional[datetime] = None

    for r in rows:
        dt = parse_utc_iso(r["measured_at"])
        if prev_dt is not None and (dt - prev_dt).total_seconds() > MAX_GAP_SEC:
            gaps.append({"from": iso_z(prev_dt), "to": r["measured_at"]})
            # Insert an explicit null point so the SVG trend leaves missing samples as gaps
            points.append(
                {
                    "timeLabel": prev_dt.astimezone(IST).strftime("%H:%M"),
                    "measuredAt": iso_z(prev_dt + timedelta(seconds=1)),
                    "doMgL": None,
                    "tempC": None,
                }
            )
        prev_dt = dt
        ist_dt = dt.astimezone(IST)
        points.append(
            {
                "timeLabel": ist_dt.strftime("%H:%M"),
                "measuredAt": r["measured_at"],
                "doMgL": r["do_mg_l"] if r["do_quality"] == "valid" else None,
                "tempC": r["temp_c"],
            }
        )

    # 24h runtime calculation
    rows_24h = conn.execute(
        """
        SELECT * FROM frames
        WHERE pond_id = ? AND measured_at >= ?
        ORDER BY measured_at ASC, id ASC
        """,
        (pond_id, iso_z(now - timedelta(hours=24))),
    ).fetchall()
    stats_24h = compute_history_stats(rows_24h, now - timedelta(hours=24), now)
    stats_window = compute_history_stats(rows, window_start, now)

    # Last 7 days energy provenance (missing days stay null, never 0)
    energy_days = []
    today_ist = now.astimezone(IST).date()
    for offset in range(6, -1, -1):
        d = today_ist - timedelta(days=offset)
        day_start_utc = iso_z(datetime(d.year, d.month, d.day, 0, 0, 0, tzinfo=IST))
        day_end_utc = iso_z(datetime(d.year, d.month, d.day, 23, 59, 59, tzinfo=IST))
        e_row = conn.execute(
            """
            SELECT energy_kwh, energy_source
            FROM frames
            WHERE pond_id = ? AND measured_at BETWEEN ? AND ? AND energy_kwh IS NOT NULL
            ORDER BY measured_at DESC LIMIT 1
            """,
            (pond_id, day_start_utc, day_end_utc),
        ).fetchone()
        energy_days.append(
            {
                "dayLabel": str(d.day),
                "dateIso": d.isoformat(),
                "kWh": e_row["energy_kwh"] if e_row else None,
                "source": e_row["energy_source"] if e_row else None,
                "isPartialToday": offset == 0,
            }
        )

    events = [
        dict(a)
        for a in conn.execute(
            """
            SELECT id, code, severity, detail, opened_at AS openedAt, cleared_at AS clearedAt, acknowledged_at AS acknowledgedAt
            FROM alerts WHERE pond_id = ? AND opened_at >= ?
            ORDER BY opened_at ASC
            """,
            (pond_id, iso_z(window_start)),
        ).fetchall()
    ]

    return {
        "pondId": pond_id,
        "hours": hours,
        "points": points,
        "gaps": gaps,
        "events": events,
        "timeBelow5Minutes": stats_window["timeBelow5Minutes"],
        "measuredCoverageMinutes": stats_window["measuredCoverageMinutes"],
        "unknownMinutes": stats_window["unknownMinutes"],
        "runtime": stats_24h["runtime"],
        "energyDays": energy_days,
    }


@app.get("/api/v1/ponds/{pond_id}/history.csv")
def export_history_csv(
    pond_id: str,
    hours: int = Query(default=24),
    _: None = Depends(require_pond_read_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> PlainTextResponse:
    if hours not in (1, 6, 24):
        raise HTTPException(status_code=422, detail="hours must be 1, 6, or 24")

    window_start = iso_z(utc_now() - timedelta(hours=hours))
    rows = conn.execute(
        """
        SELECT measured_at, received_at, device_id, boot_id, seq, do_mg_l, do_quality,
               temp_c, forecast_30_mg_l, model_id, primary_feedback, backup_feedback,
               current_a, load_level, energy_kwh, energy_source
        FROM frames
        WHERE pond_id = ? AND measured_at >= ?
        ORDER BY measured_at ASC, id ASC
        """,
        (pond_id, window_start),
    ).fetchall()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "measuredAt",
            "receivedAt",
            "deviceId",
            "bootId",
            "seq",
            "doMgL",
            "doQuality",
            "tempC",
            "forecast30MgL",
            "modelId",
            "primaryFeedback",
            "backupFeedback",
            "currentA",
            "load",
            "energyKWh",
            "energySource",
        ]
    )
    for r in rows:
        writer.writerow(list(r))

    return PlainTextResponse(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{pond_id}-history.csv"'},
    )


@app.post("/api/v1/ponds/{pond_id}/checks", status_code=201)
def submit_manual_check(
    pond_id: str,
    body: ManualCheckIn,
    operator_id: str = Depends(require_operator_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    now = utc_now()
    measured_dt = parse_utc_iso(body.measuredAt)
    if (measured_dt - now).total_seconds() > CLOCK_TOLERANCE_SEC:
        raise HTTPException(status_code=422, detail="Manual check timestamp is in the future")

    created_at = iso_z(now)
    cursor = conn.execute(
        """
        INSERT INTO manual_checks (pond_id, check_type, value, measured_at, instrument_id, operator_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            pond_id,
            body.type,
            body.value,
            iso_z(measured_dt),
            body.instrumentId,
            operator_id,
            created_at,
        ),
    )
    conn.commit()
    return {
        "id": cursor.lastrowid,
        "pondId": pond_id,
        "type": body.type,
        "value": body.value,
        "measuredAt": iso_z(measured_dt),
        "instrumentId": body.instrumentId,
        "operatorId": operator_id,
        "createdAt": created_at,
    }


@app.get("/api/v1/ponds/{pond_id}/alerts")
def list_alerts(
    pond_id: str,
    _: None = Depends(require_pond_read_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    rows = conn.execute(
        """
        SELECT id, code, severity, detail, opened_at AS openedAt,
               cleared_at AS clearedAt, acknowledged_at AS acknowledgedAt
        FROM alerts
        WHERE pond_id = ?
        ORDER BY opened_at DESC
        """,
        (pond_id,),
    ).fetchall()
    return {"alerts": [dict(r) for r in rows]}


@app.post("/api/v1/ponds/{pond_id}/alerts/{alert_id}/acknowledge")
def acknowledge_alert(
    pond_id: str,
    alert_id: str,
    _: None = Depends(require_pond_read_access),
    conn: sqlite3.Connection = Depends(get_db),
) -> dict[str, Any]:
    row = conn.execute(
        "SELECT id, cleared_at, acknowledged_at FROM alerts WHERE id = ? AND pond_id = ?",
        (alert_id, pond_id),
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Alert not found")

    ack_time = row["acknowledged_at"] or iso_z(utc_now())
    conn.execute(
        "UPDATE alerts SET acknowledged_at = ? WHERE id = ?",
        (ack_time, alert_id),
    )
    conn.commit()
    return {"id": alert_id, "acknowledgedAt": ack_time, "clearedAt": row["cleared_at"]}


# Serve built React frontend when available
DIST_DIR = Path(__file__).resolve().parent.parent / "app" / "dist"
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="frontend")
