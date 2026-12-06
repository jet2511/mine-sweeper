import React, { useId } from 'react';

// Windows 7 3D Spiky Metallic Mine
export const MineIcon: React.FC<{ size?: number; className?: string }> = ({ size = 26, className = '' }) => {
  const uid = useId();
  const mineBallGrad = `mineBallGrad-${uid}`;
  const spikeGrad = `spikeGrad-${uid}`;
  const spikeCap = `spikeCap-${uid}`;
  const specularGlow = `specularGlow-${uid}`;

  return (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    className={className}
    style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.45))' }}
  >
    <defs>
      <radialGradient id={mineBallGrad} cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#8d99ae" />
        <stop offset="25%" stopColor="#4a5568" />
        <stop offset="60%" stopColor="#22272e" />
        <stop offset="90%" stopColor="#111317" />
        <stop offset="100%" stopColor="#08090a" />
      </radialGradient>

      <linearGradient id={spikeGrad} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="50%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>

      <radialGradient id={spikeCap} cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#cbd5e1" />
        <stop offset="60%" stopColor="#475569" />
        <stop offset="100%" stopColor="#0f172a" />
      </radialGradient>

      <radialGradient id={specularGlow} cx="35%" cy="30%" r="35%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
        <stop offset="50%" stopColor="rgba(255,255,255,0.25)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
    </defs>

    {/* Spikes */}
    {/* 8 Main Spikes */}
    <g transform="translate(50, 50)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => (
        <g key={idx} transform={`rotate(${angle})`}>
          {/* Spike stem */}
          <path
            d="M -3.5 -30 L -2 -46 L 2 -46 L 3.5 -30 Z"
            fill={`url(#${spikeGrad})`}
            stroke="#111"
            strokeWidth="0.8"
          />
          {/* Rounded spike tip cap */}
          <circle cx="0" cy="-46" r="3.2" fill={`url(#${spikeCap})`} stroke="#222" strokeWidth="0.5" />
        </g>
      ))}

      {/* 4 Diagonal Front-facing Spikes */}
      {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((angle, idx) => (
        <g key={`sub-${idx}`} transform={`rotate(${angle}) scale(0.85)`}>
          <path
            d="M -3 -30 L -1.5 -44 L 1.5 -44 L 3 -30 Z"
            fill={`url(#${spikeGrad})`}
            opacity="0.9"
          />
          <circle cx="0" cy="-44" r="2.8" fill={`url(#${spikeCap})`} />
        </g>
      ))}
    </g>

    {/* Main Sphere */}
    <circle cx="50" cy="50" r="33" fill={`url(#${mineBallGrad})`} stroke="#1a202c" strokeWidth="1" />

    {/* Specular Highlight */}
    <ellipse cx="42" cy="38" rx="14" ry="10" fill={`url(#${specularGlow})`} />
    <circle cx="39" cy="35" r="3" fill="#ffffff" opacity="0.9" />
  </svg>
  );
};

