import { useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  GraduationCap,
  ShieldAlert,
  Stethoscope,
  Truck,
} from 'lucide-react';
import {
  checkPromotionEligibility,
  evaluatePantukhir,
  evaluateSelectionStage1,
  formatIdr,
  getPsikotesQuestionsForPath,
  getTrainedDrillCount,
} from '../game/engine';
import {
  COURSES_CATALOG,
  getMatraFullName,
  getRankDef,
  getRankDisplayName,
  KORPS_BY_MATRA,
  TNI_RANKS,
} from '../game/ranks';
import {
  ACHIEVEMENT_CATALOG,
  DEPLOYMENT_CATALOG,
  ENLISTMENT_SPECS,
} from '../game/selection';
import type { CharacterState, Matra } from '../game/types';
import { RankInsignia } from './RankInsignia';
import { SpecialAssignmentsSection } from './SpecialAssignmentsSection';

interface CareerPanelProps {
  character: CharacterState;
  onEnlist: (
    matra: Matra,
    path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
    korpsId: string
  ) => void;
  onRecordEnlistmentFail: (
    path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
    reasonText: string
  ) => void;
  onPromote: () => void;
  onTakeCourse: (courseId: string) => void;
  onChangeKorps: (korpsId: string) => void;
  onStartDeployment: (deploymentId: string) => void;
  onExecuteSpecialAssignment: (assignmentId: string) => void;
  onOpenTraining: () => void;
}

type SelectionStage = 'idle' | 'stage1_rikkes' | 'stage2_psikotes' | 'stage3_pantukhir';

