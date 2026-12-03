import { useState } from 'react';
import { Award, Shield } from 'lucide-react';
import { formatIdr, getFullName } from '../game/engine';
import { getMatraFullName, getRankDisplayName } from '../game/ranks';
import type { CharacterState } from '../game/types';
import { RankInsignia } from './RankInsignia';

interface EndOfLifeModalProps {
  character: CharacterState;
  onContinueAsHeir: (heirId?: string) => void;
  onStartFresh: () => void;
}

export function EndOfLifeModal({
  character,
  onContinueAsHeir,
  onStartFresh,
}: EndOfLifeModalProps) {
  const children = character.family.filter(
    (f) => f.relation === 'Anak' && f.alive
  );
  const [selectedHeirId, setSelectedHeirId] = useState<string>(
    children[0]?.id ?? ''
  );

  const peakRank = getRankDisplayName(character.peakRankOrder, character.matra);
  const assetTotal = (character.assets ?? []).reduce((acc, a) => acc + a.valueIdr, 0);
  const totalEstate = Math.max(0, character.cashIdr + character.investmentsIdr + assetTotal);
  const inheritedWealth = Math.round(totalEstate * 0.75) + 1_000_000;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eol-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B09]/90 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-lg border border-[#444F44] bg-[#161B17] p-6 text-[#F3F1EB] shadow-2xl">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#2C352D] pb-4">
          <RankInsignia
            rankOrder={character.peakRankOrder}
            matra={character.matra}
            size="lg"
          />
          <div className="flex-1">
            <div className="text-xs font-semibold text-[#C99A2E]">
              Akhir Perjalanan Hidup · Generasi ke-{character.generation}
            </div>
            <h2 id="eol-title" className="font-display text-3xl font-bold">
              {getFullName(character)}
            </h2>
            <p className="text-sm text-[#B2BBB0]">
              {character.causeOfDeath ?? 'Purna bakti sepanjang hayat.'}
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Pangkat Puncak</div>
            <div className="mt-0.5 font-display text-base font-bold text-[#F3F1EB]">
              {peakRank}
            </div>
            <div className="text-[11px] text-[#9CA69B]">
              {getMatraFullName(character.matra)}
            </div>
          </div>
          <div className="rounded bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Usia &amp; Dinas</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#F3F1EB]">
              {character.age} Thn
            </div>
            <div className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
              {character.totalYearsServed} Thn Mengabdi
            </div>
          </div>
          <div className="rounded bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Tanda Jasa</div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums text-[#F3F1EB]">
              <Award className="h-4 w-4 text-[#C99A2E]" />
              <span>{character.medals.length}</span>
            </div>
            <div className="text-[11px] text-[#9CA69B]">
              {character.missionsCompleted} Misi Operasi
            </div>
          </div>
          <div className="rounded bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Warisan (75%)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#4ADE80]">
              {formatIdr(inheritedWealth)}
            </div>
            <div className="text-[11px] text-[#9CA69B]">Untuk Penerus</div>
          </div>
        </div>

        {/* Heir Selection for Chapter Regeneration */}
        <div className="mt-5 space-y-3">
          <h3 className="font-display text-base font-semibold tracking-wide text-[#E5E3DC]">
            REGENERASI CHAPTER KE-{character.generation + 1} (PILIH PENERUS)
          </h3>

          {children.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {children.map((child) => {
                const active = selectedHeirId === child.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedHeirId(child.id)}
                    className={`rounded-md border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C99A2E] bg-[#C99A2E]/15'
                        : 'border-[#2E382F] bg-[#111512] hover:border-[#536252]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-[#C99A2E]">
                      <span>{child.trait}</span>
                      <span className="font-mono tabular-nums">
                        {child.gender === 'L' ? 'Putra' : 'Putri'}
                      </span>
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-[#F3F1EB]">
                      {child.name}
                    </div>
                    <div className="mt-1 font-mono text-[11px] tabular-nums text-[#9CA69B]">
                      Bonus Lahir: +{child.inheritedFitnessBonus} Fisik · +
                      {child.inheritedDisciplineBonus} Disiplin
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border border-[#2E382F] bg-[#111512] p-3.5 text-xs text-[#B2BBB0]">
              <div className="flex items-center gap-2 font-semibold text-[#E5E3DC]">
                <Shield className="h-4 w-4 text-[#C99A2E]" />
                <span>Penerus Angkat Keluarga {character.familyName}</span>
              </div>
              <p className="mt-1">
                Karena tidak memiliki anak kandung, keponakan dari keluarga besar{' '}
                {character.familyName} siap melanjutkan perjuangan mulai dari usia
                0 tahun.
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            data-continue-heir="true"
            onClick={() => onContinueAsHeir(selectedHeirId || undefined)}
            className="flex-1 rounded-md bg-[#C99A2E] px-5 py-3 text-sm font-bold text-[#111512] hover:bg-[#DFB244] cursor-pointer"
          >
            Lanjutkan Chapter Generasi ke-{character.generation + 1} (Usia 0 Thn)
          </button>
          <button
            type="button"
            onClick={onStartFresh}
            className="rounded-md border border-[#3E4A3F] bg-[#1D241E] px-4 py-3 text-xs font-semibold text-[#D6D3CB] hover:bg-[#273128] cursor-pointer"
          >
            Mulai Dinasti Baru
          </button>
        </div>
      </div>
    </div>
  );
}
