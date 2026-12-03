import { useEffect, useState } from 'react';
import {
  formatIdr,
  INDONESIAN_CITIES,
  INDONESIAN_FAMILY_NAMES,
  INDONESIAN_FIRST_NAMES_F,
  INDONESIAN_FIRST_NAMES_M,
} from '../game/engine';
import {
  FAMILY_BACKGROUNDS,
  PHYSICAL_TRAIT_CATALOG,
  TALENT_CATALOG,
} from '../game/selection';
import type {
  FamilyBackground,
  Gender,
  Matra,
  PhysicalTraitId,
  TalentId,
} from '../game/types';
import { GarudaCrestSvg } from './RankInsignia';

export interface StartNewOptions {
  firstName: string;
  familyName: string;
  gender: Gender;
  birthPlace: string;
  background: FamilyBackground;
  talent: TalentId;
  physicalTrait: PhysicalTraitId;
  dreamMatra: Matra | 'BEBAS';
}

interface TitleScreenProps {
  hasSavedRun: boolean;
  savedSummary: string | null;
  onStartNew: (opts: StartNewOptions) => void;
  onContinueSaved: () => void;
}

export function TitleScreen({
  hasSavedRun,
  savedSummary,
  onStartNew,
  onContinueSaved,
}: TitleScreenProps) {
  const [firstName, setFirstName] = useState('Satria');
  const [familyName, setFamilyName] = useState('Wijaya');
  const [gender, setGender] = useState<Gender>('L');
  const [birthPlace, setBirthPlace] = useState('Magelang');
  const [background, setBackground] = useState<FamilyBackground>('PEKERJA');
  const [talent, setTalent] = useState<TalentId>('ATLETIS');
  const [physicalTrait, setPhysicalTrait] = useState<PhysicalTraitId>('POSTUR_PRIMA');
  const [dreamMatra, setDreamMatra] = useState<Matra | 'BEBAS'>('BEBAS');

  const selectedBg =
    FAMILY_BACKGROUNDS.find((b) => b.id === background) ?? FAMILY_BACKGROUNDS[1];
  const selectedTalent =
    TALENT_CATALOG.find((t) => t.id === talent) ?? TALENT_CATALOG[0];
  const selectedTrait =
    PHYSICAL_TRAIT_CATALOG.find((p) => p.id === physicalTrait) ??
    PHYSICAL_TRAIT_CATALOG[0];

  const randomizeAll = () => {
    const g: Gender = Math.random() < 0.72 ? 'L' : 'P';
    const firstPool = g === 'L' ? INDONESIAN_FIRST_NAMES_M : INDONESIAN_FIRST_NAMES_F;
    const fn = firstPool[Math.floor(Math.random() * firstPool.length)];
    const ln =
      INDONESIAN_FAMILY_NAMES[
        Math.floor(Math.random() * INDONESIAN_FAMILY_NAMES.length)
      ];
    const city =
      INDONESIAN_CITIES[Math.floor(Math.random() * INDONESIAN_CITIES.length)];
    const bg =
      FAMILY_BACKGROUNDS[Math.floor(Math.random() * FAMILY_BACKGROUNDS.length)].id;
    const tl = TALENT_CATALOG[Math.floor(Math.random() * TALENT_CATALOG.length)].id;
    const tr =
      PHYSICAL_TRAIT_CATALOG[
        Math.floor(Math.random() * PHYSICAL_TRAIT_CATALOG.length)
      ].id;
    const matras: (Matra | 'BEBAS')[] = ['BEBAS', 'AD', 'AL', 'AU'];
    const dm = matras[Math.floor(Math.random() * matras.length)];

    setGender(g);
    setFirstName(fn);
    setFamilyName(ln);
    setBirthPlace(city);
    setBackground(bg);
    setTalent(tl);
    setPhysicalTrait(tr);
    setDreamMatra(dm);
  };

  const handleBegin = () => {
    onStartNew({
      firstName: firstName.trim() || 'Satria',
      familyName: familyName.trim() || 'Wijaya',
      gender,
      birthPlace,
      background,
      talent,
      physicalTrait,
      dreamMatra,
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleBegin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <main className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#111512]">
      {/* Key Art Backdrop */}
      <img
        src="/src/assets/images/title_tni_backdrop_1796214256028.jpg"
        alt="Ilustrasi Prajurit TNI Memandang Kepulauan Nusantara"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-right opacity-80"
      />
      {/* Left negative space scrim for crisp typography contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0E120F] via-[#0E120F]/90 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0E120F] via-transparent to-[#0E120F]/45" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-6 sm:px-10">
        <div className="max-w-2xl space-y-4">
          <div className="flex items-center gap-4">
            <GarudaCrestSvg className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#C99A2E]">
                Simulator Kehidupan Prajurit Indonesia
              </p>
              <h1 className="font-display text-3xl font-bold tracking-wide text-[#F3F1EB] sm:text-5xl">
                SAPTAMARGA
              </h1>
            </div>
          </div>

          <p className="max-w-xl text-xs leading-relaxed text-[#D0CEC6] sm:text-sm">
            Bentuk karakter dari usia 0 tahun, tempa fisik di 4 simulasi samapta,
            lalui seleksi bertahap Tamtama hingga Akademi TNI, kelola aset &amp;
            keluarga, serta wariskan dinasti lintas generasi.
          </p>

          {/* Complex Identity & Origin Dossier Setup */}
          <div className="space-y-3 rounded-lg border border-[#343E35] bg-[#161B17]/95 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
                KUSTOMISASI KELAHIRAN &amp; BAKAT AWAL (USIA 0 TAHUN)
              </h2>
              <button
                type="button"
                onClick={randomizeAll}
                className="text-xs font-medium text-[#C99A2E] hover:underline cursor-pointer"
              >
                Acak Profil
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Nama Depan</span>
                <input
                  type="text"
                  maxLength={18}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Nama Keluarga / Marga</span>
                <input
                  type="text"
                  maxLength={18}
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Jenis Kelamin</span>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  <option value="L">Laki-laki (Taruna / Prajurit)</option>
                  <option value="P">Perempuan (Kowad / Kowal / Wara)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Kota Kelahiran</span>
                <select
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  {INDONESIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Latar Belakang Keluarga</span>
                <select
                  value={background}
                  onChange={(e) => setBackground(e.target.value as FamilyBackground)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  {FAMILY_BACKGROUNDS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <span className="block text-[11px] leading-snug text-[#9CA69B]">
                  Kas lahir Rp 0 · Uang saku SD {formatIdr(selectedBg.pocketMoneySdIdr)}/thn · {selectedBg.desc}
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Cita-Cita Matra</span>
                <select
                  value={dreamMatra}
                  onChange={(e) => setDreamMatra(e.target.value as Matra | 'BEBAS')}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  <option value="BEBAS">Fleksibel (Terbuka Semua Matra)</option>
                  <option value="AD">TNI Angkatan Darat</option>
                  <option value="AL">TNI Angkatan Laut</option>
                  <option value="AU">TNI Angkatan Udara</option>
                </select>
                <span className="block text-[11px] leading-snug text-[#9CA69B]">
                  Arah target seleksi &amp; nilai tambah Sidang Pantukhir.
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Bakat Bawaan</span>
                <select
                  value={talent}
                  onChange={(e) => setTalent(e.target.value as TalentId)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  {TALENT_CATALOG.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <span className="block text-[11px] leading-snug text-[#9CA69B]">
                  {selectedTalent.desc}
                </span>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#9CA69B]">Ciri Fisik Utama</span>
                <select
                  value={physicalTrait}
                  onChange={(e) => setPhysicalTrait(e.target.value as PhysicalTraitId)}
                  className="w-full rounded border border-[#364137] bg-[#101411] px-3 py-1.5 text-sm text-[#F3F1EB] focus:border-[#C99A2E] focus:outline-none"
                >
                  {PHYSICAL_TRAIT_CATALOG.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <span className="block text-[11px] leading-snug text-[#9CA69B]">
                  {selectedTrait.desc}
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
              <button
                type="button"
                data-start="true"
                onClick={handleBegin}
                className="flex-1 rounded-md bg-[#C99A2E] px-5 py-2.5 text-sm font-bold text-[#111512] transition-colors hover:bg-[#DFB244] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mulai Hidup Baru
              </button>

              {hasSavedRun && (
                <button
                  type="button"
                  onClick={onContinueSaved}
                  className="rounded-md border border-[#49574A] bg-[#1E251F] px-4 py-2.5 text-sm font-semibold text-[#F3F1EB] transition-colors hover:bg-[#273128] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lanjutkan{savedSummary ? ` (${savedSummary})` : ''}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Flat bottom hint */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-4 text-xs text-[#9CA69B] sm:px-10">
        Enter atau Spasi untuk Mulai · 4 Simulasi Latihan Fisik · Seleksi 3 Tahap · 22 Pangkat TNI · Regenerasi Keturunan
      </div>
    </main>
  );
}