export function CareerPanel({
  character,
  onEnlist,
  onRecordEnlistmentFail,
  onPromote,
  onTakeCourse,
  onChangeKorps,
  onStartDeployment,
  onExecuteSpecialAssignment,
  onOpenTraining,
}: CareerPanelProps) {
  const initialMatra: Matra =
    character.dreamMatra !== 'BEBAS' ? character.dreamMatra : 'AD';
  const [selectedMatra, setSelectedMatra] = useState<Matra>(initialMatra);
  const [selectedKorps, setSelectedKorps] = useState<string>(
    KORPS_BY_MATRA[initialMatra][0].id
  );
  const [activePath, setActivePath] = useState<'TAMTAMA' | 'BINTARA' | 'PERWIRA' | null>(null);
  const [stage, setStage] = useState<SelectionStage>('idle');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const currentRank = getRankDef(character.rankOrder);
  const promoCheck = checkPromotionEligibility(character);
  const isTniActive = character.track !== 'SIPIL' && character.track !== 'PENSIUN';

  const handleSelectMatra = (m: Matra) => {
    setSelectedMatra(m);
    setSelectedKorps(KORPS_BY_MATRA[m][0].id);
  };

  const beginGauntlet = (path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA') => {
    setActivePath(path);
    setAnswers({});
    setStage('stage1_rikkes');
  };

  const cancelGauntlet = () => {
    setStage('idle');
    setActivePath(null);
    setAnswers({});
  };

  if (character.track === 'SIPIL') {
    const trainedDrills = getTrainedDrillCount(character.samaptaBreakdown);
    const korpsList = KORPS_BY_MATRA[selectedMatra];

    if (stage !== 'idle' && activePath) {
      const spec = ENLISTMENT_SPECS.find((s) => s.id === activePath) ?? ENLISTMENT_SPECS[0];
      const stage1 = evaluateSelectionStage1(character, activePath);
      const questions = getPsikotesQuestionsForPath(activePath);
      const allAnswered = questions.every((q) => typeof answers[q.id] === 'number');
      const correctCount = questions.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      const pantukhir = evaluatePantukhir(
        character,
        activePath,
        correctCount,
        questions.length
      );

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#343E35] bg-[#161B17] p-4">
            <div>
              <div className="text-xs font-semibold text-[#C99A2E]">
                {getMatraFullName(selectedMatra)} · Korps {selectedKorps} · Tingkat {spec.difficultyLabel}
              </div>
              <h2 className="font-display text-xl font-bold text-[#F3F1EB]">
                SELEKSI MASUK: {spec.title.toUpperCase()}
              </h2>
            </div>
            <button
              type="button"
              onClick={cancelGauntlet}
              className="rounded border border-[#3A453B] bg-[#1D241E] px-3 py-1.5 text-xs font-semibold text-[#D6D3CB] hover:bg-[#263027] cursor-pointer"
            >
              Kembali ke Daftar Jalur
            </button>
          </div>

          {/* Step Indicator Strip */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            <div
              className={`rounded border px-2 py-2 ${
                stage === 'stage1_rikkes'
                  ? 'border-[#C99A2E] bg-[#C99A2E]/20 text-[#F3F1EB]'
                  : 'border-[#2C352D] bg-[#141915] text-[#9CA69B]'
              }`}
            >
              1. Rikmin &amp; Rikkes
            </div>
            <div
              className={`rounded border px-2 py-2 ${
                stage === 'stage2_psikotes'
                  ? 'border-[#C99A2E] bg-[#C99A2E]/20 text-[#F3F1EB]'
                  : 'border-[#2C352D] bg-[#141915] text-[#9CA69B]'
              }`}
            >
              2. Psikotes ({questions.length} Soal)
            </div>
            <div
              className={`rounded border px-2 py-2 ${
                stage === 'stage3_pantukhir'
                  ? 'border-[#C99A2E] bg-[#C99A2E]/20 text-[#F3F1EB]'
                  : 'border-[#2C352D] bg-[#141915] text-[#9CA69B]'
              }`}
            >
              3. Samapta &amp; Pantukhir
            </div>
          </div>

          {/* STAGE 1 */}
          {stage === 'stage1_rikkes' && (
            <div className="space-y-4 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F3F1EB]">
                    Pemeriksaan Administrasi, SKCK &amp; Kesehatan (Rikkes)
                  </h3>
                  <p className="text-xs text-[#B2BBB0]">
                    SKCK: {character.skckClean ? 'Bersih (Memenuhi Syarat)' : 'Tercatat Pelanggaran'}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-[11px] text-[#9CA69B]">Nilai Rikkes</div>
                  <div className="text-xl font-bold text-[#C99A2E]">{stage1.rikkesScore}/100</div>
                </div>
              </div>

              {stage1.passed ? (
                <div className="rounded border border-[#2A4B33] bg-[#16271B] p-3 text-xs text-[#86EFAC]">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Lulus Pemeriksaan Administrasi &amp; Kesehatan! Siap mengikuti Tes Psikotes.</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 rounded border border-[#5B2323] bg-[#261414] p-3 text-xs text-[#FCA5A5]">
                  <div className="font-semibold">Belum Memenuhi Syarat Tahap 1:</div>
                  <ul className="list-disc space-y-1 pl-4">
                    {stage1.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                {stage1.passed ? (
                  <button
                    type="button"
                    onClick={() => setStage('stage2_psikotes')}
                    className="rounded-md bg-[#C99A2E] px-5 py-2.5 text-xs font-bold text-[#111512] hover:bg-[#DFB244] cursor-pointer"
                  >
                    Lanjut ke Tahap 2: Tes Psikotes
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cancelGauntlet}
                    className="rounded-md border border-[#3E4A3F] bg-[#202721] px-4 py-2 text-xs font-semibold text-[#F3F1EB] hover:bg-[#2B352C] cursor-pointer"
                  >
                    Siapkan Diri Terlebih Dahulu
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STAGE 2 */}
          {stage === 'stage2_psikotes' && (
            <div className="space-y-4 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#F3F1EB]">
                  Ujian Psikotes &amp; Pengetahuan Kebangsaan ({spec.psikotesDifficulty.toUpperCase()})
                </h3>
                <p className="text-xs text-[#B2BBB0]">
                  Jawab seluruh {questions.length} pertanyaan berikut dengan cermat untuk penilaian Sidang Pantukhir.
                </p>
              </div>

              <div className="space-y-4">
                {questions.map((q, qIdx) => (
                  <div key={q.id} className="rounded border border-[#2B342C] bg-[#111512] p-3.5">
                    <p className="text-xs font-semibold text-[#F3F1EB]">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const chosen = answers[q.id] === optIdx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`rounded border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                              chosen
                                ? 'border-[#C99A2E] bg-[#C99A2E]/20 font-semibold text-[#F3F1EB]'
                                : 'border-[#2E382F] bg-[#171C18] text-[#B2BBB0] hover:border-[#4A574B] hover:text-[#F3F1EB]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStage('stage1_rikkes')}
                  className="rounded border border-[#3A453B] bg-[#1D241E] px-4 py-2 text-xs font-semibold text-[#D6D3CB] hover:bg-[#263027] cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!allAnswered}
                  onClick={() => setStage('stage3_pantukhir')}
                  className="rounded-md bg-[#C99A2E] px-5 py-2.5 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Kirim Jawaban ke Sidang Pantukhir
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3 */}
          {stage === 'stage3_pantukhir' && (
            <div className="space-y-4 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F3F1EB]">
                    Evaluasi Jasmani Samapta &amp; Sidang Pantukhir Pusat
                  </h3>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-[#C99A2E]">
                    Benar Psikotes: {correctCount}/{questions.length} · {pantukhir.breakdown}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-[11px] text-[#9CA69B]">Nilai Gabungan</div>
                  <div
                    className={`text-2xl font-bold ${
                      pantukhir.passed ? 'text-[#4ADE80]' : 'text-[#EF4444]'
                    }`}
                  >
                    {pantukhir.compositeScore}/{pantukhir.passingScore}
                  </div>
                </div>
              </div>

              {character.samaptaScore < spec.minSamapta && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#7C5B10] bg-[#241D11] p-3 text-xs text-[#FCD34D]">
                  <span>
                    Skor Latihan Samapta kamu ({character.samaptaScore}) masih di bawah syarat minimal {spec.minSamapta}. Ikuti simulasi di tab Latihan Fisik!
                  </span>
                  <button
                    type="button"
                    onClick={onOpenTraining}
                    className="rounded bg-[#C99A2E] px-3 py-1.5 text-xs font-bold text-[#111512] hover:bg-[#DFB244] whitespace-nowrap cursor-pointer"
                  >
                    Buka Latihan Fisik
                  </button>
                </div>
              )}

              {pantukhir.passed ? (
                <div className="space-y-3">
                  <div className="rounded border border-[#2A4B33] bg-[#16271B] p-3 text-xs text-[#86EFAC]">
                    Selamat! Dewan Pantukhir menyatakan kamu memenuhi standar menjadi prajurit{' '}
                    <strong>{getMatraFullName(selectedMatra)}</strong> di Korps{' '}
                    <strong>{selectedKorps}</strong>.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onEnlist(selectedMatra, activePath, selectedKorps);
                      cancelGauntlet();
                    }}
                    className="w-full rounded-md bg-[#C99A2E] px-5 py-3 text-sm font-bold text-[#111512] hover:bg-[#DFB244] cursor-pointer"
                  >
                    Lantik Resmi Sebagai Prajurit TNI
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded border border-[#5B2323] bg-[#261414] p-3 text-xs text-[#FCA5A5]">
                    Nilai akhir Pantukhir belum melampaui ambang batas kelulusan ({pantukhir.passingScore}) atau Samapta/cabang latihan belum mencukupi. Kuota pendaftaran tahun ini gugur.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onRecordEnlistmentFail(activePath, pantukhir.breakdown);
                        cancelGauntlet();
                      }}
                      className="rounded border border-[#7C2D2D] bg-[#2D1717] px-4 py-2 text-xs font-semibold text-[#FCA5A5] hover:bg-[#3A1E1E] cursor-pointer"
                    >
                      Terima Keputusan Gugur &amp; Tutup
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold tracking-wide text-[#F3F1EB]">
                REKRUTMEN BERTINGKAT PRAJURIT TNI
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#B2BBB0]">
                Kuota pendaftaran hanya 1x per tahun. Wajib memenuhi standar Rapor, multikemampuan Samapta, SKCK, Rikkes, Psikotes, dan Pantukhir Pusat.
              </p>
            </div>
            <div className="shrink-0 text-right font-mono text-xs tabular-nums">
              <div className={character.skckClean ? 'text-[#4ADE80]' : 'text-[#EF4444]'}>
                SKCK: {character.skckClean ? 'BERSIH' : 'BERMASALAH'}
              </div>
              <div className="mt-0.5 text-[#C99A2E]">
                Rapor: {character.schoolGradeAvg}/100 · Cabang: {trainedDrills}/5
              </div>
            </div>
          </div>

          {/* Matra selector */}
          <div className="mt-4">
            <div className="mb-1.5 text-xs font-medium text-[#9CA69B]">
              Pilih Matra Angkatan:
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['AD', 'AL', 'AU'] as Matra[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMatra(m)}
                  className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedMatra === m
                      ? 'border-[#C99A2E] bg-[#C99A2E]/20 text-[#F3F1EB]'
                      : 'border-[#2E382F] bg-[#111512] text-[#9CA69B] hover:text-[#F3F1EB]'
                  }`}
                >
                  {m === 'AD' ? 'TNI AD (Darat)' : m === 'AL' ? 'TNI AL (Laut)' : 'TNI AU (Udara)'}
                </button>
              ))}
            </div>
          </div>

          {/* Korps selector */}
          <div className="mt-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#9CA69B]">
                Pilih Kecabangan / Korps Penempatan:
              </span>
              <select
                value={selectedKorps}
                onChange={(e) => setSelectedKorps(e.target.value)}
                className="w-full rounded border border-[#364137] bg-[#111512] px-3 py-2 text-xs font-semibold text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
              >
                {korpsList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name} — {k.desc}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="space-y-3">
          {ENLISTMENT_SPECS.map((spec) => {
            const pathAgeOk = character.age >= spec.minAge && character.age <= spec.maxAge;
            const stage1Ok = evaluateSelectionStage1(character, spec.id).passed;
            const meetsAll =
              pathAgeOk &&
              !character.enlistmentAttemptedThisYear &&
              stage1Ok &&
              character.samaptaScore >= spec.minSamapta;

            let btnLabel = 'Mulai Seleksi 3 Tahap';
            if (character.enlistmentAttemptedThisYear) {
              btnLabel = 'Kuota Tahun Ini Terpakai';
            } else if (character.age < spec.minAge) {
              btnLabel = `Tunggu Usia ${spec.minAge} (${character.age} thn)`;
            } else if (character.age > spec.maxAge) {
              btnLabel = `Lewat Batas Usia (${spec.maxAge} thn)`;
            }

            return (
              <div
                key={spec.id}
                className="rounded-lg border border-[#2C352D] bg-[#171C18] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-lg">
                    <div className="text-xs font-semibold text-[#C99A2E]">
                      Pangkat Awal: {spec.startRankLabel} · Pendidikan: {spec.trainingYears} Thn · {spec.difficultyLabel}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#F3F1EB]">
                      {spec.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#B2BBB0]">{spec.desc}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!pathAgeOk || character.enlistmentAttemptedThisYear}
                    onClick={() => beginGauntlet(spec.id)}
                    className={`rounded-md px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      meetsAll
                        ? 'bg-[#C99A2E] text-[#111512] hover:bg-[#DFB244]'
                        : 'border border-[#3C463D] bg-[#202721] text-[#D6D3CB] hover:bg-[#2A332B]'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    {btnLabel}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[#262E27] pt-2.5 text-[11px] font-mono tabular-nums">
                  <span className={pathAgeOk ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Usia {spec.minAge}–{spec.maxAge}
                  </span>
                  <span className={character.schoolGradeAvg >= spec.minSchoolGrade ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Rapor {character.schoolGradeAvg}/{spec.minSchoolGrade}
                  </span>
                  <span className={trainedDrills >= spec.minTrainedDrills ? 'text-[#4ADE80]' : 'text-[#F59E0B]'}>
                    Cabang {trainedDrills}/{spec.minTrainedDrills}
                  </span>
                  <span className={character.samaptaScore >= spec.minSamapta ? 'text-[#4ADE80]' : 'text-[#F59E0B]'}>
                    Samapta {character.samaptaScore}/{spec.minSamapta}
                  </span>
                  <span className={character.stats.health >= spec.minHealth ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Kes {character.stats.health}/{spec.minHealth}
                  </span>
                  <span className={character.stats.fitness >= spec.minFitness ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Fisik {character.stats.fitness}/{spec.minFitness}
                  </span>
                  <span className={character.stats.discipline >= spec.minDiscipline ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Disiplin {character.stats.discipline}/{spec.minDiscipline}
                  </span>
                  <span className={character.stats.intellect >= spec.minIntellect ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Cerdas {character.stats.intellect}/{spec.minIntellect}
                  </span>
                  <span className={character.cashIdr >= spec.feeIdr ? 'text-[#4ADE80]' : 'text-[#9CA69B]'}>
                    Biaya {formatIdr(spec.feeIdr)}
                  </span>
                  {spec.requiresCleanSkck && (
                    <span className={character.skckClean ? 'text-[#4ADE80]' : 'text-[#EF4444]'}>
                      {character.skckClean ? 'SKCK Bersih' : 'Wajib SKCK Bersih'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Achievements Tracker visible even while preparing as civilian */}
        <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
          <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
            PENCAPAIAN KARIER &amp; KEHIDUPAN ({character.achievements.length}/{ACHIEVEMENT_CATALOG.length})
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ACHIEVEMENT_CATALOG.map((ach) => {
              const unlocked = character.achievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded border px-3 py-2.5 text-xs ${
                    unlocked
                      ? 'border-[#C99A2E] bg-[#C99A2E]/10 text-[#F3F1EB]'
                      : 'border-[#262E27] bg-[#111512] text-[#7A8479]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span>{ach.title}</span>
                    <span className="font-mono text-[10px] text-[#C99A2E]">
                      {unlocked ? 'TERCAPAI' : 'TERKUNCI'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] opacity-85">{ach.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const totalMonthlyPay =
    currentRank.monthlySalaryIdr + currentRank.benefit.positionAllowanceIdr;
  const korpsOptions = character.matra ? KORPS_BY_MATRA[character.matra] : [];

  return (
    <div className="space-y-5">
      {/* Current Rank & Jabatan Dossier Card */}
      <div className="rounded-lg border border-[#343E35] bg-[#161B17] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <RankInsignia rankOrder={character.rankOrder} matra={character.matra} size="lg" />
            <div>
              <div className="text-xs text-[#C99A2E]">
                {getMatraFullName(character.matra)}
                {character.korps ? ` · Korps ${character.korps}` : ''} · Dinas {character.totalYearsServed} Thn
              </div>
              <h2 className="font-display text-2xl font-bold text-[#F3F1EB]">
                {getRankDisplayName(character.rankOrder, character.matra)}
              </h2>
              <p className="text-xs font-semibold text-[#E5E3DC]">
                Jabatan: {character.appointment}
              </p>
              <p className="mt-0.5 font-mono text-xs tabular-nums text-[#B2BBB0]">
                Gaji + Tunjangan Jabatan: {formatIdr(totalMonthlyPay)} / bln
              </p>
            </div>
          </div>

          <div className="text-right font-mono tabular-nums">
            <div className="text-xs text-[#9CA69B]">Poin Jasa / Prestasi</div>
            <div className="text-xl font-bold text-[#F3F1EB]">{character.meritPoints}</div>
          </div>
        </div>

        {/* Promotion Box */}
        {character.track !== 'PENSIUN' && promoCheck.nextRank && (
          <div className="mt-4 rounded-md border border-[#2C352D] bg-[#111512] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#9CA69B]">
                  {promoCheck.bridgeName
                    ? `Pendidikan Alih Golongan: ${promoCheck.bridgeName}`
                    : `Target Kenaikan Pangkat Berikutnya · Masa Dinas ${character.yearsInCurrentRank}/${currentRank.minYearsInRank} thn`}
                </div>
                <div className="font-display text-lg font-semibold text-[#F3F1EB]">
                  {getRankDisplayName(promoCheck.nextRank.order, character.matra)}
                </div>
              </div>
              <button
                type="button"
                disabled={!promoCheck.eligible}
                onClick={onPromote}
                className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] transition-colors hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:bg-[#2A322B] disabled:text-[#7B857A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ajukan Kenaikan Pangkat
              </button>
            </div>

            {promoCheck.eligible ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#4ADE80]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Seluruh persyaratan kepangkatan, jasa, &amp; Samapta terpenuhi!</span>
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs text-[#D6A645]">
                {promoCheck.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-1.5">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Fasilitas & Benefit Pangkat */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          FASILITAS &amp; BENEFIT PANGKAT AKTIF
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded border border-[#283129] bg-[#111512] p-3">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A2E]" />
            <div>
              <div className="text-[11px] text-[#9CA69B]">Hunian Dinas</div>
              <div className="text-xs font-semibold text-[#F3F1EB]">{currentRank.benefit.housing}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded border border-[#283129] bg-[#111512] p-3">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A2E]" />
            <div>
              <div className="text-[11px] text-[#9CA69B]">Kendaraan Operasional</div>
              <div className="text-xs font-semibold text-[#F3F1EB]">{currentRank.benefit.vehicle}</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded border border-[#283129] bg-[#111512] p-3">
            <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
            <div>
              <div className="text-[11px] text-[#9CA69B]">Jaminan Medis RSPAD</div>
              <div className="font-mono text-xs font-semibold tabular-nums text-[#4ADE80]">
                Ditanggung {currentRank.benefit.medicalCoveragePct}%
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded border border-[#283129] bg-[#111512] p-3">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A2E]" />
            <div>
              <div className="text-[11px] text-[#9CA69B]">Wewenang &amp; Pendidikan</div>
              <div className="text-xs font-semibold text-[#F3F1EB]">
                {currentRank.benefit.commandAuthority}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mutasi Korps & Pendidikan Brevet */}
      {isTniActive && (
        <div className="space-y-4 rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
          {korpsOptions.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262E27] pb-4">
              <div>
                <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
                  MUTASI KORPS / SATUAN TUGAS
                </h3>
                <p className="text-xs text-[#9CA69B]">
                  Ajukan perpindahan satuan di lingkungan {getMatraFullName(character.matra)}.
                </p>
              </div>
              <select
                aria-label="Mutasi Korps Satuan"
                value={character.korps ?? korpsOptions[0].id}
                onChange={(e) => onChangeKorps(e.target.value)}
                className="rounded border border-[#364137] bg-[#111512] px-3 py-1.5 text-xs font-semibold text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
              >
                {korpsOptions.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
              DIKLAT SPESIALISASI &amp; BREVET KEJURUAN
            </h3>
            <div className="mt-2.5 space-y-2">
              {COURSES_CATALOG.map((course) => {
                const earned = character.certifications.includes(course.id);
                const rankOk = character.rankOrder >= course.minRankOrder;
                const cashOk = character.cashIdr >= course.costIdr;
                const minRankName = getRankDisplayName(course.minRankOrder, character.matra);

                return (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#283129] bg-[#111512] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#F3F1EB]">{course.name}</div>
                      <div className="text-[11px] text-[#B2BBB0]">{course.desc}</div>
                      <div className="mt-1 font-mono text-[11px] tabular-nums text-[#C99A2E]">
                        Min. {minRankName} · Biaya {formatIdr(course.costIdr)} · +{course.meritGain} Jasa
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={earned || !rankOk || !cashOk}
                      onClick={() => onTakeCourse(course.id)}
                      className={`rounded px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                        earned
                          ? 'bg-[#1D3523] text-[#4ADE80]'
                          : 'bg-[#C99A2E] text-[#111512] hover:bg-[#DFB244]'
                      } disabled:cursor-not-allowed disabled:opacity-45`}
                    >
                      {earned ? 'Lulus' : 'Ikuti Kursus'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* High-Risk Special Assignments */}
      {isTniActive && (
        <SpecialAssignmentsSection
          character={character}
          onExecuteSpecialAssignment={onExecuteSpecialAssignment}
        />
      )}

      {/* Multi-Year Satgas Deployments */}
      {isTniActive && (
        <div className="space-y-3 rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
                PENUGASAN SATGAS OPERASI (MULTI-TAHUN)
              </h3>
              <p className="text-xs text-[#9CA69B]">
                Penugasan lintas tahun memberikan tunjangan operasi tahunan dan Satya Lencana khusus saat selesai.
              </p>
            </div>
          </div>

          {character.activeDeployment ? (
            <div className="rounded-md border border-[#C99A2E] bg-[#C99A2E]/10 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#C99A2E]">
                    SATGAS SEDANG BERJALAN
                  </div>
                  <div className="font-display text-base font-bold text-[#F3F1EB]">
                    {character.activeDeployment.name}
                  </div>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <div className="text-[#EAB308]">
                    Sisa {character.activeDeployment.yearsRemaining}/{character.activeDeployment.totalYears} Tahun
                  </div>
                  <div className="text-[#86EFAC]">
                    +{formatIdr(character.activeDeployment.annualBonusIdr)}/thn
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-[#D6D3CB]">
                Hadiah Tuntas: +{character.activeDeployment.meritReward} Jasa · {character.activeDeployment.medalReward}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {DEPLOYMENT_CATALOG.map((dep) => {
                const rankOk = character.rankOrder >= dep.minRankOrder;
                const minRankName = getRankDisplayName(dep.minRankOrder, character.matra);
                return (
                  <div
                    key={dep.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#283129] bg-[#111512] p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#F3F1EB]">
                        {dep.name} ({dep.durationYears} Tahun)
                      </div>
                      <div className="text-[11px] text-[#B2BBB0]">{dep.desc}</div>
                      <div className="mt-1 font-mono text-[11px] tabular-nums text-[#C99A2E]">
                        Min. {minRankName} · Bonus {formatIdr(dep.annualBonusIdr)}/thn · +{dep.meritReward} Jasa
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!rankOk}
                      onClick={() => onStartDeployment(dep.id)}
                      className="rounded bg-[#C99A2E] px-3.5 py-1.5 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {rankOk ? 'Berangkat Tugas' : `Min. ${minRankName}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Medals */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          TANDA KEHORMATAN &amp; SATYA LENCANA ({character.medals.length})
        </h3>
        {character.medals.length === 0 ? (
          <p className="mt-2 text-xs text-[#9CA69B]">
            Belum ada tanda jasa. Ikuti misi operasi di tab Aksi atau selesaikan penugasan Satgas.
          </p>
        ) : (
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {character.medals.map((m) => (
              <div
                key={m}
                className="flex items-center gap-2 rounded border border-[#364137] bg-[#111512] px-3 py-2 text-xs font-medium text-[#F3F1EB]"
              >
                <Award className="h-4 w-4 shrink-0 text-[#C99A2E]" />
                <span>{m}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Achievements Tracker */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          PENCAPAIAN KARIER &amp; KEHIDUPAN ({character.achievements.length}/{ACHIEVEMENT_CATALOG.length})
        </h3>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ACHIEVEMENT_CATALOG.map((ach) => {
            const unlocked = character.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded border px-3 py-2.5 text-xs ${
                  unlocked
                    ? 'border-[#C99A2E] bg-[#C99A2E]/10 text-[#F3F1EB]'
                    : 'border-[#262E27] bg-[#111512] text-[#7A8479]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span>{ach.title}</span>
                  <span className="font-mono text-[10px] text-[#C99A2E]">
                    {unlocked ? 'TERCAPAI' : 'TERKUNCI'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] opacity-85">{ach.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full TNI Rank Ladder */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="mb-3 font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          STRUKTUR KEPANGKATAN {getMatraFullName(character.matra).toUpperCase()}
        </h3>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {TNI_RANKS.map((r) => {
            const isCurrent = r.order === character.rankOrder;
            const passed = r.order < character.rankOrder;
            return (
              <div
                key={r.id}
                className={`flex items-center justify-between rounded border px-3 py-2 text-xs ${
                  isCurrent
                    ? 'border-[#C99A2E] bg-[#C99A2E]/15 text-[#F3F1EB]'
                    : passed
                    ? 'border-[#273028] bg-[#131814] text-[#8E998D]'
                    : 'border-[#222923] bg-[#111512] text-[#697368]'
                }`}
              >
                <span className="font-medium">
                  {r.names[character.matra ?? 'AD']}
                </span>
                <span className="font-mono text-[11px] tabular-nums">
                  {isCurrent ? 'AKTIF' : passed ? 'TERCAPAI' : `Samapta ${r.reqSamapta}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
