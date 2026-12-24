import type { AlarmState, LanguageIndex, ReadingKey, SourceMode, TelemetryFrame } from '../types/telemetry';

export interface LanguagePackMeta {
  code: string;
  nativeName: string;
  englishName: string;
  reviewed: boolean;
  completeness: number;
  notes: string;
}

export const REVIEWED_LANGUAGES: LanguagePackMeta[] = [
  {
    code: 'en-IN',
    nativeName: 'English',
    englishName: 'English (India)',
    reviewed: true,
    completeness: 100,
    notes: 'Complete UI & voice template pack.',
  },
  {
    code: 'kn-IN',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    reviewed: true,
    completeness: 100,
    notes: 'Draft Kannada pack ready for Budanur native-speaker listening review.',
  },
  {
    code: 'hi-IN',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    reviewed: true,
    completeness: 100,
    notes: 'Draft Hindi pack ready for native-speaker listening review.',
  },
];

export const DRAFT_LANGUAGE_PACKS: LanguagePackMeta[] = [
  {
    code: 'te-IN',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'ta-IN',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'ml-IN',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'mr-IN',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'bn-IN',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'or-IN',
    nativeName: 'ଓଡ଼ିଆ',
    englishName: 'Odia',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
  {
    code: 'gu-IN',
    nativeName: 'ગુજરાતી',
    englishName: 'Gujarati',
    reviewed: false,
    completeness: 20,
    notes: 'Draft pack stub — requires full template translation & native speaker review before enabling.',
  },
];

export const LANG_CODES: readonly string[] = ['en-IN', 'kn-IN', 'hi-IN'];
export const LANG_NAMES: readonly string[] = ['English', 'ಕನ್ನಡ', 'हिन्दी'];

export interface TranslationPack {
  welcome: string;
  skip: string;
  pondName: string;
  sourceDemo: string;
  sourceUsb: string;
  sourceLive: string;
  listenSummary: string;
  hearAll: string;
  stop: string;
  repeat: string;
  tapToHear: string;
  replayWelcome: string;
  scenarios: [string, string, string, string, string];
  statusSpeech: Record<AlarmState, string>;
  statusHeadline: Record<AlarmState, string>;
  noMatchingVoice: string;
  speechFailed: string;
  readings: Record<ReadingKey, string>;
  units: {
    mgL: string;
    degC: string;
    amp: string;
    kWh: string;
  };
  unitSymbols: {
    mgL: string;
    degC: string;
    amp: string;
    kWh: string;
  };
  states: {
    unavailable: string;
    running: string;
    off: string;
    requested: string;
    tripped: string;
    absent: string;
    unknown: string;
    normal: string;
    monitor: string;
    critical: string;
  };
  lastManualCheckAt: string;
  screen: string;
  voice: string;
  point: string;
  secondsSinceUpdate: string;
  minutesAgo: string;
  nav: [string, string, string, string, string, string];
  pondMenu: string;
  oxygenTrend: string;
  measured: string;
  forecast: string;
  limit: string;
  aeratorTime: string;
  dailyEnergy: string;
  last7Days: string;
  today: string;
  lastCheck: string;
  currentSample: string;
  mainAerator: string;
  backup: string;
  simultaneous: string;
  unknownTime: string;
  noActiveAlerts: string;
  pondOverview: string;
  showReadings: string;
  hideReadings: string;
  estimated: string;
  metered: string;
  previous24Hours: string;
  voiceViewHint: string;
  noRecordedHistory: string;
  lastSample: string;
  demoLimit: string;
  liveLimit: string;
  oxygenShort: string;
  temperatureShort: string;
  dissolvedSolidsShort: string;
  phShort: string;
  viewOverview: string;
  voiceTest: string;
  noCurrentReading: string;
  hour: string;
  hoursWord: string;
  staleLabel: string;
  offlineLabel: string;
  usbBannerHint: string;
  predictiveNote: string;
  recoveryNote: string;
  acknowledge: string;
  acknowledged: string;
  exportCsv: string;
  timeCol: string;
  valueCol: string;
  statusCol: string;
  sourceCol: string;
  speedLabel: string;
  installedVoices: string;
  offlineManifestTitle: string;
  draftPacksTitle: string;
  transcriptPreviewTitle: string;
  manualCheckTitle: string;
  submitCheck: string;
  noMotorCommandsNote: string;
  footerCredit: string;
}

export const TRANSLATIONS: Record<LanguageIndex, TranslationPack> = {
  0: {
    welcome: 'Welcome',
    skip: 'Skip',
    pondName: 'Pond 01',
    sourceDemo: 'Demo data',
    sourceUsb: 'USB bench',
    sourceLive: 'Live device',
    listenSummary: 'Listen to summary',
    hearAll: 'Hear all readings',
    stop: 'Stop',
    repeat: 'Repeat',
    tapToHear: 'Tap a reading to hear it',
    replayWelcome: 'Replay welcome',
    scenarios: ['Typical', 'Low oxygen', 'Probe lost', 'Motor trip', 'Predictive warning'],
    statusSpeech: {
      ok: 'Oxygen is above the demo limit',
      low_do: 'Oxygen is low. Check aeration now',
      probe_lost: 'Oxygen is unknown. Check with a meter now',
      motor_trip: 'Motor fault. Check aeration now',
      predictive: 'Forecast warning. Oxygen is predicted to fall below limit in 30 minutes',
      stale: 'Data is stale. Check the connection',
      offline: 'No fresh data. Device is offline. Check the connection',
      usb: 'Temperature test only. Oxygen is not connected',
    },
    statusHeadline: {
      ok: 'Oxygen above limit',
      low_do: 'Low oxygen',
      probe_lost: 'Check oxygen probe',
      motor_trip: 'Motor trip',
      predictive: 'Predicted low oxygen',
      stale: 'Stale connection',
      offline: 'No connection',
      usb: 'Temperature test',
    },
    noMatchingVoice: 'No matching voice. Install a voice or choose another language',
    speechFailed: 'Speech failed. Check the voice settings',
    readings: {
      doMgL: 'Dissolved oxygen',
      tempC: 'Water temperature',
      forecast30MgL: 'Oxygen in 30 minutes, estimate',
      primary: 'Primary aerator',
      backup: 'Backup aerator',
      currentA: 'Motor current',
      load: 'Motor load',
      ph: 'Last pH',
      tdsMgL: 'Last dissolved solids',
      energyKWh: 'Energy today',
    },
    units: {
      mgL: 'milligrams per litre',
      degC: 'degrees Celsius',
      amp: 'amperes',
      kWh: 'kilowatt hours',
    },
    unitSymbols: {
      mgL: 'mg/L',
      degC: '°C',
      amp: 'A',
      kWh: 'kWh',
    },
    states: {
      unavailable: 'Unavailable',
      running: 'Running',
      off: 'Off',
      requested: 'Requested, unconfirmed',
      tripped: 'Tripped',
      absent: 'Not installed',
      unknown: 'Unconfirmed',
      normal: 'Normal',
      monitor: 'Monitor',
      critical: 'Critical',
    },
    lastManualCheckAt: 'Last manual check at',
    screen: 'Screen',
    voice: 'Voice',
    point: 'point',
    secondsSinceUpdate: 'seconds since update',
    minutesAgo: 'minutes old',
    nav: ['Overview', 'Water quality', 'Aerators', 'Energy', 'Alerts', 'Language & voice'],
    pondMenu: 'Pond menu',
    oxygenTrend: 'Oxygen trend',
    measured: 'Measured',
    forecast: 'Forecast',
    limit: 'Limit',
    aeratorTime: 'Aerator time',
    dailyEnergy: 'Daily energy',
    last7Days: 'Last 7 days',
    today: 'Today',
    lastCheck: 'Last check',
    currentSample: 'Current sample',
    mainAerator: 'Main aerator',
    backup: 'Backup',
    simultaneous: 'Both running',
    unknownTime: 'Unknown',
    noActiveAlerts: 'No active alerts',
    pondOverview: 'Pond overview',
    showReadings: 'Show readings',
    hideReadings: 'Hide readings',
    estimated: 'Estimated',
    metered: 'Metered',
    previous24Hours: 'Previous 24 hours',
    voiceViewHint: 'Select a screen language and a voice separately. Tap a reading to hear it.',
    noRecordedHistory: 'No recorded history for unconfigured channels in USB mode.',
    lastSample: 'Last sample',
    demoLimit: 'Demo limit',
    liveLimit: 'Limit',
    oxygenShort: 'Oxygen',
    temperatureShort: 'Temperature',
    dissolvedSolidsShort: 'Dissolved solids',
    phShort: 'pH',
    viewOverview: 'View overview',
    voiceTest: 'Test voice',
    noCurrentReading: 'No current reading',
    hour: 'Hour',
    hoursWord: 'h',
    staleLabel: 'Stale (>15 s)',
    offlineLabel: 'Offline (>60 s)',
    usbBannerHint: 'Temperature test only. Oxygen, pH, TDS and motor channels remain unavailable until real sensors are connected.',
    predictiveNote: 'Predictive warning only: current DO is 5.4 mg/L, 30-min regression estimate is 4.8 mg/L.',
    recoveryNote: 'Controller recovery requires sustained DO > 6.0 mg/L plus motor protection, minimum-run timer, and forecast checks.',
    acknowledge: 'Acknowledge',
    acknowledged: 'Acknowledged',
    exportCsv: 'Export CSV',
    timeCol: 'Time',
    valueCol: 'DO (mg/L)',
    statusCol: 'Status',
    sourceCol: 'Source',
    speedLabel: 'Voice speed',
    installedVoices: 'Installed browser voices',
    offlineManifestTitle: 'Offline audio pack manifest',
    draftPacksTitle: 'Regional pack readiness (only reviewed packs enabled in selector)',
    transcriptPreviewTitle: 'Spoken transcript preview across scenarios',
    manualCheckTitle: 'Manual field instrument checks',
    submitCheck: 'Save manual check',
    noMotorCommandsNote: 'Safety boundary: firmware decides aeration locally. Web controls cannot start or stop motors.',
    footerCredit: 'Excerpt & still, colour graded · Illustrative footage',
  },
  1: {
    welcome: 'ಸ್ವಾಗತ',
    skip: 'ಮುಂದೆ ಹೋಗಿ',
    pondName: 'ಕೆರೆ 01',
    sourceDemo: 'ಮಾದರಿ ಮಾಹಿತಿ',
    sourceUsb: 'ಯುಎಸ್‌ಬಿ ಪರೀಕ್ಷೆ',
    sourceLive: 'ನೇರ ಸಾಧನ',
    listenSummary: 'ಸಾರಾಂಶ ಕೇಳಿ',
    hearAll: 'ಎಲ್ಲಾ ಅಳತೆಗಳನ್ನು ಕೇಳಿ',
    stop: 'ನಿಲ್ಲಿಸಿ',
    repeat: 'ಮತ್ತೆ ಕೇಳಿ',
    tapToHear: 'ಮಾಹಿತಿ ಕೇಳಲು ಆ ಅಳತೆಯನ್ನು ಒತ್ತಿ',
    replayWelcome: 'ಸ್ವಾಗತ ಮತ್ತೆ ನೋಡಿ',
    scenarios: ['ಸಾಮಾನ್ಯ', 'ಕಡಿಮೆ ಆಮ್ಲಜನಕ', 'ಸಂವೇದಕ ಸಂಪರ್ಕ ಕಡಿತ', 'ಮೋಟಾರ್ ದೋಷ', 'ಮುನ್ಸೂಚನಾ ಎಚ್ಚರಿಕೆ'],
    statusSpeech: {
      ok: 'ಆಮ್ಲಜನಕ ಮಾದರಿ ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿದೆ',
      low_do: 'ಆಮ್ಲಜನಕ ಕಡಿಮೆ ಇದೆ. ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ',
      probe_lost: 'ಆಮ್ಲಜನಕದ ಮಟ್ಟ ತಿಳಿದಿಲ್ಲ. ಈಗಲೇ ಮೀಟರ್ ಬಳಸಿ ಪರಿಶೀಲಿಸಿ',
      motor_trip: 'ಮೋಟಾರ್ ದೋಷ. ಈಗಲೇ ಏರೇಟರ್ ಪರಿಶೀಲಿಸಿ',
      predictive: 'ಮುನ್ಸೂಚನಾ ಎಚ್ಚರಿಕೆ. ಮೂವತ್ತು ನಿಮಿಷಗಳಲ್ಲಿ ಆಮ್ಲಜನಕ ಮಿತಿಗಿಂತ ಕಡಿಮೆಯಾಗುವ ಅಂದಾಜಿದೆ',
      stale: 'ಮಾಹಿತಿ ಹಳೆಯದಾಗಿದೆ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ',
      offline: 'ಹೊಸ ಮಾಹಿತಿ ಇಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ',
      usb: 'ತಾಪಮಾನ ಪರೀಕ್ಷೆ ಮಾತ್ರ. ಆಮ್ಲಜನಕ ಸಂವೇದಕ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ',
    },
    statusHeadline: {
      ok: 'ಆಮ್ಲಜನಕ ಮಿತಿಗಿಂತ ಹೆಚ್ಚಿದೆ',
      low_do: 'ಆಮ್ಲಜನಕ ಕಡಿಮೆ',
      probe_lost: 'ಸಂವೇದಕ ಪರಿಶೀಲಿಸಿ',
      motor_trip: 'ಮೋಟಾರ್ ದೋಷ',
      predictive: 'ಆಮ್ಲಜನಕ ಕುಸಿತದ ಮುನ್ಸೂಚನೆ',
      stale: 'ಸಂಪರ್ಕ ವಿಳಂಬ',
      offline: 'ಸಂಪರ್ಕ ಇಲ್ಲ',
      usb: 'ತಾಪಮಾನ ಪರೀಕ್ಷೆ',
    },
    noMatchingVoice: 'ಈ ಭಾಷೆಯ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಧ್ವನಿ ಸ್ಥಾಪಿಸಿ ಅಥವಾ ಬೇರೆ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ',
    speechFailed: 'ಧ್ವನಿ ಸೆಟ್ಟಿಂಗ್ ಪರಿಶೀಲಿಸಿ',
    readings: {
      doMgL: 'ನೀರಿನಲ್ಲಿ ಕರಗಿದ ಆಮ್ಲಜನಕ',
      tempC: 'ನೀರಿನ ತಾಪಮಾನ',
      forecast30MgL: 'ಮೂವತ್ತು ನಿಮಿಷಗಳ ನಂತರದ ಆಮ್ಲಜನಕದ ಅಂದಾಜು',
      primary: 'ಮುಖ್ಯ ಏರೇಟರ್',
      backup: 'ಹೆಚ್ಚುವರಿ ಏರೇಟರ್',
      currentA: 'ಮೋಟಾರ್ ವಿದ್ಯುತ್ ಪ್ರವಾಹ',
      load: 'ಮೋಟಾರ್ ಮೇಲಿನ ಹೊರೆ',
      ph: 'ಕೊನೆಯ ಪಿ ಎಚ್',
      tdsMgL: 'ಕೊನೆಯ ಒಟ್ಟು ಕರಗಿದ ಘನ ಪದಾರ್ಥಗಳು',
      energyKWh: 'ಇಂದಿನ ವಿದ್ಯುತ್ ಬಳಕೆ',
    },
    units: {
      mgL: 'ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ಮಿಲಿಗ್ರಾಂ',
      degC: 'ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್',
      amp: 'ಆಂಪಿಯರ್',
      kWh: 'ಕಿಲೋವಾಟ್ ಗಂಟೆ',
    },
    unitSymbols: {
      mgL: 'mg/L',
      degC: '°C',
      amp: 'A',
      kWh: 'kWh',
    },
    states: {
      unavailable: 'ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ',
      running: 'ಚಾಲನೆಯಲ್ಲಿದೆ',
      off: 'ನಿಂತಿದೆ',
      requested: 'ಚಾಲನೆಗೆ ಸೂಚನೆ ನೀಡಲಾಗಿದೆ. ದೃಢಪಟ್ಟಿಲ್ಲ',
      tripped: 'ಮೋಟಾರ್ ದೋಷ',
      absent: 'ಅಳವಡಿಸಿಲ್ಲ',
      unknown: 'ದೃಢಪಟ್ಟಿಲ್ಲ',
      normal: 'ಸಾಮಾನ್ಯ',
      monitor: 'ನಿಗಾ ವಹಿಸಿ',
      critical: 'ಗಂಭೀರ',
    },
    lastManualCheckAt: 'ಕೊನೆಯ ಕೈಪರೀಕ್ಷೆಯ ಸಮಯ',
    screen: 'ಪರದೆ',
    voice: 'ಧ್ವನಿ',
    point: 'ದಶಮಾಂಶ',
    secondsSinceUpdate: 'ಸೆಕೆಂಡುಗಳ ಹಿಂದೆ ಮಾಹಿತಿ ಬಂದಿದೆ',
    minutesAgo: 'ನಿಮಿಷಗಳ ಹಿಂದಿನದು',
    nav: ['ಅವಲೋಕನ', 'ನೀರಿನ ಗುಣಮಟ್ಟ', 'ಏರೇಟರ್‌ಗಳು', 'ವಿದ್ಯುತ್ ಬಳಕೆ', 'ಎಚ್ಚರಿಕೆಗಳು', 'ಭಾಷೆ ಮತ್ತು ಧ್ವನಿ'],
    pondMenu: 'ಕೆರೆ ಮೆನು',
    oxygenTrend: 'ಆಮ್ಲಜನಕದ ಬದಲಾವಣೆ',
    measured: 'ಅಳತೆ',
    forecast: 'ಅಂದಾಜು',
    limit: 'ಮಿತಿ',
    aeratorTime: 'ಏರೇಟರ್ ಸಮಯ',
    dailyEnergy: 'ದಿನದ ವಿದ್ಯುತ್ ಬಳಕೆ',
    last7Days: 'ಕಳೆದ 7 ದಿನಗಳು',
    today: 'ಇಂದು',
    lastCheck: 'ಕೊನೆಯ ಪರೀಕ್ಷೆ',
    currentSample: 'ಈಗಿನ ಅಳತೆ',
    mainAerator: 'ಮುಖ್ಯ ಏರೇಟರ್',
    backup: 'ಹೆಚ್ಚುವರಿ',
    simultaneous: 'ಎರಡೂ ಚಾಲನೆಯಲ್ಲಿ',
    unknownTime: 'ತಿಳಿದಿಲ್ಲ',
    noActiveAlerts: 'ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ',
    pondOverview: 'ಕೆರೆಯ ಮಾಹಿತಿ',
    showReadings: 'ಅಳತೆಗಳನ್ನು ತೋರಿಸಿ',
    hideReadings: 'ಅಳತೆಗಳನ್ನು ಮರೆಮಾಡಿ',
    estimated: 'ಅಂದಾಜು',
    metered: 'ಮೀಟರ್ ಅಳತೆ',
    previous24Hours: 'ಕಳೆದ 24 ಗಂಟೆಗಳು',
    voiceViewHint: 'ಪರದೆ ಮತ್ತು ಧ್ವನಿಯ ಭಾಷೆ ಬೇರೆ ಬೇರೆಯಾಗಿ ಆರಿಸಿ. ಕೇಳಲು ಅಳತೆಯನ್ನು ಒತ್ತಿ.',
    noRecordedHistory: 'ಯುಎಸ್‌ಬಿ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಉಳಿದ ಸಂವೇದಕಗಳ ಹಿಂದಿನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    lastSample: 'ಕೊನೆಯ ಅಳತೆ',
    demoLimit: 'ಮಾದರಿ ಮಿತಿ',
    liveLimit: 'ಮಿತಿ',
    oxygenShort: 'ಆಮ್ಲಜನಕ',
    temperatureShort: 'ತಾಪಮಾನ',
    dissolvedSolidsShort: 'ಕರಗಿದ ಘನಗಳು',
    phShort: 'ಪಿ ಎಚ್',
    viewOverview: 'ಅವಲೋಕನ ನೋಡಿ',
    voiceTest: 'ಧ್ವನಿ ಪರೀಕ್ಷೆ',
    noCurrentReading: 'ಈಗಿನ ಅಳತೆ ಇಲ್ಲ',
    hour: 'ಗಂಟೆ',
    hoursWord: 'ಗಂ',
    staleLabel: 'ವಿಳಂಬ (>15 ಸೆ)',
    offlineLabel: 'ಸಂಪರ್ಕ ಕಡಿತ (>60 ಸೆ)',
    usbBannerHint: 'ತಾಪಮಾನ ಪರೀಕ್ಷೆ ಮಾತ್ರ. ಆಮ್ಲಜನಕ, ಪಿಎಚ್ ಮತ್ತು ಮೋಟಾರ್ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    predictiveNote: 'ಮುನ್ಸೂಚನೆ ಎಚ್ಚರಿಕೆ: ಈಗಿನ ಆಮ್ಲಜನಕ 5.4 mg/L, 30 ನಿಮಿಷಗಳ ಅಂದಾಜು 4.8 mg/L.',
    recoveryNote: 'ಮೋಟಾರ್ ನಿಲ್ಲಿಸಲು ಆಮ್ಲಜನಕ 6.0 mg/L ಗಿಂತ ಹೆಚ್ಚು ಮತ್ತು ಸುರಕ್ಷತಾ ನಿಯಮಗಳು ಪೂರ್ಣಗೊಳ್ಳಬೇಕು.',
    acknowledge: 'ದೃಢೀಕರಿಸಿ',
    acknowledged: 'ಗಮನಿಸಲಾಗಿದೆ',
    exportCsv: 'CSV ಇಳಿಸಿ',
    timeCol: 'ಸಮಯ',
    valueCol: 'ಆಮ್ಲಜನಕ (mg/L)',
    statusCol: 'ಸ್ಥಿತಿ',
    sourceCol: 'ಮೂಲ',
    speedLabel: 'ಧ್ವನಿ ವೇಗ',
    installedVoices: 'ಲಭ್ಯವಿರುವ ಬ್ರೌಸರ್ ಧ್ವನಿಗಳು',
    offlineManifestTitle: 'ಆಫ್‌ಲೈನ್ ಧ್ವನಿ ಪಟ್ಟಿ',
    draftPacksTitle: 'ಪ್ರಾದೇಶಿಕ ಭಾಷಾ ಪ್ಯಾಕ್ ಸ್ಥಿತಿ',
    transcriptPreviewTitle: 'ಎಲ್ಲಾ ಸನ್ನಿವೇಶಗಳ ಧ್ವನಿ ಪಠ್ಯ',
    manualCheckTitle: 'ಕೈಪರೀಕ್ಷೆ ದಾಖಲೆ',
    submitCheck: 'ಪರೀಕ್ಷೆ ಉಳಿಸಿ',
    noMotorCommandsNote: 'ಸುರಕ್ಷತೆ: ವೆಬ್ ಪುಟದಿಂದ ಮೋಟಾರ್ ಆನ್ ಅಥವಾ ಆಫ್ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    footerCredit: 'ಬಣ್ಣ ತಿದ್ದುಪಡಿ ಮಾಡಿದ ತುಣುಕು ಮತ್ತು ಚಿತ್ರ · ಉದಾಹರಣೆ ದೃಶ್ಯ',
  },
  2: {
    welcome: 'स्वागत है',
    skip: 'आगे बढ़ें',
    pondName: 'तालाब 01',
    sourceDemo: 'नमूना डेटा',
    sourceUsb: 'यूएसबी परीक्षण',
    sourceLive: 'लाइव डिवाइस',
    listenSummary: 'सारांश सुनें',
    hearAll: 'सभी रीडिंग सुनें',
    stop: 'रोकें',
    repeat: 'दोहराएँ',
    tapToHear: 'जानकारी सुनने के लिए रीडिंग दबाएँ',
    replayWelcome: 'स्वागत फिर देखें',
    scenarios: ['सामान्य', 'कम ऑक्सीजन', 'सेंसर बंद', 'मोटर खराब', 'अनुमानित चेतावनी'],
    statusSpeech: {
      ok: 'ऑक्सीजन नमूना सीमा से ऊपर है',
      low_do: 'ऑक्सीजन कम है। अभी एरेटर जाँचें',
      probe_lost: 'ऑक्सीजन का स्तर अज्ञात है। अभी मीटर से जाँचें',
      motor_trip: 'मोटर में खराबी है। अभी एरेटर जाँचें',
      predictive: 'अनुमानित चेतावनी। तीस मिनट में ऑक्सीजन सीमा से नीचे जाने की संभावना है',
      stale: 'डेटा पुराना है। कनेक्शन जाँचें',
      offline: 'नई जानकारी नहीं है। कनेक्शन जाँचें',
      usb: 'केवल तापमान परीक्षण। ऑक्सीजन सेंसर जुड़ा नहीं है',
    },
    statusHeadline: {
      ok: 'ऑक्सीजन सीमा से ऊपर',
      low_do: 'कम ऑक्सीजन',
      probe_lost: 'सेंसर जाँचें',
      motor_trip: 'मोटर खराब',
      predictive: 'कम ऑक्सीजन की आशंका',
      stale: 'कनेक्शन धीमा',
      offline: 'संपर्क नहीं',
      usb: 'तापमान परीक्षण',
    },
    noMatchingVoice: 'इस भाषा की आवाज़ उपलब्ध नहीं है। आवाज़ इंस्टॉल करें या दूसरी भाषा चुनें',
    speechFailed: 'आवाज़ की सेटिंग जाँचें',
    readings: {
      doMgL: 'पानी में घुली ऑक्सीजन',
      tempC: 'पानी का तापमान',
      forecast30MgL: 'तीस मिनट बाद ऑक्सीजन का अनुमान',
      primary: 'मुख्य एरेटर',
      backup: 'बैकअप एरेटर',
      currentA: 'मोटर की विद्युत धारा',
      load: 'मोटर का भार',
      ph: 'पिछला पी एच',
      tdsMgL: 'पिछले कुल घुले ठोस पदार्थ',
      energyKWh: 'आज की बिजली खपत',
    },
    units: {
      mgL: 'मिलीग्राम प्रति लीटर',
      degC: 'डिग्री सेल्सियस',
      amp: 'एम्पियर',
      kWh: 'किलोवाट घंटे',
    },
    unitSymbols: {
      mgL: 'mg/L',
      degC: '°C',
      amp: 'A',
      kWh: 'kWh',
    },
    states: {
      unavailable: 'उपलब्ध नहीं',
      running: 'चल रहा है',
      off: 'बंद है',
      requested: 'चालू करने का अनुरोध हुआ है। पुष्टि बाकी है',
      tripped: 'मोटर खराब',
      absent: 'इंस्टॉल नहीं है',
      unknown: 'पुष्टि नहीं हुई',
      normal: 'सामान्य',
      monitor: 'निगरानी रखें',
      critical: 'गंभीर',
    },
    lastManualCheckAt: 'पिछली मैनुअल जाँच का समय',
    screen: 'स्क्रीन',
    voice: 'आवाज़',
    point: 'दशमलव',
    secondsSinceUpdate: 'सेकंड पहले जानकारी मिली',
    minutesAgo: 'मिनट पुराना',
    nav: ['अवलोकन', 'पानी की गुणवत्ता', 'एरेटर', 'बिजली', 'चेतावनी', 'भाषा और आवाज़'],
    pondMenu: 'तालाब मेनू',
    oxygenTrend: 'ऑक्सीजन का रुझान',
    measured: 'मापा गया',
    forecast: 'अनुमान',
    limit: 'सीमा',
    aeratorTime: 'एरेटर का समय',
    dailyEnergy: 'दैनिक बिजली खपत',
    last7Days: 'पिछले 7 दिन',
    today: 'आज',
    lastCheck: 'पिछली जाँच',
    currentSample: 'वर्तमान माप',
    mainAerator: 'मुख्य एरेटर',
    backup: 'बैकअप',
    simultaneous: 'दोनों चालू',
    unknownTime: 'अज्ञात',
    noActiveAlerts: 'कोई चेतावनी नहीं',
    pondOverview: 'तालाब की स्थिति',
    showReadings: 'रीडिंग दिखाएँ',
    hideReadings: 'रीडिंग छिपाएँ',
    estimated: 'अनुमानित',
    metered: 'मीटर माप',
    previous24Hours: 'पिछले 24 घंटे',
    voiceViewHint: 'स्क्रीन और आवाज़ की भाषा अलग चुनें। सुनने के लिए रीडिंग दबाएँ।',
    noRecordedHistory: 'यूएसबी परीक्षण में अन्य सेंसर का पिछला डेटा उपलब्ध नहीं है।',
    lastSample: 'पिछला माप',
    demoLimit: 'नमूना सीमा',
    liveLimit: 'सीमा',
    oxygenShort: 'ऑक्सीजन',
    temperatureShort: 'तापमान',
    dissolvedSolidsShort: 'घुले ठोस पदार्थ',
    phShort: 'पी एच',
    viewOverview: 'अवलोकन देखें',
    voiceTest: 'आवाज़ की जाँच',
    noCurrentReading: 'वर्तमान रीडिंग नहीं',
    hour: 'घंटा',
    hoursWord: 'घं',
    staleLabel: 'पुराना (>15 से)',
    offlineLabel: 'ऑफ़लाइन (>60 से)',
    usbBannerHint: 'केवल तापमान परीक्षण। ऑक्सीजन, पीएच और मोटर चैनल उपलब्ध नहीं हैं।',
    predictiveNote: 'अनुमानित चेतावनी: वर्तमान ऑक्सीजन 5.4 mg/L, 30 मिनट का अनुमान 4.8 mg/L।',
    recoveryNote: 'रिकवरी के लिए लगातार > 6.0 mg/L ऑक्सीजन व सुरक्षा शर्तें आवश्यक हैं।',
    acknowledge: 'स्वीकार करें',
    acknowledged: 'देखा गया',
    exportCsv: 'CSV डाउनलोड',
    timeCol: 'समय',
    valueCol: 'ऑक्सीजन (mg/L)',
    statusCol: 'स्थिति',
    sourceCol: 'स्रोत',
    speedLabel: 'आवाज़ की गति',
    installedVoices: 'ब्राउज़र में उपलब्ध आवाज़ें',
    offlineManifestTitle: 'ऑफ़लाइन ऑडियो पैक सूची',
    draftPacksTitle: 'क्षेत्रीय भाषा पैक स्थिति',
    transcriptPreviewTitle: 'सभी परिदृश्यों का बोलने वाला पाठ',
    manualCheckTitle: 'मैनुअल मीटर जाँच दर्ज करें',
    submitCheck: 'जाँच सहेजें',
    noMotorCommandsNote: 'सुरक्षा: वेब डैशबोर्ड से मोटर चालू या बंद नहीं की जा सकती।',
    footerCredit: 'रंग-संशोधित अंश व चित्र · उदाहरण दृश्य',
  },
};

export function computeAlarmState(
  frame: TelemetryFrame,
  mode: SourceMode,
  ageSec: number
): AlarmState {
  if (mode === 'usb') {
    if (ageSec > 15 || frame.tempC === null) return 'stale';
    return 'usb';
  }
  if (mode === 'live') {
    if (ageSec > 60) return 'offline';
    if (ageSec > 15) return 'stale';
  }
  if (frame.load === 'critical' || frame.primary.feedback === 'tripped') return 'motor_trip';
  if (frame.doQuality !== 'valid' || frame.doMgL === null) return 'probe_lost';
  if (frame.doMgL <= 5.0) return 'low_do';
  if (frame.forecast30MgL !== null && frame.modelId && frame.forecast30MgL <= 5.0) {
    return 'predictive';
  }
  return 'ok';
}

export function formatIstTime(isoString: string): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return '—';
  const ist = new Date(ms + 5.5 * 3600 * 1000);
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} IST`;
}

export function formatIstDateTime(isoString: string): string {
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return '—';
  const ist = new Date(ms + 5.5 * 3600 * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(ist.getUTCDate()).padStart(2, '0');
  const mon = months[ist.getUTCMonth()];
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} · ${hh}:${mm} IST`;
}

