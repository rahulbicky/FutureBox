import React from 'react';
import { Lock } from 'lucide-react';
import type { CapsuleCategory } from '../types';

export const FutureBoxLogo: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0 drop-shadow-[0_0_12px_rgba(139,92,246,0.55)]"
  >
    <defs>
      <linearGradient id="fb-top" x1="8" y1="6" x2="40" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A78BFA" />
        <stop offset="100%" stopColor="#22D3EE" />
      </linearGradient>
      <linearGradient id="fb-left" x1="8" y1="16" x2="24" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#4F46E5" />
      </linearGradient>
      <linearGradient id="fb-right" x1="24" y1="16" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
    </defs>
    <path d="M24 5L41 14.5L24 24L7 14.5L24 5Z" fill="url(#fb-top)" />
    <path d="M7 14.5L24 24V43L7 33.5V14.5Z" fill="url(#fb-left)" />
    <path d="M41 14.5L24 24V43L41 33.5V14.5Z" fill="url(#fb-right)" />
    <path
      d="M24 5L41 14.5V33.5L24 43L7 33.5V14.5L24 5Z"
      stroke="#C4B5FD"
      strokeOpacity="0.55"
      strokeWidth="1.5"
    />
  </svg>
);

export const CapsuleDomeIllustration: React.FC<{
  variant?: 'lock' | 'letter';
  className?: string;
}> = ({ variant = 'lock', className = 'w-44 h-44' }) => (
  <svg
    viewBox="0 0 220 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <radialGradient id="dome-glow" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.55" />
        <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#080F24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="dome-glass" x1="65" y1="30" x2="155" y2="165" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E0E7FF" stopOpacity="0.35" />
        <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.28" />
      </linearGradient>
      <linearGradient id="base-metal" x1="56" y1="162" x2="164" y2="190" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#312E81" />
        <stop offset="50%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="icon-grad" x1="88" y1="74" x2="132" y2="132" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5F3FF" />
        <stop offset="50%" stopColor="#C4B5FD" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>

    {/* Ambient Glow */}
    <circle cx="110" cy="112" r="92" fill="url(#dome-glow)" />

    {/* Orbit Ring */}
    <ellipse
      cx="110"
      cy="126"
      rx="76"
      ry="20"
      transform="rotate(-14 110 126)"
      stroke="#22D3EE"
      strokeOpacity="0.55"
      strokeWidth="1.5"
      strokeDasharray="6 4"
    />

    {/* Glass Dome */}
    <path
      d="M62 158V84C62 56.3858 83.4903 34 110 34C136.51 34 158 56.3858 158 84V158H62Z"
      fill="url(#dome-glass)"
      stroke="#A78BFA"
      strokeOpacity="0.55"
      strokeWidth="2"
    />
    {/* Specular Highlight */}
    <path
      d="M76 146V86C76 66.5 89 50 105 46"
      stroke="white"
      strokeOpacity="0.4"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* Inner Floating Symbol */}
    {variant === 'lock' ? (
      <g>
        <path
          d="M93 96V86C93 76.6 100.6 69 110 69C119.4 69 127 76.6 127 86V96"
          stroke="#E0E7FF"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="85" y="94" width="50" height="40" rx="10" fill="url(#icon-grad)" />
        <circle cx="110" cy="111" r="4.5" fill="#1E1B4B" />
        <path d="M110 114V123" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    ) : (
      <g transform="rotate(-8 110 108)">
        <rect x="82" y="88" width="56" height="38" rx="6" fill="url(#icon-grad)" />
        <path d="M84 91L110 111L136 91" stroke="#4C1D95" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="110" cy="108" r="4" fill="#EC4899" />
      </g>
    )}

    {/* Pedestal Base */}
    <rect x="54" y="156" width="112" height="16" rx="8" fill="#1E2949" stroke="#8B5CF6" strokeOpacity="0.5" />
    <path d="M60 172H160L154 190H66L60 172Z" fill="url(#base-metal)" />
    <circle cx="110" cy="179" r="9" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.5" />
    <path d="M110 174V179L114 181" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" />

    {/* Stars */}
    <circle cx="38" cy="58" r="2" fill="#22D3EE" />
    <circle cx="182" cy="50" r="2.5" fill="#C4B5FD" />
    <circle cx="190" cy="128" r="1.8" fill="#22D3EE" />
    <circle cx="30" cy="134" r="1.8" fill="#A78BFA" />
  </svg>
);

