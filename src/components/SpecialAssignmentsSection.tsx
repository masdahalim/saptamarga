import { AlertTriangle, Crosshair } from 'lucide-react';
import { calculateSpecialAssignmentRisk, formatIdr } from '../game/engine';
import { getRankDisplayName } from '../game/ranks';
import { SPECIAL_ASSIGNMENTS_CATALOG } from '../game/selection';
import type { CharacterState } from '../game/types';

interface SpecialAssignmentsSectionProps {
  character: CharacterState;
  onExecuteSpecialAssignment: (assignmentId: string) => void;
}

export function SpecialAssignmentsSection({
  character,
  onExecuteSpecialAssignment,
}: SpecialAssignmentsSectionProps) {
  const remainingActions = Math.max(0, 6 - character.yearlyActionsUsed);

  return (
    <div className="space-y-3 rounded-lg border border-[#3E2A2A] bg-[#161B17] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F87171]">
            <Crosshair className="h-3.5 w-3.5 shrink-0" />
            <span>PENUGASAN KHUSUS RISIKO TINGGI</span>
          </div>
          <h3 className="mt-0.5 font-display text-base font-bold tracking-wide text-[#F3F1EB]">
            OPERASI TAKTIS BERISIKO TINGGI
          </h3>
          <p className="text-xs text-[#B2BBB0]">
            Menghasilkan lonjakan Reputasi &amp; Poin Jasa signifikan. Probabilitas kegagalan dihitung langsung dari stat{' '}
            <span className="font-semibold text-[#F3F1EB]">Fisik ({character.stats.fitness})</span> &amp;{' '}
            <span className="font-semibold text-[#F3F1EB]">Mental ({character.stats.mental})</span>.
          </p>
        </div>
        <div className="shrink-0 text-right font-mono text-xs tabular-nums">
          <div className="text-[#C99A2E]">Kuota Sisa: {remainingActions}/6</div>
          {character.injuryRecoveryYears > 0 && (
            <div className="mt-0.5 text-[#EF4444]">Cedera (+10% Risiko)</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {SPECIAL_ASSIGNMENTS_CATALOG.map((spec) => {
          const risk = calculateSpecialAssignmentRisk(character, spec);
          const minRankName = getRankDisplayName(spec.minRankOrder, character.matra);
          const riskColor =
            risk.failureProbPct <= 25
              ? 'text-[#4ADE80]'
              : risk.failureProbPct <= 45
              ? 'text-[#FBBF24]'
              : 'text-[#F87171]';

          let disabledText = `Jalankan ${spec.codename}`;
          if (!risk.eligible) {
            disabledText =
              character.rankOrder < spec.minRankOrder
                ? `Min. ${minRankName}`
                : character.stats.health < 45
                ? 'Kesehatan < 45'
                : `Butuh ${spec.actionCost} Kuota`;
          }

          return (
            <div
              key={spec.id}
              data-special-assignment={spec.id}
              className="flex flex-col justify-between rounded-md border border-[#2C352D] bg-[#111512] p-3.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className="font-bold text-[#C99A2E]">{spec.codename}</span>
                  <span className={`font-bold ${riskColor}`}>
                    Risiko Gagal: {risk.failureProbPct}%
                  </span>
                </div>

                <h4 className="font-display text-sm font-bold text-[#F3F1EB]">
                  {spec.title}
                </h4>
                <p className="text-[11px] leading-relaxed text-[#B2BBB0]">
                  {spec.desc}
                </p>

                <div className="space-y-0.5 border-t border-[#222A23] pt-2 text-[11px] font-mono tabular-nums">
                  <div className="text-[#4ADE80]">
                    Sukses: Reputasi +{spec.reputationGain} · Jasa +{spec.meritGain} · {formatIdr(spec.cashBonusIdr)}
                  </div>
                  {spec.medalReward && (
                    <div className="text-[#EAB308]">Penghargaan: {spec.medalReward}</div>
                  )}
                  <div className="flex items-center gap-1 text-[#FCA5A5]">
                    <AlertTriangle className="h-3 w-3 shrink-0" />
                    <span>
                      Gagal: Kes -{spec.failureHealthLoss}, Mental -{spec.failureMentalLoss}, Risiko Gugur{' '}
                      {Math.round(spec.failureDeathChance * 100)}%
                    </span>
                  </div>
                  <div className="text-[#9CA69B]">
                    Rekomendasi: Fisik {spec.recommendedFitness}+ · Mental {spec.recommendedMental}+ · Min. {minRankName}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!risk.eligible}
                onClick={() => onExecuteSpecialAssignment(spec.id)}
                className="mt-3 w-full rounded bg-[#B91C1C] px-3 py-2 text-xs font-bold text-[#F3F1EB] transition-colors hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:bg-[#232924] disabled:text-[#7A8479] cursor-pointer"
              >
                {disabledText}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
