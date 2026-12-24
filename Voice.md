# Voice and accessibility specification

## How a farmer uses it
Offer large native-name language controls at the top. On first use show a speaker beside each language that plays its name when tapped, even before the user chooses it. Offer the screen language as the initial voice. Allow independent changes such as an English screen with Kannada narration. Remember both preferences locally. Do not ask for microphone access.

The supplied starter has English (en-IN), ಕನ್ನಡ (kn-IN) and हिन्दी (hi-IN). Extend in reviewed packs for తెలుగు (te-IN), தமிழ் (ta-IN), മലയാളം (ml-IN), मराठी (mr-IN), বাংলা (bn-IN), ଓଡ଼ିଆ (or-IN) and ગુજરાતી (gu-IN). Show only complete packs. Treat screen text, spoken text and actual audio availability as three different checks.

## What to say
Generate sentences from a single validated snapshot using translated templates. Use the same severity and values as the screen. Avoid language-model guesses. Lead with demo or stale status when relevant. Give the urgent instruction before other numbers. Keep the default briefing short, then offer Hear all readings. Repeat fetches the latest data.

| Tap | Draft speech for a low oxygen demo |
|---|---|
| Oxygen | Demo. Oxygen is low. The water has 4.7 milligrams of dissolved oxygen per litre. Check aeration now. |
| Summary | Demo. Oxygen is low at 4.7 milligrams per litre. Check aeration now. The main aerator is running. Water temperature is 27.4 degrees Celsius. |
| ಕನ್ನಡ | ಮಾದರಿ ಮಾಹಿತಿ. ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಕಡಿಮೆ ಇದೆ. ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ನಾಲ್ಕು ದಶಮಾಂಶ ಏಳು ಮಿಲಿಗ್ರಾಂ ಇದೆ. ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ. ಮುಖ್ಯ ಏರೇಟರ್ ಚಾಲನೆಯಲ್ಲಿದೆ. ನೀರಿನ ತಾಪಮಾನ ಇಪ್ಪತ್ತೇಳು ದಶಮಾಂಶ ನಾಲ್ಕು ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್. |
| हिन्दी | नमूना डेटा। पानी में ऑक्सीजन कम है। यह चार दशमलव सात मिलीग्राम प्रति लीटर है। अभी एरेटर जाँचें। मुख्य एरेटर चल रहा है। पानी का तापमान सत्ताईस दशमलव चार डिग्री सेल्सियस है। |

## Per-reading rules
- DO explains oxygen dissolved in water. Say low only when a valid measured value meets the configured rule. Forecast speech says estimate and time horizon, even if the number is the same.
- Temperature says water temperature and degrees Celsius. pH is unitless. TDS uses the actual meter unit. Read the date and time of manual samples. Old checks cannot be described as current.
- Aerator speech differentiates requested, confirmed running, stopped, tripped, uninstalled and unknown. Current says amperes. Load is a classification. Energy says measured or estimated and its time window.
- Missing, uncalibrated or stale data must be announced explicitly. Never pronounce null as zero. If a dangerous change arrives during playback, cancel the obsolete message and surface a fresh alert. Do not queue taps.
- Use whole-number words and pronounce each decimal digit separately. Keep precision consistent with the screen. Speak mg/L as local words. Listen for confusion between 4.7 and 47. Use native speaker review before field release.

## Playback pipeline for the full build
1. Load supported local voices via speechSynthesis.getVoices on startup and voiceschanged. Match exact BCP 47 tag, then the same language. Explicitly set utterance.lang and voice. Never default to another language. Provide Test voice, Stop, Repeat and speed controls. Handle blocked playback, delayed loading and timeout. Display the transcript.
2. For offline use prefer localService voices or reviewed bundled audio. Record a native speaker with permission in a quiet room. Store language name, status, action, digits, decimal, units and number words as short clips. Map semantic keys to filenames under audio/kn-IN/manifest.json, preload on user gesture and play without overlap. Review complete sentences for grammar. Include full recorded critical warnings even when a number cannot be assembled. Never present an old recorded value as current.
3. When no full audio route works, play the relevant bundled general warning if available and label partial audio. Show pictograms plus text and offer another installed voice. Never claim audio played when it failed. Optional online speech requires explicit opt-in. Keep keys server-side and send only the minimal translated phrase. Do not transmit farm IDs or logs.
4. Trial on the actual Android phone with mobile data off. Test naming, numbers, units, stop, interruption, offline availability and comprehension with local speakers. Audio packs are a planned addition.

Reference https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/voiceschanged_event
