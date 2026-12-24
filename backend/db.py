from __future__ import annotations

import hashlib
import os
import secrets
import sqlite3
from pathlib import Path
from typing import Optional

DEFAULT_DB_PATH = Path(__file__).resolve().parent / "matsya.db"
SECRETS_PATH = Path(__file__).resolve().parent / ".secrets.json"


def hash_secret(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def ensure_server_secrets() -> dict:
    """Load or generate server-side device/operator/farmer secrets outside browser bundles."""
    import json

    env_device = os.environ.get("MATSYA_DEVICE_TOKEN")
    env_operator = os.environ.get("MATSYA_OPERATOR_PASSWORD")
    env_farmer = os.environ.get("MATSYA_FARMER_PIN")

    if SECRETS_PATH.exists():
        data = json.loads(SECRETS_PATH.read_text(encoding="utf-8"))
    else:
        data = {
            "device_id": "esp32-01",
            "pond_id": "pond-01",
            "device_token": env_device or f"dev-{secrets.token_urlsafe(18)}",
            "operator_username": "operator",
            "operator_password": env_operator or secrets.token_urlsafe(12),
            "farmer_username": "farmer",
            "farmer_pin": env_farmer or "4210",
        }
        SECRETS_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")

    if env_device:
        data["device_token"] = env_device
    if env_operator:
        data["operator_password"] = env_operator
    if env_farmer:
        data["farmer_pin"] = env_farmer
    return data


def get_connection(db_path: Optional[Path] = None) -> sqlite3.Connection:
    path = db_path or Path(os.environ.get("MATSYA_DB_PATH", str(DEFAULT_DB_PATH)))
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db(conn: sqlite3.Connection, server_secrets: Optional[dict] = None) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS devices (
            device_id TEXT PRIMARY KEY,
            pond_id TEXT NOT NULL,
            token_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS frames (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pond_id TEXT NOT NULL,
            device_id TEXT NOT NULL,
            boot_id TEXT NOT NULL,
            seq INTEGER NOT NULL,
            measured_at TEXT NOT NULL,
            received_at TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            payload_hash TEXT NOT NULL,
            do_mg_l REAL,
            do_quality TEXT NOT NULL,
            temp_c REAL,
            forecast_30_mg_l REAL,
            model_id TEXT,
            primary_request INTEGER,
            primary_feedback TEXT NOT NULL,
            backup_request INTEGER,
            backup_feedback TEXT NOT NULL,
            current_a REAL,
            load_level TEXT,
            energy_kwh REAL,
            energy_source TEXT,
            UNIQUE(device_id, boot_id, seq)
        );

        CREATE INDEX IF NOT EXISTS idx_frames_pond_measured
            ON frames(pond_id, measured_at DESC);

        CREATE TABLE IF NOT EXISTS quarantined_frames (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pond_id TEXT,
            device_id TEXT,
            reason TEXT NOT NULL,
            raw_json TEXT NOT NULL,
            received_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS manual_checks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pond_id TEXT NOT NULL,
            check_type TEXT NOT NULL,
            value REAL NOT NULL,
            measured_at TEXT NOT NULL,
            instrument_id TEXT NOT NULL,
            operator_id TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_manual_pond_type_measured
            ON manual_checks(pond_id, check_type, measured_at DESC);

        CREATE TABLE IF NOT EXISTS alerts (
            id TEXT PRIMARY KEY,
            pond_id TEXT NOT NULL,
            code TEXT NOT NULL,
            severity TEXT NOT NULL,
            detail TEXT NOT NULL,
            opened_at TEXT NOT NULL,
            cleared_at TEXT,
            acknowledged_at TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_alerts_pond_opened
            ON alerts(pond_id, opened_at DESC);

        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            role TEXT NOT NULL,
            pond_id TEXT NOT NULL,
            username TEXT NOT NULL,
            expires_at TEXT NOT NULL
        );
        """
    )

    if server_secrets:
        from datetime import datetime, timezone

        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        conn.execute(
            """
            INSERT INTO devices (device_id, pond_id, token_hash, created_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(device_id) DO UPDATE SET
                pond_id = excluded.pond_id,
                token_hash = excluded.token_hash
            """,
            (
                server_secrets["device_id"],
                server_secrets["pond_id"],
                hash_secret(server_secrets["device_token"]),
                now_iso,
            ),
        )
    conn.commit()
