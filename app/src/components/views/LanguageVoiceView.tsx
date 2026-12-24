import React from 'react';
import { DEMO_FIXTURES } from '../../data/fixtures';
import { buildFarmerTranscript, VOICE_LANGUAGES } from '../../i18n/speechPacks';
import { LANG_NAMES, TRANSLATIONS } from '../../i18n/translations';
import type {
  LanguageIndex,
  SourceMode,
  TelemetryFrame,
  VoiceGender,
  VoiceLangCode,
  VoiceSpeedPreset,
} from '../../types/telemetry';
import {
  findLocalBrowserVoice,
  type BackendTtsCapabilities,
} from '../../utils/speech';
import { SpeakerIcon } from '../Icons';

interface LanguageVoiceViewProps {
  uiLang: LanguageIndex;
  voiceLang: VoiceLangCode;
  voiceGender: VoiceGender;
  voiceSpeed: VoiceSpeedPreset;
  allowEspeakFallback: boolean;
  onChangeUiLang: (lang: LanguageIndex) => void;
  onChangeVoiceLang: (lang: VoiceLangCode) => void;
  onChangeVoiceGender: (gender: VoiceGender) => void;
  onChangeVoiceSpeed: (speed: VoiceSpeedPreset) => void;
  onChangeAllowEspeakFallback: (allow: boolean) => void;
  onPreviewVoiceSample: (lang: VoiceLangCode) => void;
  onTestVoice: () => void;
  onListenSummary: () => void;
  onHearAll: () => void;
  onStopSpeech: () => void;
  onRepeatSpeech: () => void;
  voices: SpeechSynthesisVoice[];
  capabilities: BackendTtsCapabilities | null;
  frame: TelemetryFrame;
  mode: SourceMode;
  ageSec: number;
}

