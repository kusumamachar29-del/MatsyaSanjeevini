# Acceptance checklist
For each row capture build, device, language, expected result, actual result and pass or fail. Use simulated events and a fish-free bench.

| Test | Expected result |
|---|---|
| First load, skipped film, failed film, reduced motion | No blocked dashboard. Immediate access to warnings. |
| Demo cases 1–4 | 6.2 typical, 4.7 low, unknown DO, then trip with backup requested and unconfirmed. Demo is visible and spoken. |
| Case 5 in full build | 5.4 measured and 4.8 forecast in 30 minutes. Predictive warning only. Backup is absent. |
| 0, 5.0, 5.01, 6.0, 6.1 | Zero is not missing. Start includes 5.0. Recovery requires above 6.0 and all controller conditions. No independent browser switching. |
| Fault plus low oxygen | Both alarms remain visible. No statement that a request succeeded. |
| Manual checks | 08:30 IST reading at 10:00 IST is 90 minutes old. A newer packet cannot renew it. |
| End stream at 16 and 61 seconds | Full build shows stale then offline, stops speaking old readings and keeps unresolved alerts. Reconnect with a fresh frame. |
| Wrong pond, duplicate, late frame, reboot and future timestamp | Reject or archive appropriately without overwriting current state. |
| Energy missing and one hour telemetry gap | Show unavailable and coverage gap, never zero consumption or guaranteed healthy water. |
| Voice tests | Each tile and summary in each language. Check 4.7, 0, 27.4, null, pH, units, dates, interrupt, stop, changed language and persistent settings. |
| No voice, no network and phone restart | No incorrect language. Verify offline clips on the actual device before claiming offline speech. |
| USB | Null, -127 and 85 never show as actual water readings. No synthetic DO in USB mode. |
| Layout | Test 360, 390, 768 and 1440 px, zoom, keyboard and screen reader. Confirm language scripts render correctly. |
| Security | Farmer cannot write logs or control motors. Credentials absent from browser bundles. Demo rejected on real ingestion. |

## Two-minute demonstration
Play welcome, choose Kannada voice, hear oxygen, switch to low oxygen and hear summary. Show missing probe and motor trip. Explain why a backup request is unconfirmed. Open the USB page and show a real temperature change against a reference thermometer. Identify which parts remain simulated.
