import { computeAlarmState, formatIstTime, getManualAgeMinutes } from './translations';
import type {
  AlarmState,
  ReadingKey,
  SourceMode,
  TelemetryFrame,
  VoiceLangCode,
} from '../types/telemetry';

export interface VoiceLanguageMeta {
  code: VoiceLangCode;
  nativeName: string;
  englishName: string;
  femaleVoice: string;
  maleVoice: string;
  samplePreview: string;
  reviewed: boolean;
}

export const VOICE_LANGUAGES: VoiceLanguageMeta[] = [
  {
    code: 'en-IN',
    nativeName: 'English',
    englishName: 'English (India)',
    femaleVoice: 'en-IN-NeerjaNeural',
    maleVoice: 'en-IN-PrabhatNeural',
    samplePreview:
      'Hello, I am your pond assistant. Water oxygen is healthy at 6.2 milligrams per litre.',
    reviewed: true,
  },
  {
    code: 'kn-IN',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    femaleVoice: 'kn-IN-SapnaNeural',
    maleVoice: 'kn-IN-GaganNeural',
    samplePreview:
      'ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮ ಕೆರೆ ಸಹಾಯಕ. ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ 6.2 ಮಿಲಿಗ್ರಾಂ ಇದ್ದು ಸುರಕ್ಷಿತವಾಗಿದೆ.',
    reviewed: true,
  },
  {
    code: 'hi-IN',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    femaleVoice: 'hi-IN-SwaraNeural',
    maleVoice: 'hi-IN-MadhurNeural',
    samplePreview:
      'नमस्कार, मैं आपका तालाब सहायक हूँ। पानी में ऑक्सीजन 6.2 मिलीग्राम प्रति लीटर है और सुरक्षित है।',
    reviewed: true,
  },
  {
    code: 'te-IN',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    femaleVoice: 'te-IN-ShrutiNeural',
    maleVoice: 'te-IN-MohanNeural',
    samplePreview:
      'నమస్కారం, నేను మీ చెరువు సహాయకుడిని. నీటిలో ఆక్సిజన్ 6.2 మిల్లీగ్రాములు ఉండి సురక్షితంగా ఉంది.',
    reviewed: false,
  },
  {
    code: 'ta-IN',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    femaleVoice: 'ta-IN-PallaviNeural',
    maleVoice: 'ta-IN-ValluvarNeural',
    samplePreview:
      'வணக்கம், நான் உங்கள் குள உதவியாளர். நீரில் ஆக்ஸிஜன் 6.2 மில்லிகிராம் அளவில் பாதுகாப்பாக உள்ளது.',
    reviewed: false,
  },
  {
    code: 'ml-IN',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    femaleVoice: 'ml-IN-SobhanaNeural',
    maleVoice: 'ml-IN-MidhunNeural',
    samplePreview:
      'നമസ്കാരം, ഞാൻ നിങ്ങളുടെ കുളം സഹായിയാണ്. വെള്ളത്തിൽ ഓക്സിജൻ 6.2 മില്ലിഗ്രാം ആയി സുരക്ഷിതമാണ്.',
    reviewed: false,
  },
  {
    code: 'mr-IN',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    femaleVoice: 'mr-IN-AarohiNeural',
    maleVoice: 'mr-IN-ManoharNeural',
    samplePreview:
      'नमस्कार, मी तुमचा तलाव मदतनीस आहे. पाण्यात ऑक्सिजन 6.2 मिलीग्राम असून सुरक्षित पातळीवर आहे.',
    reviewed: false,
  },
  {
    code: 'bn-IN',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    femaleVoice: 'bn-IN-TanishaaNeural',
    maleVoice: 'bn-IN-BashkarNeural',
    samplePreview:
      'নমস্কার, আমি আপনার পুকুর সহায়ক। জলে অক্সিজেন 6.2 মিলিগ্রাম রয়েছে এবং এটি নিরাপদ।',
    reviewed: false,
  },
  {
    code: 'gu-IN',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    femaleVoice: 'gu-IN-DhwaniNeural',
    maleVoice: 'gu-IN-NiranjanNeural',
    samplePreview:
      'નમસ્તે, હું તમારો તળાવ સહાયક છું. પાણીમાં ઓક્સિજન 6.2 મિલિગ્રામ છે અને સુરક્ષિત છે.',
    reviewed: false,
  },
  {
    code: 'or-IN',
    nativeName: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    femaleVoice: 'or-IN-SubhasiniNeural',
    maleVoice: 'or-IN-SukantNeural',
    samplePreview:
      'ନମସ୍କାର, ମୁଁ ଆପଣଙ୍କ ପୋଖରୀ ସହାୟକ। ପାଣିରେ ଅମ୍ଳଜାନ 6.2 ମିଲିଗ୍ରାମ ଅଛି ଏବଂ ସୁରକ୍ଷିତ ଅଛି।',
    reviewed: false,
  },
];

export interface SpeechPack {
  nativeName: string;
  digits: string[];
  point: string;
  sources: Record<SourceMode, string>;
  units: {
    mgL: string;
    degC: string;
    amp: string;
    kWh: string;
  };
  aeratorState: {
    running: string;
    off: string;
    tripped: string;
    requested: string;
    absent: string;
    unknown: string;
    unavailable: string;
  };
  loadState: {
    normal: string;
    monitor: string;
    critical: string;
    unavailable: string;
  };
  alarmSentence: (alarm: AlarmState, frame: TelemetryFrame, lang: SpeechPack) => string;
  readingSentence: (
    key: ReadingKey,
    frame: TelemetryFrame,
    mode: SourceMode,
    ageSec: number,
    lang: SpeechPack
  ) => string;
}

