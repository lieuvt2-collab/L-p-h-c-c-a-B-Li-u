/**
 * Glossy 3D stylized game icons for the CIVORA left vertical menu (7 items):
 * 1. map          -> Thế giới Khám phá (Folded 3D Map + Red Pin)
 * 2. my-island    -> Đảo của tôi (Miniature 3D Tropical Island + Villa)
 * 3. missions     -> Nhiệm vụ (Clipboard + Golden Shield Check)
 * 4. shop         -> Cửa hàng (3D Storefront Awning & Gold Coin)
 * 5. passport     -> Hộ chiếu (Royal-Blue Passport with Golden Globe)
 * 6. achievements -> Thành tích (Shiny Golden Trophy)
 * 7. profile      -> Hồ sơ (3D Citizen Explorer Medallion)
 */

import { StudentTab } from './types';

export function CivoraBookLeafLogo3D({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <svg
        viewBox="0 0 88 64"
        className={compact ? 'h-8 w-11 drop-shadow-md' : 'h-11 w-14 drop-shadow-[0_4px_8px_rgba(0,0,0,0.38)]'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="civoraLeafMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A7F35C" />
            <stop offset="55%" stopColor="#34C759" />
            <stop offset="100%" stopColor="#14803C" />
          </linearGradient>
          <linearGradient id="civoraLeafSide" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="civoraBookCover" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE082" />
            <stop offset="50%" stopColor="#F5B335" />
            <stop offset="100%" stopColor="#C87514" />
          </linearGradient>
          <linearGradient id="civoraPageL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="65%" stopColor="#E6F8F2" />
            <stop offset="100%" stopColor="#8DE0D1" />
          </linearGradient>
          <linearGradient id="civoraPageR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF5" />
            <stop offset="65%" stopColor="#D7F4EE" />
            <stop offset="100%" stopColor="#65CFC2" />
          </linearGradient>
        </defs>
        {/* Sprouting 3D Emerald Leaves */}
        <path
          d="M44 33 C44 19, 32 14, 24 18 C27 28, 35 33, 44 33 Z"
          fill="url(#civoraLeafSide)"
        />
        <path
          d="M44 33 C44 19, 56 14, 64 18 C61 28, 53 33, 44 33 Z"
          fill="url(#civoraLeafSide)"
        />
        <path
          d="M44 33 C37 22, 38 9, 44 4 C50 9, 51 22, 44 33 Z"
          fill="url(#civoraLeafMain)"
        />
        <path d="M44 10 L44 31" stroke="#D9F99D" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />

        {/* Golden Open Book Base Cover */}
        <path
          d="M10 34 C22 30, 34 33, 44 41 C54 33, 66 30, 78 34 L74 56 C63 52, 52 54, 44 60 C36 54, 25 52, 14 56 Z"
          fill="url(#civoraBookCover)"
        />
        {/* Left Glowing Page */}
        <path
          d="M15 28 C25 25, 36 28, 43 36 L43 55 C35 49, 25 47, 17 50 Z"
          fill="url(#civoraPageL)"
          stroke="#F7D57E"
          strokeWidth="1.2"
        />
        {/* Right Glowing Page */}
        <path
          d="M73 28 C63 25, 52 28, 45 36 L45 55 C53 49, 63 47, 71 50 Z"
          fill="url(#civoraPageR)"
          stroke="#F7D57E"
          strokeWidth="1.2"
        />
        {/* Subtle Page Lines */}
        <path d="M21 35 Q30 34 38 39" stroke="#52B6A5" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M21 41 Q30 40 38 45" stroke="#52B6A5" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M67 35 Q58 34 50 39" stroke="#399F94" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M67 41 Q58 40 50 45" stroke="#399F94" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </svg>

      <p
        className={`font-display font-black tracking-wide text-white drop-shadow-sm ${
          compact ? 'text-sm leading-none' : '-mt-0.5 text-[18px] leading-none'
        }`}
      >
        CIVORA
      </p>
      {!compact && (
        <p className="mt-1 text-[10px] font-bold leading-tight text-[#D7F0EE]">
          Thế giới
          <br />
          Công dân nhí
        </p>
      )}
    </div>
  );
}

export function SidebarIcon3D({
  id,
  className = 'h-9 w-9',
}: {
  id: StudentTab;
  className?: string;
}) {
  switch (id) {
    case 'map':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)]`} aria-hidden="true">
          <defs>
            <linearGradient id="pinRed" x1="25%" y1="10%" x2="80%" y2="95%">
              <stop offset="0%" stopColor="#FF6B73" />
              <stop offset="50%" stopColor="#E63946" />
              <stop offset="100%" stopColor="#A31621" />
            </linearGradient>
            <linearGradient id="mapPaper1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF8E1" />
              <stop offset="100%" stopColor="#E6D2A2" />
            </linearGradient>
            <linearGradient id="mapPaper2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5E6BE" />
              <stop offset="100%" stopColor="#D4BC88" />
            </linearGradient>
          </defs>
          <polygon points="8,40 23,35 23,54 8,58" fill="url(#mapPaper1)" />
          <polygon points="23,35 41,40 41,58 23,54" fill="url(#mapPaper2)" />
          <polygon points="41,40 56,35 56,54 41,58" fill="url(#mapPaper1)" />
          <path d="M12,48 Q20,42 29,48 T52,44" stroke="#34B35B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="32" cy="48" rx="9" ry="3.2" fill="#9E7B47" opacity="0.35" />
          <path
            d="M32 7 C22 7, 15 14.5, 15 23.5 C15 34, 32 47, 32 47 C32 47, 49 34, 49 23.5 C49 14.5, 42 7, 32 7 Z"
            fill="url(#pinRed)"
          />
          <circle cx="32" cy="23" r="6.5" fill="#FFFDF7" />
          <ellipse cx="26" cy="15" rx="3.2" ry="1.8" transform="rotate(-25 26 15)" fill="#FFFFFF" opacity="0.65" />
        </svg>
      );

    case 'my-island':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.32)]`} aria-hidden="true">
          <defs>
            <linearGradient id="islandWater" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5BE2F5" />
              <stop offset="60%" stopColor="#1FA2C4" />
              <stop offset="100%" stopColor="#0E5E82" />
            </linearGradient>
            <linearGradient id="islandGrass" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8CF062" />
              <stop offset="60%" stopColor="#38AD52" />
              <stop offset="100%" stopColor="#1E7339" />
            </linearGradient>
            <linearGradient id="islandRoof" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9466" />
              <stop offset="100%" stopColor="#C84B28" />
            </linearGradient>
            <linearGradient id="islandSun" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF08A" />
              <stop offset="100%" stopColor="#F5A623" />
            </linearGradient>
          </defs>
          {/* Golden Sun */}
          <circle cx="49" cy="14" r="6.5" fill="url(#islandSun)" />
          {/* Turquoise Ocean Disc */}
          <ellipse cx="32" cy="48" rx="26" ry="10.5" fill="url(#islandWater)" />
          <ellipse cx="32" cy="46.5" rx="22" ry="8" fill="#E9D3A3" />
          {/* Lush Emerald Island Mound */}
          <path d="M12 45 C14 33, 24 27, 34 27 C45 27, 52 34, 52 45 C44 49, 20 49, 12 45 Z" fill="url(#islandGrass)" />
          {/* Palm / Emerald Tree on Left */}
          <path d="M21 38 Q19 29 17 22" stroke="#9B6232" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M17 22 C11 19, 8 22, 7 25 C12 24, 15 24, 17 22 Z" fill="#4BD162" />
          <path d="M17 22 C16 15, 22 13, 27 16 C23 19, 20 21, 17 22 Z" fill="#2FA64A" />
          <path d="M17 22 C11 15, 13 11, 18 11 C18 15, 18 19, 17 22 Z" fill="#7BF076" />
          {/* Miniature 3D Villa on Right */}
          <rect x="28" y="29" width="18" height="13" rx="2.5" fill="#FFFDF4" />
          <path d="M25 31 L37 20 L49 31 Z" fill="url(#islandRoof)" />
          <rect x="34.5" y="34" width="5" height="8" rx="1.5" fill="#8B4F24" />
          <circle cx="37" cy="28" r="2.2" fill="#FFE082" />
          {/* Sparkling water highlights */}
          <path d="M16 51 Q24 53 31 51" stroke="#BFF6FF" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M38 52 Q44 53 49 51" stroke="#BFF6FF" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.75" />
        </svg>
      );

    case 'missions':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]`} aria-hidden="true">
          <defs>
            <linearGradient id="boardWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F39A4A" />
              <stop offset="100%" stopColor="#B8561A" />
            </linearGradient>
            <linearGradient id="clipTeal" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8CF0E0" />
              <stop offset="100%" stopColor="#2A9D8F" />
            </linearGradient>
            <linearGradient id="goldBadge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE680" />
              <stop offset="100%" stopColor="#E68A12" />
            </linearGradient>
          </defs>
          <rect x="11" y="10" width="38" height="48" rx="7" fill="url(#boardWood)" />
          <rect x="16" y="15" width="28" height="38" rx="4" fill="#FFFDF5" />
          <rect x="22" y="6" width="16" height="9" rx="4" fill="url(#clipTeal)" />
          <circle cx="30" cy="9" r="2.2" fill="#FFFDF5" />
          <path d="M20 24 L22.5 26.5 L26.5 21.5" stroke="#22A853" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="29" y="23" width="11" height="2.6" rx="1.3" fill="#CBD5E1" />
          <path d="M20 34 L22.5 36.5 L26.5 31.5" stroke="#F59E0B" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="29" y="33" width="11" height="2.6" rx="1.3" fill="#CBD5E1" />
          <path d="M20 44 L22.5 46.5 L26.5 41.5" stroke="#22A853" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="29" y="43" width="9" height="2.6" rx="1.3" fill="#CBD5E1" />
          <path d="M46 34 L55 37.5 V45.5 C55 51 50.5 54.5 46 56.5 C41.5 54.5 37 51 37 45.5 V37.5 Z" fill="url(#goldBadge)" stroke="#FFF7D6" strokeWidth="1.5" />
          <path d="M42 45.5 L45 48.5 L51 42" stroke="#16803C" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'shop':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]`} aria-hidden="true">
          <defs>
            <linearGradient id="shopWall" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFDF5" />
              <stop offset="100%" stopColor="#EBD6B0" />
            </linearGradient>
            <linearGradient id="shopCoral" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF8D63" />
              <stop offset="100%" stopColor="#D64E27" />
            </linearGradient>
            <linearGradient id="shopCoin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF299" />
              <stop offset="55%" stopColor="#F5B324" />
              <stop offset="100%" stopColor="#B86B0A" />
            </linearGradient>
          </defs>
          {/* Store Body */}
          <rect x="12" y="25" width="40" height="30" rx="5" fill="url(#shopWall)" />
          {/* Display Window & Door */}
          <rect x="17" y="34" width="15" height="13" rx="3" fill="#63D2E3" stroke="#C9A26B" strokeWidth="2" />
          <path d="M36 55 V37 C36 34.5, 47 34.5, 47 37 V55 Z" fill="#A65E2E" />
          <circle cx="44" cy="45" r="1.4" fill="#FFE082" />
          {/* Striped 3D Awning */}
          <path d="M8 24 L14 11 H50 L56 24 Z" fill="url(#shopCoral)" />
          <path d="M18 11 H26 L24 24 H14 Z" fill="#FFF7E2" />
          <path d="M38 11 H46 L50 24 H40 Z" fill="#FFF7E2" />
          {/* Scalloped Awning Rim */}
          <circle cx="13" cy="25" r="5" fill="#D64E27" />
          <circle cx="22.5" cy="25" r="5" fill="#F2E2BF" />
          <circle cx="32" cy="25" r="5" fill="#D64E27" />
          <circle cx="41.5" cy="25" r="5" fill="#F2E2BF" />
          <circle cx="51" cy="25" r="5" fill="#D64E27" />
          {/* Floating Gold Coin */}
          <circle cx="51" cy="47" r="9.5" fill="url(#shopCoin)" stroke="#FFF7D1" strokeWidth="1.6" />
          <polygon points="51,41.5 52.8,45.2 56.8,45.6 53.7,48.2 54.6,52 51,50 47.4,52 48.3,48.2 45.2,45.6 49.2,45.2" fill="#FFFBE0" />
        </svg>
      );

    case 'passport':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]`} aria-hidden="true">
          <defs>
            <linearGradient id="passBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C8CE8" />
              <stop offset="50%" stopColor="#4F5EC2" />
              <stop offset="100%" stopColor="#2F3B8F" />
            </linearGradient>
            <linearGradient id="passSpine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B479E" />
              <stop offset="100%" stopColor="#5D6DD4" />
            </linearGradient>
          </defs>
          <rect x="17" y="10" width="35" height="46" rx="6" fill="#E9EEF8" />
          <rect x="13" y="8" width="36" height="48" rx="6" fill="url(#passBlue)" />
          <rect x="13" y="8" width="7" height="48" rx="3" fill="url(#passSpine)" />
          <circle cx="33" cy="30" r="10.5" fill="none" stroke="#FFD966" strokeWidth="2.1" />
          <ellipse cx="33" cy="30" rx="5.2" ry="10.5" fill="none" stroke="#FFD966" strokeWidth="1.7" />
          <line x1="22.5" y1="30" x2="43.5" y2="30" stroke="#FFD966" strokeWidth="1.7" />
          <path d="M24.5 25 Q33 27 41.5 25" fill="none" stroke="#FFD966" strokeWidth="1.4" />
          <path d="M24.5 35 Q33 33 41.5 35" fill="none" stroke="#FFD966" strokeWidth="1.4" />
          <rect x="25" y="45" width="16" height="3" rx="1.5" fill="#FFD966" />
        </svg>
      );

    case 'achievements':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]`} aria-hidden="true">
          <defs>
            <linearGradient id="trophyGold" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFF099" />
              <stop offset="45%" stopColor="#FFBF24" />
              <stop offset="100%" stopColor="#CC7A00" />
            </linearGradient>
            <linearGradient id="trophyBase" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E68A12" />
              <stop offset="100%" stopColor="#994D00" />
            </linearGradient>
          </defs>
          <path d="M18 16 H10 C10 28, 15 34, 22 33" fill="none" stroke="#F5B335" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M46 16 H54 C54 28, 49 34, 42 33" fill="none" stroke="#E09416" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M16 11 H48 V24 C48 34, 41 41, 32 41 C23 41, 16 34, 16 24 Z" fill="url(#trophyGold)" />
          <path d="M22 15 V24 C22 29, 25 33, 28 35" stroke="#FFFCE0" strokeWidth="3" strokeLinecap="round" opacity="0.65" fill="none" />
          <polygon points="32,17 34,22 39,22 35,25 36.5,30 32,27 27.5,30 29,25 25,22 30,22" fill="#FFFDF0" />
          <rect x="28" y="40" width="8" height="9" fill="#E09416" />
          <rect x="21" y="48" width="22" height="5" rx="2.5" fill="url(#trophyGold)" />
          <rect x="17" y="52" width="30" height="6" rx="3" fill="url(#trophyBase)" />
        </svg>
      );

    case 'profile':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)]`} aria-hidden="true">
          <defs>
            <linearGradient id="profRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE58F" />
              <stop offset="50%" stopColor="#E9B44C" />
              <stop offset="100%" stopColor="#B87314" />
            </linearGradient>
            <linearGradient id="profBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#43C6AC" />
              <stop offset="100%" stopColor="#146358" />
            </linearGradient>
            <linearGradient id="profSkin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE2C4" />
              <stop offset="100%" stopColor="#F5BD8C" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#profRim)" />
          <circle cx="32" cy="32" r="20" fill="url(#profBg)" />
          {/* Shoulders / Explorer Tunic */}
          <path d="M17 48 C19 39, 25 36, 32 36 C39 36, 45 39, 47 48 C43 51, 38 52, 32 52 C26 52, 21 51, 17 48 Z" fill="#F07855" />
          {/* Head */}
          <circle cx="32" cy="26" r="9.5" fill="url(#profSkin)" />
          {/* Hair Cap */}
          <path d="M22.5 25 C22.5 18, 27 15, 32 15 C37 15, 41.5 18, 41.5 25 C38 22, 35 21, 32 21 C29 21, 26 22, 22.5 25 Z" fill="#3B271D" />
          {/* Smiling Face */}
          <circle cx="29" cy="26.5" r="1.4" fill="#1E293B" />
          <circle cx="35" cy="26.5" r="1.4" fill="#1E293B" />
          <path d="M29.2 30.5 Q32 33 34.8 30.5" stroke="#9A3412" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}
