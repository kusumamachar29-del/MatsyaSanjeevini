from __future__ import annotations

import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BACKEND_DIR))


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_matsya.db"
    monkeypatch.setenv("MATSYA_DB_PATH", str(db_file))
    monkeypatch.setenv("MATSYA_DEVICE_TOKEN", "test-device-token")
    monkeypatch.setenv("MATSYA_OPERATOR_PASSWORD", "test-op-pass")
    monkeypatch.setenv("MATSYA_FARMER_PIN", "1234")

    import db
    import app as app_mod

    app_mod.SERVER_SECRETS = {
        "device_id": "esp32-01",
        "pond_id": "pond-01",
        "device_token": "test-device-token",
        "operator_username": "operator",
        "operator_password": "test-op-pass",
        "farmer_username": "farmer",
        "farmer_pin": "1234",
    }
    conn = db.get_connection(db_file)
    db.init_db(conn, app_mod.SERVER_SECRETS)
    conn.close()

    with TestClient(app_mod.app) as c:
        yield c


def make_frame(
    *,
    seq: int = 1,
    boot_id: str = "boot-1",
    measured_at: str | None = None,
    source: str = "device",
    pond_id: str = "pond-01",
    device_id: str = "esp32-01",
    do_mg_l: float | None = 6.2,
    do_quality: str = "valid",
    forecast_30_mg_l: float | None = 5.8,
    model_id: str | None = "model-v1",
    primary_feedback: str = "off",
    backup_request: bool | None = False,
    backup_feedback: str = "off",
    load: str | None = None,
    current_a: float | None = 0.0,
) -> dict:
    if measured_at is None:
        measured_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "version": 1,
        "source": source,
        "pondId": pond_id,
        "deviceId": device_id,
        "bootId": boot_id,
        "seq": seq,
        "measuredAt": measured_at,
        "doMgL": do_mg_l,
        "doQuality": do_quality,
        "tempC": 27.4,
        "forecast30MgL": forecast_30_mg_l,
        "modelId": model_id,
        "primary": {"request": False, "feedback": primary_feedback},
        "backup": {"request": backup_request, "feedback": backup_feedback},
        "currentA": current_a,
        "load": load,
        "ph": None,
        "tdsMgL": None,
        "energyKWh": 1.2,
        "energySource": "estimated",
    }


def test_empty_pond_returns_204(client: TestClient) -> None:
    res = client.get("/api/v1/ponds/pond-01/latest")
    assert res.status_code == 204


def test_auth_and_demo_rejection(client: TestClient) -> None:
    frame = make_frame()
    assert client.post("/api/v1/frames", json=frame).status_code == 401
    assert (
        client.post(
            "/api/v1/frames",
            json=frame,
            headers={"Authorization": "Bearer wrong-token"},
        ).status_code
        == 403
    )

    # Demo frame must be rejected on live route
    demo_frame = make_frame(source="demo")
    assert (
        client.post(
            "/api/v1/frames",
            json=demo_frame,
            headers={"Authorization": "Bearer test-device-token"},
        ).status_code
        == 422
    )

    # Wrong pond conflict
    wrong_pond = make_frame(pond_id="pond-99")
    assert (
        client.post(
            "/api/v1/frames",
            json=wrong_pond,
            headers={"Authorization": "Bearer test-device-token"},
        ).status_code
        == 409
    )


