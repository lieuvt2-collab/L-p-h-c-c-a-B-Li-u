import { ArrowRight, BookOpen, CheckCircle2, Compass, Lock, MapPin, MessageSquareHeart } from 'lucide-react';
import { getDistrictTheme } from './city3d/districtThemes';
import { LessonContent, Realm, StudentProgressState } from './types';

interface StudentExploreViewProps {
  realms: Realm[];
  lessons: LessonContent[];
  student: StudentProgressState;
  onOpenRealm: (realmId: string) => void;
  onLocateOnMap: (realmId: string) => void;
}

export function StudentExploreView({
  realms,
  lessons,
  student,
  onOpenRealm,
  onLocateOnMap,
}: StudentExploreViewProps) {
  const sortedRealms = [...realms].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E4B53]">
            Kho tri thức & Tình huống thực tế · GDCD Lớp 7
          </p>
          <h1 className="mt-1 font-display text-2xl font-black text-[#5C3415] sm:text-3xl">
            Khám phá 7 Vùng Đất CIVORA
          </h1>
          <p className="mt-1 text-sm text-[#5C4938]">
            Đọc nhanh trọng tâm kiến thức, tình huống đời sống và chọn vùng đất em muốn bắt đầu chinh phục.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-[#E7C278] bg-[#FFF9EC] px-4 py-2.5 text-xs font-extrabold text-[#0E4B53] shadow-sm">
          Đã mở khóa:{' '}
          <span className="tabular-nums text-[#C85A17]">
            {student.unlockedRealmIds.length}/{sortedRealms.length} vùng đất
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {sortedRealms.map((realm) => {
          const theme = getDistrictTheme(realm.order - 1);
          const unlocked = student.unlockedRealmIds.includes(realm.id);
          const conquered = student.completedGateRealmIds.includes(realm.id);
          const realmLessons = lessons.filter((l) => l.realmId === realm.id);
          const firstSituation = realmLessons[0]?.situations[0];

          return (
            <article
              key={realm.id}
              className="flex flex-col overflow-hidden rounded-3xl border-2 border-[#E7D6B5] bg-[#FFFDF8] shadow-sm transition hover:border-[#E9B44C] hover:shadow-md"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={realm.imageUrl}
                  alt={realm.name}
                  className={`h-full w-full object-cover ${unlocked ? '' : 'grayscale-[45%]'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-black text-white shadow"
                    style={{ backgroundColor: theme.primaryHex }}
                  >
                    Vùng đất {realm.order}
                  </span>
                  {conquered && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#22A853] px-2.5 py-1 text-[11px] font-black text-white shadow">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Đã chinh phục
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-[11px] font-bold text-[#FBD26B]">{realm.topic}</p>
                  <h2 className="font-display text-lg font-black leading-tight">{realm.name}</h2>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#5C4938]">{realm.description}</p>

                  {realmLessons.length > 0 && (
                    <div className="rounded-2xl bg-[#FFF6E2] p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-black text-[#A34218]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Kiến thức trọng tâm ({realmLessons.length} bài học)
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs font-semibold text-[#4B3624]">
                        {realmLessons.slice(0, 2).map((l) => (
                          <li key={l.id} className="truncate">
                            • {l.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {firstSituation && (
                    <div className="rounded-2xl border border-[#EFE2C6] bg-white p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-black text-[#0E4B53]">
                        <MessageSquareHeart className="h-3.5 w-3.5" />
                        Tình huống thực tế: {firstSituation.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {firstSituation.story}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(realm.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DFCCA3] bg-[#FFF9EC] px-3.5 py-2 text-xs font-extrabold text-[#0E4B53] transition hover:bg-[#FCEFD2]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Xem trên Đảo 3D
                  </button>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => onOpenRealm(realm.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#FFAA33] to-[#E66A0F] px-4 py-2 text-xs font-black text-white shadow transition hover:brightness-105"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      Khám phá ngay
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      Chưa mở khóa
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
