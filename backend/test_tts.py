from __future__ import annotations

import io
import math
import struct
import sys
import wave
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BACKEND_DIR))

import app as app_mod  # noqa: E402
import tts as tts_mod  # noqa: E402

client = TestClient(app_mod.app)


def make_sine_wav(sample_rate: int = 24000, duration_s: float = 0.4) -> bytes:
    n_samples = int(sample_rate * duration_s)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sample_rate)
        frames = bytearray()
        for i in range(n_samples):
            val = int(12000 * math.sin(2 * math.pi * 440.0 * i / sample_rate))
            frames.extend(struct.pack("<h", val))
        w.writeframes(bytes(frames))
    return buf.getvalue()


def test_capabilities_honest_when_azure_unconfigured(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MATSYA_SKIP_DOTENV", "1")
    monkeypatch.delenv("AZURE_SPEECH_KEY", raising=False)
    monkeypatch.delenv("AZURE_SPEECH_REGION", raising=False)

    res = client.get("/api/v1/tts/capabilities")
    assert res.status_code == 200
    body = res.json()
    assert body["defaultEngine"] == "azure-neural"
    assert body["azureConfigured"] is False
    assert body["languages"]["kn-IN"]["femaleVoice"] == "kn-IN-SapnaNeural"
    assert body["languages"]["kn-IN"]["maleVoice"] == "kn-IN-GaganNeural"
    assert body["languages"]["hi-IN"]["femaleVoice"] == "hi-IN-SwaraNeural"
    assert body["languages"]["en-IN"]["femaleVoice"] == "en-IN-NeerjaNeural"
    assert body["languages"]["kn-IN"]["azureConfigured"] is False


def test_unconfigured_azure_never_falls_back_to_espeak_by_default(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("MATSYA_SKIP_DOTENV", "1")
    monkeypatch.delenv("AZURE_SPEECH_KEY", raising=False)
    monkeypatch.delenv("AZURE_SPEECH_REGION", raising=False)

    res = client.post(
        "/api/v1/tts",
        json={
            "text": "ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ 6.2 ಮಿಲಿಗ್ರಾಂ ಇದೆ.",
            "lang": "kn-IN",
            "gender": "female",
            "speed": "normal",
        },
    )
    assert res.status_code == 503
    assert "AZURE_SPEECH_KEY" in res.json()["detail"]


def test_ssml_style_rate_and_sentence_pauses() -> None:
    ssml = tts_mod.build_ssml(
        text="Pond oxygen is healthy at 6.2 milligrams per litre. No action is needed.",
        bcp47="en-IN",
        voice_name="en-IN-NeerjaNeural",
        speed="normal",
        pause_ms=380,
    )
    assert 'xml:lang="en-IN"' in ssml
    assert 'name="en-IN-NeerjaNeural"' in ssml
    assert 'rate="-5%"' in ssml
    assert 'pitch="default"' in ssml
    assert '<break time="380ms"/>' in ssml
    # Ensure no per-word breaks
    assert ssml.count("<break") == 1


@pytest.mark.parametrize(
    "lang,gender,expected_voice,text",
    [
        ("kn-IN", "female", "kn-IN-SapnaNeural", "ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ 6.2 ಮಿಲಿಗ್ರಾಂ ಇದೆ. ಸುರಕ್ಷಿತವಾಗಿದೆ."),
        ("kn-IN", "male", "kn-IN-GaganNeural", "ಎಚ್ಚರಿಕೆ! ಆಮ್ಲಜನಕ ಕಡಿಮೆಯಾಗಿದೆ. ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ."),
        ("hi-IN", "female", "hi-IN-SwaraNeural", "तालाब में ऑक्सीजन 6.2 मिलीग्राम प्रति लीटर है।"),
        ("en-IN", "female", "en-IN-NeerjaNeural", "Pond oxygen is healthy at 6.2 milligrams per litre."),
    ],
)
def test_azure_neural_synthesis_24khz_and_cache(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    lang: str,
    gender: str,
    expected_voice: str,
    text: str,
) -> None:
    monkeypatch.setenv("MATSYA_SKIP_DOTENV", "1")
    monkeypatch.setenv("AZURE_SPEECH_KEY", "dummy-key")
    monkeypatch.setenv("AZURE_SPEECH_REGION", "centralindia")
    monkeypatch.setenv("AZURE_TTS_OUTPUT_FORMAT", "riff-24khz-16bit-mono-pcm")
    monkeypatch.setattr(tts_mod, "TTS_CACHE_DIR", tmp_path / "tts_cache")

    captured: list[dict] = []
    wav_24k = make_sine_wav(24000, 0.4)

    class FakeResp:
        status_code = 200
        content = wav_24k
        text = ""

    class FakeClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, headers=None, content=None):
            captured.append({"url": url, "headers": headers, "ssml": content.decode("utf-8")})
            return FakeResp()

    monkeypatch.setattr(tts_mod.httpx, "AsyncClient", lambda timeout=12.0: FakeClient())

    # First call (static preview with allowCache=True) hits Azure endpoint
    res1 = client.post(
        "/api/v1/tts",
        json={
            "text": text,
            "lang": lang,
            "gender": gender,
            "speed": "normal",
            "allowCache": True,
        },
    )
    assert res1.status_code == 200
    assert res1.headers["x-tts-engine"] == "azure-neural"
    assert res1.headers["x-tts-voice"] == expected_voice
    assert res1.headers["x-tts-sample-rate"] == "24000"
    assert res1.headers["x-tts-cached"] == "false"
    assert expected_voice in captured[0]["ssml"]
    assert "centralindia.tts.speech.microsoft.com" in captured[0]["url"]

    # Second call with allowCache=True uses local disk cache without network call
    res2 = client.post(
        "/api/v1/tts",
        json={
            "text": text,
            "lang": lang,
            "gender": gender,
            "speed": "normal",
            "allowCache": True,
        },
    )
    assert res2.status_code == 200
    assert res2.headers["x-tts-cached"] == "true"
    assert len(captured) == 1

    # Dynamic sensor readings (allowCache=False) never serve stale cached audio
    res3 = client.post(
        "/api/v1/tts",
        json={
            "text": text,
            "lang": lang,
            "gender": gender,
            "speed": "normal",
            "allowCache": False,
        },
    )
    assert res3.status_code == 200
    assert res3.headers["x-tts-cached"] == "false"
    assert len(captured) == 2


def test_emergency_espeak_fallback_only_when_explicitly_enabled(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("MATSYA_SKIP_DOTENV", "1")
    monkeypatch.delenv("AZURE_SPEECH_KEY", raising=False)
    monkeypatch.delenv("AZURE_SPEECH_REGION", raising=False)

    res = client.post(
        "/api/v1/tts",
        json={
            "text": "ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ 6.2 ಮಿಲಿಗ್ರಾಂ ಇದೆ.",
            "lang": "kn-IN",
            "gender": "female",
            "speed": "normal",
            "allowEspeakFallback": True,
        },
    )
    assert res.status_code == 200
    assert res.headers["x-tts-engine"] == "espeak-emergency"
