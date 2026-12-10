import { GraduationCap, LogOut, Music, Volume2, VolumeX } from 'lucide-react';
import React from 'react';
import { StudentTab } from './types';

interface AdventureSidebarRailProps {
  activeTab: StudentTab;
  inRealmView: boolean;
  musicEnabled: boolean;
  soundEnabled: boolean;
  onSelectTab: (tab: StudentTab) => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onSwitchTeacher: () => void;
  onLogout: () => void;
}

function MapArtIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <path d="M5 11L15 7L25 11L35 7V29L25 33L15 29L5 33V11Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M15 7V29M25 11V33" stroke="#D97706" strokeWidth="1.4" strokeDasharray="2 2" />
      <path d="M8 14C11 14 12 20 15 20C18 20 20 15 24 16C28 17 29 24 32 23" fill="none" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="24" cy="14" r="4.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="24" cy="14" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

function MissionScrollIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <rect x="9" y="7" width="22" height="26" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="1.8" />
      <rect x="6" y="6" width="28" height="5" rx="2.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
      <rect x="6" y="29" width="28" height="5" rx="2.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
      <path d="M14 16H26M14 21H23M14 25H20" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
      <circle cx="26" cy="24" r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.3" />
      <path d="M24.5 24L25.6 25.2L27.8 22.8" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function VillageArtIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <ellipse cx="20" cy="33" rx="14" ry="4" fill="#34D399" />
      <rect x="11" y="18" width="18" height="14" rx="2" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.8" />
      <path d="M7 20L20 8L33 20H7Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="17" y="23" width="6" height="9" rx="1.5" fill="#B45309" />
      <rect x="13" y="21" width="3" height="3" rx="0.6" fill="#38BDF8" />
      <rect x="24" y="21" width="3" height="3" rx="0.6" fill="#38BDF8" />
      <circle cx="31" cy="29" r="3.5" fill="#15803D" />
    </svg>
  );
}

function ExploreCompassIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
      <circle cx="20" cy="20" r="10.5" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.4" />
      <polygon points="20,10 23.5,20 20,22 16.5,20" fill="#EF4444" />
      <polygon points="20,30 23.5,20 20,18 16.5,20" fill="#0F766E" />
      <circle cx="20" cy="20" r="2.2" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1" />
    </svg>
  );
}

function PassportArtIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <rect x="9" y="5" width="22" height="30" rx="3.5" fill="#BE123C" stroke="#881337" strokeWidth="1.8" />
      <rect x="11.5" y="7.5" width="17" height="25" rx="2" fill="none" stroke="#FCD34D" strokeWidth="1.2" />
      <polygon points="20,12 22,16.5 26.8,17 23.2,20.2 24.2,25 20,22.5 15.8,25 16.8,20.2 13.2,17 18,16.5" fill="#FBBF24" />
      <path d="M15 28.5H25" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function TrophyArtIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-sm" aria-hidden="true">
      <path d="M12 10H28V18C28 22.8 24.4 26 20 26C15.6 26 12 22.8 12 18V10Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
      <path d="M12 12H8C8 16.5 9.8 19 12.5 19.5M28 12H32C32 16.5 30.2 19 27.5 19.5" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="17.5" y="25.5" width="5" height="5" fill="#D97706" />
      <rect x="13" y="30" width="14" height="4" rx="1.8" fill="#92400E" />
      <polygon points="20,13.5 21.4,16.2 24.4,16.6 22.2,18.7 22.7,21.6 20,20.2 17.3,21.6 17.8,18.7 15.6,16.6 18.6,16.2" fill="#FFFBEB" />
    </svg>
  );
}