// Windows 7 Stopwatch Icon
export const StopwatchIcon: React.FC<{ size?: number; className?: string }> = ({ size = 26, className = '' }) => {
  const uid = useId();
  const rimGrad = `rimGrad-${uid}`;
  const faceGrad = `faceGrad-${uid}`;
  const buttonGrad = `buttonGrad-${uid}`;

  return (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    className={className}
    style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.4))' }}
  >
    <defs>
      <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="30%" stopColor="#cbd5e1" />
        <stop offset="70%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>

      <radialGradient id={faceGrad} cx="45%" cy="40%" r="55%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="85%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </radialGradient>

      <linearGradient id={buttonGrad} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="50%" stopColor="#f8fafc" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
    </defs>

    {/* Top Button / Crown */}
    <rect x="44" y="6" width="12" height="10" rx="2" fill={`url(#${buttonGrad})`} stroke="#475569" strokeWidth="1" />
    <rect x="42" y="3" width="16" height="4" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="0.8" />
    {/* Loop ring */}
    <ellipse cx="50" cy="5" rx="14" ry="5" fill="none" stroke="#94a3b8" strokeWidth="2.5" />

    {/* Outer Silver Rim */}
    <circle cx="50" cy="54" r="40" fill={`url(#${rimGrad})`} stroke="#1e293b" strokeWidth="1.5" />

    {/* Inner Watch Face */}
    <circle cx="50" cy="54" r="33" fill={`url(#${faceGrad})`} stroke="#94a3b8" strokeWidth="1" />

    {/* Tick marks */}
    <g transform="translate(50, 54)">
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
        <line
          key={i}
          x1="0"
          y1="-30"
          x2="0"
          y2={i % 3 === 0 ? "-24" : "-27"}
          stroke={i % 3 === 0 ? "#1e293b" : "#64748b"}
          strokeWidth={i % 3 === 0 ? "2" : "1.2"}
          transform={`rotate(${deg})`}
        />
      ))}
      {/* Minute Hand */}
      <line x1="0" y1="4" x2="0" y2="-18" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" transform="rotate(290)" />
      {/* Second Hand (Red) */}
      <line x1="0" y1="6" x2="0" y2="-24" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" transform="rotate(40)" />
      <circle cx="0" cy="0" r="3" fill="#dc2626" />
      <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
    </g>

    {/* Glass Reflection Arc */}
    <path
      d="M 23 44 A 31 31 0 0 1 77 44 A 31 16 0 0 0 23 44 Z"
      fill="rgba(255, 255, 255, 0.45)"
    />
  </svg>
  );
};

// Windows 7 Red Flag on Metal Needle
export const FlagIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = '' }) => {
  const uid = useId();
  const flagPoleGrad = `flagPoleGrad-${uid}`;
  const flagClothGrad = `flagClothGrad-${uid}`;
  const flagBaseGrad = `flagBaseGrad-${uid}`;

  return (
  <svg width={size} height={size} viewBox="0 0 40 40" className={className}>
    <defs>
      <linearGradient id={flagPoleGrad} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="50%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>

      <linearGradient id={flagClothGrad} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff4d4d" />
        <stop offset="45%" stopColor="#e60000" />
        <stop offset="100%" stopColor="#990000" />
      </linearGradient>

      <radialGradient id={flagBaseGrad} cx="40%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="70%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </radialGradient>
    </defs>

    {/* Metal Base */}
    <ellipse cx="20" cy="34" rx="9" ry="3.5" fill={`url(#${flagBaseGrad})`} stroke="#0f172a" strokeWidth="0.8" />
    <ellipse cx="20" cy="33" rx="5" ry="1.8" fill="#cbd5e1" opacity="0.8" />

    {/* Pole */}
    <rect x="18.5" y="6" width="2.5" height="28" rx="1" fill={`url(#${flagPoleGrad})`} stroke="#334155" strokeWidth="0.5" />
    {/* Pole Finial Ball */}
    <circle cx="19.7" cy="6" r="2.2" fill="#ffd700" stroke="#b45309" strokeWidth="0.6" />

    {/* Triangular Flag cloth with wind curve */}
    <path
      d="M 19 8 L 5 15.5 L 19 23 Z"
      fill={`url(#${flagClothGrad})`}
      stroke="#7f1d1d"
      strokeWidth="0.8"
      style={{ filter: 'drop-shadow(1px 2px 2px rgba(0,0,0,0.4))' }}
    />
    {/* Flag subtle highlight */}
    <path
      d="M 19 9 L 8 15 L 19 18 Z"
      fill="rgba(255,255,255,0.25)"
    />
  </svg>
  );
};

// Flower Icon for Flower theme (Windows 7 option)
export const FlowerIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" className={className}>
    <g transform="translate(20, 20)">
      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
        <ellipse
          key={i}
          cx="0"
          cy="-9"
          rx="5"
          ry="7"
          fill="#38bdf8"
          stroke="#0284c7"
          strokeWidth="0.8"
          transform={`rotate(${deg})`}
          opacity="0.9"
        />
      ))}
      <circle cx="0" cy="0" r="5" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
    </g>
  </svg>
);
