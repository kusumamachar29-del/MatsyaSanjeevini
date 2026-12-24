import type {
  AlertItem,
  EnergyDay,
  HistoryPoint,
  RuntimeBreakdown,
  ScenarioIndex,
  TelemetryFrame,
} from '../types/telemetry';

export const DEMO_FIXTURES: TelemetryFrame[] = [
  {
    version: 1,
    source: 'demo',
    pondId: 'pond-01',
    deviceId: 'sim-01',
    bootId: 'case-1',
    seq: 1,
    measuredAt: '2026-12-15T04:30:00Z',
    doMgL: 6.2,
    doQuality: 'valid',
    tempC: 27.4,
    forecast30MgL: 5.8,
    modelId: 'demo-regression',
    primary: { request: false, feedback: 'off' },
    backup: { request: false, feedback: 'off' },
    currentA: 0,
    load: null,
    ph: { value: 7.4, measuredAt: '2026-12-15T03:00:00Z' },
    tdsMgL: { value: 320, measuredAt: '2026-12-15T03:00:00Z' },
    energyKWh: 1.2,
    energySource: 'estimated',
  },
  {
    version: 1,
    source: 'demo',
    pondId: 'pond-01',
    deviceId: 'sim-01',
    bootId: 'case-2',
    seq: 1,
    measuredAt: '2026-12-15T04:30:00Z',
    doMgL: 4.7,
    doQuality: 'valid',
    tempC: 27.4,
    forecast30MgL: 4.3,
    modelId: 'demo-regression',
    primary: { request: true, feedback: 'running' },
    backup: { request: false, feedback: 'off' },
    currentA: 2.3,
    load: 'normal',
    ph: { value: 7.4, measuredAt: '2026-12-15T03:00:00Z' },
    tdsMgL: { value: 320, measuredAt: '2026-12-15T03:00:00Z' },
    energyKWh: 1.2,
    energySource: 'estimated',
  },
  {
    version: 1,
    source: 'demo',
    pondId: 'pond-01',
    deviceId: 'sim-01',
    bootId: 'case-3',
    seq: 1,
    measuredAt: '2026-12-15T04:30:00Z',
    doMgL: null,
    doQuality: 'fault',
    tempC: 27.4,
    forecast30MgL: null,
    modelId: null,
    primary: { request: false, feedback: 'off' },
    backup: { request: false, feedback: 'off' },
    currentA: 0,
    load: null,
    ph: { value: 7.4, measuredAt: '2026-12-15T03:00:00Z' },
    tdsMgL: { value: 320, measuredAt: '2026-12-15T03:00:00Z' },
    energyKWh: 1.2,
    energySource: 'estimated',
  },
  {
    version: 1,
    source: 'demo',
    pondId: 'pond-01',
    deviceId: 'sim-01',
    bootId: 'case-4',
    seq: 1,
    measuredAt: '2026-12-15T04:30:00Z',
    doMgL: 5.2,
    doQuality: 'valid',
    tempC: 27.4,
    forecast30MgL: null,
    modelId: null,
    primary: { request: false, feedback: 'tripped' },
    backup: { request: true, feedback: 'unknown' },
    currentA: 0,
    load: 'critical',
    ph: { value: 7.4, measuredAt: '2026-12-15T03:00:00Z' },
    tdsMgL: { value: 320, measuredAt: '2026-12-15T03:00:00Z' },
    energyKWh: 1.2,
    energySource: 'estimated',
  },
  {
    version: 1,
    source: 'demo',
    pondId: 'pond-01',
    deviceId: 'sim-01',
    bootId: 'case-5',
    seq: 1,
    measuredAt: '2026-12-15T04:30:00Z',
    doMgL: 5.4,
    doQuality: 'valid',
    tempC: 27.4,
    forecast30MgL: 4.8,
    modelId: 'demo-regression',
    primary: { request: true, feedback: 'unknown' },
    backup: { request: null, feedback: 'absent' },
    currentA: null,
    load: null,
    ph: { value: 7.4, measuredAt: '2026-12-15T03:00:00Z' },
    tdsMgL: { value: 320, measuredAt: '2026-12-15T03:00:00Z' },
    energyKWh: 1.2,
    energySource: 'estimated',
  },
];

const BASE_DO_24H: number[] = [
  6.9, 6.8, 6.6, 6.7, 6.3, 6.4, 6.1, 5.8, 5.9, 5.6, 5.8, 6.0, 6.2, 6.3, 6.1, 6.2, 6.5,
  6.4, 6.3, 6.6, 6.8, 6.9, 6.7, 6.5, 6.8, 6.6, 6.3, 6.4, 6.0, 5.9, 5.6, 5.7, 5.4, 5.6,
  5.9, 6.1, 6.2, 6.0, 5.8, 5.6, 5.7, 5.5, 5.7, 5.8, 5.6, 5.9, 6.1, 6.3, 6.2,
];