export const BannerHourglassIllustration: React.FC<{ className?: string }> = ({
  className = 'w-64 h-44',
}) => (
  <svg
    viewBox="0 0 300 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <radialGradient id="banner-glow" cx="65%" cy="55%" r="55%">
        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
        <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.15" />
        <stop offset="100%" stopColor="#080F24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sand-grad" x1="210" y1="50" x2="245" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E879F9" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
      <linearGradient id="chest-grad" x1="80" y1="100" x2="170" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F46E5" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
    </defs>

    <circle cx="185" cy="110" r="100" fill="url(#banner-glow)" />

    {/* Shooting star */}
    <path d="M35 38L88 64" stroke="#22D3EE" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
    <circle cx="88" cy="64" r="2.5" fill="#E0F2FE" />

    {/* Glowing Chest */}
    <rect x="78" y="114" width="92" height="58" rx="10" fill="url(#chest-grad)" stroke="#A78BFA" strokeWidth="1.8" />
    <path d="M78 130H170" stroke="#22D3EE" strokeOpacity="0.7" strokeWidth="2" />
    <rect x="115" y="133" width="18" height="22" rx="4" fill="#0F172A" stroke="#C4B5FD" strokeWidth="1.5" />
    <circle cx="124" cy="142" r="2.5" fill="#22D3EE" />

    {/* Hourglass */}
    <rect x="192" y="34" width="66" height="10" rx="4" fill="#312E81" stroke="#A78BFA" />
    <rect x="192" y="162" width="66" height="10" rx="4" fill="#312E81" stroke="#A78BFA" />
    <path
      d="M202 44H248C248 74 231 92 225 103C231 114 248 132 248 162H202C202 132 219 114 225 103C219 92 202 74 202 44Z"
      fill="#1E2949"
      fillOpacity="0.55"
      stroke="#C4B5FD"
      strokeWidth="2"
    />
    {/* Sand */}
    <path d="M210 68H240C236 82 228 92 225 97C222 92 214 82 210 68Z" fill="url(#sand-grad)" opacity="0.85" />
    <path d="M206 160H244C242 144 232 136 225 132C218 136 208 144 206 160Z" fill="url(#sand-grad)" />
    <line x1="225" y1="99" x2="225" y2="134" stroke="#E879F9" strokeWidth="2" strokeDasharray="3 3" />

    {/* Stars */}
    <circle cx="155" cy="36" r="2" fill="#C4B5FD" />
    <circle cx="276" cy="72" r="2" fill="#22D3EE" />
    <circle cx="54" cy="126" r="1.5" fill="#A78BFA" />
  </svg>
);

export const CategoryThumbnail: React.FC<{ category: CapsuleCategory; isLocked: boolean }> = ({
  category,
  isLocked,
}) => {
  const palettes: Record<CapsuleCategory, { from: string; to: string; accent: string; symbol: string }> = {
    Personal: { from: '#4C1D95', to: '#1E1B4B', accent: '#A78BFA', symbol: '✦' },
    'College Memories': { from: '#7C2D12', to: '#312E81', accent: '#FBBF24', symbol: '◈' },
    'Future Goals': { from: '#065F46', to: '#0F172A', accent: '#34D399', symbol: '▲' },
    Family: { from: '#831843', to: '#1E1B4B', accent: '#F472B6', symbol: '♥' },
    Friendship: { from: '#155E75', to: '#1E1B4B', accent: '#22D3EE', symbol: '◎' },
    Other: { from: '#334155', to: '#0F172A', accent: '#94A3B8', symbol: '❖' },
  };
  const p = palettes[category] || palettes.Other;

  return (
    <div
      className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden border border-white/10"
      style={{
        background: `linear-gradient(135deg, ${p.from} 0%, ${p.to} 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 30% 25%, ${p.accent}, transparent 70%)`,
        }}
      />
      <span className="text-xl font-bold relative z-10 flex items-center justify-center" style={{ color: p.accent }}>
        {isLocked ? <Lock className="w-6 h-6" /> : p.symbol}
      </span>
    </div>
  );
};
