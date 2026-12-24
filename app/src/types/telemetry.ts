export type SourceMode = 'demo' | 'usb' | 'live';

export type DoQuality = 'valid' | 'missing' | 'uncalibrated' | 'fault';
export type AeratorFeedback = 'running' | 'off' | 'tripped' | 'unknown' | 'absent';
export type LoadLevel = 'normal' | 'monitor' | 'critical' | null;
export type EnergySource = 'metered' | 'estimated' | null;

export interface AeratorState {
  request: boolean | null;
  feedback: AeratorFeedback;
}

export interface ManualReading {
  value: number;
  measuredAt: string;
  instrumentId?: string;
}

export interface TelemetryFrame {
  version: number;
  source: 'demo' | 'usb' | 'device';
  pondId: string;
  deviceId: string;
  bootId: string;
  seq: number;
  measuredAt: string;
  doMgL: number | null;
  doQuality: DoQuality;
  tempC: number | null;
  forecast30MgL: number | null;
  modelId: string | null;
  primary: AeratorState;
  backup: AeratorState;
  currentA: number | null;
  load: LoadLevel;
  ph: ManualReading | null;
  tdsMgL: ManualReading | null;
  energyKWh: number | null;
  energySource: EnergySource;
}

export interface AlertItem {
  id: string;
  code: string;
  severity: 'critical' | 'warning' | 'info';
  titleKey: string;
  detail: string;
  openedAt: string;
  clearedAt: string | null;
  acknowledgedAt: string | null;
}

export interface HistoryPoint {
  timeLabel: string;
  measuredAt: string;
  doMgL: number | null;
  tempC?: number | null;
}

export interface EnergyDay {
  dayLabel: string;
  dateIso: string;
  kWh: number | null;
  source: EnergySource;
  isPartialToday?: boolean;
}

export interface RuntimeBreakdown {
  primaryOnlyH: number;
  backupOnlyH: number;
  simultaneousH: number;
  offH: number;
  unknownH: number;
  windowH: number;
}

export type PageId = 0 | 1 | 2 | 3 | 4 | 5;
export type ScenarioIndex = 0 | 1 | 2 | 3 | 4;
export type LanguageIndex = 0 | 1 | 2;
export type VoiceLangCode =
  | 'en-IN'
  | 'kn-IN'
  | 'hi-IN'
  | 'te-IN'
  | 'ta-IN'
  | 'ml-IN'
  | 'mr-IN'
  | 'bn-IN'
  | 'gu-IN'
  | 'or-IN';
export type VoiceGender = 'female' | 'male';
export type VoiceSpeedPreset = 'slow' | 'normal' | 'fast';
export type SpeakerStatus =
  | 'Ready'
  | 'Generating audio'
  | 'Speaking'
  | 'Stopped'
  | 'Voice unavailable';
export type ChartHours = 1 | 6 | 24;

export type ReadingKey =
  | 'doMgL'
  | 'tempC'
  | 'forecast30MgL'
  | 'primary'
  | 'backup'
  | 'currentA'
  | 'load'
  | 'ph'
  | 'tdsMgL'
  | 'energyKWh';

export type AlarmState =
  | 'ok'
  | 'low_do'
  | 'probe_lost'
  | 'motor_trip'
  | 'predictive'
  | 'stale'
  | 'offline'
  | 'usb';
