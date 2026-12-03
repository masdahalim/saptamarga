import { useState } from 'react';
import { formatIdr } from '../game/engine';
import type { LifeActionId } from '../game/engine';
import { getRankDef } from '../game/ranks';
import {
  ACTION_QUOTA_COSTS,
  CLUB_CATALOG,
  HOBBY_CATALOG,
  MAX_YEARLY_ACTIONS,
  SCHOOL_TRACK_CATALOG,
} from '../game/selection';
import type { CharacterState, ClubId, HobbyId, SchoolTrack } from '../game/types';
import { SpecialAssignmentsSection } from './SpecialAssignmentsSection';

interface ActionsPanelProps {
  character: CharacterState;
  onAction: (id: LifeActionId) => void;
  onSelectSchoolTrack: (track: SchoolTrack) => void;
  onJoinClub: (clubId: ClubId) => void;
  onDoHobby: (hobbyId: HobbyId) => void;
  onTakeDrivingLicense: () => void;
  onClearSkck: () => void;
  onRehabilitateDiscipline: () => void;
  onExecuteSpecialAssignment: (assignmentId: string) => void;
  onOpenTraining: () => void;
}

type ActionFilter = 'semua' | 'diri' | 'sosial' | 'karier';

export function ActionsPanel({
  character,
  onAction,
  onSelectSchoolTrack,
  onJoinClub,
  onDoHobby,
  onTakeDrivingLicense,
  onClearSkck,
  onRehabilitateDiscipline,
  onExecuteSpecialAssignment,
  onOpenTraining,
}: ActionsPanelProps) {
  const [filter, setFilter] = useState<ActionFilter>('semua');

  const isTniActive = character.track !== 'SIPIL' && character.track !== 'PENSIUN';
  const isRetired = character.track === 'PENSIUN';
  const currentRank = getRankDef(character.rankOrder);
  const coverage = currentRank.benefit.medicalCoveragePct / 100;
  const rspadCost = Math.round(1_500_000 * (1 - coverage));
  const remainingActions = Math.max(0, MAX_YEARLY_ACTIONS - character.yearlyActionsUsed);
  const activeClubName =
    CLUB_CATALOG.find((c) => c.id === character.activeClub)?.name ?? 'Belum Ada';

  const coreSelfActions: {
    id: LifeActionId;
    title: string;
    desc: string;
    costOrReq: string;
    disabled: boolean;
  }[] = [
    {
      id: 'study',
      title: 'Belajar & Membaca Taktik',
      desc: 'Tingkatkan kecerdasan akademik, strategi militer, dan disiplin.',
      costOrReq:
        character.age < 5
          ? `Dibuka mulai usia 5 tahun · -${ACTION_QUOTA_COSTS.study} Kuota`
          : `-${ACTION_QUOTA_COSTS.study} Kuota · Sisa tahun ini: ${remainingActions}/${MAX_YEARLY_ACTIONS}`,
      disabled: character.age < 5 || remainingActions < ACTION_QUOTA_COSTS.study,
    },
    {
      id: 'workout',
      title: 'Olahraga Mandiri (Jogging & Kalistenik)',
      desc: 'Latihan rutin ringan untuk menjaga kebugaran dan kesehatan.',
      costOrReq:
        character.age < 6
          ? `Dibuka mulai usia 6 tahun · -${ACTION_QUOTA_COSTS.workout} Kuota`
          : `-${ACTION_QUOTA_COSTS.workout} Kuota · Sisa tahun ini: ${remainingActions}/${MAX_YEARLY_ACTIONS}`,
      disabled: character.age < 6 || remainingActions < ACTION_QUOTA_COSTS.workout,
    },
    {
      id: 'medical',
      title: 'Pemeriksaan Medis RSPAD',
      desc: 'Pemulihan kondisi fisik dan pemeriksaan kesehatan menyeluruh.',
      costOrReq:
        rspadCost === 0
          ? `GRATIS (Fasilitas Pangkat TNI) · -${ACTION_QUOTA_COSTS.medical} Kuota`
          : `Biaya ${formatIdr(rspadCost)} (Subsidi Pangkat ${currentRank.benefit.medicalCoveragePct}%) · -${ACTION_QUOTA_COSTS.medical} Kuota`,
      disabled:
        character.cashIdr < rspadCost || remainingActions < ACTION_QUOTA_COSTS.medical,
    },
    {
      id: 'invest',
      title: 'Simpanan Berjangka Koperasi',
      desc: 'Tabungan aman dengan imbal hasil 6% per tahun untuk warisan keluarga.',
      costOrReq:
        character.age < 15
          ? `Dibuka mulai usia 15 tahun · -${ACTION_QUOTA_COSTS.invest} Kuota`
          : `Setor ${formatIdr(10_000_000)} · Saldo Deposito: ${formatIdr(character.investmentsIdr)} · -${ACTION_QUOTA_COSTS.invest} Kuota`,
      disabled:
        character.age < 15 ||
        character.cashIdr < 10_000_000 ||
        remainingActions < ACTION_QUOTA_COSTS.invest,
    },
  ];

  const careerActions: {
    id: LifeActionId;
    title: string;
    desc: string;
    costOrReq: string;
    disabled: boolean;
    accent?: boolean;
    visible: boolean;
  }[] = [
    {
      id: 'part_time_work',
      title: 'Kerja Paruh Waktu Warga Sipil',
      desc: 'Membantu usaha logistik & toko lokal untuk menambah tabungan dan etos disiplin.',
      costOrReq:
        character.age < 14
          ? `Dibuka mulai usia 14 tahun · -${ACTION_QUOTA_COSTS.part_time_work} Kuota`
          : `Upah ~Rp 3,2–5,0 Jt · Disiplin +2 · -${ACTION_QUOTA_COSTS.part_time_work} Kuota (Sisa ${remainingActions})`,
      disabled:
        character.age < 14 ||
        character.track !== 'SIPIL' ||
        remainingActions < ACTION_QUOTA_COSTS.part_time_work,
      visible: character.track === 'SIPIL',
    },
    {
      id: 'special_mission',
      title: 'Ajukan Penugasan Khusus Risiko Tinggi',
      desc: 'Operasi rahasia & taktis berisiko tinggi dengan lonjakan reputasi dan jasa besar (Tersedia setelah menjadi prajurit aktif TNI).',
      costOrReq: 'Khusus Prajurit TNI Aktif (Mulai usia 18+)',
      disabled: true,
      accent: true,
      visible: character.track === 'SIPIL',
    },
    {
      id: 'pensiun_activity',
      title: 'Seminar Pertahanan & Pembina Menwa',
      desc: 'Mengisi kuliah umum bela negara dan membimbing Resimen Mahasiswa di masa purna tugas.',
      costOrReq: `Honor ${formatIdr(12_000_000 + Math.max(0, character.peakRankOrder) * 1_000_000)} · Reputasi +5 · -${ACTION_QUOTA_COSTS.pensiun_activity} Kuota`,
      disabled: !isRetired || remainingActions < ACTION_QUOTA_COSTS.pensiun_activity,
      accent: true,
      visible: isRetired,
    },
  ];

  const showDiri = filter === 'semua' || filter === 'diri';
  const showSosial = filter === 'semua' || filter === 'sosial';
  const showKarier = filter === 'semua' || filter === 'karier';

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold tracking-wide text-[#F3F1EB]">
              AKTIVITAS &amp; PENGEMBANGAN DIRI
            </h2>
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#C99A2E]">
              {character.track === 'SIPIL' && character.age >= 6 && character.age <= 18
                ? `Rapor ${character.schoolGradeAvg}/100 · `
                : ''}
              Reputasi {character.reputation}/100 · SIM A &amp; C:{' '}
              {character.hasDrivingLicense ? 'Aktif' : 'Belum Ada'} · Kuota Tahun Ini:{' '}
              {character.yearlyActionsUsed}/{MAX_YEARLY_ACTIONS}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTraining}
            className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Simulasi Latihan Fisik
          </button>
        </div>

        {/* Sub-filter Segmented Control */}
        <div
          role="tablist"
          aria-label="Filter Aktivitas"
          className="mt-3 grid grid-cols-4 gap-1 rounded-md border border-[#283129] bg-[#111512] p-1"
        >
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'diri', label: 'Diri & Hobi' },
              { id: 'sosial', label: 'Ekskul & SIM' },
              { id: 'karier', label: 'Karier & Purna' },
            ] as { id: ActionFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`rounded px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-[#C99A2E] text-[#111512]'
                    : 'text-[#9CA69B] hover:bg-[#1C231D] hover:text-[#F3F1EB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SKCK Rehabilitation Banner */}
      {!character.skckClean && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#7C2D2D] bg-[#241313] p-4">
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="font-display text-base font-semibold text-[#FCA5A5]">
              Rehabilitasi Catatan SKCK
            </h3>
            <p className="text-xs text-[#E5C7C7]">
              Catatan hukum/SKCK bermasalah menghambat seleksi Bintara &amp; Akademi TNI. Ikuti program pembinaan pengabdian masyarakat untuk memulihkannya.
            </p>
            <p className="font-mono text-[11px] tabular-nums text-[#FCD34D]">
              Biaya Administrasi: {formatIdr(3_000_000)}
            </p>
          </div>
          <button
            type="button"
            disabled={character.cashIdr < 3_000_000}
            onClick={onClearSkck}
            className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pulihkan SKCK
          </button>
        </div>
      )}

      {/* Military Discipline Infraction Rehabilitation Banner */}
      {character.serviceInfractions > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#7C2D2D] bg-[#241313] p-4">
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="font-display text-base font-semibold text-[#FCA5A5]">
              Pembinaan Pelanggaran Dinas ({character.serviceInfractions} Aktif)
            </h3>
            <p className="text-xs text-[#E5C7C7]">
              Catatan pelanggaran dinas membekukan pengajuan kenaikan pangkat. Jalani pembinaan kesatriaan untuk menghapus 1 catatan pelanggaran.
            </p>
            <p className="font-mono text-[11px] tabular-nums text-[#FCD34D]">
              Biaya Administrasi: {formatIdr(2_000_000)}
            </p>
          </div>
          <button
            type="button"
            disabled={character.cashIdr < 2_000_000}
            onClick={onRehabilitateDiscipline}
            className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Jalankan Pembinaan
          </button>
        </div>
      )}

      {/* Karier & Purna Tugas Actions */}
      {showKarier && (
        <div className="space-y-3">
          <div className="text-xs font-semibold tracking-wider text-[#9CA69B] uppercase">
            Kerja &amp; Tugas Lapangan
          </div>
          {isTniActive && (
            <SpecialAssignmentsSection
              character={character}
              onExecuteSpecialAssignment={onExecuteSpecialAssignment}
            />
          )}
          {careerActions
            .filter((a) => a.visible)
            .map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                    {act.title}
                  </h3>
                  <p className="text-xs text-[#B2BBB0]">{act.desc}</p>
                  <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                    {act.costOrReq}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={act.disabled}
                  onClick={() => onAction(act.id)}
                  className={`rounded-md px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    act.accent
                      ? 'bg-[#B91C1C] text-[#F3F1EB] hover:bg-[#DC2626]'
                      : 'border border-[#3D483E] bg-[#222A23] text-[#F3F1EB] hover:bg-[#2E3930]'
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  Jalankan
                </button>
              </div>
            ))}
        </div>
      )}

      {/* Pilihan Jalur Sekolah & Ekskul Pelajar */}
      {showSosial && (
        <div className="space-y-3">
          {character.age >= 6 && character.age <= 17 && character.track === 'SIPIL' && (
            <div
              data-testid="school-track-selector"
              className="space-y-2.5 rounded-lg border border-[#384735] bg-[#161B17] p-4"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                  Pilihan Jalur Sekolah (Usia {character.age} Tahun)
                </h3>
                <p className="text-xs text-[#9CA69B]">
                  Jalur aktif:{' '}
                  <span className="font-semibold text-[#C99A2E]">
                    {SCHOOL_TRACK_CATALOG.find((s) => s.id === character.schoolTrack)?.name ??
                      'SD / SMP / SMA Negeri'}
                  </span>{' '}
                  · Menentukan pertumbuhan tahunan mulai SMP/SMA (usia 12–17).
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SCHOOL_TRACK_CATALOG.map((school) => {
                  const selected = character.schoolTrack === school.id;
                  return (
                    <div
                      key={school.id}
                      data-school-track={school.id}
                      className={`flex flex-col justify-between rounded border p-3 ${
                        selected
                          ? 'border-[#C99A2E] bg-[#1D2218]'
                          : 'border-[#283129] bg-[#111512]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-[#F3F1EB]">{school.name}</div>
                        <p className="text-[11px] leading-relaxed text-[#B2BBB0]">{school.desc}</p>
                        <div className="font-mono text-[10px] text-[#C99A2E]">
                          {school.annualTuitionIdr === 0
                            ? 'SPP Gratis'
                            : `SPP ${formatIdr(school.annualTuitionIdr)}/thn`}
                          {school.pantukhirBonus > 0 ? ` · Pantukhir +${school.pantukhirBonus}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={selected}
                        onClick={() => onSelectSchoolTrack(school.id)}
                        className={`mt-2.5 w-full rounded px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1D3523] text-[#4ADE80]'
                            : 'bg-[#C99A2E] text-[#111512] hover:bg-[#DFB244]'
                        } disabled:cursor-not-allowed`}
                      >
                        {selected ? 'Dipilih' : 'Pilih Sekolah'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {character.age <= 18 && character.track === 'SIPIL' && (
            <div className="space-y-2.5 rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                    Ekstrakurikuler &amp; Organisasi Pelajar
                  </h3>
                  <p className="text-xs text-[#9CA69B]">
                    Aktif saat ini: <span className="font-semibold text-[#C99A2E]">{activeClubName}</span> · Memberikan bonus atribut otomatis setiap kenaikan umur.
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {CLUB_CATALOG.map((club) => {
                  const isActive = character.activeClub === club.id;
                  const tooYoung = character.age < club.minAge;
                  return (
                    <div
                      key={club.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#283129] bg-[#111512] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#F3F1EB]">{club.name}</div>
                        <div className="text-[11px] text-[#B2BBB0]">{club.desc}</div>
                        <div className="mt-1 font-mono text-[11px] tabular-nums text-[#C99A2E]">
                          Min. Usia {club.minAge} thn
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isActive || tooYoung}
                        onClick={() => onJoinClub(club.id)}
                        className={`rounded px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#1D3523] text-[#4ADE80]'
                            : 'bg-[#C99A2E] text-[#111512] hover:bg-[#DFB244]'
                        } disabled:cursor-not-allowed disabled:opacity-45`}
                      >
                        {isActive ? 'Aktif' : tooYoung ? `Usia ${club.minAge}+` : 'Gabung'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="text-xs font-semibold tracking-wider text-[#9CA69B] uppercase">
            Lisensi, Sosial &amp; Rekreasi Keluarga
          </div>

          {/* SIM A & C */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                Ujian SIM A &amp; SIM C Resmi
              </h3>
              <p className="text-xs text-[#B2BBB0]">
                Syarat ketertiban lalu lintas untuk menghindari tilang razia dan menambah disiplin berkendara.
              </p>
              <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                {character.hasDrivingLicense
                  ? 'Sudah memiliki SIM A & C resmi'
                  : character.age < 17
                  ? 'Dibuka mulai usia 17 tahun'
                  : `Biaya Ujian ${formatIdr(750_000)}`}
              </p>
            </div>
            <button
              type="button"
              disabled={
                character.hasDrivingLicense ||
                character.age < 17 ||
                character.cashIdr < 750_000
              }
              onClick={onTakeDrivingLicense}
              className="rounded-md border border-[#3D483E] bg-[#222A23] px-4 py-2 text-xs font-bold text-[#F3F1EB] hover:bg-[#2E3930] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {character.hasDrivingLicense ? 'Lulus' : 'Ikut Ujian'}
            </button>
          </div>

          {/* Charity */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                Bakti Sosial &amp; Donor Darah
              </h3>
              <p className="text-xs text-[#B2BBB0]">
                Mengabdi kepada masyarakat sekitar untuk meningkatkan reputasi publik dan ketenangan mental.
              </p>
              <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                {character.age < 15
                  ? `Minimal usia 15 tahun · -${ACTION_QUOTA_COSTS.charity} Kuota`
                  : `Donasi ${formatIdr(500_000)} · Reputasi +7 · Mental +6 · -${ACTION_QUOTA_COSTS.charity} Kuota`}
              </p>
            </div>
            <button
              type="button"
              disabled={
                character.age < 15 ||
                character.cashIdr < 500_000 ||
                remainingActions < ACTION_QUOTA_COSTS.charity
              }
              onClick={() => onAction('charity')}
              className="rounded-md border border-[#3D483E] bg-[#222A23] px-4 py-2 text-xs font-bold text-[#F3F1EB] hover:bg-[#2E3930] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jalankan
            </button>
          </div>

          {/* Family Vacation */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                Liburan Keluarga Nusantara
              </h3>
              <p className="text-xs text-[#B2BBB0]">
                Melepas penat tugas dengan mengajak seluruh keluarga berwisata bersama.
              </p>
              <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                {character.age < 18
                  ? `Minimal usia 18 tahun · -${ACTION_QUOTA_COSTS.vacation} Kuota`
                  : `Biaya ${formatIdr(6_000_000)} · Mental +15 · Semua Keluarga +10 · -${ACTION_QUOTA_COSTS.vacation} Kuota`}
              </p>
            </div>
            <button
              type="button"
              disabled={
                character.age < 18 ||
                character.cashIdr < 6_000_000 ||
                remainingActions < ACTION_QUOTA_COSTS.vacation
              }
              onClick={() => onAction('vacation')}
              className="rounded-md border border-[#3D483E] bg-[#222A23] px-4 py-2 text-xs font-bold text-[#F3F1EB] hover:bg-[#2E3930] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Berangkat
            </button>
          </div>
        </div>
      )}

      {/* Core Self-Development & Hobbies */}
      {showDiri && (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold tracking-wider text-[#9CA69B] uppercase">
            Pengembangan Diri &amp; Keuangan
          </div>
          {coreSelfActions.map((act) => (
            <div
              key={act.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2C352D] bg-[#171C18] p-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-display text-base font-semibold text-[#F3F1EB]">
                  {act.title}
                </h3>
                <p className="text-xs text-[#B2BBB0]">{act.desc}</p>
                <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                  {act.costOrReq}
                </p>
              </div>
              <button
                type="button"
                disabled={act.disabled}
                onClick={() => onAction(act.id)}
                className="rounded-md border border-[#3D483E] bg-[#222A23] px-4 py-2 text-xs font-bold text-[#F3F1EB] hover:bg-[#2E3930] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Jalankan
              </button>
            </div>
          ))}

          <div className="pt-2 text-xs font-semibold tracking-wider text-[#9CA69B] uppercase">
            Hobi &amp; Pemulihan Mental
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {HOBBY_CATALOG.map((hobby) => {
              const disabled =
                character.age < hobby.minAge ||
                character.cashIdr < hobby.costIdr ||
                remainingActions < hobby.actionCost;
              return (
                <div
                  key={hobby.id}
                  className="flex flex-col justify-between rounded-lg border border-[#2C352D] bg-[#171C18] p-3.5"
                >
                  <div className="space-y-1">
                    <h4 className="font-display text-sm font-semibold text-[#F3F1EB]">
                      {hobby.name}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-[#B2BBB0]">{hobby.desc}</p>
                    <p className="font-mono text-[11px] tabular-nums text-[#C99A2E]">
                      {hobby.costIdr === 0 ? 'Gratis' : formatIdr(hobby.costIdr)} · Min. {hobby.minAge} thn · -{hobby.actionCost} Kuota
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onDoHobby(hobby.id)}
                    className="mt-3 w-full rounded border border-[#3D483E] bg-[#222A23] px-3 py-1.5 text-xs font-bold text-[#F3F1EB] hover:bg-[#2E3930] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    Lakukan Hobi
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
