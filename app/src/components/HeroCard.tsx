import React from 'react';
import { computeAlarmState, formatIstDateTime, TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, SourceMode, TelemetryFrame } from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface HeroCardProps {
  uiLang: LanguageIndex;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
  onListenSummary: () => void;
  onHearAll: () => void;
  onStopSpeech: () => void;
  onRepeatSpeech: () => void;
  hasSpoken: boolean;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  uiLang,
  frame,
  mode,
  ageSec,
  onListenSummary,
  onHearAll,
  onStopSpeech,
  onRepeatSpeech,
  hasSpoken,
}) => {
  const t = TRANSLATIONS[uiLang];
  const alarm = computeAlarmState(frame, mode, ageSec);
  const isNotice = alarm !== 'ok' && alarm !== 'usb';
  const isCritical = alarm === 'low_do' || alarm === 'probe_lost' || alarm === 'motor_trip' || alarm === 'offline';

  const sourceLabel =
    mode === 'usb' ? t.sourceUsb : mode === 'live' ? t.sourceLive : t.sourceDemo;

  const chipTime =
    mode === 'demo'
      ? `  /  ${formatIstDateTime(frame.measuredAt)}`
      : Number.isFinite(ageSec)
        ? `  /  ${ageSec} s`
        : `  /  ${t.states.unavailable}`;

  let subtitleText = t.statusSpeech[alarm];
  if (alarm === 'ok' && frame.forecast30MgL !== null && frame.modelId) {
    subtitleText = `${t.readings.forecast30MgL} · ${frame.forecast30MgL} ${t.unitSymbols.mgL}`;
  } else if (alarm === 'predictive' && frame.forecast30MgL !== null && frame.doMgL !== null) {
    subtitleText = t.predictiveNote;
  }

  return (
    <section className="box hero" aria-label="Pond status summary">
      <span
        className={`chip ${mode === 'live' ? 'live' : ''} ${isCritical ? 'critical' : ''}`}
      >
        ● {sourceLabel}
        {chipTime}
      </span>

      <h1 className={isNotice ? 'notice' : ''}>{t.statusHeadline[alarm]}</h1>
      <p>{subtitleText}</p>

      <div className="tools">
        <button
          type="button"
          className="action"
          id="listen"
          onClick={onListenSummary}
        >
          <SpeakerIcon size={22} />
          <span>{t.listenSummary}</span>
        </button>

        <button type="button" className="ghost" onClick={onHearAll}>
          {t.hearAll}
        </button>

        <button type="button" id="stop" onClick={onStopSpeech}>
          {t.stop}
        </button>

        {hasSpoken && (
          <button type="button" className="ghost" onClick={onRepeatSpeech}>
            {t.repeat}
          </button>
        )}
      </div>
    </section>
  );
};
