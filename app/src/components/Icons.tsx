import React from 'react';

export type IconName =
  | 'overview'
  | 'water'
  | 'aerator'
  | 'energy'
  | 'alerts'
  | 'voice'
  | 'replay'
  | 'temp'
  | 'tds'
  | 'ph';

const ICON_PATHS: Record<IconName, string> = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  water: 'M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2Z M9 15q0 3 3 3',
  aerator:
    'M11 10C0 -2 24 1 14 11C26 0 23 24 13 14C24 26 0 23 10 13C-2 24 1 0 11 10Z',
  energy: 'M14 2L4 14h7l-1 8 10-13h-7Z',
  alerts: 'M3 18h18q-3-2-3-9a6 6 0 0 0-12 0q0 7-3 9 M10 21h4',
  voice:
    'M2 5h12M8 2v3M4 9q3 5 8 7M12 5q-1 8-9 12M12 21l5-13 5 13M14 17h6',
  replay: 'M5 3v18l15-9Z',
  temp: 'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 10v8',
  tds: 'M3 7q4-4 9 0t9 0M3 12q4-4 9 0t9 0M3 17q4-4 9 0t9 0',
  ph: 'M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8',
};

export const NavIcon: React.FC<{ name: IconName; size?: number }> = ({
  name,
  size = 20,
}) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <path d={ICON_PATHS[name]} />
  </svg>
);

export const SpeakerIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 22,
  className,
}) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M3 9H7L12 5V19L7 15H3Z M15 8Q19 12 15 16 M18 5Q25 12 18 19" />
  </svg>
);

export const BrandLogo: React.FC = () => (
  <svg
    aria-hidden="true"
    width="33"
    height="38"
    viewBox="0 0 36 38"
    fill="none"
    stroke="#66ecd0"
    strokeWidth="2.6"
    strokeLinecap="round"
  >
    <path d="M3 15Q16 -3 32 15Q16 33 3 15M3 15V6L12 15L3 24V15M3 30Q10 26 17 30T33 30" />
    <circle cx="24" cy="14" r="1" />
  </svg>
);
