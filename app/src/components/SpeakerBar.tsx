import React, { useState } from 'react';
import type { SpeakerStatus, VoiceLangCode } from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface SpeakerBarProps {
  status: SpeakerStatus;
  engineDetail: string;
  transcript: string;
  voiceLang: VoiceLangCode;
  azureConfigured: boolean;
}

export const SpeakerBar: React.FC<SpeakerBarProps> = ({
  status,
  engineDetail,
  transcript,
  voiceLang,
  azureConfigured,
}) => {
  const [expanded, setExpanded] = useState(false);

  const badgeClass =
    status === 'Speaking'
      ? 'reviewed'
      : status === 'Generating audio'
        ? 'warn'
        : status === 'Voice unavailable'
          ? 'crit'
          : '';

  return (
    <section className="speaker-bar" aria-label="Voice playback status">
      <div className="speaker-bar-row">
        <div className="pair" style={{ gap: 8 }}>
          <span className={`pill-badge ${badgeClass}`} role="status" aria-live="polite">
            <SpeakerIcon size={15} />
            <span>{status}</span>
          </span>
          {engineDetail && (
            <small className="speaker-detail">{engineDetail}</small>
          )}
        </div>

        <button
          type="button"
          className="transcript-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? 'Hide transcript' : 'Show transcript'}
        </button>
      </div>

      {expanded && (
        <div className="transcript-panel" lang={voiceLang}>
          {transcript ? (
            <p>{transcript}</p>
          ) : (
            <p className="sub">
              Tap Listen to summary or any reading card to hear natural Azure Neural voice output.
            </p>
          )}
          {status === 'Voice unavailable' && !azureConfigured && (
            <p className="sub" style={{ marginTop: 6 }}>
              Set <code>AZURE_SPEECH_KEY</code> and <code>AZURE_SPEECH_REGION</code> in <code>.env</code> (see <code>.env.example</code>) and restart the backend for natural neural voices.
            </p>
          )}
        </div>
      )}
    </section>
  );
};
