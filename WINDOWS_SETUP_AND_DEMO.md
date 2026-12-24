# MatsyaSanjeevini — Beginner-Friendly Windows Setup & 2-Minute Demo Script

## Quick Launch (Windows PowerShell)

Open PowerShell in `D:\PondStudio` and run:

```powershell
.\start_matsya.ps1
```

Then open **http://127.0.0.1:8000** in Microsoft Edge or Google Chrome.

---

## Manual Step-by-Step Commands

### Option A: Single-Server Mode (Recommended — Frontend + Backend + SQLite + USB Adapter + Offline TTS)
```powershell
# One-time offline regional TTS setup (supports Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Odia, English)
winget install --id eSpeak-NG.eSpeak-NG -e

cd D:\PondStudio\app
npm install
npm run build

cd D:\PondStudio\backend
D:\PondStudio\backend\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Open **http://127.0.0.1:8000**

### Option B: Frontend Developer Mode (Hot Reload)
Terminal 1 (Backend):
```powershell
cd D:\PondStudio\backend
D:\PondStudio\backend\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Terminal 2 (Vite Dev Server):
```powershell
cd D:\PondStudio\app
npm run dev
```
Open **http://127.0.0.1:5173**

### Option C: Connect Real Temperature Sensor over USB (`bridge.py`)
1. Flash `TemperatureBench\TemperatureBench.ino` to your classic ESP32 DevKit using Arduino IDE (`OneWire` + `DallasTemperature`, DS18B20 on GPIO 4 with 4.7 kΩ pull-up to 3V3). Close Arduino Serial Monitor.
2. Find your COM port and start the USB bridge:
```powershell
cd D:\PondStudio
python -m pip install pyserial
python -m serial.tools.list_ports
python bridge.py COM5
```
*(Replace `COM5` with your actual COM port.)*
3. In the dashboard top-right dropdown, choose **USB bench** (or open `http://127.0.0.1:8000/?usb`).

### COM Port Troubleshooting
- **No COM port appears**: Use a USB **data** cable (not charge-only) and check Windows **Device Manager → Ports (COM & LPT)**.
- **Access denied**: Close Arduino Serial Monitor or any other terminal using the same COM port.
- **`null` temperature**: Disconnect USB power, check DS18B20 pinout and the 4.7 kΩ pull-up resistor between DQ (GPIO 4) and 3V3, then reconnect and restart `bridge.py`.

---

## 2-Minute Demonstration Script (English + ಕನ್ನಡ)

1. **Opening & Language Independence (0:00–0:25)**:
   - Let the 4.6-second `Welcome.mp4` pond video play or click **Skip**.
   - Keep **Screen** on `English` and switch **Voice** to `ಕನ್ನಡ`. Tap the speaker icon beside `ಕನ್ನಡ` to preview its native name.
   - Tap the Dissolved Oxygen gauge (`6.2 mg/L`) to hear the Kannada reading.
   - *Explain*: "Screen language and spoken voice language are independent so a student can demonstrate in English while a farmer hears Kannada."

2. **Low Oxygen & Fault Scenarios (0:25–1:10)**:
   - Switch scenario to **Low oxygen (`4.7 mg/L`)** and tap **Listen to summary**. Point out the inclusive `5.0 mg/L` limit and that decimals are spoken digit-by-digit (`4 point 7`) so `4.7` is never confused with `47`.
   - Switch to **Probe lost** (`doQuality: fault` → oxygen & forecast stay `Unavailable` rather than `0`).
   - Switch to **Motor trip**: open **Alerts** in the left rail to show concurrent alerts (`PRIMARY_TRIPPED` + `BACKUP_UNCONFIRMED`). Explain: "A requested backup is never shown as running without confirmation feedback."
   - Switch to **Predictive warning** (Case 5): DO is `5.4 mg/L` (above `5.0`), but the 30-minute regression estimate is `4.8 mg/L`, raising a predictive warning only.

3. **Real Hardware USB Bench (1:10–2:00)**:
   - Switch to **USB bench** (`/?usb`). Point out that **only water temperature** is live (`bridge.py` → FastAPI `/api/usb/latest` → React), while Oxygen, pH, TDS, and motor channels remain **Unavailable** (no synthetic values).
   - Warm the sealed DS18B20 probe tip in warm water, compare with a reference thermometer, then unplug/stop `bridge.py` to demonstrate the `>15 s` stale connection warning.
   - Conclude by clarifying which parts are **measured** (DS18B20 water temp over USB; reference-calibrated DO when added) versus **simulated/estimated** (Demo scenarios 1–5, demo energy estimates, and example regression forecast).