export function getDemoHistory(scenario: ScenarioIndex): HistoryPoint[] {
  const series = [...BASE_DO_24H];
  if (scenario === 1) {
    series.splice(-5, 5, 5.6, 5.4, 5.2, 4.9, 4.7);
  } else if (scenario === 2) {
    series[series.length - 1] = NaN;
  } else if (scenario === 3) {
    series.splice(-4, 4, 5.7, 5.4, 5.3, 5.2);
  } else if (scenario === 4) {
    series.splice(-4, 4, 5.9, 5.7, 5.5, 5.4);
  }

  // 49 points at 30-minute intervals ending at 10:00 IST on 2026-12-15 (04:30Z)
  const endUtcMs = Date.parse('2026-12-15T04:30:00Z');
  return series.map((val, idx) => {
    const offsetSteps = series.length - 1 - idx;
    const ms = endUtcMs - offsetSteps * 30 * 60 * 1000;
    const istDate = new Date(ms + 5.5 * 3600 * 1000);
    const hh = String(istDate.getUTCHours()).padStart(2, '0');
    const mm = String(istDate.getUTCMinutes()).padStart(2, '0');
    return {
      timeLabel: `${hh}:${mm}`,
      measuredAt: new Date(ms).toISOString(),
      doMgL: Number.isFinite(val) ? val : null,
    };
  });
}

export const DEMO_SPARKLINES = {
  tempC: [26.2, 26.7, 26.6, 27.0, 26.9, 27.1, 27.4],
  ph: [7.2, 7.3, 7.5, 7.3, 7.6, 7.4, 7.4],
  tdsMgL: [318, 323, 321, 328, 322, 324, 320],
  currentA: (current: number | null) => [0, 2.0, 2.1, 2.0, 2.3, 2.2, current ?? 0],
};

export const DEMO_RUNTIME: RuntimeBreakdown = {
  primaryOnlyH: 12,
  backupOnlyH: 3,
  simultaneousH: 0,
  offH: 9,
  unknownH: 0,
  windowH: 24,
};

export const DEMO_ENERGY_DAYS: EnergyDay[] = [
  { dayLabel: '9', dateIso: '2026-12-09', kWh: 2.1, source: 'estimated' },
  { dayLabel: '10', dateIso: '2026-12-10', kWh: 2.8, source: 'estimated' },
  { dayLabel: '11', dateIso: '2026-12-11', kWh: 1.9, source: 'estimated' },
  { dayLabel: '12', dateIso: '2026-12-12', kWh: 2.5, source: 'estimated' },
  { dayLabel: '13', dateIso: '2026-12-13', kWh: 3.2, source: 'estimated' },
  { dayLabel: '14', dateIso: '2026-12-14', kWh: 2.4, source: 'estimated' },
  { dayLabel: '15', dateIso: '2026-12-15', kWh: 1.2, source: 'estimated', isPartialToday: true },
];

export function getDemoAlerts(scenario: ScenarioIndex): AlertItem[] {
  if (scenario === 1) {
    return [
      {
        id: 'demo-low-do',
        code: 'LOW_DO',
        severity: 'critical',
        titleKey: 'low_do',
        detail: '4.7 mg/L <= 5.0 mg/L demo limit (measured at 10:00 IST)',
        openedAt: '2026-12-15T04:25:00Z',
        clearedAt: null,
        acknowledgedAt: null,
      },
    ];
  }
  if (scenario === 2) {
    return [
      {
        id: 'demo-probe-fault',
        code: 'DO_PROBE_FAULT',
        severity: 'critical',
        titleKey: 'probe_lost',
        detail: 'doQuality=fault; forecast suppressed until valid probe reading',
        openedAt: '2026-12-15T04:28:00Z',
        clearedAt: null,
        acknowledgedAt: null,
      },
    ];
  }
  if (scenario === 3) {
    return [
      {
        id: 'demo-motor-trip',
        code: 'PRIMARY_TRIPPED',
        severity: 'critical',
        titleKey: 'motor_trip',
        detail: 'Primary aerator feedback=tripped, load=critical, currentA=0 A',
        openedAt: '2026-12-15T04:26:00Z',
        clearedAt: null,
        acknowledgedAt: null,
      },
      {
        id: 'demo-backup-unconfirmed',
        code: 'BACKUP_UNCONFIRMED',
        severity: 'warning',
        titleKey: 'backup_unconfirmed',
        detail: 'Backup aerator requested, feedback=unknown — verify physically',
        openedAt: '2026-12-15T04:26:05Z',
        clearedAt: null,
        acknowledgedAt: null,
      },
    ];
  }
  if (scenario === 4) {
    return [
      {
        id: 'demo-predictive-low-do',
        code: 'PREDICTIVE_LOW_DO',
        severity: 'warning',
        titleKey: 'predictive',
        detail: 'Measured DO 5.4 mg/L; 30-min estimate 4.8 mg/L (<= 5.0 mg/L), backup absent',
        openedAt: '2026-12-15T04:30:00Z',
        clearedAt: null,
        acknowledgedAt: null,
      },
    ];
  }
  return [];
}