export const LanguageVoiceView: React.FC<LanguageVoiceViewProps> = ({
  uiLang,
  voiceLang,
  voiceGender,
  voiceSpeed,
  allowEspeakFallback,
  onChangeUiLang,
  onChangeVoiceLang,
  onChangeVoiceGender,
  onChangeVoiceSpeed,
  onChangeAllowEspeakFallback,
  onPreviewVoiceSample,
  onTestVoice,
  onListenSummary,
  onHearAll,
  onStopSpeech,
  onRepeatSpeech,
  voices,
  capabilities,
  frame,
  mode,
  ageSec,
}) => {
  const t = TRANSLATIONS[uiLang];
  const currentMeta =
    VOICE_LANGUAGES.find((l) => l.code === voiceLang) ?? VOICE_LANGUAGES[0];
  const activeVoiceName =
    voiceGender === 'male' ? currentMeta.maleVoice : currentMeta.femaleVoice;
  const azureConfigured = Boolean(capabilities?.azureConfigured);

  return (
    <>
      <section className="box full">
        <div className="row">
          <h2>{t.nav[5]}</h2>
          <span
            className={`pill-badge ${azureConfigured ? 'reviewed' : 'warn'}`}
          >
            {azureConfigured
              ? `Azure Neural Ready (${capabilities?.azureRegion ?? 'cloud'} · 24 kHz)`
              : 'Azure Speech API key not configured'}
          </span>
        </div>

        <p style={{ marginTop: 8, color: '#d6eae6' }}>
          {t.voiceViewHint} Active neural voice: <code>{activeVoiceName}</code>
        </p>

        <div className="tools" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="action"
            onClick={() => onPreviewVoiceSample(voiceLang)}
          >
            <SpeakerIcon size={20} />
            <span>Voice preview</span>
          </button>
          <button type="button" className="ghost" onClick={onTestVoice}>
            {t.voiceTest}
          </button>
          <button type="button" className="ghost" onClick={onListenSummary}>
            {t.listenSummary}
          </button>
          <button type="button" className="ghost" onClick={onHearAll}>
            {t.hearAll}
          </button>
          <button type="button" className="ghost" onClick={onRepeatSpeech}>
            {t.repeat}
          </button>
          <button type="button" className="ghost" onClick={onStopSpeech}>
            {t.stop}
          </button>
        </div>

        <div className="tools" style={{ marginTop: 16 }}>
          <label className="control-pill" htmlFor="voice-lang-select">
            <span>Voice language</span>
            <select
              id="voice-lang-select"
              value={voiceLang}
              onChange={(e) => onChangeVoiceLang(e.target.value as VoiceLangCode)}
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.englishName})
                </option>
              ))}
            </select>
          </label>

          <div className="control-pill" style={{ gap: 6 }} role="group" aria-label="Voice gender">
            <span style={{ color: '#a6bcc2', fontSize: 13 }}>Voice:</span>
            <button
              type="button"
              className="ghost"
              style={{
                minHeight: 34,
                padding: '4px 10px',
                borderColor: voiceGender === 'female' ? '#66ecd0' : undefined,
                color: voiceGender === 'female' ? '#66ecd0' : undefined,
              }}
              onClick={() => onChangeVoiceGender('female')}
            >
              Female voice
            </button>
            <button
              type="button"
              className="ghost"
              style={{
                minHeight: 34,
                padding: '4px 10px',
                borderColor: voiceGender === 'male' ? '#66ecd0' : undefined,
                color: voiceGender === 'male' ? '#66ecd0' : undefined,
              }}
              onClick={() => onChangeVoiceGender('male')}
            >
              Male voice
            </button>
          </div>

          <div className="control-pill" style={{ gap: 6 }} role="group" aria-label="Voice speed">
            <span style={{ color: '#a6bcc2', fontSize: 13 }}>Speed:</span>
            {(
              [
                ['slow', 'Slow speed'],
                ['normal', 'Normal speed'],
                ['fast', 'Fast speed'],
              ] as [VoiceSpeedPreset, string][]
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                className="ghost"
                style={{
                  minHeight: 34,
                  padding: '4px 10px',
                  borderColor: voiceSpeed === preset ? '#ffd081' : undefined,
                  color: voiceSpeed === preset ? '#ffd081' : undefined,
                }}
                onClick={() => onChangeVoiceSpeed(preset)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="tools" style={{ marginTop: 12 }}>
          <label className="control-pill" style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={allowEspeakFallback}
              onChange={(e) => onChangeAllowEspeakFallback(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: '#ffd081' }}
            />
            <span>
              Enable optional emergency eSpeak NG fallback (robotic, disabled by default)
            </span>
          </label>
        </div>

        {!azureConfigured && (
          <div
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 12,
              background: '#2b2619',
              border: '1px solid #ffd08144',
            }}
          >
            <strong style={{ color: '#ffd081' }}>
              Azure Neural Speech Setup Required for Natural Human Voices
            </strong>
            <p className="sub" style={{ marginTop: 6, color: '#f2f8f7' }}>
              No Azure credentials are currently configured in the backend environment, so Azure Neural voices are not active yet. Copy <code>.env.example</code> to <code>.env</code>, set <code>AZURE_SPEECH_KEY</code> and <code>AZURE_SPEECH_REGION</code> (e.g. <code>centralindia</code>), and restart the FastAPI backend.
            </p>
          </div>
        )}
      </section>

      <section className="box full">
        <h2>Screen language (complete UI packs)</h2>
        <div className="tools" style={{ marginTop: 12 }}>
          {LANG_NAMES.map((name, i) => {
            const idx = i as LanguageIndex;
            const active = uiLang === idx;
            return (
              <button
                key={name}
                type="button"
                className="ghost"
                style={{
                  borderColor: active ? '#66ecd0' : undefined,
                  color: active ? '#66ecd0' : undefined,
                }}
                onClick={() => onChangeUiLang(idx)}
              >
                {name} {active ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </section>

      <section className="box full">
        <h2>Verified Azure Neural Voices & Engine Status (10 Regional Languages)</h2>
        <p className="sub" style={{ marginTop: 6 }}>
          Listen to a preview sample before choosing a voice. Natural SSML uses <code>-5%</code> default speaking rate, default pitch, and 380 ms pauses between sentences (24 kHz audio).
        </p>

        <div style={{ overflowX: 'auto', marginTop: 12 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Language</th>
                <th>Female Neural Voice</th>
                <th>Male Neural Voice</th>
                <th>Azure Status</th>
                <th>Local Browser / Offline Clips</th>
                <th>Preview / Select</th>
              </tr>
            </thead>
            <tbody>
              {VOICE_LANGUAGES.map((lang) => {
                const cap = capabilities?.languages?.[lang.code];
                const browserMatch = findLocalBrowserVoice(voices, lang.code);
                const isSelected = voiceLang === lang.code;

                return (
                  <tr key={lang.code}>
                    <td>
                      <strong>{lang.nativeName}</strong>{' '}
                      <small>({lang.englishName})</small>
                    </td>
                    <td>
                      <code>{lang.femaleVoice}</code>
                    </td>
                    <td>
                      <code>{lang.maleVoice}</code>
                    </td>
                    <td>
                      {cap?.azureConfigured ? (
                        <span className="pill-badge reviewed">Ready (24 kHz)</span>
                      ) : (
                        <span className="pill-badge warn">Needs API key</span>
                      )}
                    </td>
                    <td>
                      <small>
                        {browserMatch ? `Browser: ${browserMatch.name}` : 'No local browser voice'}
                        {' · '}
                        {cap && cap.offlineClipsCount > 0
                          ? `${cap.offlineClipsCount} human clips`
                          : '0 offline clips'}
                      </small>
                    </td>
                    <td>
                      <div className="pair" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="ghost"
                          style={{
                            minHeight: 36,
                            padding: '4px 10px',
                            borderColor: isSelected ? '#ffd081' : undefined,
                            color: isSelected ? '#ffd081' : undefined,
                          }}
                          onClick={() => onChangeVoiceLang(lang.code)}
                        >
                          {isSelected ? 'Selected ✓' : 'Select'}
                        </button>
                        <button
                          type="button"
                          className="lang-preview-btn"
                          aria-label={`Preview ${lang.englishName} sample`}
                          title="Voice preview"
                          onClick={() => onPreviewVoiceSample(lang.code)}
                        >
                          <SpeakerIcon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="box full">
        <h2>
          {t.transcriptPreviewTitle} ({currentMeta.nativeName} · {activeVoiceName})
        </h2>
        <p className="sub" style={{ marginTop: 6 }}>
          Complete conversational sentences generated per scenario (never joining individual word clips).
        </p>
        <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          {DEMO_FIXTURES.map((fixture, idx) => (
            <div
              key={fixture.bootId}
              style={{
                padding: 12,
                borderRadius: 10,
                background: '#0e1d24',
                border: '1px solid #273941',
              }}
            >
              <div className="row">
                <strong style={{ color: '#ffd081' }}>{t.scenarios[idx]}</strong>
                <span className="pill-badge">
                  {currentMeta.reviewed ? 'Reviewed template' : 'Draft regional template'}
                </span>
              </div>
              <p style={{ marginTop: 6, fontSize: 13, color: '#d6eae6' }}>
                {buildFarmerTranscript('summary', fixture, voiceLang, 'demo', 0)}
              </p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #273941' }}>
          <small>Active frame full reading transcript:</small>
          <p style={{ marginTop: 6, color: '#66ecd0', fontSize: 13 }}>
            {buildFarmerTranscript('all', frame, voiceLang, mode, ageSec)}
          </p>
        </div>
      </section>
    </>
  );
};
