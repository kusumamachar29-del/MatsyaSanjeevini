import React from 'react';
import { formatReadingValue, TRANSLATIONS } from '../../i18n/translations';
import type {
  LanguageIndex,
  ReadingKey,
  RuntimeBreakdown,
  SourceMode,
  TelemetryFrame,
} from '../../types/telemetry';
import { DEMO_SPARKLINES } from '../../data/fixtures';
import { AeratorDonut } from '../AeratorDonut';
import { DetailRack } from '../DetailRack';
import { MetricTile } from '../MetricTile';

interface AeratorsViewProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  runtime: RuntimeBreakdown;
  onSpeakReading: (k: ReadingKey) => void;
}

export const AeratorsView: React.FC<AeratorsViewProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  runtime,
  onSpeakReading,
}) => {
  const t = TRANSLATIONS[uiLang];

  return (
    <>
      <DetailRack
        uiLang={uiLang}
        frame={frame}
        mode={mode}
        ageSec={ageSec}
        onSpeakReading={onSpeakReading}
      />

      {mode === 'usb' ? (
        <section className="box full">
          <h2>{t.nav[2]}</h2>
          <p style={{ marginTop: 8, color: '#a6bcc2' }}>{t.noRecordedHistory}</p>
        </section>
      ) : (
        <>
          <AeratorDonut uiLang={uiLang} runtime={runtime} wide />
          <div className="wide" style={{ display: 'grid', gap: 16 }}>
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
              sparkId="aer-cur"
              onSpeak={() => onSpeakReading('currentA')}
            />
            <section className="box">
              <h2>Request vs confirmed feedback</h2>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Unit</th>
                    <th>Controller request</th>
                    <th>Confirmed feedback</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{t.mainAerator}</td>
                    <td>
                      {frame.primary.request === null
                        ? t.states.unavailable
                        : frame.primary.request
                          ? 'Requested'
                          : 'Off'}
                    </td>
                    <td>{formatReadingValue('primary', frame, uiLang, mode, ageSec)}</td>
                  </tr>
                  <tr>
                    <td>{t.backup}</td>
                    <td>
                      {frame.backup.request === null
                        ? t.states.unavailable
                        : frame.backup.request
                          ? 'Requested'
                          : 'Off'}
                    </td>
                    <td>{formatReadingValue('backup', frame, uiLang, mode, ageSec)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="sub" style={{ marginTop: 12 }}>
                {t.noMotorCommandsNote}
              </p>
            </section>
          </div>
        </>
      )}
    </>
  );
};
