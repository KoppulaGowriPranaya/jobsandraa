import React, { useId } from 'react';

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const Icon = ({ children, size = 18, className = '', filled = false }) => (
  <svg
    {...base}
    width={size}
    height={size}
    className={`ic ${className}`.trim()}
    fill={filled ? 'currentColor' : 'none'}
  >
    {children}
  </svg>
);

export const Icons = {
  Briefcase: (p) => (
    <Icon {...p}>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      <path d="M2 12h20" />
    </Icon>
  ),
  Search: (p) => (
    <Icon {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </Icon>
  ),
  MapPin: (p) => (
    <Icon {...p}>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </Icon>
  ),
  Clock: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Icon>
  ),
  Building: (p) => (
    <Icon {...p}>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
    </Icon>
  ),
  Bookmark: (p) => (
    <Icon {...p}>
      <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
    </Icon>
  ),
  Sparkles: (p) => (
    <Icon {...p}>
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </Icon>
  ),
  User: (p) => (
    <Icon {...p}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icon>
  ),
  Users: (p) => (
    <Icon {...p}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Icon>
  ),
  FileText: (p) => (
    <Icon {...p}>
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </Icon>
  ),
  CreditCard: (p) => (
    <Icon {...p}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </Icon>
  ),
  Receipt: (p) => (
    <Icon {...p}>
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </Icon>
  ),
  Bell: (p) => (
    <Icon {...p}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </Icon>
  ),
  LifeBuoy: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="4" />
      <path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24" />
    </Icon>
  ),
  Settings: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </Icon>
  ),
  Home: (p) => (
    <Icon {...p}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </Icon>
  ),
  Send: (p) => (
    <Icon {...p}>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </Icon>
  ),
  Mail: (p) => (
    <Icon {...p}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </Icon>
  ),
  TrendingUp: (p) => (
    <Icon {...p}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </Icon>
  ),
  ShieldCheck: (p) => (
    <Icon {...p}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </Icon>
  ),
  Eye: (p) => (
    <Icon {...p}>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  ),
  Heart: (p) => (
    <Icon {...p}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </Icon>
  ),
  CheckCircle: (p) => (
    <Icon {...p}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </Icon>
  ),
  ChevronRight: (p) => (
    <Icon {...p}>
      <path d="m9 18 6-6-6-6" />
    </Icon>
  ),
  Plus: (p) => (
    <Icon {...p}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  ),
  Upload: (p) => (
    <Icon {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </Icon>
  ),
  Download: (p) => (
    <Icon {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </Icon>
  ),
  Edit: (p) => (
    <Icon {...p}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Icon>
  ),
  Trash: (p) => (
    <Icon {...p}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </Icon>
  ),
  Copy: (p) => (
    <Icon {...p}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Icon>
  ),
  Info: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </Icon>
  ),
  Alert: (p) => (
    <Icon {...p}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </Icon>
  ),
  Menu: (p) => (
    <Icon {...p}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </Icon>
  ),
  X: (p) => (
    <Icon {...p}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Icon>
  ),
  LogOut: (p) => (
    <Icon {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </Icon>
  ),
  Layers: (p) => (
    <Icon {...p}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </Icon>
  ),
  Award: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </Icon>
  ),
  Camera: (p) => (
    <Icon {...p}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </Icon>
  ),
  Video: (p) => (
    <Icon {...p}>
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" />
    </Icon>
  ),
  Globe: (p) => (
    <Icon {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </Icon>
  ),
  ArrowRight: (p) => (
    <Icon {...p}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </Icon>
  ),
  Lock: (p) => (
    <Icon {...p}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </Icon>
  ),
  Check: (p) => (
    <Icon {...p}>
      <polyline points="20 6 9 17 4 12" />
    </Icon>
  ),
};

export function GlassCluster({ className = '' }) {
  return (
    <svg
      className={className}
      width="172"
      height="136"
      viewBox="0 0 172 136"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gc-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f7fa" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="gc-warm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="gc-violet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ede9fe" />
          <stop offset="100%" stopColor="#c7d2fe" />
        </linearGradient>
        <filter id="gc-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.1" />
        </filter>
      </defs>

      <g transform="translate(14 18) rotate(-10 34 34)" filter="url(#gc-shadow)">
        <rect width="68" height="68" rx="18" fill="url(#gc-cyan)" stroke="#ffffff" strokeWidth="2" />
        <circle cx="34" cy="34" r="15" stroke="#0284c7" strokeWidth="2.5" opacity="0.7" />
        <path d="M19 34h30M34 19a21 21 0 0 1 0 30M34 19a21 21 0 0 0 0 30" stroke="#0284c7" strokeWidth="2" opacity="0.7" />
      </g>

      <g transform="translate(86 8) rotate(12 32 32)" filter="url(#gc-shadow)">
        <rect width="64" height="64" rx="17" fill="url(#gc-warm)" stroke="#ffffff" strokeWidth="2" />
        <rect x="16" y="21" width="32" height="22" rx="4" stroke="#b45309" strokeWidth="2.4" opacity="0.72" />
        <path d="m17 23 15 11 15-11" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />
      </g>

      <g transform="translate(64 62) rotate(-7 28 28)" filter="url(#gc-shadow)">
        <rect width="58" height="58" rx="16" fill="url(#gc-violet)" stroke="#ffffff" strokeWidth="2" />
        <rect x="15" y="21" width="28" height="20" rx="4" stroke="#4338ca" strokeWidth="2.4" opacity="0.75" />
        <path d="M24 21v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" stroke="#4338ca" strokeWidth="2.4" opacity="0.75" />
      </g>
    </svg>
  );
}

export function BrandLogo({ size = 34, dark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const ringGrad = `jb-rg-${uid}`;
  const fg = dark ? '#FFFFFF' : '#0F172A';
  const accent = dark ? '#38BDF8' : '#1D4ED8';

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={ringGrad} x1="4" y1="4" x2="27" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={dark ? '#22D3EE' : '#1D4ED8'} />
          <stop offset="100%" stopColor={dark ? '#38BDF8' : '#06B6D4'} />
        </linearGradient>
      </defs>

      {/* Magnifying glass lens */}
      <circle
        cx="15.5"
        cy="15.5"
        r="11.4"
        fill={dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(6, 182, 212, 0.10)'}
        stroke={`url(#${ringGrad})`}
        strokeWidth="2.8"
      />

      {/* Magnifying glass handle */}
      <path
        d="M24 24L31.4 31.4"
        stroke={fg}
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Briefcase handle & body centered inside the search lens */}
      <path
        d="M12.7 13.6V12.1C12.7 11.4 13.3 10.8 14 10.8H17C17.7 10.8 18.3 11.4 18.3 12.1V13.6"
        stroke={fg}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <rect x="9.5" y="13.5" width="12" height="8.2" rx="2.2" fill={fg} />
      <rect x="13.5" y="16.6" width="4" height="1.7" rx="0.85" fill={accent} />
    </svg>
  );
}

export function HeroPortalVisual({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const cardBg = `hpv-card-${uid}`;
  const ringGrad = `hpv-ring-${uid}`;

  return (
    <svg
      className={className}
      width="380"
      height="252"
      viewBox="0 0 380 252"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={cardBg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16223B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={ringGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <filter id={`hpv-sh-${uid}`} x="-12%" y="-12%" width="128%" height="132%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#020617" floodOpacity="0.48" />
        </filter>
      </defs>

      {/* Back left frosted architecture panel */}
      <g filter={`url(#hpv-sh-${uid})`}>
        <rect x="10" y="18" width="144" height="176" rx="14" fill={`url(#${cardBg})`} stroke="rgba(148,163,184,0.24)" />
        <rect x="24" y="34" width="46" height="18" rx="6" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.35)" />
        <circle cx="35" cy="43" r="3.5" fill="#22D3EE" />
        <rect x="44" y="40" width="18" height="6" rx="3" fill="#7DD3FC" />

        <line x1="32" y1="68" x2="32" y2="164" stroke="rgba(148,163,184,0.22)" strokeWidth="1.5" strokeDasharray="3 3" />
        {[82, 114, 146].map((y, idx) => (
          <g key={y}>
            <circle cx="32" cy={y} r="4.5" fill={idx === 0 ? '#22D3EE' : '#334155'} stroke="#0F172A" strokeWidth="1.5" />
            <rect x="46" y={y - 6} width={idx === 1 ? 82 : 68} height="7" rx="3.5" fill="rgba(226,232,240,0.75)" />
            <rect x="46" y={y + 5} width="46" height="5" rx="2.5" fill="rgba(148,163,184,0.35)" />
          </g>
        ))}
      </g>

      {/* Main elevated white editorial showcase frame */}
      <g filter={`url(#hpv-sh-${uid})`}>
        <rect x="112" y="38" width="256" height="196" rx="16" fill="#FFFFFF" />
        <rect x="112" y="38" width="256" height="30" rx="16" fill="#F8FAFC" />
        <rect x="112" y="56" width="256" height="12" fill="#F8FAFC" />
        <line x1="112" y1="68" x2="368" y2="68" stroke="#E2E8F0" />

        <circle cx="129" cy="53" r="4" fill="#CBD5E1" />
        <circle cx="141" cy="53" r="4" fill="#CBD5E1" />
        <circle cx="153" cy="53" r="4" fill="#CBD5E1" />
        <rect x="196" y="48" width="96" height="10" rx="5" fill="#E2E8F0" />

        {/* Left inside window: crisp circular readiness gauge */}
        <rect x="128" y="84" width="108" height="132" rx="12" fill="#F8FAFC" stroke="#E2E8F0" />
        <circle cx="182" cy="134" r="30" stroke="#E2E8F0" strokeWidth="7" />
        <circle
          cx="182"
          cy="134"
          r="30"
          stroke={`url(#${ringGrad})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="188.5"
          strokeDashoffset="32"
          transform="rotate(-90 182 134)"
        />
        <text x="182" y="139" textAnchor="middle" fill="#0F172A" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="14" fontWeight="800">
          94%
        </text>
        <rect x="148" y="178" width="68" height="7" rx="3.5" fill="#0F172A" opacity="0.82" />
        <rect x="158" y="191" width="48" height="6" rx="3" fill="#94A3B8" opacity="0.65" />

        {/* Right inside window: clean architectural bars & verified tag */}
        <rect x="248" y="84" width="104" height="58" rx="12" fill="#ECFEFF" stroke="#BAE6FD" />
        <rect x="260" y="96" width="54" height="7" rx="3.5" fill="#0E7490" />
        <rect x="260" y="109" width="76" height="6" rx="3" fill="#0891B2" opacity="0.45" />
        <rect x="260" y="121" width="42" height="10" rx="5" fill="#0F172A" />

        <rect x="248" y="152" width="104" height="64" rx="12" fill="#FEF3C7" stroke="#FDE68A" />
        <circle cx="268" cy="174" r="10" fill="#F59E0B" />
        <path d="m264 174 3 3 5-6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="285" y="168" width="52" height="7" rx="3.5" fill="#92400E" />
        <rect x="260" y="193" width="78" height="6" rx="3" fill="#B45309" opacity="0.45" />
      </g>

      {/* Top right subtle verification badge */}
      <g filter={`url(#hpv-sh-${uid})`}>
        <rect x="226" y="14" width="134" height="32" rx="10" fill="#1E293B" stroke="rgba(56,189,248,0.45)" />
        <circle cx="242" cy="30" r="5" fill="#22C55E" />
        <rect x="253" y="26.5" width="92" height="7" rx="3.5" fill="#E2E8F0" />
      </g>
    </svg>
  );
}