def test_dedup_replay_conflict_and_future_quarantine(client: TestClient) -> None:
    headers = {"Authorization": "Bearer test-device-token"}
    ts = (datetime.now(timezone.utc) - timedelta(seconds=2)).strftime("%Y-%m-%dT%H:%M:%SZ")
    frame = make_frame(seq=1, boot_id="b1", measured_at=ts)

    assert client.post("/api/v1/frames", json=frame, headers=headers).status_code == 201
    # Identical replay returns 200
    assert client.post("/api/v1/frames", json=frame, headers=headers).status_code == 200

    # Conflicting payload for same (deviceId, bootId, seq) returns 409
    conflict = make_frame(seq=1, boot_id="b1", measured_at=ts, do_mg_l=4.1)
    assert client.post("/api/v1/frames", json=conflict, headers=headers).status_code == 409

    # Reboot with new bootId and seq=0 succeeds
    reboot_frame = make_frame(seq=0, boot_id="b2", measured_at=ts)
    assert client.post("/api/v1/frames", json=reboot_frame, headers=headers).status_code == 201

    # Future timestamp >10s is rejected & quarantined
    future_ts = (datetime.now(timezone.utc) + timedelta(seconds=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    future_frame = make_frame(seq=2, boot_id="b2", measured_at=future_ts)
    assert client.post("/api/v1/frames", json=future_frame, headers=headers).status_code == 422


def test_nonvalid_do_and_historical_replay(client: TestClient) -> None:
    headers = {"Authorization": "Bearer test-device-token"}
    bad = make_frame(seq=1, do_quality="fault", do_mg_l=5.1, forecast_30_mg_l=None, model_id=None)
    assert client.post("/api/v1/frames", json=bad, headers=headers).status_code == 422

    now = datetime.now(timezone.utc)
    newer_ts = (now - timedelta(seconds=5)).strftime("%Y-%m-%dT%H:%M:%SZ")
    older_ts = (now - timedelta(seconds=60)).strftime("%Y-%m-%dT%H:%M:%SZ")

    newer = make_frame(seq=10, measured_at=newer_ts, do_mg_l=6.4)
    assert client.post("/api/v1/frames", json=newer, headers=headers).status_code == 201

    older_replay = make_frame(seq=9, measured_at=older_ts, do_mg_l=4.2)
    res = client.post("/api/v1/frames", json=older_replay, headers=headers)
    assert res.status_code == 201
    assert res.json()["isNewest"] is False

    latest = client.get("/api/v1/ponds/pond-01/latest").json()
    assert latest["frame"]["doMgL"] == 6.4


def test_concurrent_alerts_ack_and_time_below_5(client: TestClient) -> None:
    headers = {"Authorization": "Bearer test-device-token"}
    now = datetime.now(timezone.utc)

    # t0: DO=4.8, t1 (+10s): DO=5.0 -> 10s strictly below 5 (from t0)
    # t2 (+20s): DO=6.1 -> 0s strictly below 5 (since t1 was exactly 5.0)
    t0 = (now - timedelta(seconds=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    t1 = (now - timedelta(seconds=20)).strftime("%Y-%m-%dT%H:%M:%SZ")
    t2 = (now - timedelta(seconds=10)).strftime("%Y-%m-%dT%H:%M:%SZ")

    assert (
        client.post(
            "/api/v1/frames",
            json=make_frame(seq=1, measured_at=t0, do_mg_l=4.8, forecast_30_mg_l=4.5),
            headers=headers,
        ).status_code
        == 201
    )
    assert (
        client.post(
            "/api/v1/frames",
            json=make_frame(seq=2, measured_at=t1, do_mg_l=5.0, forecast_30_mg_l=4.9),
            headers=headers,
        ).status_code
        == 201
    )
    assert (
        client.post(
            "/api/v1/frames",
            json=make_frame(
                seq=3,
                measured_at=t2,
                do_mg_l=4.7,
                forecast_30_mg_l=4.2,
                primary_feedback="tripped",
                backup_request=True,
                backup_feedback="unknown",
                load="critical",
            ),
            headers=headers,
        ).status_code
        == 201
    )

    alerts_res = client.get("/api/v1/ponds/pond-01/alerts").json()["alerts"]
    active_codes = {a["code"] for a in alerts_res if a["clearedAt"] is None}
    assert {"LOW_DO", "PRIMARY_TRIPPED", "BACKUP_UNCONFIRMED"}.issubset(active_codes)

    # Acknowledge alert must NOT clear it
    first_id = alerts_res[0]["id"]
    ack = client.post(f"/api/v1/ponds/pond-01/alerts/{first_id}/acknowledge").json()
    assert ack["acknowledgedAt"] is not None
    assert ack["clearedAt"] is None

    hist = client.get("/api/v1/ponds/pond-01/history?hours=1").json()
    assert hist["timeBelow5Minutes"] == pytest.approx(10.0 / 60.0, abs=0.05)

    csv_res = client.get("/api/v1/ponds/pond-01/history.csv?hours=1")
    assert csv_res.status_code == 200
    assert "doMgL" in csv_res.text


def test_manual_checks_rbac_and_persistence(client: TestClient) -> None:
    farmer_login = client.post(
        "/api/v1/auth/login",
        json={"username": "farmer", "password": "1234", "pondId": "pond-01"},
    ).json()
    op_login = client.post(
        "/api/v1/auth/login",
        json={"username": "operator", "password": "test-op-pass", "pondId": "pond-01"},
    ).json()

    check_payload = {
        "type": "ph",
        "value": 7.4,
        "measuredAt": (datetime.now(timezone.utc) - timedelta(minutes=90)).strftime(
            "%Y-%m-%dT%H:%M:%SZ"
        ),
        "instrumentId": "meter-01",
    }

    # Farmer cannot submit manual checks
    assert (
        client.post(
            "/api/v1/ponds/pond-01/checks",
            json=check_payload,
            headers={"Authorization": f"Bearer {farmer_login['token']}"},
        ).status_code
        == 403
    )

    # Operator succeeds
    assert (
        client.post(
            "/api/v1/ponds/pond-01/checks",
            json=check_payload,
            headers={"Authorization": f"Bearer {op_login['token']}"},
        ).status_code
        == 201
    )

    # Invalid pH > 14 rejected
    bad_ph = dict(check_payload, value=16.5)
    assert (
        client.post(
            "/api/v1/ponds/pond-01/checks",
            json=bad_ph,
            headers={"Authorization": f"Bearer {op_login['token']}"},
        ).status_code
        == 422
    )


def test_usb_adapter_filters_invalid_temps(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    import app as app_mod

    class FakeResp:
        def __init__(self, status_code: int, payload: dict):
            self.status_code = status_code
            self._payload = payload

        def json(self):
            return self._payload

    class FakeClient:
        def __init__(self, payload):
            self.payload = payload

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url):
            return FakeResp(200, self.payload)

    # Valid temperature
    monkeypatch.setattr(app_mod.httpx, "AsyncClient", lambda timeout=1.5: FakeClient({"data": {"tempC": 27.25}, "age": 2}))
    res = client.get("/api/usb/latest").json()
    assert res["data"]["tempC"] == 27.25
    assert res["age"] == 2

    # Out-of-range DS18B20 error codes (-127 or 85) must never pass as valid water readings
    monkeypatch.setattr(app_mod.httpx, "AsyncClient", lambda timeout=1.5: FakeClient({"data": {"tempC": -127}, "age": 1}))
    assert client.get("/api/usb/latest").json()["data"]["tempC"] is None

    monkeypatch.setattr(app_mod.httpx, "AsyncClient", lambda timeout=1.5: FakeClient({"data": {"tempC": 85}, "age": 1}))
    assert client.get("/api/usb/latest").json()["data"]["tempC"] is None
