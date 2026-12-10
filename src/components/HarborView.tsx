import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { CompanionMember, CompanionNote, DiaryEntry, GradeLevel } from '../data/gdcdData';
import { CompanionView } from './CompanionView';
import { DiaryView } from './DiaryView';
import { LibraryView } from './LibraryView';

interface HarborViewProps {
  diaryEntries: DiaryEntry[];
  companions: CompanionMember[];
  notes: CompanionNote[];
  totalPoints: number;
  completedScenarioCount: number;
  selectedGrade?: GradeLevel;
  lockedGrade?: GradeLevel | null;
  joinedClassName?: string;
  joinedClassTeacherName?: string;
  roleMode?: 'Học sinh' | 'Giáo viên';
  onAddDiaryEntry: (entry: Omit<DiaryEntry, 'id' | 'date' | 'pointsEarned'>) => void;
  onDeleteDiaryEntry: (id: string) => void;
  onAddCompanion: (member: Omit<CompanionMember, 'id'>) => void;
  onTogglePermission: (
    id: string,
    field: 'canViewDiary' | 'canSendNotes' | 'weeklyDigest'
  ) => void;
  onRemoveCompanion: (id: string) => void;
  onAddNote: (author: string, role: string, message: string) => void;
  onBack: () => void;
}

type HarborTab = 'library' | 'diary' | 'companion';

export function HarborView({
  diaryEntries,
  companions,
  notes,
  totalPoints,
  completedScenarioCount,
  selectedGrade = 6,
  lockedGrade = null,
  joinedClassName,
  joinedClassTeacherName,
  roleMode = 'Học sinh',
  onAddDiaryEntry,
  onDeleteDiaryEntry,
  onAddCompanion,
  onTogglePermission,
  onRemoveCompanion,
  onAddNote,
  onBack,
}: HarborViewProps) {
  const [tab, setTab] = useState<HarborTab>('library');

  const scopedDiaryCount = lockedGrade
    ? diaryEntries.filter((e) => (e.gradeLevel ?? 6) === lockedGrade).length
    : diaryEntries.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="civora-wood-panel px-4 py-2 rounded-xl hover:brightness-95 text-sm font-extrabold text-[#4B280A] inline-flex items-center gap-2 self-start cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#8C5220]" />
          <span>Về Thế giới CIVORA</span>
        </button>

        <div className="civora-wood-panel inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
              tab === 'library'
                ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                : 'text-[#5C3412] hover:bg-white/80'
            }`}
          >
            Từ điển Pháp luật
          </button>
          <button
            type="button"
            onClick={() => setTab('diary')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
              tab === 'diary'
                ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                : 'text-[#5C3412] hover:bg-white/80'
            }`}
          >
            Nhật ký Việc tốt ({scopedDiaryCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('companion')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all whitespace-nowrap ${
              tab === 'companion'
                ? 'civora-nav-active text-white drop-shadow-[0_1px_0_rgba(120,53,15,0.65)]'
                : 'text-[#5C3412] hover:bg-white/80'
            }`}
          >
            Nhận xét Giáo viên lớp
          </button>
        </div>
      </div>

      {tab === 'library' && <LibraryView />}
      {tab === 'diary' && (
        <DiaryView
          entries={diaryEntries}
          selectedGrade={selectedGrade}
          lockedGrade={lockedGrade}
          onAddEntry={onAddDiaryEntry}
          onDeleteEntry={onDeleteDiaryEntry}
        />
      )}
      {tab === 'companion' && (
        <CompanionView
          companions={companions}
          notes={notes}
          totalPoints={totalPoints}
          diaryCount={scopedDiaryCount}
          completedScenarioCount={completedScenarioCount}
          joinedClassName={joinedClassName}
          joinedClassTeacherName={joinedClassTeacherName}
          roleMode={roleMode}
          onAddCompanion={onAddCompanion}
          onTogglePermission={onTogglePermission}
          onRemoveCompanion={onRemoveCompanion}
          onAddNote={onAddNote}
        />
      )}
    </div>
  );
}
