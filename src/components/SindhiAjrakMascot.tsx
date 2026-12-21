import React from 'react';

export interface SindhiMascotProps {
  mood?: 'WELCOME' | 'LISTENING' | 'ALERT_SCAM' | 'SUCCESS';
  caption?: string;
}

export const SindhiAjrakMascot: React.FC<SindhiMascotProps> = ({
  mood = 'WELCOME',
  caption = 'اسلام عليڪم! مان ميزان آهيان — ٻولي ڪري کھاتو لکو'
}) => {
  const glowColor =
    mood === 'ALERT_SCAM' ? '#ef4444' : mood === 'LISTENING' ? '#3b82f6' : '#10b981';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '14px',
        borderRadius: '18px',
        background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
        border: `1.5px solid ${glowColor}`,
        boxShadow: `0 10px 25px -5px ${glowColor}44`,
        maxWidth: '340px',
        margin: '12px auto',
        textAlign: 'center'
      }}
    >
      <style>{`
        @keyframes mizanFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(1.5deg); }
        }
        @keyframes ajrakWave {
          0%, 100% { transform: skewX(0deg) scaleX(1); }
          50% { transform: skewX(-4deg) scaleX(1.04); }
        }
        @keyframes mizanPulse {
          0%, 100% { opacity: 0.5; transform: scale(0.96); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        .mizan-3d-body { animation: mizanFloat 3.2s ease-in-out infinite; transform-origin: center; }
        .ajrak-3d-shawl { animation: ajrakWave 2.6s ease-in-out infinite; transform-origin: left center; }
        .mizan-aura { animation: mizanPulse 2s ease-in-out infinite; transform-origin: center; }
      `}</style>

      <svg width="170" height="150" viewBox="0 0 200 180" role="img" aria-label="BolMizan 3D Sindhi Ajrak Mascot">
        <defs>
          <radialGradient id="face3D" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="65%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
          <linearGradient id="kurta3D" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <pattern id="ajrakPattern" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#991b1b" />
            <circle cx="8" cy="8" r="4.5" fill="none" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="8" cy="8" r="1.5" fill="#1e3a8a" />
            <path d="M0 0 L4 4 M16 0 L12 4 M0 16 L4 12 M16 16 L12 12" stroke="#f8fafc" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Ambient AI Aura */}
        <circle className="mizan-aura" cx="100" cy="95" r="72" fill={glowColor} fillOpacity="0.16" />

        <g className="mizan-3d-body">
          {/* Flowing 3D Sindh Ajrak Shawl */}
          <path
            className="ajrak-3d-shawl"
            d="M 65 95 Q 25 80 14 125 Q 45 142 78 128 Z"
            fill="url(#ajrakPattern)"
            stroke="#fef2f2"
            strokeWidth="1.5"
          />

          {/* White Shalwar Kameez Torso */}
          <path d="M 68 96 C 68 84, 132 84, 132 96 L 140 162 L 60 162 Z" fill="url(#kurta3D)" />

          {/* Ajrak Shoulder Drape */}
          <path d="M 66 94 L 92 94 L 118 162 L 88 162 Z" fill="url(#ajrakPattern)" />

          {/* 3D Head & Sindhi Topi */}
          <circle cx="100" cy="58" r="28" fill="url(#face3D)" />
          {/* Traditional Sindhi Cap (Topi) */}
          <path d="M 73 46 Q 100 26 127 46 L 124 34 Q 100 20 76 34 Z" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="1.5" />
          <path d="M 92 43 Q 100 35 108 43" fill="none" stroke="#ef4444" strokeWidth="2.5" />

          {/* Expressive Eyes & Smile */}
          <circle cx="90" cy="56" r="3.2" fill="#0f172a" />
          <circle cx="110" cy="56" r="3.2" fill="#0f172a" />
          <circle cx="91" cy="55" r="1" fill="#ffffff" />
          <circle cx="111" cy="55" r="1" fill="#ffffff" />
          <path
            d={mood === 'ALERT_SCAM' ? 'M 91 71 Q 100 64 109 71' : 'M 90 67 Q 100 76 110 67'}
            fill="none"
            stroke="#78350f"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#f8fafc', marginTop: '4px' }}>
        {caption}
      </div>
      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
        {mood === 'LISTENING'
          ? '🎙️ سن رہا ہوں... سندھی یا اردو میں رقم بولیں'
          : mood === 'ALERT_SCAM'
          ? '🚨 خبردار! مشکوک میسج یا فراڈ کا خطرہ'
          : '🛡️ BolMizan 3D Sovereign Copilot (100% Offline)'}
      </div>
    </div>
  );
};

export default SindhiAjrakMascot;
