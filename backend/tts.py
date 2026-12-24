from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
import struct
import subprocess
import tempfile
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Literal, Optional

import httpx
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent
AUDIO_PUBLIC_DIR = ROOT_DIR / "app" / "public" / "audio"
TTS_CACHE_DIR = BACKEND_DIR / "tts_cache"

# Load server-side .env if present (never exposed to frontend)
load_dotenv(ROOT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env")

VoiceGender = Literal["female", "male"]
SpeedPreset = Literal["slow", "normal", "fast"]
TtsMode = Literal["azure", "offline_clip", "espeak_emergency"]

SPEED_TO_SSML_RATE: dict[SpeedPreset, str] = {
    "slow": "-18%",
    "normal": "-5%",
    "fast": "+10%",
}

SPEED_TO_ESPEAK_WPM: dict[SpeedPreset, int] = {
    "slow": 130,
    "normal": 158,
    "fast": 190,
}

# Verified against Microsoft Learn Azure AI Speech Language & Voice Support documentation
AZURE_NEURAL_VOICES: dict[str, dict[str, Any]] = {
    "en-IN": {
        "name": "English (India)",
        "nativeName": "English",
        "female": "en-IN-NeerjaNeural",
        "male": "en-IN-PrabhatNeural",
        "espeak": "en",
    },
    "kn-IN": {
        "name": "Kannada",
        "nativeName": "ಕನ್ನಡ",
        "female": "kn-IN-SapnaNeural",
        "male": "kn-IN-GaganNeural",
        "espeak": "kn",
    },
    "hi-IN": {
        "name": "Hindi",
        "nativeName": "हिन्दी",
        "female": "hi-IN-SwaraNeural",
        "male": "hi-IN-MadhurNeural",
        "espeak": "hi",
    },
    "te-IN": {
        "name": "Telugu",
        "nativeName": "తెలుగు",
        "female": "te-IN-ShrutiNeural",
        "male": "te-IN-MohanNeural",
        "espeak": "te",
    },
    "ta-IN": {
        "name": "Tamil",
        "nativeName": "தமிழ்",
        "female": "ta-IN-PallaviNeural",
        "male": "ta-IN-ValluvarNeural",
        "espeak": "ta",
    },
    "ml-IN": {
        "name": "Malayalam",
        "nativeName": "മലയാളം",
        "female": "ml-IN-SobhanaNeural",
        "male": "ml-IN-MidhunNeural",
        "espeak": "ml",
    },
    "mr-IN": {
        "name": "Marathi",
        "nativeName": "मराठी",
        "female": "mr-IN-AarohiNeural",
        "male": "mr-IN-ManoharNeural",
        "espeak": "mr",
    },
    "bn-IN": {
        "name": "Bengali",
        "nativeName": "বাংলা",
        "female": "bn-IN-TanishaaNeural",
        "male": "bn-IN-BashkarNeural",
        "espeak": "bn",
    },
    "gu-IN": {
        "name": "Gujarati",
        "nativeName": "ગુજરાતી",
        "female": "gu-IN-DhwaniNeural",
        "male": "gu-IN-NiranjanNeural",
        "espeak": "gu",
    },
    "or-IN": {
        "name": "Odia",
        "nativeName": "ଓଡ଼ିଆ",
        "female": "or-IN-SubhasiniNeural",
        "male": "or-IN-SukantNeural",
        "espeak": "or",
    },
}


@dataclass
class TtsSynthesisResult:
    audio_bytes: bytes
    media_type: str
    engine: str
    voice: str
    sample_rate_hz: int
    duration_sec: float
    from_cache: bool = False


def get_azure_config() -> tuple[Optional[str], Optional[str], str]:
    # Reload .env with override=True so key updates via configure_azure_key.ps1 take effect cleanly
    if os.environ.get("MATSYA_SKIP_DOTENV") != "1":
        if (ROOT_DIR / ".env").exists():
            load_dotenv(ROOT_DIR / ".env", override=True)
        elif (BACKEND_DIR / ".env").exists():
            load_dotenv(BACKEND_DIR / ".env", override=True)

    key = os.environ.get("AZURE_SPEECH_KEY", "").strip() or None
    region = os.environ.get("AZURE_SPEECH_REGION", "").strip() or None
    fmt = (
        os.environ.get("AZURE_TTS_OUTPUT_FORMAT", "riff-24khz-16bit-mono-pcm").strip()
        or "riff-24khz-16bit-mono-pcm"
    )
    return key, region, fmt


def is_cache_enabled() -> bool:
    return os.environ.get("MATSYA_TTS_CACHE_ENABLED", "true").strip().lower() != "false"


def find_espeak_binary() -> Optional[str]:
    env_path = os.environ.get("MATSYA_ESPEAK_PATH")
    if env_path and Path(env_path).exists():
        return env_path
    for cand in [
        shutil.which("espeak-ng"),
        r"C:\Program Files\eSpeak NG\espeak-ng.exe",
        r"C:\Program Files (x86)\eSpeak NG\espeak-ng.exe",
        shutil.which("espeak"),
    ]:
        if cand and Path(cand).exists():
            return str(cand)
    return None


def list_espeak_voices(exe_path: str) -> set[str]:
    try:
        proc = subprocess.run(
            [exe_path, "--voices"],
            capture_output=True,
            timeout=5,
            check=False,
        )
        if proc.returncode != 0:
            return set()
        text = proc.stdout.decode("utf-8", errors="replace")
        codes: set[str] = set()
        for line in text.splitlines()[1:]:
            parts = line.split()
            if len(parts) >= 2:
                col = parts[1].lower()
                codes.add(col)
                codes.add(col.split("-")[0])
        return codes
    except Exception:
        return set()


def inspect_offline_clips(bcp47: str) -> dict[str, Path]:
    lang_dir = AUDIO_PUBLIC_DIR / bcp47
    manifest_path = lang_dir / "manifest.json"
    found: dict[str, Path] = {}
    if not manifest_path.exists():
        return found
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        clips = data.get("clips", {})
        if not isinstance(clips, dict):
            return found
        for key, rel in clips.items():
            if not isinstance(rel, str):
                continue
            candidate = AUDIO_PUBLIC_DIR / rel
            if candidate.exists() and candidate.is_file() and candidate.stat().st_size > 100:
                found[key] = candidate
    except Exception:
        return {}
    return found


def build_ssml(
    text: str,
    bcp47: str,
    voice_name: str,
    speed: SpeedPreset = "normal",
    pause_ms: int = 380,
) -> str:
    """
    Build natural conversational Azure SSML:
    - Rate: -5% default (normal), -18% slow, +10% fast
    - Pitch: default
    - Natural 380 ms pause between sentences (300-500 ms range), none between words
    """
    clean = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", " ", text).strip()
    if not clean:
        raise ValueError("Speech text cannot be empty")

    # Split into complete sentences on ., !, ?, or Indic danda (।)
    sentences = [
        s.strip()
        for s in re.split(r"(?<=[.!?।])\s+", clean)
        if s.strip()
    ]
    if not sentences:
        sentences = [clean]

    rate_str = SPEED_TO_SSML_RATE.get(speed, "-5%")
    pause_clamped = max(300, min(500, int(pause_ms)))
    break_tag = f'<break time="{pause_clamped}ms"/>'
    body = break_tag.join(html.escape(s) for s in sentences)

    return (
        f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{html.escape(bcp47)}">'
        f'<voice name="{html.escape(voice_name)}">'
        f'<prosody rate="{rate_str}" pitch="default">{body}</prosody>'
        f"</voice>"
        f"</speak>"
    )


def _verify_wav_audio(wav_bytes: bytes) -> tuple[int, float]:
    import io

    with wave.open(io.BytesIO(wav_bytes), "rb") as w:
        n_frames = w.getnframes()
        sample_rate = w.getframerate()
        sample_width = w.getsampwidth()
        if n_frames == 0 or sample_rate <= 0:
            raise ValueError("WAV audio has zero frames")
        raw = w.readframes(n_frames)
        if sample_width == 2:
            samples = struct.unpack("<" + "h" * (len(raw) // 2), raw)
            peak = max((abs(s) for s in samples), default=0)
            if peak < 10:
                raise ValueError("WAV audio is silent")
        return sample_rate, round(n_frames / sample_rate, 3)


def _cache_paths(cache_key: str, ext: str) -> Path:
    TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    return TTS_CACHE_DIR / f"{cache_key}.{ext}"


async def synthesize_azure_neural(
    text: str,
    bcp47: str,
    gender: VoiceGender = "female",
    speed: SpeedPreset = "normal",
    allow_cache: bool = False,
) -> TtsSynthesisResult:
    key, region, output_format = get_azure_config()
    if not key or not region:
        raise PermissionError(
            "Azure Speech credentials (AZURE_SPEECH_KEY and AZURE_SPEECH_REGION) are not configured on the server."
        )

    meta = AZURE_NEURAL_VOICES.get(bcp47)
    if not meta:
        raise ValueError(f"Unsupported language '{bcp47}'")

    voice_name = meta[gender]
    ssml = build_ssml(text=text, bcp47=bcp47, voice_name=voice_name, speed=speed)
    is_wav = "pcm" in output_format or "riff" in output_format
    ext = "wav" if is_wav else "mp3"
    media_type = "audio/wav" if is_wav else "audio/mpeg"

    cache_key = hashlib.sha256(
        f"{voice_name}|{output_format}|{ssml}".encode("utf-8")
    ).hexdigest()
    cache_file = _cache_paths(cache_key, ext)

    if allow_cache and is_cache_enabled() and cache_file.exists():
        cached_bytes = cache_file.read_bytes()
        sr, dur = _verify_wav_audio(cached_bytes) if is_wav else (24000, 0.0)
        return TtsSynthesisResult(
            audio_bytes=cached_bytes,
            media_type=media_type,
            engine="azure-neural",
            voice=voice_name,
            sample_rate_hz=sr,
            duration_sec=dur,
            from_cache=True,
        )

    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    headers = {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": output_format,
        "User-Agent": "MatsyaSanjeevini/2.0",
    }

    async with httpx.AsyncClient(timeout=12.0) as client:
        res = await client.post(url, headers=headers, content=ssml.encode("utf-8"))
        if res.status_code == 401 or res.status_code == 403:
            raise PermissionError("Azure Speech rejected the API key or region.")
        if res.status_code != 200:
            raise RuntimeError(
                f"Azure TTS synthesis failed (HTTP {res.status_code}): {res.text[:200]}"
            )
        audio_bytes = res.content

    if not audio_bytes or len(audio_bytes) < 100:
        raise RuntimeError("Azure TTS returned empty audio")

    sr, dur = _verify_wav_audio(audio_bytes) if is_wav else (24000, 0.0)
    if is_wav and sr < 24000:
        raise RuntimeError(f"Azure output sample rate {sr} Hz below 24 kHz requirement")

    if allow_cache and is_cache_enabled():
        cache_file.write_bytes(audio_bytes)

    return TtsSynthesisResult(
        audio_bytes=audio_bytes,
        media_type=media_type,
        engine="azure-neural",
        voice=voice_name,
        sample_rate_hz=sr,
        duration_sec=dur,
        from_cache=False,
    )


def load_offline_clip(bcp47: str, clip_key: str) -> Optional[TtsSynthesisResult]:
    clips = inspect_offline_clips(bcp47)
    path = clips.get(clip_key)
    if not path:
        return None
    ext = path.suffix.lower()
    mime = "audio/wav" if ext == ".wav" else "audio/ogg" if ext == ".ogg" else "audio/mpeg"
    data = path.read_bytes()
    sr, dur = _verify_wav_audio(data) if ext == ".wav" else (24000, 0.0)
    return TtsSynthesisResult(
        audio_bytes=data,
        media_type=mime,
        engine="offline-clip",
        voice=path.name,
        sample_rate_hz=sr,
        duration_sec=dur,
        from_cache=True,
    )


def synthesize_espeak_emergency(
    text: str,
    bcp47: str,
    speed: SpeedPreset = "normal",
) -> TtsSynthesisResult:
    exe = find_espeak_binary()
    if not exe:
        raise RuntimeError("Emergency fallback eSpeak NG is not installed on the server.")
    meta = AZURE_NEURAL_VOICES.get(bcp47)
    if not meta:
        raise ValueError(f"Unsupported language '{bcp47}'")
    voice_code = meta["espeak"]
    installed = list_espeak_voices(exe)
    if voice_code.lower() not in installed:
        raise RuntimeError(f"eSpeak NG voice '{voice_code}' is unavailable.")

    clean_text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", " ", text).strip()
    if not clean_text:
        raise ValueError("Speech text cannot be empty")

    wpm = SPEED_TO_ESPEAK_WPM.get(speed, 158)
    fd, tmp_wav = tempfile.mkstemp(suffix=".wav", prefix="matsya_emg_")
    os.close(fd)
    try:
        proc = subprocess.run(
            [exe, "-v", voice_code, "-s", str(wpm), "-a", "175", "-w", tmp_wav, "--stdin"],
            input=clean_text.encode("utf-8"),
            capture_output=True,
            timeout=15,
            check=False,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"eSpeak NG exited with code {proc.returncode}")
        wav_bytes = Path(tmp_wav).read_bytes()
        sr, dur = _verify_wav_audio(wav_bytes)
        return TtsSynthesisResult(
            audio_bytes=wav_bytes,
            media_type="audio/wav",
            engine="espeak-emergency",
            voice=voice_code,
            sample_rate_hz=sr,
            duration_sec=dur,
            from_cache=False,
        )
    finally:
        try:
            os.remove(tmp_wav)
        except OSError:
            pass


async def fetch_live_azure_voice_list() -> Optional[set[str]]:
    key, region, _ = get_azure_config()
    if not key or not region:
        return None
    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/voices/list"
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            res = await client.get(url, headers={"Ocp-Apim-Subscription-Key": key})
            if res.status_code != 200:
                return None
            items = res.json()
            return {
                str(item.get("ShortName"))
                for item in items
                if isinstance(item, dict) and item.get("ShortName")
            }
    except Exception:
        return None


def get_tts_capabilities() -> dict[str, Any]:
    key, region, fmt = get_azure_config()
    azure_configured = bool(key and region)
    exe = find_espeak_binary()
    espeak_voices = list_espeak_voices(exe) if exe else set()

    languages: dict[str, Any] = {}
    for bcp47, meta in AZURE_NEURAL_VOICES.items():
        clips = inspect_offline_clips(bcp47)
        espeak_code = meta["espeak"]
        languages[bcp47] = {
            "name": meta["name"],
            "nativeName": meta["nativeName"],
            "azureConfigured": azure_configured,
            "femaleVoice": meta["female"],
            "maleVoice": meta["male"],
            "offlineClipsCount": len(clips),
            "offlineClipKeys": sorted(clips.keys()),
            "espeakFallbackAvailable": bool(exe and espeak_code.lower() in espeak_voices),
        }

    return {
        "defaultEngine": "azure-neural",
        "azureConfigured": azure_configured,
        "azureRegion": region,
        "outputFormat": fmt,
        "cacheEnabled": is_cache_enabled(),
        "espeakFallbackInstalled": exe is not None,
        "languages": languages,
    }


async def synthesize_speech(
    text: str,
    bcp47: str,
    gender: VoiceGender = "female",
    speed: SpeedPreset = "normal",
    allow_espeak_fallback: bool = False,
    allow_cache: bool = False,
    clip_key: Optional[str] = None,
) -> TtsSynthesisResult:
    if bcp47 not in AZURE_NEURAL_VOICES:
        raise ValueError(f"Unsupported language '{bcp47}'")

    # 1. Default primary engine: Microsoft Azure Neural TTS
    key, region, _ = get_azure_config()
    if key and region:
        try:
            return await synthesize_azure_neural(
                text=text,
                bcp47=bcp47,
                gender=gender,
                speed=speed,
                allow_cache=allow_cache,
            )
        except Exception as azure_err:
            # 2. Offline prerecorded human voice alert if available
            if clip_key:
                clip = load_offline_clip(bcp47, clip_key)
                if clip:
                    return clip
            # 3. Optional emergency eSpeak NG fallback (disabled by default)
            if allow_espeak_fallback:
                return synthesize_espeak_emergency(text=text, bcp47=bcp47, speed=speed)
            raise azure_err

    # Azure credentials not configured: try prerecorded human clips first
    if clip_key:
        clip = load_offline_clip(bcp47, clip_key)
        if clip:
            return clip

    # Only use eSpeak NG if explicitly enabled as emergency fallback
    if allow_espeak_fallback:
        return synthesize_espeak_emergency(text=text, bcp47=bcp47, speed=speed)

    raise PermissionError(
        "Azure Speech API credentials (AZURE_SPEECH_KEY and AZURE_SPEECH_REGION) are not configured on the server."
    )