export function formatSpokenDecimal(val: number, _pack: SpeechPack): string {
  // Complete natural decimal notation for human-like Azure Neural SSML pronunciation without word-by-word pauses
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

function aeratorText(
  state: TelemetryFrame['primary'],
  stale: boolean,
  pack: SpeechPack
): string {
  if (stale) return pack.aeratorState.unavailable;
  if (state.feedback === 'running') return pack.aeratorState.running;
  if (state.feedback === 'tripped') return pack.aeratorState.tripped;
  if (state.feedback === 'absent') return pack.aeratorState.absent;
  if (state.request === true && state.feedback === 'unknown') {
    return pack.aeratorState.requested;
  }
  if (state.feedback === 'unknown') return pack.aeratorState.unknown;
  if (state.feedback === 'off') return pack.aeratorState.off;
  return pack.aeratorState.unavailable;
}

export const SPEECH_PACKS: Record<VoiceLangCode, SpeechPack> = {
  'en-IN': {
    nativeName: 'English',
    digits: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
    point: 'point',
    sources: {
      demo: 'Demo data.',
      usb: 'USB temperature bench.',
      live: 'Live pond sensor.',
    },
    units: {
      mgL: 'milligrams per litre',
      degC: 'degrees Celsius',
      amp: 'amperes',
      kWh: 'kilowatt hours',
    },
    aeratorState: {
      running: 'running and confirmed',
      off: 'off',
      tripped: 'tripped due to a motor fault',
      requested: 'requested to start, but operation is not yet confirmed',
      absent: 'not installed on this pond',
      unknown: 'unconfirmed',
      unavailable: 'unavailable right now',
    },
    loadState: {
      normal: 'normal',
      monitor: 'elevated, keep watching',
      critical: 'critical, check motor immediately',
      unavailable: 'unavailable',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `Pond oxygen is healthy at ${doVal} ${p.units.mgL}, safely above the 5 point zero limit. No immediate action is needed.`;
        case 'low_do':
          return `Warning! Oxygen is low at ${doVal} ${p.units.mgL}, below the safe limit of 5 point zero. Fish may struggle to breathe, so check aeration right now.`;
        case 'probe_lost':
          return 'Attention! The oxygen sensor reading is missing or faulty. Please check the pond oxygen directly with a handheld meter now.';
        case 'motor_trip':
          return 'Urgent alert! The main aerator motor has tripped. Check the motor starter and power supply immediately.';
        case 'predictive':
          return `Early warning! Oxygen is currently ${doVal} ${p.units.mgL}, which is still safe, but it may drop to ${fcVal} in 30 minutes. Keep aeration ready.`;
        case 'stale':
          return 'Warning! No recent update has arrived for over 15 seconds. Old values cannot be treated as current. Check the sensor cable.';
        case 'offline':
          return 'Alert! The pond unit is offline for over 60 seconds. Check power and network connection.';
        case 'usb':
          return 'Only water temperature is connected over USB. Oxygen and motor channels are unavailable.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) {
          return 'Dissolved oxygen is currently unavailable. Do not assume the water is safe.';
        }
        const v = formatSpokenDecimal(frame.doMgL, p);
        return frame.doMgL <= 5.0
          ? `Dissolved oxygen is ${v} ${p.units.mgL}, which is low. Check aeration now.`
          : `Dissolved oxygen is ${v} ${p.units.mgL}, which is within the safe range.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'Water temperature is currently unavailable.';
        return `Water temperature is ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC}.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) {
          return 'The 30-minute oxygen estimate is currently unavailable.';
        }
        const fc = formatSpokenDecimal(frame.forecast30MgL, p);
        return `Estimated oxygen in 30 minutes is ${fc} ${p.units.mgL}. This is a forecast, not a live measurement.`;
      }
      if (key === 'primary') {
        return `The main aerator is ${aeratorText(frame.primary, stale, p)}.`;
      }
      if (key === 'backup') {
        return `The backup aerator is ${aeratorText(frame.backup, stale, p)}.`;
      }
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'Motor current is unavailable.';
        return `Motor current is ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}.`;
      }
      if (key === 'load') {
        const l = stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load];
        return `Motor load is ${l}.`;
      }
      if (key === 'ph') {
        if (!frame.ph) return 'No manual pH reading has been recorded.';
        const ageMin = getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt);
        return `Last manual pH was ${formatSpokenDecimal(frame.ph.value, p)}, checked at ${formatIstTime(frame.ph.measuredAt)}, ${ageMin} minutes ago.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'No manual dissolved solids reading has been recorded.';
        const ageMin = getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt);
        return `Last manual dissolved solids reading was ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, checked at ${formatIstTime(frame.tdsMgL.measuredAt)}, ${ageMin} minutes ago.`;
      }
      if (stale || frame.energyKWh === null || !frame.energySource) {
        return 'Today’s energy usage is unavailable.';
      }
      const src = frame.energySource === 'metered' ? 'measured by meter' : 'estimated';
      return `Today’s energy usage is ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}, ${src}.`;
    },
  },

  'kn-IN': {
    nativeName: 'ಕನ್ನಡ',
    digits: ['ಸೊನ್ನೆ', 'ಒಂದು', 'ಎರಡು', 'ಮೂರು', 'ನಾಲ್ಕು', 'ಐದು', 'ಆರು', 'ಏಳು', 'ಎಂಟು', 'ಒಂಬತ್ತು'],
    point: 'ದಶಮಾಂಶ',
    sources: {
      demo: 'ಮಾದರಿ ಮಾಹಿತಿ.',
      usb: 'ಯುಎಸ್‌ಬಿ ತಾಪಮಾನ ಪರೀಕ್ಷೆ.',
      live: 'ಕೆರೆಯ ನೇರ ಮಾಹಿತಿ.',
    },
    units: {
      mgL: 'ಮಿಲಿಗ್ರಾಂ ಪ್ರತಿ ಲೀಟರ್',
      degC: 'ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್',
      amp: 'ಆಂಪಿಯರ್',
      kWh: 'ಕಿಲೋವಾಟ್ ಗಂಟೆ',
    },
    aeratorState: {
      running: 'ಚಾಲನೆಯಲ್ಲಿದೆ ಮತ್ತು ದೃಢಪಟ್ಟಿದೆ',
      off: 'ನಿಂತಿದೆ',
      tripped: 'ಮೋಟಾರ್ ದೋಷದಿಂದ ನಿಂತುಹೋಗಿದೆ',
      requested: 'ಚಾಲನೆಗೆ ಸೂಚನೆ ನೀಡಲಾಗಿದೆ, ಆದರೆ ಇನ್ನೂ ದೃಢಪಟ್ಟಿಲ್ಲ',
      absent: 'ಈ ಕೆರೆಯಲ್ಲಿ ಅಳವಡಿಸಿಲ್ಲ',
      unknown: 'ಸ್ಥಿತಿ ದೃಢಪಟ್ಟಿಲ್ಲ',
      unavailable: 'ಈಗ ಲಭ್ಯವಿಲ್ಲ',
    },
    loadState: {
      normal: 'ಸಾಮಾನ್ಯವಾಗಿದೆ',
      monitor: 'ಸ್ವಲ್ಪ ಹೆಚ್ಚಿದೆ, ಗಮನಿಸಿ',
      critical: 'ಗಂಭೀರವಾಗಿದೆ, ತಕ್ಷಣ ಮೋಟಾರ್ ಪರಿಶೀಲಿಸಿ',
      unavailable: 'ಲಭ್ಯವಿಲ್ಲ',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `ಕೆರೆಯ ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಉತ್ತಮವಾಗಿದೆ. ಈಗ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ${doVal} ಮಿಲಿಗ್ರಾಂ ಆಮ್ಲಜನಕವಿದೆ, ಇದು ಐದು ದಶಮಾಂಶ ಸೊನ್ನೆ ಮಿತಿಗಿಂತ ಸುರಕ್ಷಿತವಾಗಿದೆ. ಈಗ ಯಾವುದೇ ತೊಂದರೆಯಿಲ್ಲ.`;
        case 'low_do':
          return `ಎಚ್ಚರಿಕೆ! ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ಕಡಿಮೆಯಾಗಿದೆ, ಕೇವಲ ${doVal} ಮಿಲಿಗ್ರಾಂ ಇದೆ. ಮೀನುಗಳಿಗೆ ಉಸಿರಾಡಲು ತೊಂದರೆಯಾಗಬಹುದು, ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ.`;
        case 'probe_lost':
          return 'ಗಮನಿಸಿ! ಆಮ್ಲಜನಕ ಸಂವೇದಕದಿಂದ ಮಾಹಿತಿ ಬರುತ್ತಿಲ್ಲ. ಈಗಲೇ ಕೈ ಮೀಟರ್ ಬಳಸಿ ನೀರನ್ನು ಪರೀಕ್ಷಿಸಿ.';
        case 'motor_trip':
          return 'ತುರ್ತು ಎಚ್ಚರಿಕೆ! ಮುಖ್ಯ ಏರೇಟರ್ ಮೋಟಾರ್ ದೋಷದಿಂದ ನಿಂತಿದೆ. ಈಗಲೇ ಮೋಟಾರ್ ಮತ್ತು ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.';
        case 'predictive':
          return `ಮುನ್ನೆಚ್ಚರಿಕೆ! ಈಗ ಆಮ್ಲಜನಕ ${doVal} ಮಿಲಿಗ್ರಾಂ ಇದೆ, ಆದರೆ ಮೂವತ್ತು ನಿಮಿಷಗಳಲ್ಲಿ ${fcVal} ಮಿಲಿಗ್ರಾಂಗೆ ಇಳಿಯುವ ಅಂದಾಜಿದೆ. ಏರೇಟರ್ ಸಿದ್ಧವಾಗಿಡಿ.`;
        case 'stale':
          return 'ಎಚ್ಚರಿಕೆ! ಹದಿನೈದು ಸೆಕೆಂಡುಗಳಿಂದ ಹೊಸ ಮಾಹಿತಿ ಬಂದಿಲ್ಲ. ಹಳೆಯ ಮಾಹಿತಿಯನ್ನು ನಂಬಬೇಡಿ, ತಂತಿ ಮತ್ತು ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.';
        case 'offline':
          return 'ಎಚ್ಚರಿಕೆ! ಸಾಧನವು ಅರವತ್ತು ಸೆಕೆಂಡುಗಳಿಂದ ಸಂಪರ್ಕ ಕಡಿದುಕೊಂಡಿದೆ. ವಿದ್ಯುತ್ ಮತ್ತು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ.';
        case 'usb':
          return 'ಯುಎಸ್‌ಬಿ ಮೂಲಕ ನೀರಿನ ತಾಪಮಾನ ಮಾತ್ರ ಸಂಪರ್ಕಗೊಂಡಿದೆ. ಆಮ್ಲಜನಕ ಮತ್ತು ಮೋಟಾರ್ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) {
          return 'ನೀರಿನಲ್ಲಿ ಕರಗಿದ ಆಮ್ಲಜನಕದ ಮಾಹಿತಿ ಈಗ ಲಭ್ಯವಿಲ್ಲ.';
        }
        const v = formatSpokenDecimal(frame.doMgL, p);
        return frame.doMgL <= 5.0
          ? `ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ${v} ${p.units.mgL} ಇದೆ, ಇದು ಕಡಿಮೆಯಾಗಿದೆ. ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ.`
          : `ನೀರಿನಲ್ಲಿ ಆಮ್ಲಜನಕ ${v} ${p.units.mgL} ಇದೆ, ಇದು ಸುರಕ್ಷಿತ ಮಟ್ಟದಲ್ಲಿದೆ.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'ನೀರಿನ ತಾಪಮಾನ ಈಗ ಲಭ್ಯವಿಲ್ಲ.';
        return `ನೀರಿನ ತಾಪಮಾನ ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC} ಇದೆ.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) {
          return 'ಮೂವತ್ತು ನಿಮಿಷಗಳ ನಂತರದ ಆಮ್ಲಜನಕದ ಅಂದಾಜು ಲಭ್ಯವಿಲ್ಲ.';
        }
        return `ಮೂವತ್ತು ನಿಮಿಷಗಳ ನಂತರ ಆಮ್ಲಜನಕ ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL} ಆಗುವ ಅಂದಾಜಿದೆ. ಇದು ಕೇವಲ ಅಂದಾಜು ಮಾತ್ರ.`;
      }
      if (key === 'primary') {
        return `ಮುಖ್ಯ ಏರೇಟರ್ ${aeratorText(frame.primary, stale, p)}.`;
      }
      if (key === 'backup') {
        return `ಹೆಚ್ಚುವರಿ ಏರೇಟರ್ ${aeratorText(frame.backup, stale, p)}.`;
      }
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'ಮೋಟಾರ್ ವಿದ್ಯುತ್ ಪ್ರವಾಹ ಲಭ್ಯವಿಲ್ಲ.';
        return `ಮೋಟಾರ್ ವಿದ್ಯುತ್ ಪ್ರವಾಹ ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp} ಇದೆ.`;
      }
      if (key === 'load') {
        const l = stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load];
        return `ಮೋಟಾರ್ ಮೇಲಿನ ಹೊರೆ ${l}.`;
      }
      if (key === 'ph') {
        if (!frame.ph) return 'ಪಿ ಎಚ್ ಕೈಪರೀಕ್ಷೆಯ ಮಾಹಿತಿ ಇಲ್ಲ.';
        const ageMin = getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt);
        return `ಕೊನೆಯ ಪಿ ಎಚ್ ಅಳತೆ ${formatSpokenDecimal(frame.ph.value, p)} ಆಗಿತ್ತು. ಇದು ${ageMin} ನಿಮಿಷಗಳ ಹಿಂದೆ ಪರೀಕ್ಷಿಸಿದ ಮಾಹಿತಿ.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'ಕರಗಿದ ಘನ ಪದಾರ್ಥಗಳ ಕೈಪರೀಕ್ಷೆ ಮಾಹಿತಿ ಇಲ್ಲ.';
        const ageMin = getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt);
        return `ಕೊನೆಯ ಕರಗಿದ ಘನ ಪದಾರ್ಥಗಳ ಅಳತೆ ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL} ಆಗಿತ್ತು. ಇದು ${ageMin} ನಿಮಿಷಗಳ ಹಿಂದಿನ ಪರೀಕ್ಷೆ.`;
      }
      if (stale || frame.energyKWh === null || !frame.energySource) {
        return 'ಇಂದಿನ ವಿದ್ಯುತ್ ಬಳಕೆಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.';
      }
      const src = frame.energySource === 'metered' ? 'ಮೀಟರ್ ಅಳತೆ' : 'ಅಂದಾಜು ಲೆಕ್ಕ';
      return `ಇಂದಿನ ವಿದ್ಯುತ್ ಬಳಕೆ ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}, ಇದು ${src}.`;
    },
  },

  'hi-IN': {
    nativeName: 'हिन्दी',
    digits: ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'],
    point: 'दशमलव',
    sources: {
      demo: 'नमूना डेटा।',
      usb: 'यूएसबी तापमान परीक्षण।',
      live: 'तालाब का लाइव डेटा।',
    },
    units: {
      mgL: 'मिलीग्राम प्रति लीटर',
      degC: 'डिग्री सेल्सियस',
      amp: 'एम्पियर',
      kWh: 'किलोवाट घंटे',
    },
    aeratorState: {
      running: 'चल रहा है और इसकी पुष्टि हो चुकी है',
      off: 'बंद है',
      tripped: 'मोटर की खराबी के कारण बंद हो गया है',
      requested: 'चालू करने का अनुरोध हुआ है, लेकिन अभी पुष्टि बाकी है',
      absent: 'इस तालाब में नहीं लगा है',
      unknown: 'स्थिति स्पष्ट नहीं है',
      unavailable: 'अभी उपलब्ध नहीं है',
    },
    loadState: {
      normal: 'सामान्य है',
      monitor: 'कुछ अधिक है, निगरानी रखें',
      critical: 'गंभीर है, तुरंत मोटर जाँचें',
      unavailable: 'उपलब्ध नहीं है',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `तालाब में ऑक्सीजन अच्छी स्थिति में है। अभी पानी में ${doVal} ${p.units.mgL} ऑक्सीजन है, जो पाँच दशमलव शून्य की सुरक्षित सीमा से ऊपर है। अभी किसी कार्रवाई की ज़रूरत नहीं है।`;
        case 'low_do':
          return `चेतावनी! पानी में ऑक्सीजन कम होकर ${doVal} ${p.units.mgL} रह गई है। मछलियों को साँस लेने में दिक्कत हो सकती है, अभी एरेटर जाँचें।`;
        case 'probe_lost':
          return 'ध्यान दें! ऑक्सीजन सेंसर से जानकारी नहीं मिल रही है। अभी हाथ के मीटर से पानी की जाँच करें।';
        case 'motor_trip':
          return 'तुरंत ध्यान दें! मुख्य एरेटर मोटर खराब होकर बंद हो गई है। अभी मोटर और बिजली सप्लाई जाँचें।';
        case 'predictive':
          return `पूर्व चेतावनी! अभी ऑक्सीजन ${doVal} ${p.units.mgL} है, लेकिन तीस मिनट में ${fcVal} तक गिरने का अनुमान है। एरेटर तैयार रखें।`;
        case 'stale':
          return 'चेतावनी! पंद्रह सेकंड से नई जानकारी नहीं मिली है। पुराने मान को ताज़ा न समझें और केबल जाँचें।';
        case 'offline':
          return 'चेतावनी! डिवाइस साठ सेकंड से ऑफ़लाइन है। बिजली और नेटवर्क जाँचें।';
        case 'usb':
          return 'यूएसबी से केवल पानी का तापमान जुड़ा है। ऑक्सीजन और मोटर की जानकारी उपलब्ध नहीं है।';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) {
          return 'पानी में घुली ऑक्सीजन की जानकारी अभी उपलब्ध नहीं है।';
        }
        const v = formatSpokenDecimal(frame.doMgL, p);
        return frame.doMgL <= 5.0
          ? `पानी में ऑक्सीजन ${v} ${p.units.mgL} है, जो कम है। अभी एरेटर जाँचें।`
          : `पानी में ऑक्सीजन ${v} ${p.units.mgL} है, जो सुरक्षित स्तर पर है।`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'पानी का तापमान अभी उपलब्ध नहीं है।';
        return `पानी का तापमान ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC} है।`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) {
          return 'तीस मिनट बाद ऑक्सीजन का अनुमान उपलब्ध नहीं है।';
        }
        return `तीस मिनट बाद ऑक्सीजन ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL} रहने का अनुमान है। यह केवल अनुमान है।`;
      }
      if (key === 'primary') return `मुख्य एरेटर ${aeratorText(frame.primary, stale, p)}।`;
      if (key === 'backup') return `बैकअप एरेटर ${aeratorText(frame.backup, stale, p)}।`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'मोटर की विद्युत धारा उपलब्ध नहीं है।';
        return `मोटर की विद्युत धारा ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp} है।`;
      }
      if (key === 'load') {
        const l = stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load];
        return `मोटर का भार ${l}।`;
      }
      if (key === 'ph') {
        if (!frame.ph) return 'पिछली पी एच जाँच उपलब्ध नहीं है।';
        const ageMin = getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt);
        return `पिछली पी एच रीडिंग ${formatSpokenDecimal(frame.ph.value, p)} थी, जो ${ageMin} मिनट पहले ली गई थी।`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'घुले ठोस पदार्थों की जाँच उपलब्ध नहीं है।';
        const ageMin = getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt);
        return `पिछले घुले ठोस पदार्थ ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL} थे, जो ${ageMin} मिनट पहले मापे गए थे।`;
      }
      if (stale || frame.energyKWh === null || !frame.energySource) {
        return 'आज की बिजली खपत उपलब्ध नहीं है।';
      }
      const src = frame.energySource === 'metered' ? 'मीटर से मापी गई' : 'अनुमानित';
      return `आज की बिजली खपत ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh} है, यह ${src} है।`;
    },
  },

  'te-IN': {
    nativeName: 'తెలుగు',
    digits: ['సున్నా', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది'],
    point: 'దశాంశం',
    sources: {
      demo: 'నమూనా సమాచారం.',
      usb: 'యూఎస్‌బీ ఉష్ణోగ్రత పరీక్ష.',
      live: 'చెరువు ప్రత్యక్ష సమాచారం.',
    },
    units: {
      mgL: 'మిల్లీగ్రాములు ప్రతి లీటరుకు',
      degC: 'డిగ్రీల సెల్సియస్',
      amp: 'ఆంపియర్లు',
      kWh: 'కిలోవాట్ గంటలు',
    },
    aeratorState: {
      running: 'నడుస్తోంది, నిర్ధారించబడింది',
      off: 'ఆపివేయబడింది',
      tripped: 'మోటార్ లోపం వల్ల ఆగిపోయింది',
      requested: 'ప్రారంభించమని ఆదేశం వెళ్ళింది, కానీ ఇంకా నిర్ధారణ కాలేదు',
      absent: 'ఈ చెరువులో అమర్చలేదు',
      unknown: 'నిర్ధారణ కాలేదు',
      unavailable: 'అందుబాటులో లేదు',
    },
    loadState: {
      normal: 'సాధారణంగా ఉంది',
      monitor: 'కొంచెం ఎక్కువగా ఉంది, గమనించండి',
      critical: 'ప్రమాదకరంగా ఉంది, వెంటనే మోటార్ తనిఖీ చేయండి',
      unavailable: 'అందుబాటులో లేదు',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `చెరువులో ఆక్సిజన్ స్థాయి బాగుంది. ఇప్పుడు ${doVal} ${p.units.mgL} ఉంది, ఇది సురక్షిత పరిమితి ఐదు కంటే ఎక్కువగా ఉంది.`;
        case 'low_do':
          return `హెచ్చరిక! నీటిలో ఆక్సిజన్ తగ్గి ${doVal} ${p.units.mgL} మాత్రమే ఉంది. వెంటనే ఏరేటర్ తనిఖీ చేయండి.`;
        case 'probe_lost':
          return 'గమనించండి! ఆక్సిజన్ సెన్సార్ సమాచారం రావడం లేదు. మీటర్‌తో పరీక్షించండి.';
        case 'motor_trip':
          return 'అత్యవసర హెచ్చరిక! ప్రధాన ఏరేటర్ మోటార్ ట్రిప్ అయింది. వెంటనే తనిఖీ చేయండి.';
        case 'predictive':
          return `ముందస్తు హెచ్చరిక! ప్రస్తుతం ఆక్సిజన్ ${doVal} ఉంది, కానీ 30 నిమిషాల్లో ${fcVal} కు తగ్గే అవకాశం ఉంది.`;
        case 'stale':
          return 'హెచ్చరిక! పదిహేను సెకన్ల నుండి కొత్త సమాచారం లేదు. కనెక్షన్ తనిఖీ చేయండి.';
        case 'offline':
          return 'హెచ్చరిక! పరికరం ఆఫ్‌లైన్‌లో ఉంది. పవర్ మరియు నెట్‌వర్క్ తనిఖీ చేయండి.';
        case 'usb':
          return 'యూఎస్‌బీ ద్వారా నీటి ఉష్ణోగ్రత మాత్రమే అందుబాటులో ఉంది.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ఆక్సిజన్ రీడింగ్ అందుబాటులో లేదు.';
        return `నీటిలో ఆక్సిజన్ ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} ఉంది.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'నీటి ఉష్ణోగ్రత అందుబాటులో లేదు.';
        return `నీటి ఉష్ణోగ్రత ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC} ఉంది.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '30 నిమిషాల ఆక్సిజన్ అంచనా అందుబాటులో లేదు.';
        return `30 నిమిషాల్లో ఆక్సిజన్ అంచనా ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL}.`;
      }
      if (key === 'primary') return `ప్రధాన ఏరేటర్ ${aeratorText(frame.primary, stale, p)}.`;
      if (key === 'backup') return `అదనపు ఏరేటర్ ${aeratorText(frame.backup, stale, p)}.`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'మోటార్ కరెంట్ అందుబాటులో లేదు.';
        return `మోటార్ కరెంట్ ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}.`;
      }
      if (key === 'load') return `మోటార్ భారం ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}.`;
      if (key === 'ph') {
        if (!frame.ph) return 'పి హెచ్ రీడింగ్ లేదు.';
        return `చివరి పి హెచ్ పరీక్ష ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} నిమిషాల క్రితం.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'టీడీఎస్ రీడింగ్ లేదు.';
        return `చివరి కరిగిన ఘన పదార్థాలు ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} నిమిషాల క్రితం.`;
      }
      if (stale || frame.energyKWh === null) return 'నేటి విద్యుత్ వినియోగం అందుబాటులో లేదు.';
      return `నేటి విద్యుత్ వినియోగం ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}.`;
    },
  },

  'ta-IN': {
    nativeName: 'தமிழ்',
    digits: ['பூஜ்ஜியம்', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது'],
    point: 'புள்ளி',
    sources: {
      demo: 'மாதிரி தரவு.',
      usb: 'யூஎஸ்பி வெப்பநிலை சோதனை.',
      live: 'குளம் நேரடி தகவல்.',
    },
    units: {
      mgL: 'மில்லிகிராம் ஒரு லிட்டருக்கு',
      degC: 'டிகிரி செல்சியஸ்',
      amp: 'ஆம்பியர்',
      kWh: 'கிலோவாட் மணி',
    },
    aeratorState: {
      running: 'இயங்குகிறது, உறுதி செய்யப்பட்டது',
      off: 'நிறுத்தப்பட்டுள்ளது',
      tripped: 'மோட்டார் பழுதால் நின்றுவிட்டது',
      requested: 'இயக்க கோரிக்கை அனுப்பப்பட்டது, உறுதி செய்யப்படவில்லை',
      absent: 'இந்த குளத்தில் இல்லை',
      unknown: 'உறுதி செய்யப்படவில்லை',
      unavailable: 'கிடைக்கவில்லை',
    },
    loadState: {
      normal: 'சாதாரணம்',
      monitor: 'அதிகமாக உள்ளது, கவனிக்கவும்',
      critical: 'அபாயம், உடனே மோட்டாரை சரிபார்க்கவும்',
      unavailable: 'கிடைக்கவில்லை',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `குளத்தில் ஆக்ஸிஜன் அளவு நன்றாக உள்ளது. இப்போது ${doVal} ${p.units.mgL} உள்ளது, இது பாதுகாப்பான அளவான ஐந்துக்கு மேல் உள்ளது.`;
        case 'low_do':
          return `எச்சரிக்கை! நீரில் ஆக்ஸிஜன் குறைந்து ${doVal} ${p.units.mgL} ஆக உள்ளது. உடனே ஏரேட்டரை சரிபார்க்கவும்.`;
        case 'probe_lost':
          return 'கவனம்! ஆக்ஸிஜன் சென்சார் தகவல் இல்லை. மீட்டர் மூலம் சரிபார்க்கவும்.';
        case 'motor_trip':
          return 'அவசர எச்சரிக்கை! முதன்மை ஏரேட்டர் மோட்டார் பழுதால் நின்றுவிட்டது. உடனே சரிபார்க்கவும்.';
        case 'predictive':
          return `முன்னெச்சரிக்கை! இப்போது ஆக்ஸிஜன் ${doVal} உள்ளது, ஆனால் 30 நிமிடத்தில் ${fcVal} ஆக குறைய வாய்ப்புள்ளது.`;
        case 'stale':
          return 'எச்சரிக்கை! பதினைந்து வினாடிகளுக்கு மேல் புதிய தகவல் இல்லை. இணைப்பை சரிபார்க்கவும்.';
        case 'offline':
          return 'எச்சரிக்கை! கருவி ஆஃப்லைனில் உள்ளது. மின்சாரம் மற்றும் இணைப்பை சரிபார்க்கவும்.';
        case 'usb':
          return 'யூஎஸ்பி வழியாக நீர் வெப்பநிலை மட்டுமே இணைக்கப்பட்டுள்ளது.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ஆக்ஸிஜன் அளவு கிடைக்கவில்லை.';
        return `நீரில் ஆக்ஸிஜன் ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} உள்ளது.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'நீர் வெப்பநிலை கிடைக்கவில்லை.';
        return `நீர் வெப்பநிலை ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC}.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '30 நிமிட ஆக்ஸிஜன் கணிப்பு கிடைக்கவில்லை.';
        return `30 நிமிடத்தில் ஆக்ஸிஜன் கணிப்பு ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL}.`;
      }
      if (key === 'primary') return `முதன்மை ஏரேட்டர் ${aeratorText(frame.primary, stale, p)}.`;
      if (key === 'backup') return `கூடுதல் ஏரேட்டர் ${aeratorText(frame.backup, stale, p)}.`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'மோட்டார் மின்னோட்டம் கிடைக்கவில்லை.';
        return `மோட்டார் மின்னோட்டம் ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}.`;
      }
      if (key === 'load') return `மோட்டார் சுமை ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}.`;
      if (key === 'ph') {
        if (!frame.ph) return 'பி எச் அளவு இல்லை.';
        return `கடைசி பி எச் அளவு ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} நிமிடங்களுக்கு முன்.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'கரைந்த திடப்பொருள் அளவு இல்லை.';
        return `கடைசி கரைந்த திடப்பொருள் ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} நிமிடங்களுக்கு முன்.`;
      }
      if (stale || frame.energyKWh === null) return 'இன்றைய மின் பயன்பாடு கிடைக்கவில்லை.';
      return `இன்றைய மின் பயன்பாடு ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}.`;
    },
  },

  'ml-IN': {
    nativeName: 'മലയാളം',
    digits: ['പൂജ്യം', 'ഒന്ന്', 'രണ്ട്', 'മൂന്ന്', 'നാല്', 'അഞ്ച്', 'ആറ്', 'ഏഴ്', 'എട്ട്', 'ഒമ്പത്'],
    point: 'ദശാംശം',
    sources: {
      demo: 'മാതൃകാ വിവരം.',
      usb: 'യുഎസ്ബി താപനില പരിശോധന.',
      live: 'കുളത്തിലെ തത്സമയ വിവരം.',
    },
    units: {
      mgL: 'മില്ലിഗ്രാം പ്രതി ലിറ്റർ',
      degC: 'ഡിഗ്രി സെൽഷ്യസ്',
      amp: 'ആമ്പിയർ',
      kWh: 'കിലോവാട്ട് മണിക്കൂർ',
    },
    aeratorState: {
      running: 'പ്രവർത്തിക്കുന്നു, സ്ഥിരീകരിച്ചിട്ടുണ്ട്',
      off: 'ഓഫ് ആണ്',
      tripped: 'മോട്ടോർ തകരാർ കാരണം നിന്നു',
      requested: 'പ്രവർത്തിക്കാൻ നിർദ്ദേശം നൽകി, സ്ഥിരീകരണം ലഭിച്ചിട്ടില്ല',
      absent: 'ഈ കുളത്തിൽ ഇല്ല',
      unknown: 'സ്ഥിരീകരിച്ചിട്ടില്ല',
      unavailable: 'ലഭ്യമല്ല',
    },
    loadState: {
      normal: 'സാധാരണ നിലയിൽ',
      monitor: 'കൂടുതലാണ്, ശ്രദ്ധിക്കുക',
      critical: 'ഗുരുതരമാണ്, ഉടൻ പരിശോധിക്കുക',
      unavailable: 'ലഭ്യമല്ല',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `കുളത്തിൽ ഓക്സിജൻ നില സുരക്ഷിതമാണ്. ഇപ്പോൾ ${doVal} ${p.units.mgL} ഉണ്ട്.`;
        case 'low_do':
          return `മുന്നറിയിപ്പ്! വെള്ളത്തിൽ ഓക്സിജൻ കുറവാണ്, ${doVal} ${p.units.mgL} മാത്രം. ഉടൻ എയറേറ്റർ പരിശോധിക്കുക.`;
        case 'probe_lost':
          return 'ശ്രദ്ധിക്കുക! ഓക്സിജൻ സെൻസർ വിവരങ്ങൾ ലഭിക്കുന്നില്ല. മീറ്റർ ഉപയോഗിച്ച് പരിശോധിക്കുക.';
        case 'motor_trip':
          return 'അടിയന്തര മുന്നറിയിപ്പ്! പ്രധാന എയറേറ്റർ മോട്ടോർ തകരാർ കാരണം നിന്നു. ഉടൻ പരിശോധിക്കുക.';
        case 'predictive':
          return `മുൻകൂർ മുന്നറിയിപ്പ്! ഇപ്പോൾ ഓക്സിജൻ ${doVal} ആണ്, പക്ഷേ 30 മിനിറ്റിൽ ${fcVal} ആയി കുറയാൻ സാധ്യതയുണ്ട്.`;
        case 'stale':
          return 'മുന്നറിയിപ്പ്! പുതിയ വിവരങ്ങൾ ലഭിക്കുന്നില്ല. കണക്ഷൻ പരിശോധിക്കുക.';
        case 'offline':
          return 'മുന്നറിയിപ്പ്! ഉപകരണം ഓഫ്‌ലൈനാണ്. പവർ പരിശോധിക്കുക.';
        case 'usb':
          return 'യുഎസ്ബി വഴി വെള്ളത്തിന്റെ താപനില മാത്രം ലഭ്യമാണ്.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ഓക്സിജൻ അളവ് ലഭ്യമല്ല.';
        return `വെള്ളത്തിൽ ഓക്സിജൻ ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} ഉണ്ട്.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'താപനില ലഭ്യമല്ല.';
        return `വെള്ളത്തിന്റെ താപനില ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC}.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '30 മിനിറ്റ് പ്രവചനം ലഭ്യമല്ല.';
        return `30 മിനിറ്റിലെ ഓക്സിജൻ പ്രവചനം ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL}.`;
      }
      if (key === 'primary') return `പ്രധാന എയറേറ്റർ ${aeratorText(frame.primary, stale, p)}.`;
      if (key === 'backup') return `ബാക്കപ്പ് എയറേറ്റർ ${aeratorText(frame.backup, stale, p)}.`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'മോട്ടോർ കറന്റ് ലഭ്യമല്ല.';
        return `മോട്ടോർ കറന്റ് ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}.`;
      }
      if (key === 'load') return `മോട്ടോർ ലോഡ് ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}.`;
      if (key === 'ph') {
        if (!frame.ph) return 'പി എച്ച് വിവരം ലഭ്യമല്ല.';
        return `അവസാന പി എച്ച് ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} മിനിറ്റ് മുമ്പ്.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'ടിഡിഎസ് വിവരം ലഭ്യമല്ല.';
        return `അവസാന ടിഡിഎസ് ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} മിനിറ്റ് മുമ്പ്.`;
      }
      if (stale || frame.energyKWh === null) return 'ഇന്നത്തെ വൈദ്യുതി ഉപയോഗം ലഭ്യമല്ല.';
      return `ഇന്നത്തെ വൈദ്യുതി ഉപയോഗം ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}.`;
    },
  },

  'mr-IN': {
    nativeName: 'मराठी',
    digits: ['शून्य', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा', 'सात', 'आठ', 'नऊ'],
    point: 'दशांश',
    sources: {
      demo: 'नमुना माहिती.',
      usb: 'यूएसबी तापमान तपासणी.',
      live: 'तलावाची थेट माहिती.',
    },
    units: {
      mgL: 'मिलीग्रॅम प्रति लिटर',
      degC: 'अंश सेल्सिअस',
      amp: 'अँपिअर',
      kWh: 'किलोवॅट तास',
    },
    aeratorState: {
      running: 'सुरू आहे आणि खात्री झाली आहे',
      off: 'बंद आहे',
      tripped: 'मोटर बिघाडामुळे बंद पडला आहे',
      requested: 'सुरू करण्याची सूचना दिली आहे, पण खात्री झालेली नाही',
      absent: 'बसवलेला नाही',
      unknown: 'खात्री झालेली नाही',
      unavailable: 'उपलब्ध नाही',
    },
    loadState: {
      normal: 'सामान्य आहे',
      monitor: 'जास्त आहे, लक्ष ठेवा',
      critical: 'गंभीर आहे, ताबडतोब मोटर तपासा',
      unavailable: 'उपलब्ध नाही',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `पाण्यातील ऑक्सिजन सुरक्षित पातळीवर आहे. सध्या ${doVal} ${p.units.mgL} ऑक्सिजन आहे.`;
        case 'low_do':
          return `सावधान! पाण्यात ऑक्सिजन कमी होऊन ${doVal} ${p.units.mgL} झाला आहे. ताबडतोब एरेटर तपासा.`;
        case 'probe_lost':
          return 'लक्ष द्या! ऑक्सिजन सेन्सरची माहिती येत नाही. हाताच्या मीटरने तपासा.';
        case 'motor_trip':
          return 'तातडीची सूचना! मुख्य एरेटर मोटर बंद पडली आहे. ताबडतोब तपासा.';
        case 'predictive':
          return `पूर्वसूचना! सध्या ऑक्सिजन ${doVal} आहे, पण 30 मिनिटांत ${fcVal} पर्यंत कमी होण्याचा अंदाज आहे.`;
        case 'stale':
          return 'इशारा! पंधरा सेकंदांपासून नवीन माहिती नाही. जोडणी तपासा.';
        case 'offline':
          return 'इशारा! उपकरण ऑफलाइन आहे. वीज आणि नेटवर्क तपासा.';
        case 'usb':
          return 'यूएसबीद्वारे फक्त पाण्याचे तापमान जोडलेले आहे.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ऑक्सिजनची माहिती उपलब्ध नाही.';
        return `पाण्यात ऑक्सिजन ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} आहे.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'पाण्याचे तापमान उपलब्ध नाही.';
        return `पाण्याचे तापमान ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC} आहे.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '30 मिनिटांचा अंदाज उपलब्ध नाही.';
        return `30 मिनिटांनंतर ऑक्सिजन ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL} राहण्याचा अंदाज आहे.`;
      }
      if (key === 'primary') return `मुख्य एरेटर ${aeratorText(frame.primary, stale, p)}.`;
      if (key === 'backup') return `बॅकअप एरेटर ${aeratorText(frame.backup, stale, p)}.`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'मोटर करंट उपलब्ध नाही.';
        return `मोटर करंट ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp} आहे.`;
      }
      if (key === 'load') return `मोटरचा भार ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}.`;
      if (key === 'ph') {
        if (!frame.ph) return 'पी एच नोंद नाही.';
        return `शेवटचा पी एच ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} मिनिटांपूर्वी.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'टीडीएस नोंद नाही.';
        return `शेवटचा टीडीएस ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} मिनिटांपूर्वी.`;
      }
      if (stale || frame.energyKWh === null) return 'आजचा वीज वापर उपलब्ध नाही.';
      return `आजचा वीज वापर ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh} आहे.`;
    },
  },

  'bn-IN': {
    nativeName: 'বাংলা',
    digits: ['শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়'],
    point: 'দশমিক',
    sources: {
      demo: 'নমুনা তথ্য।',
      usb: 'ইউএসবি তাপমাত্রা পরীক্ষা।',
      live: 'পুকুরের সরাসরি তথ্য।',
    },
    units: {
      mgL: 'মিলিগ্রাম প্রতি লিটার',
      degC: 'ডিগ্রি সেলসিয়াস',
      amp: 'অ্যাম্পিয়ার',
      kWh: 'কিলোওয়াট ঘণ্টা',
    },
    aeratorState: {
      running: 'চলছে এবং নিশ্চিত করা হয়েছে',
      off: 'বন্ধ আছে',
      tripped: 'মোটর ত্রুটির কারণে বন্ধ হয়েছে',
      requested: 'চালুর নির্দেশ দেওয়া হয়েছে, তবে নিশ্চিত হয়নি',
      absent: 'এই পুকুরে নেই',
      unknown: 'নিশ্চিত নয়',
      unavailable: 'উপলব্ধ নয়',
    },
    loadState: {
      normal: 'স্বাভাবিক',
      monitor: 'বেশি, নজর রাখুন',
      critical: 'গুরুতর, এখনই মোটর পরীক্ষা করুন',
      unavailable: 'উপলব্ধ নয়',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `পুকুরে অক্সিজেন নিরাপদ মাত্রায় আছে। এখন ${doVal} ${p.units.mgL} অক্সিজেন রয়েছে।`;
        case 'low_do':
          return `সতর্কতা! জলে অক্সিজেন কমে ${doVal} ${p.units.mgL} হয়েছে। এখনই এয়ারেটর পরীক্ষা করুন।`;
        case 'probe_lost':
          return 'মনোযোগ দিন! অক্সিজেন সেন্সর থেকে তথ্য আসছে না। মিটার দিয়ে পরীক্ষা করুন।';
        case 'motor_trip':
          return 'জরুরি সতর্কতা! মূল এয়ারেটর মোটর ট্রিপ করেছে। এখনই পরীক্ষা করুন।';
        case 'predictive':
          return `আগাম সতর্কতা! এখন অক্সিজেন ${doVal} আছে, তবে ৩০ মিনিটে ${fcVal} এ নামতে পারে।`;
        case 'stale':
          return 'সতর্কতা! ১৫ সেকেন্ডের বেশি নতুন তথ্য নেই। সংযোগ পরীক্ষা করুন।';
        case 'offline':
          return 'সতর্কতা! ডিভাইস অফলাইনে আছে। বিদ্যুৎ ও নেটওয়ার্ক পরীক্ষা করুন।';
        case 'usb':
          return 'ইউএসবির মাধ্যমে শুধু জলের তাপমাত্রা যুক্ত আছে।';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'অক্সিজেন তথ্য উপলব্ধ নয়।';
        return `জলে অক্সিজেন ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL}।`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'জলের তাপমাত্রা উপলব্ধ নয়।';
        return `জলের তাপমাত্রা ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC}।`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '৩০ মিনিটের পূর্বাভাস উপলব্ধ নয়।';
        return `৩০ মিনিট পর অক্সিজেন ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL} হওয়ার অনুমান।`;
      }
      if (key === 'primary') return `মূল এয়ারেটর ${aeratorText(frame.primary, stale, p)}।`;
      if (key === 'backup') return `ব্যাকআপ এয়ারেটর ${aeratorText(frame.backup, stale, p)}।`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'মোটর কারেন্ট উপলব্ধ নয়।';
        return `মোটর কারেন্ট ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}।`;
      }
      if (key === 'load') return `মোটর লোড ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}।`;
      if (key === 'ph') {
        if (!frame.ph) return 'পিএইচ তথ্য নেই।';
        return `শেষ পিএইচ ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} মিনিট আগে।`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'টিডিএস তথ্য নেই।';
        return `শেষ টিডিএস ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} মিনিট আগে।`;
      }
      if (stale || frame.energyKWh === null) return 'আজকের বিদ্যুৎ খরচ উপলব্ধ নয়।';
      return `আজকের বিদ্যুৎ খরচ ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}।`;
    },
  },

  'gu-IN': {
    nativeName: 'ગુજરાતી',
    digits: ['શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ'],
    point: 'દશાંશ',
    sources: {
      demo: 'નમૂના માહિતી.',
      usb: 'યુએસબી તાપમાન પરીક્ષણ.',
      live: 'તળાવની લાઇવ માહિતી.',
    },
    units: {
      mgL: 'મિલિગ્રામ પ્રતિ લિટર',
      degC: 'ડિગ્રી સેલ્સિયસ',
      amp: 'એમ્પિયર',
      kWh: 'કિલોવોટ કલાક',
    },
    aeratorState: {
      running: 'ચાલુ છે અને પુષ્ટિ થયેલ છે',
      off: 'બંધ છે',
      tripped: 'મોટર ખામીને કારણે બંધ છે',
      requested: 'ચાલુ કરવા સૂચના આપી છે, પરંતુ પુષ્ટિ બાકી છે',
      absent: 'આ તળાવમાં નથી',
      unknown: 'પુષ્ટિ થયેલ નથી',
      unavailable: 'ઉપલબ્ધ નથી',
    },
    loadState: {
      normal: 'સામાન્ય',
      monitor: 'વધારે છે, ધ્યાન રાખો',
      critical: 'ગંભીર, તરત મોટર તપાસો',
      unavailable: 'ઉપલબ્ધ નથી',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `પાણીમાં ઓક્સિજન સારા સ્તરે છે. અત્યારે ${doVal} ${p.units.mgL} છે.`;
        case 'low_do':
          return `ચેતવણી! પાણીમાં ઓક્સિજન ઘટીને ${doVal} ${p.units.mgL} થયો છે. તરત એરેટર તપાસો.`;
        case 'probe_lost':
          return 'ધ્યાન આપો! ઓક્સિજન સેન્સરની માહિતી મળતી નથી. મીટરથી તપાસો.';
        case 'motor_trip':
          return 'તાત્કાલિક ચેતવણી! મુખ્ય એરેટર મોટર બંધ પડી છે. તરત તપાસો.';
        case 'predictive':
          return `અગાઉથી ચેતવણી! અત્યારે ઓક્સિજન ${doVal} છે, પરંતુ 30 મિનિટમાં ${fcVal} થવાનો અંદાજ છે.`;
        case 'stale':
          return 'ચેતવણી! પંદર સેકન્ડથી નવી માહિતી નથી. કનેક્શન તપાસો.';
        case 'offline':
          return 'ચેતવણી! ઉપકરણ ઓફલાઇન છે. વીજળી અને નેટવર્ક તપાસો.';
        case 'usb':
          return 'યુએસબી દ્વારા ફક્ત પાણીનું તાપમાન જોડાયેલ છે.';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ઓક્સિજન ઉપલબ્ધ નથી.';
        return `પાણીમાં ઓક્સિજન ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} છે.`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'પાણીનું તાપમાન ઉપલબ્ધ નથી.';
        return `પાણીનું તાપમાન ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC} છે.`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '30 મિનિટનો અંદાજ ઉપલબ્ધ નથી.';
        return `30 મિનિટમાં ઓક્સિજનનો અંદાજ ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL} છે.`;
      }
      if (key === 'primary') return `મુખ્ય એરેટર ${aeratorText(frame.primary, stale, p)}.`;
      if (key === 'backup') return `બેકઅપ એરેટર ${aeratorText(frame.backup, stale, p)}.`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'મોટર કરંટ ઉપલબ્ધ નથી.';
        return `મોટર કરંટ ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp} છે.`;
      }
      if (key === 'load') return `મોટર ભાર ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}.`;
      if (key === 'ph') {
        if (!frame.ph) return 'પી એચ નોંધ નથી.';
        return `છેલ્લો પી એચ ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} મિનિટ પહેલાં.`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'ટીડીએસ નોંધ નથી.';
        return `છેલ્લો ટીડીએસ ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} મિનિટ પહેલાં.`;
      }
      if (stale || frame.energyKWh === null) return 'આજનો વીજ વપરાશ ઉપલબ્ધ નથી.';
      return `આજનો વીજ વપરાશ ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh} છે.`;
    },
  },

  'or-IN': {
    nativeName: 'ଓଡ଼ିଆ',
    digits: ['ଶୂନ', 'ଏକ', 'ଦୁଇ', 'ତିନି', 'ଚାରି', 'ପାଞ୍ଚ', 'ଛଅ', 'ସାତ', 'ଆଠ', 'ନଅ'],
    point: 'ଦଶମିକ',
    sources: {
      demo: 'ନମୁନା ତଥ୍ୟ।',
      usb: 'ୟୁଏସବି ତାପମାତ୍ରା ପରୀକ୍ଷା।',
      live: 'ପୋଖରୀ ସିଧାସଳଖ ତଥ୍ୟ।',
    },
    units: {
      mgL: 'ମିଲିଗ୍ରାମ ପ୍ରତି ଲିଟର',
      degC: 'ଡିଗ୍ରୀ ସେଲସିୟସ୍',
      amp: 'ଆମ୍ପିୟର',
      kWh: 'କିଲୋୱାଟ ଘଣ୍ଟା',
    },
    aeratorState: {
      running: 'ଚାଲୁଅଛି ଏବଂ ନିଶ୍ଚିତ ହୋଇଛି',
      off: 'ବନ୍ଦ ଅଛି',
      tripped: 'ମୋଟର ତ୍ରୁଟି ଯୋଗୁଁ ବନ୍ଦ ହୋଇଛି',
      requested: 'ଚାଲୁ କରିବାକୁ କୁହାଯାଇଛି, କିନ୍ତୁ ନିଶ୍ଚିତ ହୋଇନାହିଁ',
      absent: 'ଏହି ପୋଖରୀରେ ନାହିଁ',
      unknown: 'ନିଶ୍ଚିତ ନୁହେଁ',
      unavailable: 'ଉପଲବ୍ଧ ନାହିଁ',
    },
    loadState: {
      normal: 'ସାଧାରଣ',
      monitor: 'ଅଧିକ ଅଛି, ନଜର ରଖନ୍ତୁ',
      critical: 'ଗୁରୁତର, ତୁରନ୍ତ ମୋଟର ଯାଞ୍ଚ କରନ୍ତୁ',
      unavailable: 'ଉପଲବ୍ଧ ନାହିଁ',
    },
    alarmSentence: (alarm, frame, p) => {
      const doVal = frame.doMgL !== null ? formatSpokenDecimal(frame.doMgL, p) : '';
      const fcVal = frame.forecast30MgL !== null ? formatSpokenDecimal(frame.forecast30MgL, p) : '';
      switch (alarm) {
        case 'ok':
          return `ପୋଖରୀ ପାଣିରେ ଅମ୍ଳଜାନ ଭଲ ଅଛି। ବର୍ତ୍ତମାନ ${doVal} ${p.units.mgL} ଅଛି।`;
        case 'low_do':
          return `ସତର୍କତା! ପାଣିରେ ଅମ୍ଳଜାନ କମି ${doVal} ${p.units.mgL} ହୋଇଛି। ତୁରନ୍ତ ଏରେଟର ଯାଞ୍ଚ କରନ୍ତୁ।`;
        case 'probe_lost':
          return 'ଧ୍ୟାନ ଦିଅନ୍ତୁ! ଅମ୍ଳଜାନ ସେନ୍ସର ତଥ୍ୟ ମିଳୁନାହିଁ। ମିଟରରେ ଯାଞ୍ଚ କରନ୍ତୁ।';
        case 'motor_trip':
          return 'ଜରୁରୀ ସତର୍କତା! ମୁଖ୍ୟ ଏରେଟର ମୋଟର ବନ୍ଦ ହୋଇଯାଇଛି। ତୁରନ୍ତ ଯାଞ୍ଚ କରନ୍ତୁ।';
        case 'predictive':
          return `ପୂର୍ବ ସତର୍କତା! ବର୍ତ୍ତମାନ ଅମ୍ଳଜାନ ${doVal} ଅଛି, କିନ୍ତୁ ୩୦ ମିନିଟରେ ${fcVal} କୁ କମିପାରେ।`;
        case 'stale':
          return 'ସତର୍କତା! ୧୫ ସେକେଣ୍ଡରୁ ନୂଆ ତଥ୍ୟ ନାହିଁ। ସଂଯୋଗ ଯାଞ୍ଚ କରନ୍ତୁ।';
        case 'offline':
          return 'ସତର୍କତା! ଯନ୍ତ୍ର ଅଫଲାଇନ୍ ଅଛି। ବିଦ୍ୟୁତ୍ ଏବଂ ନେଟୱାର୍କ ଯାଞ୍ଚ କରନ୍ତୁ।';
        case 'usb':
          return 'ୟୁଏସବି ଦ୍ୱାରା କେବଳ ପାଣିର ତାପମାତ୍ରା ଯୋଡ଼ା ଯାଇଛି।';
      }
    },
    readingSentence: (key, frame, mode, ageSec, p) => {
      const stale = mode !== 'demo' && ageSec > 15;
      if (key === 'doMgL') {
        if (stale || frame.doQuality !== 'valid' || frame.doMgL === null) return 'ଅମ୍ଳଜାନ ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।';
        return `ପାଣିରେ ଅମ୍ଳଜାନ ${formatSpokenDecimal(frame.doMgL, p)} ${p.units.mgL} ଅଛି।`;
      }
      if (key === 'tempC') {
        if (stale || frame.tempC === null) return 'ପାଣିର ତାପମାତ୍ରା ଉପଲବ୍ଧ ନାହିଁ।';
        return `ପାଣିର ତାପମାତ୍ରା ${formatSpokenDecimal(frame.tempC, p)} ${p.units.degC}।`;
      }
      if (key === 'forecast30MgL') {
        if (stale || frame.forecast30MgL === null || !frame.modelId) return '୩୦ ମିନିଟ୍ ଅନୁମାନ ଉପଲବ୍ଧ ନାହିଁ।';
        return `୩୦ ମିନିଟରେ ଅମ୍ଳଜାନ ଅନୁମାନ ${formatSpokenDecimal(frame.forecast30MgL, p)} ${p.units.mgL}।`;
      }
      if (key === 'primary') return `ମୁଖ୍ୟ ଏରେଟର ${aeratorText(frame.primary, stale, p)}।`;
      if (key === 'backup') return `ବ୍ୟାକଅପ୍ ଏରେଟର ${aeratorText(frame.backup, stale, p)}।`;
      if (key === 'currentA') {
        if (stale || frame.currentA === null) return 'ମୋଟର କରେଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ।';
        return `ମୋଟର କରେଣ୍ଟ ${formatSpokenDecimal(frame.currentA, p)} ${p.units.amp}।`;
      }
      if (key === 'load') return `ମୋଟର ଭାର ${stale || !frame.load ? p.loadState.unavailable : p.loadState[frame.load]}।`;
      if (key === 'ph') {
        if (!frame.ph) return 'ପିଏଚ୍ ତଥ୍ୟ ନାହିଁ।';
        return `ଶେଷ ପିଏଚ୍ ${formatSpokenDecimal(frame.ph.value, p)}, ${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} ମିନିଟ୍ ପୂର୍ବେ।`;
      }
      if (key === 'tdsMgL') {
        if (!frame.tdsMgL) return 'ଟିଡିଏସ୍ ତଥ୍ୟ ନାହିଁ।';
        return `ଶେଷ ଟିଡିଏସ୍ ${formatSpokenDecimal(frame.tdsMgL.value, p)} ${p.units.mgL}, ${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} ମିନିଟ୍ ପୂର୍ବେ।`;
      }
      if (stale || frame.energyKWh === null) return 'ଆଜିର ବିଦ୍ୟୁତ୍ ବ୍ୟବହାର ଉପଲବ୍ଧ ନାହିଁ।';
      return `ଆଜିର ବିଦ୍ୟୁତ୍ ବ୍ୟବହାର ${formatSpokenDecimal(frame.energyKWh, p)} ${p.units.kWh}।`;
    },
  },
};

