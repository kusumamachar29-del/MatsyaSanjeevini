import React from 'react';
import { formatReadingValue, TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, ReadingKey, SourceMode, TelemetryFrame } from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface DetailRackProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  onSpeakReading: (key: ReadingKey) => void;
}

const RACK_KEYS: ReadingKey[] = ['primary', 'backup', 'load', 'forecast30MgL'];

export const DetailRack: React.FC<DetailRackProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  onSpeakReading,
}) => {
  const t = TRANSLATIONS[uiLang];

  return (
    <section className="box rack" aria-label="Aeration and forecast details">
      {RACK_KEYS.map((key) => {
        const label = t.readings[key];
        const formatted = formatReadingValue(key, frame, uiLang, mode, ageSec);
        const isForecast = key === 'forecast30MgL';
        const isWarn =
          (key === 'primary' && frame.primary.feedback === 'tripped') ||
          (key === 'load' && frame.load === 'critical') ||
          (key === 'forecast30MgL' &&
            frame.forecast30MgL !== null &&
            frame.forecast30MgL <= 5.0);

        return (
          <button
            key={key}
            type="button"
            onClick={() => onSpeakReading(key)}
            aria-label={`${label}: ${formatted}`}
          >
            <small className="row" style={{ justifyContent: 'flex-start', gap: 6 }}>
              <span>{label}</span>
              <span
                className="speak"
                style={isForecast && frame.forecast30MgL !== null ? { color: '#66ecd0' } : undefined}
              >
                <SpeakerIcon size={17} />
              </span>
            </small>
            <b className={isWarn ? 'notice' : undefined}>{formatted}</b>
          </button>
        );
      })}
    </section>
  );
};