const RAIL_ITEMS: {
  id: StudentTab;
  label: string;
  renderIcon: () => React.ReactNode;
}[] = [
  { id: 'map', label: 'Thế giới', renderIcon: () => <MapArtIcon /> },
  { id: 'my-island', label: 'Đảo của tôi', renderIcon: () => <VillageArtIcon /> },
  { id: 'missions', label: 'Nhiệm vụ', renderIcon: () => <MissionScrollIcon /> },
  { id: 'shop', label: 'Cửa hàng', renderIcon: () => <ExploreCompassIcon /> },
  { id: 'passport', label: 'Hộ chiếu', renderIcon: () => <PassportArtIcon /> },
  { id: 'achievements', label: 'Thành tích', renderIcon: () => <TrophyArtIcon /> },
  { id: 'profile', label: 'Hồ sơ', renderIcon: () => <PassportArtIcon /> },
];

export const AdventureSidebarRail: React.FC<AdventureSidebarRailProps> = ({
  activeTab,
  inRealmView,
  musicEnabled,
  soundEnabled,
  onSelectTab,
  onToggleMusic,
  onToggleSound,
  onSwitchTeacher,
  onLogout,
}) => {
  return (
    <>
      {/* Desktop Vertical Game Rail (~78px) */}
      <aside className="hidden lg:flex w-[80px] shrink-0 h-screen flex-col items-center justify-between py-3 px-1.5 bg-gradient-to-b from-[#0E8388] via-[#0F766E] to-[#0B534D] border-r border-teal-900/20 shadow-[4px_0_24px_rgba(11,64,58,0.22)] z-30 select-none">
        {/* 7 Main Illustrated Game Menu Items */}
        <nav aria-label="Điều hướng chính CIVORA" className="flex flex-col items-center gap-1.5 w-full">
          {RAIL_ITEMS.map((item) => {
            const isActive =
              (item.id === 'map' && inRealmView) || (!inRealmView && activeTab === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`group relative w-full flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-2xl transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] text-[#451A03] shadow-[0_6px_16px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(255,255,255,0.65)] scale-[1.03]'
                    : 'text-teal-50/95 hover:bg-white/15 hover:scale-[1.03]'
                }`}
              >
                <div className="transition-transform duration-150 group-hover:-translate-y-0.5">
                  {item.renderIcon()}
                </div>
                <span className="text-[10.5px] font-extrabold leading-tight text-center tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Utility Actions (Audio, Music, Teacher Switch, Logout) */}
        <div className="flex flex-col items-center gap-2 w-full pt-2 border-t border-white/15">
          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMusic}
              title={musicEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền nhẹ'}
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer ${
                musicEnabled
                  ? 'bg-amber-400 border-white text-[#451A03] shadow-sm'
                  : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer ${
                soundEnabled
                  ? 'bg-emerald-400/90 border-white text-[#064E3B] shadow-sm'
                  : 'bg-white/15 border-white/25 text-white hover:bg-white/25'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            type="button"
            onClick={onSwitchTeacher}
            title="Chuyển sang Phân hệ Giáo viên"
            className="w-full py-1.5 px-1 rounded-xl bg-white/12 hover:bg-white/22 text-teal-50 text-[10px] font-bold flex flex-col items-center gap-0.5 transition cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-amber-300" />
            <span className="whitespace-nowrap">Giáo viên</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Đổi tài khoản / Thoát"
            className="w-full py-1 px-1 rounded-xl text-teal-100/80 hover:bg-white/15 hover:text-white text-[10px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Thoát</span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Bottom Navigation Bar (<= 15% height) */}
      <nav
        aria-label="Điều hướng di động CIVORA"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-r from-[#0E7490] via-[#0F766E] to-[#0B534D] border-t border-teal-900/30 px-1.5 py-1.5 shadow-[0_-6px_20px_rgba(11,64,58,0.22)]"
      >
        <div className="grid grid-cols-7 gap-1 max-w-xl mx-auto">
          {RAIL_ITEMS.map((item) => {
            const isActive =
              (item.id === 'map' && inRealmView) || (!inRealmView && activeTab === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 text-[#451A03] shadow-sm'
                    : 'text-teal-50/90 hover:bg-white/10'
                }`}
              >
                <div className="scale-75 -my-1">{item.renderIcon()}</div>
                <span className="text-[9.5px] font-extrabold leading-tight truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
