import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { EnergyDay, EnergySource, LanguageIndex } from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface EnergyBarsProps {
  uiLang: LanguageIndex;
  todayKWh: number | null;
  energySource: EnergySource;
  days: EnergyDay[];
  wide?: boolean;
  onSpeak: () => void;
}

export const EnergyBars: React.FC<EnergyBarsProps> = ({
  uiLang,
  todayKWh,
  energySource,
  days,
  wide = false,
  onSpeak,
}) => {
  const t = TRANSLATIONS[uiLang];
  const validValues = days.map((d) => d.kWh).filter((v): v is number => v !== null);
  const maxVal = validValues.length > 0 ? Math.max(...validValues, 3.2) : 3.2;

  const provenanceLabel =
    energySource === 'metered'
      ? t.metered
      : energySource === 'estimated'
        ? t.estimated
        : t.states.unavailable;

  return (
    <button
      type="button"
      className={`box bars ${wide ? 'wide' : ''}`}
      onClick={onSpeak}
      aria-label={`${t.dailyEnergy}: ${todayKWh !== null ? `${todayKWh} ${t.unitSymbols.kWh}` : t.states.unavailable}`}
    >
      <div className="row" style={{ width: '100%' }}>
        <h2>{t.dailyEnergy}</h2>
        <span className="speak">
          <SpeakerIcon size={20} />
        </span>
      </div>

      <div className="num">
        {todayKWh !== null ? (
          <>
            {todayKWh}{' '}
            <small>
              {t.unitSymbols.kWh} · {t.today}
            </small>
          </>
        ) : (
          <small>{t.states.unavailable}</small>
        )}
      </div>

      <div className="columns" aria-hidden="true">
        {days.map((day, idx) => {
          const isMissing = day.kWh === null;
          // Axis always begins at zero per Design.md
          const heightPx = isMissing ? 16 : Math.max(4, Math.round((day.kWh! / maxVal) * 78));
          return (
            <div
              key={idx}
              className={`col ${day.isPartialToday ? 'today' : ''} ${isMissing ? 'missing' : ''}`}
            >
              <span>{isMissing ? '—' : day.kWh}</span>
              <i style={{ height: `${heightPx}px` }} />
              <span>{day.dayLabel}</span>
            </div>
          );
        })}
      </div>

      <small>
        09–15 Dec · {provenanceLabel}
      </small>
    </button>
  );
};
