import React from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { LanguageIndex, PageId, SourceMode } from '../types/telemetry';
import { BrandLogo, NavIcon, type IconName } from './Icons';

interface SidebarProps {
  uiLang: LanguageIndex;
  page: PageId;
  onNavigate: (page: PageId) => void;
  hasActiveAlert: boolean;
  mode: SourceMode;
  onReplayWelcome: () => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}

const NAV_ICONS: IconName[] = ['overview', 'water', 'aerator', 'energy', 'alerts', 'voice'];

export const Sidebar: React.FC<SidebarProps> = ({
  uiLang,
  page,
  onNavigate,
  hasActiveAlert,
  mode,
  onReplayWelcome,
  drawerOpen,
  onCloseDrawer,
}) => {
  const t = TRANSLATIONS[uiLang];
  const sourceLabel =
    mode === 'usb' ? t.sourceUsb : mode === 'live' ? t.sourceLive : t.sourceDemo;

  return (
    <>
      <div
        className={`drawer-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={onCloseDrawer}
        aria-hidden="true"
      />
      <aside className={drawerOpen ? 'open' : ''} aria-label={t.pondMenu}>
        <button
          id="close"
          type="button"
          onClick={onCloseDrawer}
          aria-label="Close navigation menu"
        >
          ✕
        </button>

        <div className="brand">
          <BrandLogo />
          <div>
            Matsya<span>Sanjeevini</span>
          </div>
        </div>

        <div id="navTitle" className="eyebrow">
          {t.pondMenu}
        </div>

        <nav>
          {t.nav.map((label, idx) => {
            const pId = idx as PageId;
            const active = page === pId;
            return (
              <button
                key={idx}
                type="button"
                className={active ? 'on' : ''}
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(pId)}
              >
                <NavIcon name={NAV_ICONS[idx]} />
                <span>{label}</span>
                {pId === 4 && hasActiveAlert && (
                  <span className="nav-dot" aria-label="Active alert">
                    ●
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="spacer" />

        {mode === 'demo' && (
          <button id="replay" type="button" onClick={onReplayWelcome}>
            <NavIcon name="replay" />
            <span>{t.replayWelcome}</span>
          </button>
        )}

        <div className="foot">
          Budanur · Mandya
          <br />
          <span id="tag">{sourceLabel}</span>
        </div>
      </aside>
    </>
  );
};
