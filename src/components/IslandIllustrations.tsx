export function MascotAvatarSvg({
  hasHat = false,
  hasGlasses = false,
  size = 38,
}: {
  hasHat?: boolean;
  hasGlasses?: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* Sprout leaves */}
      <path
        d="M32 15 C24 6 14 10 19 18 C23 23 30 19 32 15 Z"
        fill="#22C55E"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 15 C40 6 50 10 45 18 C41 23 34 19 32 15 Z"
        fill="#4ADE80"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Main seed/citrus body with highlight */}
      <circle cx="32" cy="37" r="20" fill="#FBBF24" stroke="#1E293B" strokeWidth="3" />
      <path
        d="M19 28 C21 23 26 21 29 21"
        stroke="#FEF3C7"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Rosy cheeks */}
      <ellipse cx="22.5" cy="40" rx="3.2" ry="2" fill="#FB7185" opacity="0.65" />
      <ellipse cx="41.5" cy="40" rx="3.2" ry="2" fill="#FB7185" opacity="0.65" />
      {/* Eyes */}
      <circle cx="25.5" cy="34.5" r="2.6" fill="#1E293B" />
      <circle cx="24.8" cy="33.6" r="0.9" fill="#FFFFFF" />
      <circle cx="38.5" cy="34.5" r="2.6" fill="#1E293B" />
      <circle cx="37.8" cy="33.6" r="0.9" fill="#FFFFFF" />
      {/* Glasses */}
      {hasGlasses && (
        <g stroke="#1E293B" strokeWidth="2.3" fill="#BAE6FD" fillOpacity="0.4">
          <circle cx="25.5" cy="34.5" r="5.6" />
          <circle cx="38.5" cy="34.5" r="5.6" />
          <line x1="31.1" y1="34.5" x2="32.9" y2="34.5" />
        </g>
      )}
      {/* Smile */}
      <path
        d="M27.5 42.5 Q32 46.5 36.5 42.5"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Explorer Hat */}
      {hasHat && (
        <g>
          <path
            d="M13 22 Q32 15.5 51 22"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
            fill="#FACC15"
          />
          <path
            d="M20 21 C20 10.5 44 10.5 44 21 Z"
            fill="#FDE047"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <polygon
            points="32,12.5 33.4,15.6 36.8,16 34.2,18.2 35,21.5 32,19.7 29,21.5 29.8,18.2 27.2,16 30.6,15.6"
            fill="#EF4444"
          />
        </g>
      )}
    </svg>
  );
}

