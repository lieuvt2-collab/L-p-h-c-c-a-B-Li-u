import { CIVORA_ASSETS } from './seedData';
import { Award, Compass, Heart, Landmark, ScrollText, Shield } from 'lucide-react';
import { BadgeDef } from './types';

interface AvatarVisualProps {
  avatarId: string;
  outfitId?: string;
  accessoryId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

const AVATAR_THEMES: Record<string, { ring: string; bg: string; label: string }> = {
  'avatar-explorer-boy': {
    ring: 'border-emerald-600',
    bg: 'from-emerald-100 to-teal-50',
    label: 'Nhà Thám Hiểm',
  },
  'avatar-lotus-girl': {
    ring: 'border-amber-500',
    bg: 'from-amber-100 to-orange-50',
    label: 'Sứ Giả Hoa Sen',
  },
  'avatar-guardian': {
    ring: 'border-sky-600',
    bg: 'from-sky-100 to-teal-50',
    label: 'Hiệp Sĩ Công Dân',
  },
};

export function AvatarVisual({
  avatarId,
  outfitId,
  accessoryId,
  size = 'md',
  className = '',
}: AvatarVisualProps) {
  const theme = AVATAR_THEMES[avatarId] ?? AVATAR_THEMES['avatar-explorer-boy'];
  const outfitBorder =
    outfitId === 'outfit-heritage-ao-dai'
      ? 'border-amber-600'
      : outfitId === 'outfit-forest-ranger'
        ? 'border-green-700'
        : theme.ring;

  return (
    <div
      className={`relative rounded-2xl border-2 ${outfitBorder} bg-gradient-to-br ${theme.bg} overflow-hidden shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
    >
      {avatarId === 'avatar-explorer-boy' ? (
        <img
          src={CIVORA_ASSETS.mascotExplorerImg}
          alt="Nhân vật linh vật CIVORA"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : avatarId === 'avatar-lotus-girl' ? (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-label="Sứ Giả Hoa Sen">
          <rect width="80" height="80" fill="#FEF3C7" />
          <circle cx="40" cy="40" r="32" fill="#FDE68A" opacity="0.5" />
          {/* Hair */}
          <path d="M18 42 C18 20, 62 20, 62 42 L64 60 L16 60 Z" fill="#3B2314" />
          {/* Face */}
          <circle cx="40" cy="39" r="16" fill="#FFE0C2" />
          {/* Lotus hairclip */}
          <path d="M51 24 C55 18, 62 21, 58 27 C55 29, 51 27, 51 24 Z" fill="#F43F5E" />
          {/* Eyes & smile */}
          <circle cx="34" cy="39" r="2.2" fill="#1E293B" />
          <circle cx="46" cy="39" r="2.2" fill="#1E293B" />
          <path d="M35 46 Q40 50 45 46" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          {/* Outfit */}
          <path d="M22 76 C22 58, 58 58, 58 76 Z" fill={outfitId === 'outfit-heritage-ao-dai' ? '#B45309' : '#0F766E'} />
          <path d="M34 59 L40 67 L46 59" fill="#F59E0B" />
        </svg>
      ) : (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-label="Hiệp Sĩ Công Dân">
          <rect width="80" height="80" fill="#E0F2FE" />
          <circle cx="40" cy="40" r="32" fill="#BAE6FD" opacity="0.55" />
          {/* Hair */}
          <path d="M22 36 C22 18, 58 18, 58 36 L55 28 L25 28 Z" fill="#1E293B" />
          {/* Face */}
          <circle cx="40" cy="39" r="16" fill="#FDE2C8" />
          {/* Eyes & smile */}
          <circle cx="34" cy="39" r="2.2" fill="#0F172A" />
          <circle cx="46" cy="39" r="2.2" fill="#0F172A" />
          <path d="M35 46 Q40 50 45 46" fill="none" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
          {/* Cape & tunic */}
          <path d="M20 76 C20 57, 60 57, 60 76 Z" fill={outfitId === 'outfit-forest-ranger' ? '#15803D' : '#0369A1'} />
          <circle cx="40" cy="65" r="5" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
        </svg>
      )}

      {accessoryId && size !== 'sm' && (
        <span
          title={accessoryId}
          className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-amber-400 border border-amber-800 text-[#4B280A] flex items-center justify-center shadow-xs"
        >
          <Compass className="w-3 h-3" />
        </span>
      )}
    </div>
  );
}

export function BadgeGlyph({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: BadgeDef['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'heart':
      return <Heart className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'scroll':
      return <ScrollText className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'handshake':
    default:
      return <Award className={className} />;
  }
}
