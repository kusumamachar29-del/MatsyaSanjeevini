import React from 'react';
import { VOICE_LANGUAGES } from '../i18n/speechPacks';
import { LANG_CODES, LANG_NAMES, TRANSLATIONS } from '../i18n/translations';
import type {
  LanguageIndex,
  PageId,
  ScenarioIndex,
  SourceMode,
  VoiceLangCode,
} from '../types/telemetry';
import { SpeakerIcon } from './Icons';

interface HeaderProps {
  uiLang: LanguageIndex;
  voiceLang: VoiceLangCode;
  onChangeUiLang: (lang: LanguageIndex) => void;
  onChangeVoiceLang: (lang: VoiceLangCode) => void;
  onPreviewLanguageName: (lang: VoiceLangCode) => void;
  page: PageId;
  mode: SourceMode;
  scenario: ScenarioIndex;
  onSelectSourceOrScenario: (value: string) => void;
  onOpenMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  uiLang,
  voiceLang,
  onChangeUiLang,
  onChangeVoiceLang,
  onPreviewLanguageName,
  page,
  mode,
  scenario,
  onSelectSourceOrScenario,
  onOpenMenu,
}) => {
  const t = TRANSLATIONS[uiLang];
  const sourceLabel =
    mode === 'usb' ? t.sourceUsb : mode === 'live' ? t.sourceLive : t.sourceDemo;
  const pageTitle = page === 0 ? t.pondOverview : t.nav[page];

  const pickerValue =
    mode === 'demo' ? `demo-${scenario}` : mode === 'usb' ? 'usb' : 'live';

  const uiVoiceCode = LANG_CODES[uiLang] as VoiceLangCode;

  return (
    <header className="row">
      <div className="pair">
        <button
          id="menu"
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <div>
          <h1 id="title">{pageTitle}</h1>
          <small id="hint">
            Budanur · {t.pondName} / {sourceLabel}
          </small>
        </div>
      </div>

      <div className="tools">
        <label className="control-pill" htmlFor="ui">
          <span id="screen">{t.screen}</span>
          <select
            id="ui"
            value={uiLang}
            onChange={(e) => onChangeUiLang(Number(e.target.value) as LanguageIndex)}
          >
            {LANG_NAMES.map((name, i) => (
              <option key={i} value={i}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="lang-preview-btn"
            aria-label={`${t.screen}: ${LANG_NAMES[uiLang]}`}
            title={`${t.voiceTest}: ${LANG_NAMES[uiLang]}`}
            onClick={(e) => {
              e.preventDefault();
              onPreviewLanguageName(uiVoiceCode);
            }}
          >
            <SpeakerIcon size={16} />
          </button>
        </label>

        <label className="control-pill" htmlFor="voice">
          <span id="sound">{t.voice}</span>
          <select
            id="voice"
            value={voiceLang}
            onChange={(e) => onChangeVoiceLang(e.target.value as VoiceLangCode)}
          >
            {VOICE_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="lang-preview-btn"
            aria-label={`${t.voice}: ${voiceLang}`}
            title={`${t.voiceTest}: ${voiceLang}`}
            onClick={(e) => {
              e.preventDefault();
              onPreviewLanguageName(voiceLang);
            }}
          >
            <SpeakerIcon size={16} />
          </button>
        </label>

        <div className="select" id="picker">
          <select
            id="scenario"
            aria-label="Data source and scenario"
            value={pickerValue}
            onChange={(e) => onSelectSourceOrScenario(e.target.value)}
          >
            <optgroup label={t.sourceDemo}>
              {t.scenarios.map((label, i) => (
                <option key={i} value={`demo-${i}`}>
                  {label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Hardware / Live">
              <option value="usb">{t.sourceUsb}</option>
              <option value="live">{t.sourceLive}</option>
            </optgroup>
          </select>
        </div>
      </div>
    </header>
  );
};
