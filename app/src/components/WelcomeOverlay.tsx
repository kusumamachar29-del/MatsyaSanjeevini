import React, { useEffect, useRef } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex } from '../types/telemetry';

interface WelcomeOverlayProps {
  visible: boolean;
  uiLang: LanguageIndex;
  onClose: () => void;
}

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({
  visible,
  uiLang,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);
  const t = TRANSLATIONS[uiLang];

  useEffect(() => {
    if (!visible) {
      videoRef.current?.pause();
      return;
    }

    skipBtnRef.current?.focus();

    // Design.md: Remove overlay at end, playback failure, or 5.7 seconds
    const timeoutId = window.setTimeout(onClose, 5700);
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.play().catch(() => {
        onClose();
      });
    }

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div id="intro" role="dialog" aria-modal="true" aria-label="Welcome">
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        src="/assets/Welcome.mp4"
        onEnded={onClose}
        onError={onClose}
      />
      <div id="shade" aria-hidden="true" />
      <div className="welcome">
        <p id="greet">{t.welcome}</p>
        <h1>MatsyaSanjeevini</h1>
      </div>
      <button ref={skipBtnRef} id="skip" type="button" onClick={onClose}>
        {t.skip}
      </button>
    </div>
  );
};
