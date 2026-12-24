import React, { useState } from 'react';
import {
  formatIstTime,
  getManualAgeMinutes,
  TRANSLATIONS,
} from '../../i18n/translations';
import type {
  ChartHours,
  HistoryPoint,
  LanguageIndex,
  ReadingKey,
  SourceMode,
  TelemetryFrame,
} from '../../types/telemetry';
import { MetricTile } from '../MetricTile';
import { OxygenTrendChart } from '../OxygenTrendChart';
import { DetailRack } from '../DetailRack';
import { DEMO_SPARKLINES } from '../../data/fixtures';

interface WaterQualityViewProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  history: HistoryPoint[];
  hours: ChartHours;
  onChangeHours: (h: ChartHours) => void;
  onSpeakReading: (k: ReadingKey) => void;
  onSubmitManualCheck?: (check: {
    type: 'ph' | 'tdsMgL';
    value: number;
    instrumentId: string;
    measuredAt: string;
    operatorToken?: string;
  }) => Promise<string | null>;
}

export const WaterQualityView: React.FC<WaterQualityViewProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  history,
  hours,
  onChangeHours,
  onSpeakReading,
  onSubmitManualCheck,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [checkType, setCheckType] = useState<'ph' | 'tdsMgL'>('ph');
  const [checkValue, setCheckValue] = useState('7.4');
  const [instrumentId, setInstrumentId] = useState('handheld-01');
  const [opPassword, setOpPassword] = useState('');
  const [opToken, setOpToken] = useState<string | null>(null);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);

  const handleOperatorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'operator',
          password: opPassword,
          pondId: 'pond-01',
        }),
      });
      if (!res.ok) {
        setSubmitMsg('Invalid operator password.');
        return;
      }
      const data = await res.json();
      setOpToken(data.token);
      setOpPassword('');
      setSubmitMsg('Operator session active.');
    } catch {
      setSubmitMsg('Backend server not reachable.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSubmitManualCheck) return;
    const num = Number(checkValue);
    if (!Number.isFinite(num)) {
      setSubmitMsg('Enter a valid finite number.');
      return;
    }
    const err = await onSubmitManualCheck({
      type: checkType,
      value: num,
      instrumentId: instrumentId.trim() || 'handheld-01',
      measuredAt: new Date().toISOString(),
      operatorToken: opToken ?? undefined,
    });
    setSubmitMsg(err ?? 'Saved manual check.');
  };

  return (
    <>
      <MetricTile
        uiLang={uiLang}
        title={t.temperatureShort}
        iconName="temp"
        accentColor="#ffd081"
        value={frame.tempC}
        unitSymbol={t.unitSymbols.degC}
        measuredAt={frame.measuredAt}
        mode={mode}
        ageSec={ageSec}
        sparkData={DEMO_SPARKLINES.tempC}
        sparkId="wq-temp"
        onSpeak={() => onSpeakReading('tempC')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.phShort}
        iconName="ph"
        accentColor="#86baff"
        value={frame.ph?.value ?? null}
        measuredAt={frame.ph?.measuredAt}
        referenceTimeIso={frame.measuredAt}
        isManual
        mode={mode}
        ageSec={ageSec}
        sparkData={DEMO_SPARKLINES.ph}
        sparkId="wq-ph"
        onSpeak={() => onSpeakReading('ph')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.dissolvedSolidsShort}
        iconName="tds"
        accentColor="#66ecd0"
        value={frame.tdsMgL?.value ?? null}
        unitSymbol={t.unitSymbols.mgL}
        measuredAt={frame.tdsMgL?.measuredAt}
        referenceTimeIso={frame.measuredAt}
        isManual
        mode={mode}
        ageSec={ageSec}
        sparkData={DEMO_SPARKLINES.tdsMgL}
        sparkId="wq-tds"
        onSpeak={() => onSpeakReading('tdsMgL')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.readings.currentA}
        iconName="energy"
        accentColor="#ffa697"
        value={frame.currentA}
        unitSymbol={t.unitSymbols.amp}
        measuredAt={frame.measuredAt}
        mode={mode}
        ageSec={ageSec}
        sparkData={DEMO_SPARKLINES.currentA(frame.currentA)}
        sparkId="wq-cur"
        onSpeak={() => onSpeakReading('currentA')}
      />

      {mode === 'usb' ? (
        <section className="box full">
          <h2>{t.sourceUsb}</h2>
          <p style={{ marginTop: 8, color: '#a6bcc2' }}>{t.usbBannerHint}</p>
        </section>
      ) : (
        <OxygenTrendChart
          uiLang={uiLang}
          history={history}
          frame={frame}
          hours={hours}
          onChangeHours={onChangeHours}
          fullWidth
        />
      )}

      <DetailRack
        uiLang={uiLang}
        frame={frame}
        mode={mode}
        ageSec={ageSec}
        onSpeakReading={onSpeakReading}
      />

      <section className="box full">
        <div className="row">
          <h2>{t.manualCheckTitle}</h2>
          {mode === 'live' && (
            <a className="ghost" href="/api/v1/ponds/pond-01/history.csv" download>
              {t.exportCsv}
            </a>
          )}
        </div>
        <p className="sub" style={{ marginTop: 6 }}>
          {t.recoveryNote}
        </p>

        <div className="subgrid-2" style={{ marginTop: 14 }}>
          <div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Reading</th>
                  <th>{t.timeCol}</th>
                  <th>Age</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{t.phShort}</td>
                  <td>{frame.ph ? frame.ph.value : t.states.unavailable}</td>
                  <td>{frame.ph ? formatIstTime(frame.ph.measuredAt) : '—'}</td>
                  <td>
                    {frame.ph
                      ? `${getManualAgeMinutes(frame.ph.measuredAt, frame.measuredAt)} min`
                      : '—'}
                  </td>
                </tr>
                <tr>
                  <td>{t.dissolvedSolidsShort}</td>
                  <td>
                    {frame.tdsMgL
                      ? `${frame.tdsMgL.value} ${t.unitSymbols.mgL}`
                      : t.states.unavailable}
                  </td>
                  <td>{frame.tdsMgL ? formatIstTime(frame.tdsMgL.measuredAt) : '—'}</td>
                  <td>
                    {frame.tdsMgL
                      ? `${getManualAgeMinutes(frame.tdsMgL.measuredAt, frame.measuredAt)} min`
                      : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {mode === 'live' && onSubmitManualCheck ? (
            <div style={{ display: 'grid', gap: 10 }}>
              {!opToken ? (
                <form onSubmit={handleOperatorLogin} style={{ display: 'grid', gap: 10 }}>
                  <small>Sign in with operator password from server secrets (backend/.secrets.json) to record manual checks.</small>
                  <div className="subgrid-2">
                    <input
                      className="field-input"
                      type="password"
                      value={opPassword}
                      onChange={(e) => setOpPassword(e.target.value)}
                      placeholder="Operator password"
                      aria-label="Operator password"
                    />
                    <button type="submit" className="ghost" style={{ justifyContent: 'center' }}>
                      Operator sign in
                    </button>
                  </div>
                </form>
              ) : null}
              <form onSubmit={handleSave} style={{ display: 'grid', gap: 10 }}>
                <div className="subgrid-2">
                  <select
                    className="field-input"
                    value={checkType}
                    onChange={(e) => {
                      const next = e.target.value as 'ph' | 'tdsMgL';
                      setCheckType(next);
                      setCheckValue(next === 'ph' ? '7.4' : '320');
                    }}
                  >
                    <option value="ph">pH (0–14)</option>
                    <option value="tdsMgL">TDS (mg/L)</option>
                  </select>
                  <input
                    className="field-input"
                    type="number"
                    step="any"
                    value={checkValue}
                    onChange={(e) => setCheckValue(e.target.value)}
                    aria-label="Manual measurement value"
                  />
                </div>
                <div className="subgrid-2">
                  <input
                    className="field-input"
                    type="text"
                    value={instrumentId}
                    onChange={(e) => setInstrumentId(e.target.value)}
                    placeholder="Instrument ID"
                    aria-label="Instrument ID"
                  />
                  <button type="submit" className="action" style={{ justifyContent: 'center' }}>
                    {t.submitCheck}
                  </button>
                </div>
                {submitMsg && <small>{submitMsg}</small>}
              </form>
            </div>
          ) : (
            <div style={{ alignSelf: 'center', color: '#a6bcc2', fontSize: 13 }}>
              {mode === 'demo'
                ? 'Demo mode displays fixed 08:30 IST manual readings (90 minutes old at 10:00 IST). Switch to Live device to record operator pH/TDS checks.'
                : 'Manual pH/TDS entry is available in Live device mode.'}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
