import { BookOpen, Home, Volume2, VolumeX } from 'lucide-react';
import { formatIdr, getFullName } from '../game/engine';
import { getRankDisplayName } from '../game/ranks';
import type { CharacterState } from '../game/types';
import { RankInsignia } from './RankInsignia';

interface TopHudProps {
  character: CharacterState;
  muted: boolean;
  ancestorCount: number;
  onToggleMute: () => void;
  onOpenDynasty: () => void;
  onReturnTitle: () => void;
}

function StatMeter({ label, value }: { label: string; value: number }) {
  const barColor =
    value >= 70
      ? 'bg-[#22C55E]'
      : value >= 40
      ? 'bg-[#EAB308]'
      : 'bg-[#EF4444]';

  return (
    <div className="min-w-[84px] flex-1">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-[#9CA69B]">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-[#F3F1EB]">
          {value}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#252D26]">
        <div
          className={`h-full transition-all duration-200 ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function TopHud({
  character,
  muted,
  ancestorCount,
  onToggleMute,
  onOpenDynasty,
  onReturnTitle,
}: TopHudProps) {
  const rankTitle = getRankDisplayName(character.rankOrder, character.matra);
  const matraShort = character.matra
    ? character.track === 'PENSIUN'
      ? `TNI ${character.matra} (Purn.)`
      : `TNI ${character.matra}`
    : '';

  const portraitSrc =
    character.rankOrder >= 15
      ? '/src/assets/images/portrait_general_avatar_1796214257520.jpg'
      : character.rankOrder >= 0
      ? '/src/assets/images/portrait_cadet_avatar_1796214256074.jpg'
      : null;

  return (
    <header className="border-b border-[#2C352D] bg-[#151A16] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        {/* Top Row on Mobile: Identity + Wealth/Controls */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={getFullName(character)}
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-md border border-[#3A453B] object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#3A453B] bg-[#1E251F]">
                <svg viewBox="0 0 32 32" className="h-6 w-6 text-[#9CA69B]" aria-hidden="true">
                  <circle cx="16" cy="11" r="5" fill="currentColor" />
                  <path d="M6 27C6 21.5 10.5 18 16 18C21.5 18 26 21.5 26 27" fill="currentColor" />
                </svg>
              </div>
            )}

            <RankInsignia rankOrder={character.rankOrder} matra={character.matra} size="sm" />

            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold tracking-wide text-[#F3F1EB]">
                {getFullName(character)}
              </h1>
              <div className="flex items-center gap-1.5 truncate text-xs text-[#B2BBB0]">
                <span className="shrink-0 font-mono tabular-nums text-[#C99A2E]">
                  Gen {character.generation}
                </span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0 font-mono tabular-nums">Usia {character.age} Thn</span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-medium text-[#E5E3DC]">
                  {rankTitle}
                </span>
                {character.matra && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0 text-[#9CA69B]">
                      {matraShort}
                      {character.korps ? ` (${character.korps})` : ''}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mobile-only compact cash indicator */}
          <div className="text-right lg:hidden shrink-0">
            <div className="text-[10px] text-[#9CA69B]">Kas Bersih</div>
            <div className="font-mono text-xs font-bold tabular-nums text-[#EAB308]">
              {formatIdr(character.cashIdr)}
            </div>
          </div>
        </div>

        {/* 5 Core Vital Bars in clean horizontal grid */}
        <div className="grid grid-cols-3 gap-x-3 gap-y-2 sm:grid-cols-5 lg:flex lg:flex-1 lg:items-center lg:gap-3 lg:max-w-xl">
          <StatMeter label="Kesehatan" value={character.stats.health} />
          <StatMeter label="Fisik" value={character.stats.fitness} />
          <StatMeter label="Disiplin" value={character.stats.discipline} />
          <StatMeter label="Cerdas" value={character.stats.intellect} />
          <StatMeter label="Mental" value={character.stats.mental} />
        </div>

        {/* Wealth & Utility Controls */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <div className="mr-2 hidden text-right lg:block">
            <div className="text-[11px] text-[#9CA69B]">Kas Bersih</div>
            <div className="font-mono text-sm font-bold tabular-nums text-[#EAB308]">
              {formatIdr(character.cashIdr)}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDynasty}
            aria-label={`Lihat Silsilah Dinasti (${ancestorCount})`}
            title="Silsilah & Pahlawan Keluarga"
            className="inline-flex h-9 items-center gap-1.5 rounded border border-[#343E35] bg-[#1C231D] px-2.5 text-xs font-medium text-[#D6D3CB] hover:bg-[#252E26] cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#C99A2E]" />
            <span className="hidden sm:inline whitespace-nowrap">Dinasti ({ancestorCount})</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            title={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#343E35] bg-[#1C231D] text-[#D6D3CB] hover:bg-[#252E26] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            aria-label="Kembali ke Layar Utama"
            title="Kembali ke Layar Utama"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#343E35] bg-[#1C231D] text-[#D6D3CB] hover:bg-[#252E26] cursor-pointer"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