export function buildFarmerTranscript(
  target: ReadingKey | 'summary' | 'all',
  frame: TelemetryFrame,
  voiceLang: VoiceLangCode,
  mode: SourceMode,
  ageSec: number
): string {
  const pack = SPEECH_PACKS[voiceLang] ?? SPEECH_PACKS['en-IN'];
  const alarm = computeAlarmState(frame, mode, ageSec);
  const parts: string[] = [pack.sources[mode], pack.alarmSentence(alarm, frame, pack)];

  if (target === 'summary') {
    const summaryKeys: ReadingKey[] = mode === 'usb' ? ['tempC'] : ['primary', 'tempC'];
    summaryKeys.forEach((k) => parts.push(pack.readingSentence(k, frame, mode, ageSec, pack)));
  } else if (target === 'all') {
    const allKeys: ReadingKey[] =
      mode === 'usb'
        ? ['tempC']
        : [
            'doMgL',
            'primary',
            'backup',
            'tempC',
            'forecast30MgL',
            'load',
            'currentA',
            'ph',
            'tdsMgL',
            'energyKWh',
          ];
    allKeys.forEach((k) => parts.push(pack.readingSentence(k, frame, mode, ageSec, pack)));
  } else {
    // Individual reading tap: replace summary with source + specific reading (+ action if urgent)
    return [pack.sources[mode], pack.readingSentence(target, frame, mode, ageSec, pack)].join(' ');
  }

  return parts.join(' ');
}
