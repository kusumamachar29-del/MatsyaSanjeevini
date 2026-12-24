import React from 'react';
import { formatIstTime, getManualAgeMinutes, TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, SourceMode } from '../types/telemetry';
import { NavIcon, SpeakerIcon, type IconName } from './Icons';

interface MetricTileProps {
  uiLang: LanguageIndex;
  title: string;
  iconName: IconName;
  accentColor: string;
  value: number | null;
  unitSymbol?: string;
  measuredAt?: string;
  referenceTimeIso?: string;
  isManual?: boolean;
  mode: SourceMode;
  ageSec: number;
  sparkData?: number[];
  sparkId: string;
  onSpeak: () => void;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  uiLang,
  title,
  iconName,
  accentColor,
  value,
  unitSymbol,
  measuredAt,
  referenceTimeIso,
  isManual = false,
  mode,
  ageSec,
  sparkData,
  sparkId,
  onSpeak,
}) => {
  const t = TRANSLATIONS[uiLang];
  const stale = !isManual && mode !== 'demo' && ageSec > 15;
  const valid = value !== null && !stale;

  let subtitle = t.states.unavailable;
  if (valid) {
    if (isManual && measuredAt) {
      const timeStr = formatIstTime(measuredAt);
      if (referenceTimeIso) {
        const ageMin = getManualAgeMinutes(measuredAt, referenceTimeIso);
        subtitle = `${timeStr} · ${ageMin}m`;
      } else {
        subtitle = timeStr;
      }
    } else if (mode === 'usb') {
      subtitle = `${ageSec} s`;
    } else if (measuredAt) {
      subtitle = formatIstTime(measuredAt);
    }
  }

  const showSpark =
    mode !== 'usb' && valid && sparkData && sparkData.length >= 2;

  let areaPath = '';
  let linePoints = '';
  if (showSpark && sparkData) {
    const minVal = Math.min(...sparkData) - 0.1;
    const maxVal = Math.max(...sparkData) + 0.1;
    const span = maxVal - minVal || 1;
    const w = 100;
    const h = 40;
    const pts = sparkData.map((y, idx) => [
      (idx * w) / (sparkData.length - 1),
      h - ((y - minVal) / span) * h,
    ]);
    areaPath = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L')} V${h} H0 Z`;
    linePoints = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  }

  return (
    <button
      type="button"
      className="box metric"
      onClick={onSpeak}
      style={{ '--accent': accentColor } as React.CSSProperties}
      aria-label={`${title}: ${valid ? `${value} ${unitSymbol ?? ''}` : t.states.unavailable}`}
    >
      <div className="row">
        <span className="ico">
          <NavIcon name={iconName} />
          <span>{title}</span>
        </span>
        <span className="speak">
          <SpeakerIcon size={20} />
        </span>
      </div>

      <div className="num">
        {valid ? (
          <>
            {value} {unitSymbol ? <small>{unitSymbol}</small> : null}
          </>
        ) : (
          '—'
        )}
      </div>

      <small>{subtitle}</small>

      {showSpark && (
        <svg
          className="spark"
          viewBox="0 0 100 42"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`spark-g-${sparkId}`} x2="0" y2="1">
              <stop stopColor={accentColor} stopOpacity="0.29" />
              <stop offset="1" stopColor={accentColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#spark-g-${sparkId})`} />
          <polyline
            points={linePoints}
            stroke={accentColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      )}
    </button>
  );
};
