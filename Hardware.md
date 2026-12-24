# From Wokwi to a physical bench

## 1 • Start with water temperature
Gather a classic ESP32 DevKit with USB data cable, a sealed three-wire DS18B20 probe rated for immersion, one 4.7 kΩ resistor, jumpers, breadboard, a cup of clean water and a reference thermometer. Use a dry bench, keep all electronics and wire joints away from water, and disconnect USB before changing wiring. Check the actual probe pinout. Cable colours vary.

| Probe connection | Classic ESP32 DevKit |
|---|---|
| VDD | 3V3 |
| GND | GND |
| DQ data | GPIO 4 |
| 4.7 kΩ pull-up | Between DQ and 3V3 |

Use normal three-wire power. Confirm your board exposes GPIO 4 for this use. Only immerse the sealed probe tip.

1. In Arduino IDE install the ESP32 board package by Espressif Systems and libraries OneWire and DallasTemperature. Open TemperatureBench/TemperatureBench.ino. Select the matching board and COM port, then upload.
2. Open Serial Monitor at 115200 baud. Expect a line like {"tempC":26.75} about every three seconds. The bench filter accepts 0 to 50 °C. A disconnected probe should give null. Close Serial Monitor before opening the bridge.
3. Open the extracted MatsyaKit folder in VS Code. Choose Terminal → New Terminal. In PowerShell run these lines one at a time.

~~~powershell
py -m pip install pyserial
py -m serial.tools.list_ports
py bridge.py COM5
~~~

Replace COM5 with your actual port. If your Python launcher is python, replace py with python in all three commands. Do not install the unrelated package named serial.

4. Leave the terminal running. Open http://127.0.0.1:8765/?usb on the same laptop. Check for USB bench. The page without ?usb is the demo. The oxygen card should remain unavailable. Tap temperature to hear the value.
5. Compare room-temperature and slightly warmer water after both probes settle. Record clock time, reference, displayed reading, difference and response time. Repeat three times. Check against the instrument specifications before interpreting results. Stop the bridge with Ctrl+C and check the stale warning.
6. If no COM port appears, try a data cable and inspect Windows Device Manager. If access is denied, close competing serial windows. If temperature is missing, check the pinout and pull-up with power disconnected. Reopen the bridge after unplugging the board.

## 2 • Add oxygen only after the temperature path works
A possible lab sensor is the DFRobot SEN0237-A dissolved oxygen kit with its own conditioning board. Verify the exact revision and maintenance requirements with your lab. A bare probe must use its proper interface. Ask your lab supervisor to handle any electrolyte or membrane preparation. A calibrated handheld DO meter is a useful comparison instrument.

- Obtain the actual module supply, output range and interface specifications. Have your supervisor verify voltage compatibility and ADC input range before connecting. For an analogue output, use a verified compatible ADC path, such as an appropriate ADC1 input on a classic ESP32, with calibrated voltage conversion. Do not copy Arduino Uno voltage constants.
- Follow that probe's calibration procedure, record temperature and calibration points, apply the manufacturer's temperature compensation, and compare paired readings against the handheld meter. Store date, probe ID, reference, error and operator. Reject disconnected or uncalibrated values. Do not estimate mg/L from raw counts alone.
- Upgrade the temperature-only sketch and strict bridge together using Contract.md. Test a known sample, failed probe and recovery. Until you have a calibrated sensor, keep oxygen in Demo or log a dated handheld result. Never mix generated DO into the device stream.

## 3 • Show aeration decisions without switching a mains motor
On a classic DevKit, optional GPIO 18 and 19 can each drive a separate indicator LED through a 330 Ω series resistor to its anode, with cathode to GND. Label them primary request and backup request. A disconnected or missing backup stays unavailable. Use a separate labelled test mode to replay falling oxygen, a trip and a missing probe. No fish are needed.

For a visible bubble demonstration use a standalone commercially enclosed low-voltage aquarium air pump operated as supplied, kept separate from the ESP32. An LED represents a request. Confirm actual operation independently. Do not claim that a small DC pump validates induction motor current signatures.

## 4 • Motor and field extension
Have the college electrical lab or a qualified electrician handle any AC motor, isolated current transducer, protected starter, overload protection, earthing, residual-current protection, water-resistant enclosure and manual override. Keep mains entirely off the student breadboard. No direct GPIO motor drive. For the dashboard use recorded waveforms first. For a future induction-motor test, record healthy baseline after startup, sample with suitable bandwidth and anti-alias filtering, then validate RMS, spectral features and load labels on separate real runs. A slow water sensor ADC may be unsuitable for waveform capture. Current alone cannot establish real kWh or prove oxygen transfer.

## 5 • Phone trial
The supplied bridge is laptop-only. Use the authenticated LAN build in prompt 4 for a phone on the same trusted network. Test disconnects, clock drift and power loss before field work. A dashboard cannot supply backup power or guarantee message delivery.

## References
- https://www.analog.com/media/en/technical-documentation/data-sheets/DS18B20.pdf
- https://wiki.dfrobot.com/sen0237-a/docs/20891
- https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc_calibration.html
