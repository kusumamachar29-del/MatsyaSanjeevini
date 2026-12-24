import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, SourceMode, TelemetryFrame } from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface OxygenGaugeProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  onSpeak: () => void;
}

export const OxygenGauge: React.FC<OxygenGaugeProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  onSpeak,
}) => {
  const t = TRANSLATIONS[uiLang];
  const stale = mode !== 'demo' && ageSec > 15;
  const isValid = !stale && frame.doQuality === 'valid' && frame.doMgL !== null;
  const value = isValid ? frame.doMgL! : null;

  // Design.md: 0–10 mg/L for sample range; expand scale if real reading exceeds 10
  const maxScale = value !== null && value > 10 ? Math.ceil(value / 5) * 5 : 10;
  const limitValue = 5.0;
  const limitTickIndex = Math.round((limitValue / maxScale) * 40);

  const arcColor = value !== null && value <= limitValue ? '#ffa697' : '#66ecd0';
  const arcFraction = value !== null ? Math.max(0, Math.min(1, value / maxScale)) : 0;
  const limitText = mode === 'demo' ? t.demoLimit : t.liveLimit;

  return (
    <button
      type="button"
      className="box gauge"
      onClick={onSpeak}
      aria-label={`${t.readings.doMgL}: ${value !== null ? `${value} ${t.unitSymbols.mgL}` : t.states.unavailable}`}
    >
      <div className="row">
        <h2>{t.readings.doMgL}</h2>
        <span className="speak">
          <SpeakerIcon size={22} />
        </span>
      </div>

      <svg viewBox="0 0 280 162" aria-hidden="true">
        <g transform="translate(140 115) rotate(157.5)">
          <circle
            r="92"
            pathLength="100"
            fill="none"
            stroke="#304951"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray="62.5 100"
          />
          {value !== null && (
            <circle
              r="92"
              pathLength="100"
              fill="none"
              stroke={arcColor}
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={`${arcFraction * 62.5} 100`}
            />
          )}
          {Array.from({ length: 41 }, (_, i) => {
            const isLimit = i === limitTickIndex;
            const isMajor = i % 5 === 0;
            return (
              <path
                key={i}
                transform={`rotate(${i * 5.625})`}
                d={`M72 0h${isMajor ? 9 : 5}`}
                stroke={isLimit ? '#ffd081' : '#80a2a7'}
                strokeWidth={isLimit ? 4 : 1}
              />
            );
          })}
        </g>

        <g textAnchor="middle" fill="#b8cfd2" fontSize="14">
          <text x="30" y="156">
            0
          </text>
          <text x="250" y="156">
            {maxScale}
          </text>
          <text x="140" y="107" fontSize="46" fontWeight="600" fill="#ffffff">
            {value !== null ? value : '—'}
          </text>
          <text x="140" y="132">
            {t.unitSymbols.mgL}
          </text>
        </g>
      </svg>

      <small>
        {value === null
          ? frame.doQuality === 'uncalibrated'
            ? `${t.states.unavailable} (uncalibrated)`
            : frame.doQuality === 'fault'
              ? `${t.states.unavailable} (probe fault)`
              : t.states.unavailable
          : `${limitText} · 5.0 ${t.unitSymbols.mgL}`}
      </small>
    </button>
  );
};