export function SailboatSvg({ boatAccent = '#FACC15' }: { boatAccent?: string }) {
  return (
    <svg width="88" height="68" viewBox="0 0 110 84" fill="none" aria-hidden="true">
      {/* Water ripple */}
      <ellipse cx="52" cy="72" rx="40" ry="6" fill="#38BDF8" opacity="0.55" />
      <path d="M18 75 Q36 79 56 75 Q74 71 90 75" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      {/* Mast */}
      <line x1="54" y1="10" x2="54" y2="56" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
      {/* Sails */}
      <path d="M54 12 L86 49 L54 49 Z" fill={boatAccent} stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M54 19 L30 47 L54 47 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.6" strokeLinejoin="round" />
      {/* Mascot sailor */}
      <circle cx="38" cy="50" r="8.5" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.3" />
      <path d="M38 41 C35 37 31 38 33 41" fill="#22C55E" stroke="#1E293B" strokeWidth="1.8" />
      <circle cx="35.8" cy="49" r="1.3" fill="#1E293B" />
      <circle cx="40.2" cy="49" r="1.3" fill="#1E293B" />
      <path d="M36 53 Q38 55 40 53" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
      {/* Hull */}
      <path d="M18 55 L88 55 L76 69 L29 69 Z" fill="#F87171" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
      <line x1="25" y1="61" x2="81" y2="61" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function IslandEthicsSvg() {
  return (
    <svg viewBox="0 0 240 150" className="w-full h-32" fill="none" aria-hidden="true">
      {/* Sky accents: Sun with rays & soft cloud */}
      <circle cx="46" cy="30" r="13" fill="#FDE047" stroke="#1E293B" strokeWidth="2.2" />
      <path d="M46 11 V14 M46 46 V49 M27 30 H30 M62 30 H65 M33 17 L35 19 M57 41 L59 43 M59 17 L57 19 M35 41 L33 43" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <path d="M162 34 Q170 22 183 26 Q194 21 200 34 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="198" cy="48" r="11" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
      <text x="198" y="51.5" textAnchor="middle" fill="#16A34A" fontSize="8.5" fontWeight="800">TÂM</text>

      {/* Water ring */}
      <ellipse cx="120" cy="116" rx="84" ry="24" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      {/* Earth rim + lush grass top */}
      <ellipse cx="120" cy="110" rx="72" ry="20" fill="#B45309" stroke="#1E293B" strokeWidth="2.6" />
      <ellipse cx="120" cy="103" rx="70" ry="18" fill="#86EFAC" stroke="#1E293B" strokeWidth="2.6" />

      {/* Left cluster tree */}
      <rect x="75" y="71" width="8" height="25" rx="3" fill="#92400E" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="79" cy="63" r="18" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.4" />
      <circle cx="68" cy="68" r="11" fill="#22C55E" stroke="#1E293B" strokeWidth="2.2" />

      {/* Right tree */}
      <rect x="150" y="75" width="7" height="21" rx="3" fill="#92400E" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="153" cy="67" r="15" fill="#34D399" stroke="#1E293B" strokeWidth="2.4" />

      {/* Center Heart Blossom Tree */}
      <rect x="116" y="77" width="8" height="22" rx="3" fill="#92400E" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="120" cy="66" r="18" fill="#BBF7D0" stroke="#1E293B" strokeWidth="2.4" />
      <path
        d="M120 63 C120 55 109 52 109 59.5 C109 65.5 120 71 120 71 C120 71 131 65.5 131 59.5 C131 52 120 55 120 63 Z"
        fill="#FB7185"
        stroke="#1E293B"
        strokeWidth="2.2"
      />
      {/* Tiny flowers */}
      <circle cx="96" cy="106" r="3" fill="#FDE047" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="143" cy="108" r="3" fill="#FB7185" stroke="#1E293B" strokeWidth="1.5" />
    </svg>
  );
}

export function IslandLawSvg() {
  return (
    <svg viewBox="0 0 240 150" className="w-full h-32" fill="none" aria-hidden="true">
      {/* Floating emblem & sparkles */}
      <circle cx="48" cy="36" r="12" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
      <circle cx="48" cy="36" r="5" fill="#A78BFA" />
      <circle cx="192" cy="34" r="6" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />
      <path d="M174 22 L176 27 L181 29 L176 31 L174 36 L172 31 L167 29 L172 27 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />

      {/* Water ring */}
      <ellipse cx="120" cy="116" rx="84" ry="24" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      {/* Purple base & platform */}
      <ellipse cx="120" cy="110" rx="72" ry="20" fill="#6D28D9" stroke="#1E293B" strokeWidth="2.6" />
      <ellipse cx="120" cy="103" rx="70" ry="18" fill="#DDD6FE" stroke="#1E293B" strokeWidth="2.6" />

      {/* Golden Scales of Justice */}
      <rect x="97" y="92" width="32" height="10" rx="3" fill="#92400E" stroke="#1E293B" strokeWidth="2.2" />
      <line x1="113" y1="38" x2="113" y2="92" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="113" cy="36" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
      <line x1="74" y1="47" x2="152" y2="47" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />

      {/* Left pan */}
      <line x1="78" y1="47" x2="68" y2="73" stroke="#1E293B" strokeWidth="2" />
      <line x1="78" y1="47" x2="88" y2="73" stroke="#1E293B" strokeWidth="2" />
      <path d="M64 73 Q78 84 92 73 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />

      {/* Right pan */}
      <line x1="148" y1="47" x2="138" y2="73" stroke="#1E293B" strokeWidth="2" />
      <line x1="148" y1="47" x2="158" y2="73" stroke="#1E293B" strokeWidth="2" />
      <path d="M134 73 Q148 84 162 73 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />

      {/* Constitution Book */}
      <rect x="136" y="83" width="30" height="20" rx="3" fill="#EF4444" stroke="#1E293B" strokeWidth="2.2" />
      <line x1="142" y1="90" x2="160" y2="90" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="142" y1="96" x2="155" y2="96" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IslandEconomyDigitalSvg() {
  return (
    <svg viewBox="0 0 240 150" className="w-full h-32" fill="none" aria-hidden="true">
      {/* Signal arc */}
      <path d="M168 38 Q182 32 188 46" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M163 44 Q173 40 177 50" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="40" r="8" fill="#FDE047" stroke="#1E293B" strokeWidth="2" />

      {/* Water ring */}
      <ellipse cx="120" cy="116" rx="84" ry="24" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      {/* Warm sand base */}
      <ellipse cx="120" cy="110" rx="72" ry="20" fill="#B45309" stroke="#1E293B" strokeWidth="2.6" />
      <ellipse cx="120" cy="103" rx="70" ry="18" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.6" />

      {/* Laptop screen */}
      <rect x="78" y="48" width="60" height="40" rx="5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.6" />
      <rect x="84" y="54" width="48" height="28" rx="3" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.8" />
      <path d="M70 88 H146 L151 96 H65 Z" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />

      {/* Shield with checkmark inside screen */}
      <path
        d="M108 57 L120 62 V69 C120 75 108 80 108 80 C108 80 96 75 96 69 V62 Z"
        fill="#4ADE80"
        stroke="#1E293B"
        strokeWidth="2.2"
      />
      <path d="M103 68 L107 72 L114 64" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />

      {/* Gold coins stack */}
      <ellipse cx="163" cy="94" rx="14" ry="6" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.2" />
      <ellipse cx="163" cy="87" rx="14" ry="6" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
      <ellipse cx="163" cy="80" rx="14" ry="6" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.2" />
    </svg>
  );
}

export function IslandScenarioDomeSvg() {
  return (
    <svg viewBox="0 0 190 120" className="w-40 h-28 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="95" cy="94" rx="74" ry="18" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      <ellipse cx="95" cy="89" rx="64" ry="15" fill="#0284C7" stroke="#1E293B" strokeWidth="2.4" />
      <ellipse cx="95" cy="84" rx="62" ry="14" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.4" />
      {/* Glass civic dome */}
      <path d="M58 83 C58 46 132 46 132 83 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
      <path d="M74 83 C74 58 116 58 116 83 Z" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2.2" />
      {/* Banner Flag */}
      <line x1="95" y1="26" x2="95" y2="52" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M95 26 L118 33 L95 40 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Bushes */}
      <circle cx="48" cy="79" r="9" fill="#4ADE80" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="142" cy="79" r="8" fill="#34D399" stroke="#1E293B" strokeWidth="2.2" />
    </svg>
  );
}

export function IslandArcadeSvg() {
  return (
    <svg viewBox="0 0 190 120" className="w-40 h-28 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="95" cy="94" rx="74" ry="18" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      <ellipse cx="95" cy="89" rx="64" ry="15" fill="#DB2777" stroke="#1E293B" strokeWidth="2.4" />
      <ellipse cx="95" cy="84" rx="62" ry="14" fill="#FBCFE8" stroke="#1E293B" strokeWidth="2.4" />
      {/* Ferris Wheel */}
      <circle cx="72" cy="50" r="24" stroke="#1E293B" strokeWidth="2.5" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="72" cy="50" r="14" stroke="#F472B6" strokeWidth="2" strokeDasharray="4 4" />
      <line x1="72" y1="50" x2="58" y2="82" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="72" y1="50" x2="86" y2="82" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="72" cy="26" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
      <circle cx="48" cy="50" r="5" fill="#60A5FA" stroke="#1E293B" strokeWidth="2" />
      <circle cx="96" cy="50" r="5" fill="#34D399" stroke="#1E293B" strokeWidth="2" />
      {/* Treasure chest */}
      <rect x="112" y="61" width="32" height="22" rx="4" fill="#F59E0B" stroke="#1E293B" strokeWidth="2.4" />
      <line x1="112" y1="70" x2="144" y2="70" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="128" cy="71" r="3.5" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.8" />
    </svg>
  );
}

export function IslandHarborSvg() {
  return (
    <svg viewBox="0 0 190 112" className="w-40 h-24 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="95" cy="89" rx="72" ry="16" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      <ellipse cx="95" cy="84" rx="64" ry="14" fill="#D97706" stroke="#1E293B" strokeWidth="2.4" />
      <ellipse cx="95" cy="79" rx="62" ry="13" fill="#FEF08A" stroke="#1E293B" strokeWidth="2.4" />
      {/* Lighthouse */}
      <path d="M56 78 L62 36 H78 L84 78 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.3" />
      <path d="M58 63 H82 L80 51 H60 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
      <rect x="61" y="25" width="18" height="11" rx="2" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
      <path d="M58 25 L70 14 L82 25 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2.2" />
      {/* Open Law & Diary Book */}
      <rect x="98" y="54" width="38" height="24" rx="3" fill="#6EE7B7" stroke="#1E293B" strokeWidth="2.3" />
      <line x1="117" y1="54" x2="117" y2="78" stroke="#1E293B" strokeWidth="2" />
      <line x1="103" y1="62" x2="113" y2="62" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <line x1="121" y1="62" x2="131" y2="62" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <line x1="103" y1="68" x2="113" y2="68" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      <line x1="121" y1="68" x2="131" y2="68" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
