import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, RuntimeBreakdown } from '../types/telemetry';

interface AeratorDonutProps {
  uiLang: LanguageIndex;
  runtime: RuntimeBreakdown;
  wide?: boolean;
}

export const AeratorDonut: React.FC<AeratorDonutProps> = ({
  uiLang,
  runtime,
  wide = false,
}) => {
  const t = TRANSLATIONS[uiLang];
  const total =
    runtime.primaryOnlyH +
      runtime.backupOnlyH +
      runtime.simultaneousH +
      runtime.offH +
      runtime.unknownH || 24;

  const slices = [
    { label: t.mainAerator, hours: runtime.primaryOnlyH, color: '#66ecd0' },
    { label: t.backup, hours: runtime.backupOnlyH, color: '#ffd081' },
    ...(runtime.simultaneousH > 0
      ? [{ label: t.simultaneous, hours: runtime.simultaneousH, color: '#86baff' }]
      : []),
    { label: t.states.off, hours: runtime.offH, color: '#496779' },
    ...(runtime.unknownH > 0
      ? [{ label: t.unknownTime, hours: runtime.unknownH, color: '#2b3d46' }]
      : []),
  ];

  // Build conic gradient with subtle dark separators matching Dashboard.png
  let cursor = 0;
  const stops: string[] = [];
  slices.forEach((s) => {
    if (s.hours <= 0) return;
    const pct = (s.hours / total) * 100;
    const end = cursor + pct;
    const gap = Math.min(0.45, pct * 0.15);
    stops.push(`${s.color} ${cursor.toFixed(2)}% ${(end - gap).toFixed(2)}%`);
    stops.push(`#12232b ${(end - gap).toFixed(2)}% ${end.toFixed(2)}%`);
    cursor = end;
  });
  const conicBg =
    stops.length > 0 ? `conic-gradient(${stops.join(', ')})` : 'conic-gradient(#2b3d46 0 100%)';

  return (
    <section
      className={`box pie ${wide ? 'wide' : ''}`}
      aria-label={t.aeratorTime}
    >
      <h2>{t.aeratorTime}</h2>
      <div className="ring" style={{ background: conicBg }}>
        <div>
          {runtime.windowH} {t.hoursWord}
          <small>{t.previous24Hours}</small>
        </div>
      </div>

      {slices.map((s, idx) => (
        <div className="row" key={idx}>
          <span className="legend">
            <i
              className="dot"
              style={{
                background: s.color === '#496779' ? '#62899d' : s.color,
              }}
            />
            {s.label}
          </span>
          <b>
            {Number(s.hours.toFixed(1))} {t.hoursWord}
          </b>
        </div>
      ))}
    </section>
  );
};
