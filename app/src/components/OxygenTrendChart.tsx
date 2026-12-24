import React, { useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  ChartHours,
  HistoryPoint,
  LanguageIndex,
  TelemetryFrame,
} from '../types/telemetry';

interface OxygenTrendChartProps {
  uiLang: LanguageIndex;
  history: HistoryPoint[];
  frame: TelemetryFrame;
  hours: ChartHours;
  onChangeHours: (h: ChartHours) => void;
  fullWidth?: boolean;
}

export const OxygenTrendChart: React.FC<OxygenTrendChartProps> = ({
  uiLang,
  history,
  frame,
  hours,
  onChangeHours,
  fullWidth = false,
}) => {
  const t = TRANSLATIONS[uiLang];
  const [showTable, setShowTable] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleCount = hours * 2 + 1;
  const sliced = history.slice(-visibleCount);

  const validValues = sliced
    .map((p) => p.doMgL)
    .filter((v): v is number => v !== null);
  if (frame.forecast30MgL !== null && frame.modelId) {
    validValues.push(frame.forecast30MgL);
  }

  const rawMin = validValues.length > 0 ? Math.min(...validValues, 4) : 4;
  const rawMax = validValues.length > 0 ? Math.max(...validValues, 8) : 8;
  const yMin = Math.floor(Math.min(4, rawMin));
  const yMax = Math.ceil(Math.max(8, rawMax));
  const ySpan = yMax - yMin || 4;
  const yTicks = Array.from({ length: yMax - yMin + 1 }, (_, idx) => yMin + idx);

  const chartHeight = 152;
  const plotWidth = (480 * hours) / (hours + 0.5);
  const mapY = (val: number) => ((yMax - val) / ySpan) * chartHeight;
  const mapX = (idx: number) =>
    sliced.length > 1 ? (idx * plotWidth) / (sliced.length - 1) : plotWidth;

  // Build continuous SVG segments separated by null gaps (Design.md: "Leave missing samples as gaps")
  const segments: Array<{ pts: Array<[number, number]> }> = [];
  let currentPts: Array<[number, number]> = [];
  sliced.forEach((pt, idx) => {
    if (pt.doMgL !== null) {
      currentPts.push([mapX(idx), mapY(pt.doMgL)]);
    } else if (currentPts.length > 0) {
      segments.push({ pts: currentPts });
      currentPts = [];
    }
  });
  if (currentPts.length > 0) {
    segments.push({ pts: currentPts });
  }

  const lastValidIdx = (() => {
    for (let i = sliced.length - 1; i >= 0; i--) {
      if (sliced[i].doMgL !== null) return i;
    }
    return -1;
  })();

  const latestValid = lastValidIdx >= 0 ? sliced[lastValidIdx] : null;
  const canShowForecast =
    frame.doQuality === 'valid' &&
    frame.doMgL !== null &&
    frame.forecast30MgL !== null &&
    Boolean(frame.modelId) &&
    lastValidIdx === sliced.length - 1;

  // Five evenly spaced x-axis labels ending at latest point time
  const xTickIndices = [0, 1, 2, 3, 4].map((step) =>
    Math.min(
      Math.max(0, Math.round((step * (sliced.length - 1)) / 4)),
      Math.max(0, sliced.length - 1)
    )
  );

  const hoveredPoint = hoveredIdx !== null ? sliced[hoveredIdx] : null;

  return (
    <section
      className={`box chart ${fullWidth ? 'full' : ''}`}
      aria-label={t.oxygenTrend}
    >
      <div className="row">
        <h2>
          {t.oxygenTrend} <small>{t.unitSymbols.mgL}</small>
        </h2>
        <div className="tools">
          <div className="ranges" role="group" aria-label="Time window">
            {([1, 6, 24] as ChartHours[]).map((h) => (
              <button
                key={h}
                type="button"
                className={hours === h ? 'on' : ''}
                onClick={() => onChangeHours(h)}
              >
                {h}h
              </button>
            ))}
          </div>
          <button
            type="button"
            className="ranges"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #273941',
              fontSize: '12px',
              color: '#a6bcc2',
              minHeight: '36px',
            }}
            onClick={() => setShowTable((prev) => !prev)}
          >
            {showTable ? t.hideReadings : t.showReadings}
          </button>
        </div>
      </div>

      {hoveredPoint && (
        <div style={{ marginTop: 8, fontSize: 12, color: '#66ecd0' }}>
          {hoveredPoint.timeLabel} IST ·{' '}
          {hoveredPoint.doMgL !== null
            ? `${hoveredPoint.doMgL} ${t.unitSymbols.mgL}`
            : t.states.unavailable}
        </div>
      )}

      {sliced.length === 0 ? (
        <p style={{ marginTop: 18, color: '#a6bcc2' }}>{t.noRecordedHistory}</p>
      ) : (
        <svg className="plot" viewBox="0 0 535 207" role="img" aria-label={t.oxygenTrend}>
          <defs>
            <linearGradient id="trend-grad" x2="0" y2="1">
              <stop stopColor="#66ecd0" stopOpacity="0.29" />
              <stop offset="1" stopColor="#66ecd0" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g transform="translate(30 12)" fontSize="13" fill="#afc7ce">
            {yTicks.map((tick) => {
              const py = mapY(tick);
              const isLimit = tick === 5;
              return (
                <g key={tick}>
                  <text x="-20" y={py + 4}>
                    {tick}
                  </text>
                  <path
                    d={`M0 ${py} H480`}
                    stroke={isLimit ? '#ffd081' : '#31454e'}
                    strokeDasharray="4 4"
                  />
                </g>
              );
            })}

            {segments.map((seg, sIdx) => {
              if (seg.pts.length === 1) {
                return (
                  <circle
                    key={sIdx}
                    cx={seg.pts[0][0]}
                    cy={seg.pts[0][1]}
                    r="3.5"
                    fill="#66ecd0"
                  />
                );
              }
              const poly = seg.pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
              const firstX = seg.pts[0][0].toFixed(1);
              const lastX = seg.pts[seg.pts.length - 1][0].toFixed(1);
              const area = `M${seg.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L')} V${chartHeight} H${firstX} Z`;
              return (
                <g key={sIdx}>
                  <path d={area} fill="url(#trend-grad)" />
                  <polyline
                    points={poly}
                    stroke="#66ecd0"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  {Number(lastX) >= 0 && null}
                </g>
              );
            })}

            {latestValid && latestValid.doMgL !== null && (
              <circle
                cx={mapX(lastValidIdx)}
                cy={mapY(latestValid.doMgL)}
                r="4"
                fill="#66ecd0"
              />
            )}

            {canShowForecast && frame.doMgL !== null && frame.forecast30MgL !== null && (
              <>
                <path
                  d={`M${plotWidth} ${mapY(frame.doMgL)} L480 ${mapY(frame.forecast30MgL)}`}
                  stroke="#86baff"
                  strokeWidth="3"
                  strokeDasharray="4 3"
                />
                <circle
                  cx="480"
                  cy={mapY(frame.forecast30MgL)}
                  r="4"
                  fill="#86baff"
                />
              </>
            )}

            {/* Invisible interactive hover targets */}
            {sliced.map((pt, idx) => (
              <circle
                key={idx}
                cx={mapX(idx)}
                cy={pt.doMgL !== null ? mapY(pt.doMgL) : chartHeight / 2}
                r="8"
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}

            {xTickIndices.map((ptIdx, i) => {
              const label = sliced[ptIdx]?.timeLabel ?? '';
              return (
                <text
                  key={i}
                  x={(plotWidth * i) / 4}
                  y="179"
                  textAnchor="middle"
                >
                  {label}
                </text>
              );
            })}
          </g>
        </svg>
      )}

      <div className="tools" style={{ marginTop: 10 }}>
        <span className="legend">
          <i className="dot" style={{ background: '#66ecd0' }} />
          {t.measured}
        </span>
        <span className="legend">
          <i className="dot" style={{ background: '#86baff' }} />
          {t.forecast}
        </span>
        <span className="legend">
          <i className="dot" style={{ background: '#ffd081' }} />
          {t.limit} 5.0
        </span>
      </div>

      {showTable && sliced.length > 0 && (
        <div style={{ maxHeight: 210, overflowY: 'auto', marginTop: 10 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>{t.timeCol}</th>
                <th>{t.valueCol}</th>
              </tr>
            </thead>
            <tbody>
              {sliced.map((pt, idx) => (
                <tr key={idx}>
                  <td>{pt.timeLabel} IST</td>
                  <td>{pt.doMgL !== null ? pt.doMgL : t.states.unavailable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
