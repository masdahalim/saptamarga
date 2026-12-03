import type { FamilyInteractionType, LifeActionId } from '../game/engine';
import { ACTION_QUOTA_COSTS, MAX_YEARLY_ACTIONS } from '../game/selection';
import type { CharacterState } from '../game/types';

interface FamilyPanelProps {
  character: CharacterState;
  onAction: (id: LifeActionId) => void;
  onInteractMember: (memberId: string, interaction: FamilyInteractionType) => void;
}

export function FamilyPanel({
  character,
  onAction,
  onInteractMember,
}: FamilyPanelProps) {
  const partner = character.family.find(
    (f) => f.relation === 'Pasangan' && f.alive
  );
  const isMarried = Boolean(partner && partner.trait.includes('Menikah'));
  const children = character.family.filter((f) => f.relation === 'Anak');
  const isToddler = character.age <= 5;
  const remainingActions = Math.max(0, MAX_YEARLY_ACTIONS - character.yearlyActionsUsed);
  const chattedIds = character.yearlyFamilyChatIds ?? [];

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F3F1EB]">
              KELUARGA &amp; PENERUS KETURUNAN
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#B2BBB0]">
              {isToddler
                ? `Fase Balita (0–5 Tahun): Jalin kedekatan dengan orang tua lewat cerita kepahlawanan, permainan anak, dan belajar berhitung (0 Kuota · 1x/tahun per orang).`
                : `Jalin kedekatan dengan keluarga dan bina keturunanmu. Penerus akan mewarisi marga ${character.familyName}, 75% total harta & aset, serta bonus latihan fisik dan disiplin sejak usia 0 tahun.`}
            </p>
          </div>
          <div className="shrink-0 text-right font-mono text-xs tabular-nums text-[#C99A2E]">
            Kuota Sisa: {remainingActions}/{MAX_YEARLY_ACTIONS}
          </div>
        </div>

        {/* Adult Relationship Actions (Age 6+ shows milestone / 19+ unlocks actions) */}
        {!isToddler && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {!partner && (
              <button
                type="button"
                disabled={character.age < 19}
                onClick={() => onAction('find_partner')}
                className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {character.age < 19
                  ? 'Cari Pasangan (Min. Usia 19)'
                  : 'Cari Pasangan Hidup'}
              </button>
            )}

            {partner && !isMarried && (
              <button
                type="button"
                disabled={character.cashIdr < 5_000_000}
                onClick={() => onAction('marry')}
                className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Menikah (Biaya Rp 5.000.000)
              </button>
            )}

            {partner && (
              <button
                type="button"
                disabled={children.length >= 4}
                onClick={() => onAction('have_child')}
                className="rounded-md border border-[#49574A] bg-[#202821] px-4 py-2 text-xs font-bold text-[#F3F1EB] hover:bg-[#2B362D] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {children.length >= 4
                  ? 'Maksimal 4 Keturunan'
                  : 'Memiliki Keturunan'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Family Members List with Closeness & Phase-Appropriate Interactions */}
      <div className="space-y-3">
        {character.family.map((member) => {
          const alreadyChattedThisYear = chattedIds.includes(member.id);

          return (
            <div
              key={member.id}
              data-family-member={member.relation}
              className="space-y-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#9CA69B]">
                    <span className="font-semibold text-[#C99A2E]">
                      {member.relation}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {member.alive ? `Usia ${member.age} Thn` : 'Almarhum / Almarhumah'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{member.trait}</span>
                  </div>
                  <h3 className="mt-0.5 font-display text-lg font-semibold text-[#F3F1EB]">
                    {member.name}
                  </h3>
                  <p className="text-xs text-[#B2BBB0]">{member.occupation}</p>
                  {member.statusTag && (
                    <p className="mt-1 text-[11px] font-semibold text-[#FBBF24]">
                      Status Biodata: {member.statusTag}
                    </p>
                  )}
                </div>

                {member.relation === 'Anak' && (
                  <div className="text-right font-mono text-[11px] tabular-nums text-[#9CA69B]">
                    <div>Bakat Warisan</div>
                    <div className="text-[#4ADE80]">
                      +{member.inheritedFitnessBonus} Fisik · +{member.inheritedDisciplineBonus} Disiplin
                    </div>
                  </div>
                )}
              </div>

              {member.alive && (
                <div className="space-y-2.5 border-t border-[#262F27] pt-3">
                  <div className="flex items-center gap-3">
                    <span className="w-20 text-[11px] text-[#9CA69B]">Kedekatan</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#242C25]">
                      <div
                        className="h-full bg-[#22C55E] transition-all duration-200"
                        style={{ width: `${member.closeness}%` }}
                      />
                    </div>
                    <span className="w-9 text-right font-mono text-[11px] font-semibold tabular-nums text-[#F3F1EB]">
                      {member.closeness}%
                    </span>
                  </div>

                  {isToddler ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={alreadyChattedThisYear}
                        onClick={() => onInteractMember(member.id, 'hero_story')}
                        aria-label={`Minta Cerita Kepahlawanan kepada ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        {alreadyChattedThisYear
                          ? 'Sudah Interaksi (1x/Thn)'
                          : 'Minta Cerita Kepahlawanan (0 Kuota)'}
                      </button>
                      <button
                        type="button"
                        disabled={alreadyChattedThisYear}
                        onClick={() => onInteractMember(member.id, 'play_soldier')}
                        aria-label={`Main Perang-perangan bersama ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        Main Perang-perangan (0 Kuota)
                      </button>
                      <button
                        type="button"
                        disabled={alreadyChattedThisYear}
                        onClick={() => onInteractMember(member.id, 'count_study')}
                        aria-label={`Belajar Berhitung bersama ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        Belajar Berhitung (0 Kuota)
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={alreadyChattedThisYear}
                        onClick={() => onInteractMember(member.id, 'chat')}
                        aria-label={`Ngobrol dengan ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        {alreadyChattedThisYear
                          ? 'Sudah Ngobrol (1x/Thn)'
                          : 'Ngobrol (0 Kuota · 1x/Thn)'}
                      </button>
                      <button
                        type="button"
                        disabled={
                          character.cashIdr < 1_000_000 ||
                          remainingActions < ACTION_QUOTA_COSTS.family_gift
                        }
                        onClick={() => onInteractMember(member.id, 'gift')}
                        aria-label={`Beri Hadiah untuk ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        Beri Hadiah (Rp 1 Jt · {ACTION_QUOTA_COSTS.family_gift} Kuota)
                      </button>
                      <button
                        type="button"
                        disabled={
                          character.cashIdr < 500_000 ||
                          remainingActions < ACTION_QUOTA_COSTS.family_quality_time
                        }
                        onClick={() => onInteractMember(member.id, 'quality_time')}
                        aria-label={`Akhir Pekan Bersama ${member.name}`}
                        className="rounded border border-[#364137] bg-[#1F2620] px-2.5 py-1.5 text-[11px] font-semibold text-[#E5E3DC] hover:bg-[#2A342B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        Rekreasi (Rp 500 Rb · {ACTION_QUOTA_COSTS.family_quality_time} Kuota)
                      </button>
                      {member.relation === 'Anak' && (
                        <button
                          type="button"
                          disabled={remainingActions < ACTION_QUOTA_COSTS.family_mentor}
                          onClick={() => onInteractMember(member.id, 'mentor')}
                          aria-label={`Bina Fisik & Disiplin ${member.name}`}
                          className="rounded border border-[#C99A2E]/60 bg-[#C99A2E]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#F3F1EB] hover:bg-[#C99A2E]/25 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          Bina Fisik &amp; Disiplin Anak ({ACTION_QUOTA_COSTS.family_mentor} Kuota)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
