import { X } from 'lucide-react';
import { formatIdr } from '../game/engine';
import { getMatraFullName } from '../game/ranks';
import type { AncestorRecord } from '../game/types';
import { RankInsignia } from './RankInsignia';

interface DynastyModalProps {
  ancestors: AncestorRecord[];
  onClose: () => void;
}

export function DynastyModal({ ancestors, onClose }: DynastyModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dynasty-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B09]/85 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-[#3A453B] bg-[#161B17] text-[#F3F1EB] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2C352D] px-5 py-4">
          <div>
            <h2 id="dynasty-title" className="font-display text-2xl font-bold">
              SILSILAH &amp; ARSIP KELUARGA
            </h2>
            <p className="text-xs text-[#9CA69B]">
              Jejak pengabdian para pendahulu lintas generasi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Silsilah"
            className="rounded border border-[#343E35] p-1.5 text-[#C8CFC6] hover:bg-[#222A23] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="dossier-scroll flex-1 space-y-3 overflow-y-auto p-5">
          {ancestors.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#9CA69B]">
              Belum ada catatan generasi terdahulu. Kamu sedang menulis sejarah
              Generasi Pertama!
            </p>
          ) : (
            ancestors.map((anc) => (
              <div
                key={`${anc.generation}_${anc.fullName}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#2C352D] bg-[#111512] p-4"
              >
                <div className="flex items-center gap-3">
                  <RankInsignia
                    rankOrder={anc.peakRankOrder}
                    matra={anc.matra}
                    size="sm"
                  />
                  <div>
                    <div className="text-xs text-[#C99A2E]">
                      Generasi ke-{anc.generation} · {getMatraFullName(anc.matra)}
                    </div>
                    <h3 className="font-display text-lg font-bold">
                      {anc.fullName}
                    </h3>
                    <p className="text-xs text-[#B2BBB0]">
                      Pangkat Tertinggi: {anc.peakRankName} · {anc.yearsServed}{' '}
                      thn dinas · Wafat usia {anc.ageAtDeath} thn
                    </p>
                  </div>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <div className="text-[#4ADE80]">
                    Warisan {formatIdr(anc.finalCashIdr)}
                  </div>
                  <div className="text-[#9CA69B]">
                    {anc.medals.length} Satya Lencana
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
