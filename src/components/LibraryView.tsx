import { BookOpenCheck, Scale, Search } from 'lucide-react';
import { useState } from 'react';
import libraryImg from '../assets/images/library_law_balance_1794650446810.jpg';
import {
  GLOSSARY_ITEMS,
  GlossaryItem,
  PILLARS,
  PillarId,
  getPillarShortLabel,
} from '../data/gdcdData';

export function LibraryView() {
  const [filterPillar, setFilterPillar] = useState<PillarId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<GlossaryItem>(GLOSSARY_ITEMS[0]);
  const [imgFailed, setImgFailed] = useState(false);

  const filteredItems = GLOSSARY_ITEMS.filter((item) => {
    const matchesPillar = filterPillar === 'all' || item.pillar === filterPillar;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q) ||
      item.legalBasis.toLowerCase().includes(q);
    return matchesPillar && matchesSearch;
  });

  const activeItem =
    filteredItems.find((i) => i.id === selectedItem.id) ?? filteredItems[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 island-card bg-gradient-to-br from-amber-50/70 via-white to-slate-50 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-700">
              CẨM NANG BẾN CẢNG · THUẬT NGỮ PHÁP LUẬT
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Từ điển Khái niệm GDCD & Pháp luật học đường
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mt-1.5 max-w-2xl">
              Tra cứu nhanh khái niệm trọng tâm, ví dụ thực tế, căn cứ luật hiện hành và điểm dễ
              nhầm lẫn trong bài kiểm tra.
            </p>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFilterPillar('all')}
                className={`game-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  filterPillar === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                Tất cả ({GLOSSARY_ITEMS.length})
              </button>
              {PILLARS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFilterPillar(p.id)}
                  className={`game-btn px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    filterPillar === p.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>

            <div className="relative sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm thuật ngữ, điều luật..."
                aria-label="Tìm thuật ngữ pháp luật"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-blue-600 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 island-card rounded-2xl overflow-hidden bg-white min-h-[180px]">
          {!imgFailed ? (
            <img
              src={libraryImg}
              alt="Minh họa cán cân công lý, sách pháp luật và mầm xanh"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 text-center">
              <Scale className="w-9 h-9 text-emerald-600 mb-2" />
              <p className="text-sm font-bold text-slate-900">Thư viện Pháp luật & Đạo đức</p>
            </div>
          )}
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="island-card bg-white rounded-2xl p-10 text-center space-y-3">
          <BookOpenCheck className="w-9 h-9 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-900">
            Chưa tìm thấy thuật ngữ phù hợp với "{searchQuery}"
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterPillar('all');
            }}
            className="game-btn px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
          >
            Xem lại toàn bộ thư viện
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 island-card bg-white rounded-2xl p-3 space-y-2">
            {filteredItems.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`game-btn w-full text-left px-4 py-3 rounded-xl cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50/70 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <p className={`text-xs font-semibold ${isSelected ? 'text-blue-300' : 'text-slate-500'}`}>
                    {getPillarShortLabel(item.pillar)} · {item.grade}
                  </p>
                  <p className={`text-sm font-bold mt-0.5 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                    {item.term}
                  </p>
                </button>
              );
            })}
          </div>

          {activeItem && (
            <article className="lg:col-span-7 island-card bg-white rounded-2xl p-6 sm:p-7 space-y-5">
              <div className="border-b border-slate-200 pb-4">
                <p className="text-xs font-semibold text-blue-600">
                  {getPillarShortLabel(activeItem.pillar)} · {activeItem.grade}
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  {activeItem.term}
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-500">KHÁI NIỆM CỐT LÕI</h3>
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed mt-1">
                    {activeItem.definition}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <h3 className="text-xs font-bold text-emerald-800">VÍ DỤ THỰC TẾ HỌC ĐƯỜNG</h3>
                  <p className="text-sm text-slate-800 leading-relaxed mt-1">
                    {activeItem.example}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-4 rounded-xl border border-violet-200 bg-violet-50/70">
                    <h3 className="text-xs font-bold text-violet-900">CĂN CỨ PHÁP LÝ</h3>
                    <p className="text-xs font-medium text-slate-700 leading-relaxed mt-1.5">
                      {activeItem.legalBasis}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70">
                    <h3 className="text-xs font-bold text-amber-800">LƯU Ý DỄ NHẦM LẪN</h3>
                    <p className="text-xs font-medium text-amber-950 leading-relaxed mt-1.5">
                      {activeItem.commonMistake}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )}
        </section>
      )}
    </div>
  );
}
