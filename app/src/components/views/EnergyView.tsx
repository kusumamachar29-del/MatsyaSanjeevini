import React from 'react';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  EnergyDay,
  LanguageIndex,
  ReadingKey,
  RuntimeBreakdown,
  SourceMode,
  TelemetryFrame,
} from '../../types/telemetry';
import { AeratorDonut } from '../AeratorDonut';
import { EnergyBars } from '../EnergyBars';

interface EnergyViewProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  energyDays: EnergyDay[];
  runtime: RuntimeBreakdown;
  onSpeakReading: (k: ReadingKey) => void;
}

export const EnergyView: React.FC<EnergyViewProps> = ({
  uiLang,
  frame,
  mode,
  energyDays,
  runtime,
  onSpeakReading,
}) => {
  const t = TRANSLATIONS[uiLang];

  if (mode === 'usb') {
    return (
      <section className="box full">
        <h2>{t.nav[3]}</h2>
        <p style={{ marginTop: 8, color: '#a6bcc2' }}>{t.noRecordedHistory}</p>
      </section>
    );
  }

  return (
    <>
      <EnergyBars
        uiLang={uiLang}
        todayKWh={frame.energyKWh}
        energySource={frame.energySource}
        days={energyDays}
        wide
        onSpeak={() => onSpeakReading('energyKWh')}
      />
      <AeratorDonut uiLang={uiLang} runtime={runtime} wide />
      <section className="box full">
        <h2>{t.last7Days} — Energy provenance</h2>
        <p className="sub" style={{ marginTop: 6 }}>
          Daily energy is reported separately from motor current. Missing days remain unavailable and are never filled with zero.
        </p>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Energy ({t.unitSymbols.kWh})</th>
              <th>{t.sourceCol}</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {energyDays.map((d) => (
              <tr key={d.dateIso}>
                <td>{d.dateIso}</td>
                <td>{d.kWh !== null ? d.kWh : t.states.unavailable}</td>
                <td>
                  {d.source === 'metered'
                    ? t.metered
                    : d.source === 'estimated'
                      ? t.estimated
                      : t.states.unavailable}
                </td>
                <td>{d.isPartialToday ? 'Partial day (up to current time)' : 'Complete day'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
};