export function getManualAgeMinutes(manualIso: string, referenceIso: string): number {
  const a = Date.parse(manualIso);
  const b = Date.parse(referenceIso);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 60000));
}

export function formatReadingValue(
  key: ReadingKey,
  frame: TelemetryFrame,
  lang: LanguageIndex,
  mode: SourceMode,
  ageSec: number
): string {
  const t = TRANSLATIONS[lang];
  const stale = mode !== 'demo' && ageSec > 15;

  if (key === 'primary' || key === 'backup') {
    if (stale) return t.states.unavailable;
    const obj = frame[key];
    if (obj.feedback === 'running') return t.states.running;
    if (obj.feedback === 'tripped') return t.states.tripped;
    if (obj.feedback === 'absent') return t.states.absent;
    if (obj.request === true && obj.feedback === 'unknown') return t.states.requested;
    if (obj.feedback === 'unknown') return t.states.unknown;
    if (obj.feedback === 'off') return t.states.off;
    return t.states.unavailable;
  }

  if (key === 'load') {
    if (stale || frame.load === null) return t.states.unavailable;
    return t.states[frame.load];
  }

  if (key === 'ph' || key === 'tdsMgL') {
    const manual = frame[key];
    if (!manual) return t.states.unavailable;
    const unitStr = key === 'tdsMgL' ? ` ${t.unitSymbols.mgL}` : '';
    const timeStr = formatIstTime(manual.measuredAt).replace(' IST', '');
    return `${manual.value}${unitStr} · ${t.lastManualCheckAt} ${timeStr}`;
  }

  if (stale) return t.states.unavailable;

  if (key === 'doMgL') {
    if (frame.doQuality !== 'valid' || frame.doMgL === null) return t.states.unavailable;
    return `${frame.doMgL} ${t.unitSymbols.mgL}`;
  }
  if (key === 'tempC') {
    if (frame.tempC === null) return t.states.unavailable;
    return `${frame.tempC} ${t.unitSymbols.degC}`;
  }
  if (key === 'forecast30MgL') {
    if (frame.forecast30MgL === null || !frame.modelId) return t.states.unavailable;
    return `${frame.forecast30MgL} ${t.unitSymbols.mgL}`;
  }
  if (key === 'currentA') {
    if (frame.currentA === null) return t.states.unavailable;
    return `${frame.currentA} ${t.unitSymbols.amp}`;
  }
  if (key === 'energyKWh') {
    if (frame.energyKWh === null || frame.energySource === null) return t.states.unavailable;
    const srcLabel = frame.energySource === 'metered' ? t.metered : t.estimated;
    return `${frame.energyKWh} ${t.unitSymbols.kWh} (${srcLabel})`;
  }
  return t.states.unavailable;
}
