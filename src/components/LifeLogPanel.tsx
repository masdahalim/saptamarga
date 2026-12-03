import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { CharacterState, LogEntry } from '../game/types';

interface LifeLogPanelProps {
  character: CharacterState;
  onAdvanceYear: () => void;
  onResolveEvent: (choiceId: string) => void;
}

type LogFilter = 'semua' | 'penting' | 'pendidikan' | 'keluarga';

const CATEGORY_LABEL: Record<string, string> = {
  kehidupan: 'Kehidupan',
  pendidikan: 'Pendidikan',
  latihan: 'Latihan',
  karier: 'Karier TNI',
  operasi: 'Operasi',
  keluarga: 'Keluarga',
  aset: 'Aset & Keuangan',
};

export function LifeLogPanel({
  character,
  onAdvanceYear,
  onResolveEvent,
}: LifeLogPanelProps) {
  const [filter, setFilter] = useState<LogFilter>('semua');
  const pending = character.pendingEvent;

  const filteredLogs: LogEntry[] = character.logs.filter((entry) => {
    if (filter === 'semua') return true;
    if (filter === 'penting') {
      return entry.category === 'karier' || entry.category === 'operasi' || entry.category === 'latihan';
    }
    if (filter === 'pendidikan') return entry.category === 'pendidikan';
    if (filter === 'keluarga') return entry.category === 'keluarga' || entry.category === 'aset';
    return true;
  });

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-lg border border-[#343E35] bg-[#EAE6DC] text-[#1A1E1B]">
      {/* Dossier Sheet Header */}
      <div className="border-b border-[#CFC9BA] bg-[#E0DACD] px-5 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold tracking-wide text-[#1A1E1B]">
              CATATAN PERJALANAN HIDUP
            </h2>
            <p className="text-xs text-[#4F564F]">
              {character.birthPlace} · Pendidikan: {character.educationLevel}
              {character.track === 'SIPIL' && character.age >= 6 && character.age <= 18
                ? ` · Rapor: ${character.schoolGradeAvg}`
                : ''}
              {' '}· Nilai Samapta: {character.samaptaScore}/100
              {character.serviceInfractions > 0
                ? ` · Pelanggaran Dinas: ${character.serviceInfractions}`
                : ''}
            </p>
          </div>
          <div className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#3E4A3E]">
            Tahun {character.birthYear + character.age}
          </div>
        </div>

        {/* Interactive Chronicle Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter Kronik Hidup"
          className="mt-2.5 grid grid-cols-4 gap-1 rounded border border-[#C6BFA9] bg-[#D7D0C0] p-0.5"
        >
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'penting', label: 'Karier & Ops' },
              { id: 'pendidikan', label: 'Sekolah' },
              { id: 'keluarga', label: 'Keluarga' },
            ] as { id: LogFilter; label: string }[]
          ).map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.id)}
                className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-[#1B2A1E] text-[#F3F1EB]'
                    : 'text-[#444E45] hover:bg-[#CBC3B0]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Event Dilemma Overlay Card */}
      {pending && (
        <div
          role="region"
          aria-label="Keputusan Peristiwa"
          className="border-b-2 border-[#B91C1C]/40 bg-[#F7F3E8] p-5"
        >
          <div className="mb-1 text-xs font-semibold text-[#B91C1C]">
            Keputusan Penting · {CATEGORY_LABEL[pending.category] ?? pending.category}
          </div>
          <h3 className="font-display text-xl font-bold text-[#1A1E1B]">
            {pending.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#2F3530]">
            {pending.prompt}
          </p>

          <div className="mt-4 space-y-2">
            {pending.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onResolveEvent(c.id)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-[#B8B1A0] bg-[#EAE4D3] px-4 py-2.5 text-left transition-colors hover:border-[#1A1E1B] hover:bg-[#DFD7C1] cursor-pointer"
              >
                <span className="text-sm font-semibold text-[#1A1E1B]">
                  {c.label}
                </span>
                {c.hint && (
                  <span className="shrink-0 text-xs font-medium text-[#525E52]">
                    {c.hint}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Scrollable Chronicle Entries */}
      <div
        data-testid="life-log"
        className="dossier-scroll flex-1 space-y-3 overflow-y-auto p-5"
      >
        {filteredLogs.length === 0 ? (
          <p className="text-xs text-[#5A635A]">
            Belum ada catatan pada kategori ini. Tekan +1 Tahun untuk melanjutkan perjalanan hidup.
          </p>
        ) : (
          filteredLogs.map((entry) => (
            <article
              key={entry.id}
              data-log-age={entry.age}
              className="border-b border-[#D5CFC0] pb-3 last:border-b-0"
            >
              <div className="mb-1 flex items-center gap-2 text-xs text-[#5A635A]">
                <span className="font-mono font-semibold tabular-nums text-[#1F2A1F]">
                  Usia {entry.age} Thn
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABEL[entry.category] ?? entry.category}</span>
                {entry.deltaSummary && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] font-semibold text-[#7C5B10]">
                      {entry.deltaSummary}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[#1F2420]">{entry.text}</p>
            </article>
          ))
        )}
      </div>

      {/* Primary Age Action Footer */}
      <div className="border-t border-[#CFC9BA] bg-[#E0DACD] p-4">
        <button
          type="button"
          data-advance-year="true"
          disabled={!character.alive || Boolean(pending)}
          onClick={onAdvanceYear}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B2A1E] px-5 py-3 text-sm font-bold text-[#F3F1EB] transition-colors hover:bg-[#273D2B] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#C99A2E]" />
          <span>
            {pending
              ? 'Selesaikan Keputusan di Atas Terlebih Dahulu'
              : `+1 Tahun (Lanjut ke Usia ${character.age + 1})`}
          </span>
        </button>
      </div>
    </section>
  );
}
