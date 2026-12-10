import { EXPANDED_ARCADE_GAMES } from '../data/arcadeExpandedGamesData';

export function GameCardArtwork({ gameId }: { gameId: string }) {
  switch (gameId) {
    case 'whack':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-whack-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="55%" stopColor="#FFF1F2" />
              <stop offset="100%" stopColor="#BBF7D0" />
            </linearGradient>
            <linearGradient id="art-whack-turf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-whack-sky)" />
          <rect x="0" y="70" width="220" height="54" fill="url(#art-whack-turf)" />
          {/* Burrows */}
          <ellipse cx="64" cy="94" rx="34" ry="11" fill="#3E2723" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="158" cy="96" rx="34" ry="11" fill="#3E2723" stroke="#78350F" strokeWidth="2.5" />
          {/* Cute Fake-News Mole */}
          <path d="M40 94 C40 52, 46 32, 64 32 C82 32, 88 52, 88 94 Z" fill="#92400E" stroke="#451A03" strokeWidth="2.8" />
          <ellipse cx="64" cy="76" rx="16" ry="13" fill="#FDE68A" />
          <rect x="44" y="46" width="40" height="10" rx="4" fill="#E11D48" stroke="#881337" strokeWidth="2" />
          <text x="64" y="53.5" textAnchor="middle" fill="#FFF" fontSize="6.5" fontWeight="900">TIN GIẢ!</text>
          <rect x="47" y="58" width="15" height="9" rx="3" fill="#0F172A" />
          <rect x="66" y="58" width="15" height="9" rx="3" fill="#0F172A" />
          <ellipse cx="64" cy="71" rx="5" ry="3.5" fill="#FB7185" />
          {/* Impact Starburst */}
          <polygon points="118,34 123,44 134,42 126,50 132,60 121,55 112,62 114,51 104,46 115,43" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
          {/* Wooden Toy Mallet */}
          <g transform="translate(132, 16) rotate(-26)">
            <rect x="20" y="22" width="10" height="44" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2.4" />
            <rect x="3" y="4" width="44" height="24" rx="8" fill="#F59E0B" stroke="#78350F" strokeWidth="2.8" />
            <rect x="8" y="8" width="34" height="6" rx="3" fill="#FDE68A" opacity="0.65" />
          </g>
        </svg>
      );
    case 'flip-memory':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-flip-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#065F46" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-flip-bg)" />
          <circle cx="32" cy="24" r="3" fill="#FDE047" opacity="0.7" />
          <circle cx="192" cy="28" r="4" fill="#A7F3D0" opacity="0.6" />
          <circle cx="186" cy="100" r="2.5" fill="#FDE047" opacity="0.8" />
          {/* Back of Gold Card */}
          <g transform="translate(36, 20) rotate(-8)">
            <rect width="64" height="82" rx="12" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
            <rect x="7" y="7" width="50" height="68" rx="8" fill="none" stroke="#FEF3C7" strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx="32" cy="41" r="16" fill="#FEF3C7" />
            <text x="32" y="48" textAnchor="middle" fontSize="22" fontWeight="900" fill="#B45309">?</text>
          </g>
          {/* Flipped Matching Card */}
          <g transform="translate(114, 16) rotate(7)">
            <rect width="66" height="84" rx="12" fill="#FFFDF7" stroke="#34D399" strokeWidth="3" />
            <rect x="10" y="10" width="46" height="10" rx="5" fill="#D1FAE5" />
            <circle cx="33" cy="44" r="15" fill="#10B981" />
            <path d="M25 44 L31 50 L42 38" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="14" y="67" width="38" height="6" rx="3" fill="#A7F3D0" />
          </g>
        </svg>
      );
    case 'obstacle':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-obs-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="70%" stopColor="#ECFDF5" />
              <stop offset="100%" stopColor="#86EFAC" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-obs-sky)" />
          <circle cx="182" cy="24" r="13" fill="#FDE047" />
          <path d="M0 86 Q110 78 220 86 V124 H0 Z" fill="#22C55E" />
          <line x1="16" y1="103" x2="204" y2="103" stroke="#BBF7D0" strokeWidth="3.5" strokeDasharray="10 8" />
          {/* Hurdle */}
          <rect x="96" y="56" width="8" height="36" rx="3" fill="#B45309" />
          <rect x="122" y="56" width="8" height="36" rx="3" fill="#B45309" />
          <rect x="88" y="52" width="50" height="12" rx="4" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
          <path d="M98 52 L104 64 M114 52 L120 64 M128 52 L134 64" stroke="#FFF" strokeWidth="3" />
          {/* Jumping Runner Mascot */}
          <path d="M30 78 Q56 30 82 44" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="58" cy="46" r="18" fill="#10B981" stroke="#065F46" strokeWidth="2.8" />
          <path d="M44 36 Q58 24 72 36 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" />
          <circle cx="53" cy="45" r="2.8" fill="#0F172A" />
          <circle cx="64" cy="45" r="2.8" fill="#0F172A" />
          <path d="M54 53 Q58.5 57 63 53" fill="none" stroke="#064E3B" strokeWidth="2.2" strokeLinecap="round" />
          {/* Finish Flag */}
          <rect x="172" y="34" width="5" height="58" rx="2.5" fill="#78350F" />
          <polygon points="177,34 206,46 177,58" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        </svg>
      );
    case 'match':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-match-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#E0E7FF" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-match-bg)" />
          <rect x="20" y="20" width="68" height="32" rx="10" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.8" />
          <rect x="30" y="32" width="44" height="7" rx="3.5" fill="#7DD3FC" />
          <rect x="20" y="70" width="68" height="32" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.2" />
          <rect x="30" y="82" width="44" height="7" rx="3.5" fill="#CBD5E1" />
          <rect x="132" y="20" width="68" height="32" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.2" />
          <rect x="142" y="32" width="44" height="7" rx="3.5" fill="#C7D2FE" />
          <rect x="132" y="70" width="68" height="32" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.8" />
          <rect x="142" y="82" width="44" height="7" rx="3.5" fill="#60A5FA" />
          <path d="M 88 36 C 110 36, 110 86, 132 86" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
          <circle cx="88" cy="36" r="5" fill="#FACC15" stroke="#1D4ED8" strokeWidth="2" />
          <circle cx="132" cy="86" r="5" fill="#FACC15" stroke="#1D4ED8" strokeWidth="2" />
        </svg>
      );
    case 'quiz':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-quiz-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EDE9FE" />
              <stop offset="100%" stopColor="#FCE7F3" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-quiz-bg)" />
          {/* Sparkle stars */}
          <polygon points="44,24 47,30 53,31 48,35 49,41 44,38 39,41 40,35 35,31 41,30" fill="#FACC15" />
          <polygon points="176,22 179,28 185,29 180,33 181,39 176,36 171,39 172,33 167,29 173,28" fill="#F59E0B" />
          {/* Podium */}
          <rect x="44" y="72" width="40" height="36" rx="6" fill="#C4B5FD" stroke="#6D28D9" strokeWidth="2.2" />
          <rect x="88" y="54" width="44" height="54" rx="6" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
          <rect x="136" y="80" width="40" height="28" rx="6" fill="#DDD6FE" stroke="#6D28D9" strokeWidth="2.2" />
          <text x="110" y="86" textAnchor="middle" fill="#FDE047" fontSize="18" fontWeight="900">1</text>
          {/* Golden Trophy */}
          <path d="M93 20 H127 L121 40 Q110 49 99 40 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2.4" />
          <path d="M93 24 C84 24, 84 35, 95 35 M127 24 C136 24, 136 35, 125 35" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <rect x="106" y="42" width="8" height="10" fill="#B45309" />
          <rect x="98" y="50" width="24" height="5" rx="2.5" fill="#92400E" />
        </svg>
      );
    case 'hotline':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-hotline-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#4C0519" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-hotline-bg)" />
          <rect x="46" y="14" width="128" height="96" rx="18" fill="#FFFDF7" stroke="#F43F5E" strokeWidth="3" />
          <rect x="60" y="25" width="100" height="28" rx="8" fill="#FFE4E6" stroke="#FB7185" strokeWidth="1.8" />
          <text x="110" y="44" textAnchor="middle" fontSize="15" fontWeight="900" fill="#BE123C">111 · 113 · 114</text>
          <rect x="60" y="62" width="28" height="32" rx="8" fill="#E11D48" />
          <text x="74" y="83" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFF">111</text>
          <rect x="96" y="62" width="28" height="32" rx="8" fill="#F59E0B" />
          <text x="110" y="83" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFF">114</text>
          <rect x="132" y="62" width="28" height="32" rx="8" fill="#10B981" />
          <text x="146" y="83" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFF">115</text>
        </svg>
      );
    case 'budget-sort':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-budget-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-budget-bg)" />
          <rect x="28" y="46" width="46" height="58" rx="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.6" />
          <rect x="28" y="40" width="46" height="10" rx="4" fill="#0284C7" />
          <rect x="87" y="34" width="46" height="70" rx="10" fill="#A7F3D0" stroke="#059669" strokeWidth="2.6" />
          <rect x="87" y="28" width="46" height="10" rx="4" fill="#059669" />
          <rect x="146" y="52" width="46" height="52" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2.6" />
          <rect x="146" y="46" width="46" height="10" rx="4" fill="#D97706" />
          <circle cx="110" cy="18" r="11" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" />
          <text x="110" y="22" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">₫</text>
          <text x="51" y="79" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0369A1">CẦN</text>
          <text x="110" y="73" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#047857">TIẾT KIỆM</text>
          <text x="169" y="82" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#B45309">MUỐN</text>
        </svg>
      );
    case 'proverb':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-proverb-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CCFBF1" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-proverb-bg)" />
          <rect x="38" y="22" width="144" height="78" rx="10" fill="#FFFBEB" stroke="#B45309" strokeWidth="3" />
          <rect x="28" y="16" width="16" height="90" rx="8" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <rect x="176" y="16" width="16" height="90" rx="8" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <text x="110" y="54" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350F">TỤC NGỮ VIỆT</text>
          <line x1="58" y1="68" x2="162" y2="68" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <line x1="72" y1="81" x2="148" y2="81" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'traffic':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-traffic-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CFFAFE" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-traffic-bg)" />
          <rect x="0" y="96" width="220" height="28" fill="#334155" />
          <line x1="12" y1="110" x2="208" y2="110" stroke="#FDE047" strokeWidth="3.5" strokeDasharray="16 12" />
          {/* Traffic Signal Box */}
          <rect x="42" y="14" width="38" height="82" rx="12" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
          <circle cx="61" cy="34" r="9.5" fill="#EF4444" />
          <circle cx="61" cy="55" r="9.5" fill="#FACC15" />
          <circle cx="61" cy="76" r="9.5" fill="#22C55E" />
          {/* Warning Triangle Sign */}
          <polygon points="148,18 188,88 108,88" fill="#FDE047" stroke="#DC2626" strokeWidth="6" strokeLinejoin="round" />
          <text x="148" y="76" textAnchor="middle" fontSize="30" fontWeight="900" fill="#0F172A">!</text>
        </svg>
      );
    case 'law-court':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="art-law-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill="url(#art-law-bg)" />
          {/* Court Columns */}
          <rect x="26" y="16" width="14" height="68" rx="3" fill="#CBD5E1" />
          <rect x="180" y="16" width="14" height="68" rx="3" fill="#CBD5E1" />
          {/* Court Bench */}
          <rect x="30" y="78" width="160" height="28" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
          {/* Sound Block */}
          <rect x="58" y="64" width="44" height="14" rx="4" fill="#FACC15" stroke="#92400E" strokeWidth="2.2" />
          {/* Gavel */}
          <g transform="translate(88, 16) rotate(-18)">
            <rect x="0" y="10" width="46" height="22" rx="6" fill="#B45309" stroke="#451A03" strokeWidth="2.5" />
            <rect x="38" y="21" width="52" height="10" rx="5" fill="#D97706" stroke="#451A03" strokeWidth="2" />
          </g>
        </svg>
      );
    default: {
      const paletteMap: Record<
        string,
        { top: string; bot: string; hill: string; badge: string; stroke: string; label: string }
      > = {
        heritage: { top: '#FEF3C7', bot: '#FDE68A', hill: '#D97706', badge: '#B45309', stroke: '#78350F', label: 'DI SẢN' },
        shield: { top: '#E0F2FE', bot: '#BAE6FD', hill: '#0284C7', badge: '#0369A1', stroke: '#0C4A6E', label: 'AN TOÀN' },
        heart: { top: '#FFE4E6', bot: '#FECDD3', hill: '#F43F5E', badge: '#E11D48', stroke: '#881337', label: 'NHÂN ÁI' },
        scale: { top: '#E0E7FF', bot: '#C7D2FE', hill: '#4F46E5', badge: '#4338CA', stroke: '#312E81', label: 'PHÁP LUẬT' },
        wallet: { top: '#DCFCE7', bot: '#FEF9C3', hill: '#16A34A', badge: '#15803D', stroke: '#14532D', label: 'KINH TẾ' },
        clock: { top: '#F3E8FF', bot: '#E9D5FF', hill: '#9333EA', badge: '#7E22CE', stroke: '#581C87', label: 'KỶ LUẬT' },
        leaf: { top: '#CCFBF1', bot: '#A7F3D0', hill: '#10B981', badge: '#047857', stroke: '#064E3B', label: 'SỐNG XANH' },
        flame: { top: '#FFEDD5', bot: '#FED7AA', hill: '#EA580C', badge: '#C2410C', stroke: '#7C2D12', label: 'ỨNG PHÓ' },
        globe: { top: '#CFFAFE', bot: '#BAE6FD', hill: '#0891B2', badge: '#0E7490', stroke: '#164E63', label: 'CỘNG ĐỒNG' },
        star: { top: '#FEF9C3', bot: '#FDE68A', hill: '#F59E0B', badge: '#D97706', stroke: '#78350F', label: 'RÈN LUYỆN' },
      };

      const numMatch = gameId.match(/bonus-(\d+)/);
      const gameNum = numMatch ? Number(numMatch[1]) : 11;
      const matchedDef = EXPANDED_ARCADE_GAMES.find((g) => g.id === gameId);
      const themes = Object.keys(paletteMap);
      const themeKey = matchedDef?.artTheme ?? themes[(gameNum - 11) % themes.length] ?? 'star';
      const pal = paletteMap[themeKey] ?? paletteMap.star;
      const gradId = `art-${gameId}`;

      return (
        <svg viewBox="0 0 220 124" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={pal.top} />
              <stop offset="100%" stopColor={pal.bot} />
            </linearGradient>
          </defs>
          <rect width="220" height="124" fill={`url(#${gradId})`} />
          <circle cx="34" cy="24" r="14" fill="#FFFFFF" opacity="0.55" />
          <circle cx="188" cy="28" r="9" fill="#FFFFFF" opacity="0.45" />
          <path d="M0 90 Q60 68 125 84 T220 78 L220 124 L0 124 Z" fill={pal.hill} opacity="0.28" />
          <path d="M0 100 Q80 82 150 96 T220 92 L220 124 L0 124 Z" fill={pal.hill} opacity="0.45" />
          {/* Center Medallion */}
          <circle cx="110" cy="54" r="31" fill="#FFFDF7" stroke={pal.stroke} strokeWidth="3" />
          <circle cx="110" cy="54" r="24" fill={pal.badge} />
          <text x="110" y="59" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">
            #{gameNum}
          </text>
          {/* Ribbon Pill */}
          <rect x="64" y="88" width="92" height="20" rx="10" fill={pal.stroke} />
          <text x="110" y="101.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FEF3C7">
            {pal.label}
          </text>
        </svg>
      );
    }
  }
}
