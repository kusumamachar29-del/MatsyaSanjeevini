# Telemetry contract | Proposed v1

## Supplied bench interface
Serial 115200, one JSON object per line with exactly one key tempC, a finite number from 0 to 50 or null. The bridge rejects other keys. GET /latest returns {"data":{"tempC":27.25},"age":2}. Age is integer seconds since local receipt. No packet gives null age. More than 15 seconds means unavailable. This local endpoint is separate from v1.

## Full build
ESP32 → private HTTP ingestion service → SQLite → browser. Same-origin browser reads, five-second polling. The ESP32 continues local decisions when transport fails. Keep USB as a separate adapter. Do not publish control topics or use a public broker.

| Route | Required behavior |
|---|---|
| POST /api/v1/frames | Authenticated device sends one frame matching fixtures.json. Bind device to pond. Return 201 for accepted, 200 for identical replay, 409 for conflicting identity, 422 for bad data, 401 or 403 for access failure. Reject demo frames on live route. |
| GET /api/v1/ponds/{id}/latest | Return newest valid frame plus receivedAt, serverTime, ageSec and active alerts. Return 204 for no data. |
| GET /api/v1/ponds/{id}/history?hours=6 | Return measured points, forecast issue and target times, gaps and events in ascending time. Allow 1, 6 or 24 hours. |
| POST /api/v1/ponds/{id}/checks | Operator only. Submit ph or tdsMgL, measuredAt, instrument ID and value. Append corrections without rewriting history. |
| GET /api/v1/ponds/{id}/alerts | Include openedAt, clearedAt, reason code, severity and optional acknowledgedAt. Acknowledgement never clears a condition. |

## Field semantics
- Schema version 1. Unique key (deviceId, bootId, seq). Sequence is a nonnegative integer increasing per boot. Use UTC ISO 8601 and display Asia/Kolkata. Reject invalid/future timestamps beyond 10 s clock tolerance. Quarantine unsynchronised records until time is known. Historical replay cannot replace newer data. Use both receipt and sample age.
- Source demo, usb or device. Only device accepted over live ingestion. Demo fixtures use a virtual clock starting at measuredAt. Do not relabel fixtures as real data. Every unsupported numeric channel is null. Validate types, finite numbers and calibrated instrument ranges. ph 0–14. Oxygen, current, TDS and energy cannot be negative. Zero is a value.
- doMgL and tempC share measuredAt in one simultaneous sample. doQuality is valid, missing, uncalibrated or fault. Nonvalid requires null oxygen and forecast. To support asynchronous probes extend each field with its own timestamp first. Device cadence five seconds. Stale after more than 15 seconds, offline after 60. Invalidate even when no event arrives. Keep the last value only in dated history.
- forecast30MgL is the 30-minute estimate issued at measuredAt, with modelId required. Hide if inputs invalid, model absent or forecast expired. For 15 minutes introduce an explicit horizon. Distinguish predicted risk from measured low oxygen. Never invent a prediction from one measurement.
- primary and backup objects hold request (boolean or null) and feedback (running, off, tripped, unknown, absent). No proof of operation from a command. currentA is primary RMS, load is normal, monitor, critical or null. Classify only after valid startup and baseline checks. A latched trip is a separate event.
- ph and tdsMgL are null or objects with value and measuredAt. Show age even if device packets are fresh. Use manual timestamps independently. energyKWh is today's cumulative energy since midnight local, with energySource metered, estimated or null. Only show a number with known provenance.
- Preserve every issue, including simultaneous low oxygen and motor trip. Prioritise immediate checks, then unavailable data, then forecast and monitor warnings. Never display all clear on missing critical data. Keep unresolved alarms visible when offline. No firmware command from the web.
- Compute time below 5 by summing intervals whose previous valid DO was strictly below 5 and gap ≤15 s. Split intervals at day boundaries. Show measured coverage and unknown minutes. Exactly 5 triggers the example start but contributes no time strictly below 5. Do not interpret missing data as recovery.
- Store device secrets outside code. Use TLS for network access, per-device credentials, scoped user sessions, server-side authorisation and rate limits. Keep localhost default. No anonymous LAN writes. Store telemetry separately from demo data. Cache only static assets and explicitly dated historical snapshots. Keep logs free of secrets.
