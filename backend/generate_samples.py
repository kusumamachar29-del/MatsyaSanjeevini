"""Generate sample 24 kHz Azure Neural TTS comparison audio for Kannada, Hindi, and English.

Usage (after setting AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in .env):
    D:\PondStudio\backend\.venv\Scripts\python.exe backend\generate_samples.py
"""
from __future__ import annotations

import asyncio
from pathlib import Path

from tts import get_azure_config, synthesize_azure_neural

SAMPLES_DIR = Path(__file__).resolve().parent / "samples"

SAMPLES = [
    (
        "kn-IN-SapnaNeural-summary.wav",
        "kn-IN",
        "female",
        "ನಮಸ್ಕಾರ ರೈತ ಬಾಂಧವರೇ. ಕೆರೆಯ ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಉತ್ತಮವಾಗಿದೆ. ಈಗ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ 6.2 ಮಿಲಿಗ್ರಾಂ ಆಮ್ಲಜನಕವಿದೆ. ಮುಖ್ಯ ಏರೇಟರ್ ನಿಂತಿದೆ. ನೀರಿನ ತಾಪಮಾನ 27.4 ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಇದೆ.",
    ),
    (
        "kn-IN-GaganNeural-low-do.wav",
        "kn-IN",
        "male",
        "ಎಚ್ಚರಿಕೆ! ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಕಡಿಮೆಯಾಗಿದೆ, ಕೇವಲ 4.7 ಮಿಲಿಗ್ರಾಂ ಇದೆ. ಮೀನುಗಳಿಗೆ ತೊಂದರೆಯಾಗಬಹುದು, ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ.",
    ),
    (
        "hi-IN-SwaraNeural-summary.wav",
        "hi-IN",
        "female",
        "तालाब में ऑक्सीजन अच्छी स्थिति में है। अभी पानी में 6.2 मिलीग्राम प्रति लीटर ऑक्सीजन है। मुख्य एरेटर बंद है। पानी का तापमान 27.4 डिग्री सेल्सियस है।",
    ),
    (
        "en-IN-NeerjaNeural-summary.wav",
        "en-IN",
        "female",
        "Pond oxygen is healthy at 6.2 milligrams per litre, safely above the 5.0 limit. The main aerator is off. Water temperature is 27.4 degrees Celsius.",
    ),
]


async def main() -> None:
    key, region, _ = get_azure_config()
    if not key or not region:
        print("AZURE_SPEECH_KEY and AZURE_SPEECH_REGION are not set in .env.")
        print("Copy .env.example to .env, add your Azure Speech key & region, and re-run.")
        return

    SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
    for filename, lang, gender, text in SAMPLES:
        res = await synthesize_azure_neural(
            text=text,
            bcp47=lang,
            gender=gender,  # type: ignore[arg-type]
            speed="normal",
            allow_cache=False,
        )
        out = SAMPLES_DIR / filename
        out.write_bytes(res.audio_bytes)
        print(
            f"Saved {out.name} ({res.voice}, {res.sample_rate_hz} Hz, {res.duration_sec}s, {len(res.audio_bytes)} bytes)"
        )


if __name__ == "__main__":
    asyncio.run(main())
