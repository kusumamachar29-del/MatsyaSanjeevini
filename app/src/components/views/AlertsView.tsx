import React from 'react';
import {
  computeAlarmState,
  formatIstDateTime,
  TRANSLATIONS,
} from '../../i18n/translations';
import type {
  AlertItem,
  LanguageIndex,
  ReadingKey,
  SourceMode,
  TelemetryFrame,
} from '../../types/telemetry';
import { DetailRack } from '../DetailRack';

interface AlertsViewProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  alerts: AlertItem[];
  onAcknowledge?: (alertId: string) => void;
  onSpeakReading: (k: ReadingKey) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  alerts,
  onAcknowledge,
  onSpeakReading,
}) => {
  const t = TRANSLATIONS[uiLang];
  const alarm = computeAlarmState(frame, mode, ageSec);

  return (
    <>
      <section className="box full">
        <div className="row">
          <h2>{t.nav[4]}</h2>
          <span className={`pill-badge ${alerts.length > 0 ? 'warn' : 'reviewed'}`}>
            {alerts.length > 0 ? `${alerts.length} active` : t.noActiveAlerts}
          </span>
        </div>

        <p style={{ marginTop: 10, color: '#d6eae6' }}>
          {alarm === 'ok' ? t.noActiveAlerts : t.statusSpeech[alarm]}
        </p>

        {alerts.length > 0 && (
          <table className="data-table" style={{ marginTop: 14 }}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Severity</th>
                <th>Details</th>
                <th>Opened</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id}>
                  <td>
                    <code>{a.code}</code>
                  </td>
                  <td>
                    <span className={`pill-badge ${a.severity === 'critical' ? 'crit' : 'warn'}`}>
                      {a.severity}
                    </span>
                  </td>
                  <td>{a.detail}</td>
                  <td>{formatIstDateTime(a.openedAt)}</td>
                  <td>
                    {a.clearedAt ? (
                      `Cleared ${formatIstDateTime(a.clearedAt)}`
                    ) : a.acknowledgedAt ? (
                      `${t.acknowledged} (${formatIstDateTime(a.acknowledgedAt)})`
                    ) : onAcknowledge && mode === 'live' ? (
                      <button
                        type="button"
                        className="ghost"
                        style={{ minHeight: 36, padding: '4px 10px' }}
                        onClick={() => onAcknowledge(a.id)}
                      >
                        {t.acknowledge}
                      </button>
                    ) : (
                      'Active (unresolved)'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="sub" style={{ marginTop: 12 }}>
          Multiple simultaneous faults remain visible together. Acknowledging an alert records operator awareness and never clears the underlying condition.
        </p>
      </section>

      <DetailRack
        uiLang={uiLang}
        frame={frame}
        mode={mode}
        ageSec={ageSec}
        onSpeakReading={onSpeakReading}
      />
    </>
  );
};
