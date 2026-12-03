import { LIFE_EVENTS } from './events';
import {
  COURSES_CATALOG,
  getDefaultAppointment,
  getMatraFullName,
  getRankDef,
  getRankDisplayName,
  KORPS_BY_MATRA,
  TNI_RANKS,
} from './ranks';
import {
  ACTION_QUOTA_COSTS,
  ASSET_CATALOG,
  CLUB_CATALOG,
  DEPLOYMENT_CATALOG,
  EARLY_RETIREMENT_REASONS,
  ENLISTMENT_SPECS,
  FAMILY_BACKGROUNDS,
  HOBBY_CATALOG,
  MAX_YEARLY_ACTIONS,
  PHYSICAL_TRAIT_CATALOG,
  PSIKOTES_BANK,
  SCHOOL_TRACK_CATALOG,
  SPECIAL_ASSIGNMENTS_CATALOG,
  TALENT_CATALOG,
} from './selection';
import type {
  ActiveDeployment,
  AncestorRecord,
  AssetItem,
  CareerTrack,
  CharacterState,
  ClubId,
  FamilyBackground,
  FamilyMember,
  Gender,
  HobbyId,
  LifeEvent,
  LogEntry,
  Matra,
  PhysicalTraitId,
  PsikotesQuestion,
  RankDef,
  SchoolTrack,
  SpecialAssignmentSpec,
  StatDelta,
  Stats,
  TalentId,
  TrainingResult,
  TrainingType,
} from './types';

export const EMPTY_SAMAPTA_BREAKDOWN: Record<TrainingType, number> = {
  pushup: 0,
  lari: 0,
  renang: 0,
  halang_rintang: 0,
  menembak: 0,
  senjata: 0,
};

export function computeCompositeSamapta(
  breakdown: Record<TrainingType, number>,
  age = 18
): number {
  const total =
    (breakdown.pushup ?? 0) +
    (breakdown.lari ?? 0) +
    (breakdown.renang ?? 0) * 0.65 +
    (breakdown.halang_rintang ?? 0) +
    (breakdown.menembak ?? 0) +
    (breakdown.senjata ?? 0);
  const raw = clampStat(total / 4.5);
  return age < 17 ? Math.min(55, raw) : raw;
}

export function getTrainedDrillCount(
  breakdown: Record<TrainingType, number>
): number {
  return Object.values(breakdown).filter((v) => v >= 45).length;
}

export const INDONESIAN_FIRST_NAMES_M = [
  'Bima',
  'Bagas',
  'Raka',
  'Satria',
  'Darma',
  'Aditya',
  'Bayu',
  'Galih',
  'Fajar',
  'Pratama',
  'Hendra',
  'Arif',
  'Gilang',
  'Yoga',
];

export const INDONESIAN_FIRST_NAMES_F = [
  'Sari',
  'Dewi',
  'Kirana',
  'Laras',
  'Nadia',
  'Ratna',
  'Putri',
  'Ayu',
  'Anisa',
  'Maya',
  'Citra',
  'Intan',
];

export const INDONESIAN_FAMILY_NAMES = [
  'Wijaya',
  'Kusuma',
  'Prabowo',
  'Santoso',
  'Nugroho',
  'Siregar',
  'Panggabean',
  'Hidayat',
  'Suryadi',
  'Mandala',
  'Dirgantara',
  'Samudra',
];

export const INDONESIAN_CITIES = [
  'Magelang',
  'Bandung',
  'Surabaya',
  'Yogyakarta',
  'Semarang',
  'Medan',
  'Makassar',
  'Malang',
  'Solo',
  'Bogor',
];

const CHILD_TRAITS = [
  'Tangguh Fisik',
  'Cerdas Strategis',
  'Disiplin Baja',
  'Berani & Tenang',
  'Jiwa Pemimpin',
];

export function clampStat(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function formatIdr(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function pickRandom<T>(arr: T[], rng: () => number): T {
  const idx = Math.floor(rng() * arr.length);
  return arr[Math.min(idx, arr.length - 1)];
}

function makeLog(
  age: number,
  year: number,
  category: LogEntry['category'],
  text: string,
  deltaSummary?: string,
  rng: () => number = Math.random
): LogEntry {
  return {
    id: `log_${year}_${age}_${Math.floor(rng() * 1_000_000)}`,
    age,
    year,
    category,
    text,
    deltaSummary,
  };
}

function applyDeltaToStats(stats: Stats, delta: StatDelta): Stats {
  return {
    health: clampStat(stats.health + (delta.health ?? 0)),
    fitness: clampStat(stats.fitness + (delta.fitness ?? 0)),
    discipline: clampStat(stats.discipline + (delta.discipline ?? 0)),
    intellect: clampStat(stats.intellect + (delta.intellect ?? 0)),
    mental: clampStat(stats.mental + (delta.mental ?? 0)),
  };
}

export interface CreateCharacterOptions {
  firstName?: string;
  familyName?: string;
  gender?: Gender;
  birthPlace?: string;
  generation?: number;
  birthYear?: number;
  background?: FamilyBackground;
  talent?: TalentId;
  physicalTrait?: PhysicalTraitId;
  dreamMatra?: Matra | 'BEBAS';
  inheritedFromName?: string | null;
  inheritedCashIdr?: number;
  inheritedBonuses?: Partial<Stats>;
  fatherOccupation?: string;
  rng?: () => number;
}

export function createInitialCharacter(
  options: CreateCharacterOptions = {}
): CharacterState {
  const rng = options.rng ?? Math.random;
  const gender: Gender = options.gender ?? (rng() < 0.7 ? 'L' : 'P');
  const firstName =
    options.firstName?.trim() ||
    (gender === 'L'
      ? pickRandom(INDONESIAN_FIRST_NAMES_M, rng)
      : pickRandom(INDONESIAN_FIRST_NAMES_F, rng));
  const familyName =
    options.familyName?.trim() || pickRandom(INDONESIAN_FAMILY_NAMES, rng);
  const birthPlace = options.birthPlace || pickRandom(INDONESIAN_CITIES, rng);
  const generation = options.generation ?? 1;
  const birthYear = options.birthYear ?? 2004;

  const background: FamilyBackground = options.background ?? 'PEKERJA';
  const talent: TalentId = options.talent ?? 'ATLETIS';
  const physicalTrait: PhysicalTraitId = options.physicalTrait ?? 'POSTUR_PRIMA';
  const dreamMatra: Matra | 'BEBAS' = options.dreamMatra ?? 'BEBAS';

  const bgDef = FAMILY_BACKGROUNDS.find((b) => b.id === background) ?? FAMILY_BACKGROUNDS[1];
  const talentDef = TALENT_CATALOG.find((t) => t.id === talent) ?? TALENT_CATALOG[0];
  const traitDef = PHYSICAL_TRAIT_CATALOG.find((p) => p.id === physicalTrait) ?? PHYSICAL_TRAIT_CATALOG[0];

  const baseHealth = clampStat(
    64 +
      Math.floor(rng() * 12) +
      (bgDef.statBonuses.health ?? 0) +
      (talentDef.statBonuses.health ?? 0) +
      (traitDef.statBonuses.health ?? 0) +
      (options.inheritedBonuses?.health ?? 0)
  );
  const baseFitness = clampStat(
    30 +
      Math.floor(rng() * 12) +
      (bgDef.statBonuses.fitness ?? 0) +
      (talentDef.statBonuses.fitness ?? 0) +
      (traitDef.statBonuses.fitness ?? 0) +
      (options.inheritedBonuses?.fitness ?? 0)
  );
  const baseDiscipline = clampStat(
    28 +
      Math.floor(rng() * 12) +
      (bgDef.statBonuses.discipline ?? 0) +
      (talentDef.statBonuses.discipline ?? 0) +
      (traitDef.statBonuses.discipline ?? 0) +
      (options.inheritedBonuses?.discipline ?? 0)
  );
  const baseIntellect = clampStat(
    30 +
      Math.floor(rng() * 12) +
      (bgDef.statBonuses.intellect ?? 0) +
      (talentDef.statBonuses.intellect ?? 0) +
      (traitDef.statBonuses.intellect ?? 0) +
      (options.inheritedBonuses?.intellect ?? 0)
  );
  const baseMental = clampStat(
    54 +
      Math.floor(rng() * 12) +
      (bgDef.statBonuses.mental ?? 0) +
      (talentDef.statBonuses.mental ?? 0) +
      (traitDef.statBonuses.mental ?? 0) +
      (options.inheritedBonuses?.mental ?? 0)
  );

  const fatherAge = 26 + Math.floor(rng() * 9);
  const fatherName = `${pickRandom(INDONESIAN_FIRST_NAMES_M, rng)} ${familyName}`;
  const motherName = `${pickRandom(INDONESIAN_FIRST_NAMES_F, rng)} ${pickRandom(INDONESIAN_FAMILY_NAMES, rng)}`;

  const rawFatherOccupation = options.fatherOccupation ?? bgDef.fatherOccupation;
  const fatherDemo = validateParentDemographics(rawFatherOccupation, fatherAge, rng);

  const family: FamilyMember[] = [
    {
      id: 'ayah',
      name: fatherName,
      relation: 'Ayah',
      age: fatherAge,
      gender: 'L',
      alive: true,
      occupation: fatherDemo.occupation,
      statusTag: fatherDemo.statusTag,
      closeness: 85,
      inheritedFitnessBonus: 0,
      inheritedIntellectBonus: 0,
      inheritedDisciplineBonus: 0,
      trait: 'Pekerja Keras',
    },
    {
      id: 'ibu',
      name: motherName,
      relation: 'Ibu',
      age: 24 + Math.floor(rng() * 8),
      gender: 'P',
      alive: true,
      occupation: pickRandom(['Ibu Rumah Tangga', 'Perawat Puskesmas', 'Penjahit', 'Guru TK'], rng),
      closeness: 90,
      inheritedFitnessBonus: 0,
      inheritedIntellectBonus: 0,
      inheritedDisciplineBonus: 0,
      trait: 'Penyayang',
    },
  ];

  // Generasi ke-1 memulai kas pribadi dari Rp 0; uang saku baru muncul saat masuk SD/SMP.
  // Generasi ke-2+ mewarisi dana peninggalan keluarga.
  const startingCash =
    generation > 1 && typeof options.inheritedCashIdr === 'number'
      ? options.inheritedCashIdr
      : 0;

  const fatherDesc = fatherDemo.statusTag
    ? `${fatherDemo.occupation} (${fatherDemo.statusTag})`
    : fatherDemo.occupation;

  const introLog =
    generation > 1 && options.inheritedFromName
      ? `Lahir di ${birthPlace} sebagai Generasi ke-${generation} penerus keluarga ${familyName} (${talentDef.name}, ${traitDef.name}), membawa semangat juang ${options.inheritedFromName} dan warisan ${formatIdr(startingCash)}.`
      : `Lahir di ${birthPlace} dari ${bgDef.name}. Ayahmu seorang ${fatherDesc}. Bakat bawaan: ${talentDef.name} (${traitDef.name}).`;

  return {
    id: `char_${generation}_${Math.floor(rng() * 1_000_000)}`,
    generation,
    firstName,
    familyName,
    gender,
    birthYear,
    birthPlace,
    age: 0,
    alive: true,
    causeOfDeath: null,

    background,
    talent,
    physicalTrait,
    dreamMatra,

    stats: {
      health: baseHealth,
      fitness: baseFitness,
      discipline: baseDiscipline,
      intellect: baseIntellect,
      mental: baseMental,
    },
    reputation: background === 'ELIT' ? 60 : background === 'PRAJURIT' ? 58 : 50,
    cashIdr: startingCash,
    investmentsIdr: 0,
    assets: [],

    educationLevel: 'Belum Sekolah',
    schoolTrack: 'NEGERI',
    schoolGradeAvg: 66,
    skckClean: true,
    violationsCount: 0,
    hasDrivingLicense: false,
    activeClub: null,

    matra: null,
    korps: null,
    appointment: 'Warga Sipil',
    track: 'SIPIL',
    rankOrder: -1,
    peakRankOrder: -1,
    yearsInCurrentRank: 0,
    totalYearsServed: 0,
    samaptaScore: 0,
    samaptaBreakdown: { ...EMPTY_SAMAPTA_BREAKDOWN },
    meritPoints: 0,
    missionsCompleted: 0,
    medals: [],
    certifications: [],
    achievements: generation >= 2 ? ['ach_dinasti'] : [],
    activeDeployment: null,
    yearlyTrainingCount: 0,
    yearlyActionsUsed: 0,
    yearlyFamilyChatIds: [],
    serviceInfractions: 0,
    enlistmentAttemptedThisYear: false,
    promotionAttemptedThisYear: false,
    injuryRecoveryYears: 0,

    family,
    logs: [makeLog(0, birthYear, 'kehidupan', introLog, undefined, rng)],
    pendingEvent: null,
    recentEventIds: [],
    inheritedFromName: options.inheritedFromName ?? null,
  };
}

export function validateParentDemographics(
  rawOccupation: string,
  fatherAge: number,
  rng: () => number = Math.random
): { occupation: string; statusTag?: string } {
  const isRetiredMilitary = /purnawirawan|purn\./i.test(rawOccupation);
  if (isRetiredMilitary && fatherAge < 53) {
    const tag = pickRandom(EARLY_RETIREMENT_REASONS, rng);
    return {
      occupation: rawOccupation,
      statusTag: tag,
    };
  }
  return { occupation: rawOccupation };
}

export function syncAchievements(state: CharacterState): CharacterState {
  const earned = new Set(state.achievements ?? []);
  if (state.activeClub) earned.add('ach_paskibra');
  if (state.hasDrivingLicense) earned.add('ach_sim');
  if (state.rankOrder >= 0) earned.add('ach_tni');
  if (state.samaptaScore >= 90) earned.add('ach_samapta_90');
  if (state.certifications.length >= 2) earned.add('ach_brevet_2');
  if (state.missionsCompleted >= 1 || state.medals.some((m) => m.includes('Santi Dharma') || m.includes('Dharma Nusa'))) {
    earned.add('ach_un_peacekeeper');
  }
  if (state.peakRankOrder >= 15) earned.add('ach_perwira_menengah');
  if (state.peakRankOrder >= 18) earned.add('ach_pati');
  const assetTotal = (state.assets ?? []).reduce((a, b) => a + b.valueIdr, 0);
  if (state.cashIdr + state.investmentsIdr + assetTotal >= 500_000_000) earned.add('ach_jutawan');
  if (state.generation >= 2) earned.add('ach_dinasti');
  const nextArr = Array.from(earned);
  if (nextArr.length === (state.achievements?.length ?? 0)) return state;
  return { ...state, achievements: nextArr };
}

export function getFullName(state: CharacterState): string {
  return `${state.firstName} ${state.familyName}`;
}

export function getRetirementAge(rankOrder: number): number {
  // Perwira Tinggi retires at 60, others at 58
  return rankOrder >= 18 ? 60 : 58;
}

export interface PromotionCheckResult {
  eligible: boolean;
  nextRank: RankDef | null;
  reasons: string[];
  isTierBridge: boolean;
  bridgeName: string | null;
}

export function checkPromotionEligibility(
  state: CharacterState
): PromotionCheckResult {
  if (state.track === 'SIPIL' || state.track === 'PENSIUN' || !state.matra) {
    return {
      eligible: false,
      nextRank: null,
      reasons: ['Harus berstatus prajurit aktif TNI.'],
      isTierBridge: false,
      bridgeName: null,
    };
  }

  if (state.rankOrder >= TNI_RANKS.length - 1) {
    return {
      eligible: false,
      nextRank: null,
      reasons: ['Sudah mencapai pangkat tertinggi (Bintang 4).'],
      isTierBridge: false,
      bridgeName: null,
    };
  }

  const currentRank = getRankDef(state.rankOrder);
  const nextRank = getRankDef(state.rankOrder + 1);
  const reasons: string[] = [];

  if (state.promotionAttemptedThisYear) {
    reasons.push('Sidang kepangkatan hanya diselenggarakan 1 kali per tahun.');
  }
  if (state.serviceInfractions > 0) {
    reasons.push(`Terdapat ${state.serviceInfractions} pelanggaran dinas aktif (Selesaikan pembinaan di tab Aksi).`);
  }
  if (state.yearsInCurrentRank < currentRank.minYearsInRank) {
    reasons.push(
      `Masa dinas di pangkat ini minimal ${currentRank.minYearsInRank} tahun (baru ${state.yearsInCurrentRank} thn).`
    );
  }
  if (state.stats.fitness < nextRank.reqFitness) {
    reasons.push(`Fisik minimal ${nextRank.reqFitness} (saat ini ${state.stats.fitness}).`);
  }
  if (state.stats.discipline < nextRank.reqDiscipline) {
    reasons.push(`Disiplin minimal ${nextRank.reqDiscipline} (saat ini ${state.stats.discipline}).`);
  }
  if (state.stats.intellect < nextRank.reqIntellect) {
    reasons.push(`Kecerdasan minimal ${nextRank.reqIntellect} (saat ini ${state.stats.intellect}).`);
  }
  if (state.samaptaScore < nextRank.reqSamapta) {
    reasons.push(`Skor Samapta Terpadu minimal ${nextRank.reqSamapta} (saat ini ${state.samaptaScore}).`);
  }
  if (state.meritPoints < nextRank.reqMerit) {
    reasons.push(`Poin Jasa/Prestasi minimal ${nextRank.reqMerit} (saat ini ${state.meritPoints}).`);
  }

  // Mandatory Military Education Gates
  if (nextRank.order === 6 && !state.certifications.includes('Para Dasar') && state.meritPoints < 180) {
    reasons.push('Alih golongan Bintara wajib memiliki Brevet Para Dasar atau Jasa 180+.');
  }
  if (nextRank.order === 12 && !state.certifications.includes('Bahasa Asing & Diplomasi')) {
    reasons.push('Alih golongan Perwira wajib lulus Kursus Bahasa Inggris & Diplomasi Militer.');
  }
  if (nextRank.order === 15 && !state.certifications.includes('Sesko TNI')) {
    reasons.push('Kenaikan ke Mayor WAJIB lulus Dikreg Seskoad / Seskoal / Seskoau.');
  }
  if (nextRank.order === 18) {
    if (!state.certifications.includes('Lemhannas RI')) {
      reasons.push('Kenaikan ke Perwira Tinggi WAJIB lulus Pendidikan Strategis Lemhannas RI.');
    }
    if (!state.certifications.includes('S2 Pertahanan Unhan')) {
      reasons.push('Kenaikan ke Perwira Tinggi WAJIB lulus Magister Strategi Pertahanan (S2 Unhan).');
    }
    if (state.medals.length < 2) {
      reasons.push(`Minimal memiliki 2 Satya Lencana kehormatan (saat ini ${state.medals.length}).`);
    }
    if (state.reputation < 75) {
      reasons.push(`Reputasi dinas minimal 75 (saat ini ${state.reputation}).`);
    }
  }

  const isTierBridge = currentRank.tier !== nextRank.tier;
  let bridgeName: string | null = null;
  if (isTierBridge) {
    if (nextRank.tier === 'BINTARA') bridgeName = 'Dikreg Secaba (Alih Golongan Bintara)';
    if (nextRank.tier === 'PERWIRA_PERTAMA') bridgeName = 'Dikreg Secapa (Alih Golongan Perwira)';
    if (nextRank.tier === 'PERWIRA_MENENGAH') bridgeName = 'Dikreg Seskoad / Seskoal / Seskoau';
    if (nextRank.tier === 'PERWIRA_TINGGI') bridgeName = 'Lemhannas & Sidang Wanjakti';
  }

  return {
    eligible: reasons.length === 0,
    nextRank,
    reasons,
    isTierBridge,
    bridgeName,
  };
}

export function promoteRank(
  state: CharacterState,
  rng: () => number = Math.random
): { state: CharacterState; promoted: boolean; message: string } {
  const check = checkPromotionEligibility(state);
  if (!check.eligible || !check.nextRank) {
    return {
      state,
      promoted: false,
      message: check.reasons[0] ?? 'Belum memenuhi syarat kenaikan pangkat.',
    };
  }

  const next = check.nextRank;

  // Competitive Wanjakti / Selection Board for Pamen & Pati (order >= 15)
  if (next.order >= 15) {
    const meritSurplus = Math.max(0, state.meritPoints - next.reqMerit);
    const baseProb = next.order >= 18 ? 0.56 : 0.72;
    const bonusProb = Math.min(0.32, meritSurplus * 0.002 + (state.medals.length * 0.04) + (state.reputation - 50) * 0.003);
    const passOdds = Math.min(0.95, Math.max(0.45, baseProb + bonusProb));
    if (rng() >= passOdds) {
      const failMsg = `Sidang Dewan Kepangkatan (${next.order >= 18 ? 'Wanjakti' : 'Pamen'}) menunda usulanmu tahun ini karena ketatnya kuota formasi jabatan.`;
      return {
        promoted: false,
        message: failMsg,
        state: {
          ...state,
          promotionAttemptedThisYear: true,
          stats: applyDeltaToStats(state.stats, { mental: -4 }),
          logs: [
            makeLog(state.age, state.birthYear + state.age, 'karier', failMsg, 'Kuota Terbatas', rng),
            ...state.logs,
          ],
        },
      };
    }
  }

  let newTrack: CareerTrack = state.track;
  if (next.tier === 'BINTARA') newTrack = 'BINTARA';
  if (
    next.tier === 'PERWIRA_PERTAMA' ||
    next.tier === 'PERWIRA_MENENGAH' ||
    next.tier === 'PERWIRA_TINGGI'
  ) {
    newTrack = 'PERWIRA';
  }

  const rankName = getRankDisplayName(next.order, state.matra);
  const nextAppointment = getDefaultAppointment(next.order, state.matra);
  const totalMonthly = next.monthlySalaryIdr + next.benefit.positionAllowanceIdr;
  const logMsg = check.bridgeName
    ? `Lulus ${check.bridgeName}! Resmi dilantik naik pangkat menjadi ${rankName} dengan jabatan ${nextAppointment}.`
    : `Surat Keputusan Panglima terbit: Naik pangkat menjadi ${rankName} (${nextAppointment})!`;

  const updatedState = syncAchievements({
    ...state,
    rankOrder: next.order,
    peakRankOrder: Math.max(state.peakRankOrder, next.order),
    appointment: nextAppointment,
    track: newTrack,
    yearsInCurrentRank: 0,
    promotionAttemptedThisYear: true,
    meritPoints: state.meritPoints + 12,
    reputation: clampStat(state.reputation + 5),
    stats: applyDeltaToStats(state.stats, { mental: 8, discipline: 2 }),
    logs: [
      makeLog(
        state.age,
        state.birthYear + state.age,
        'karier',
        logMsg,
        `Pangkat: ${rankName} · Penghasilan ${formatIdr(totalMonthly)}/bln`,
        rng
      ),
      ...state.logs,
    ],
  });

  return {
    promoted: true,
    message: logMsg,
    state: updatedState,
  };
}

export interface EnlistResult {
  state: CharacterState;
  accepted: boolean;
  message: string;
}

export interface SelectionCheckStage1 {
  passed: boolean;
  reasons: string[];
  rikkesScore: number;
}

export function evaluateSelectionStage1(
  state: CharacterState,
  path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA'
): SelectionCheckStage1 {
  const spec = ENLISTMENT_SPECS.find((s) => s.id === path) ?? ENLISTMENT_SPECS[0];
  const reasons: string[] = [];

  if (state.enlistmentAttemptedThisYear) {
    reasons.push('Sudah menggunakan kuota pendaftaran TNI tahun ini (coba lagi tahun depan).');
  }
  if (state.age < spec.minAge || state.age > spec.maxAge) {
    reasons.push(`Usia jalur ${spec.schoolName} harus ${spec.minAge}–${spec.maxAge} tahun.`);
  }
  if (spec.requiresCleanSkck && !state.skckClean) {
    reasons.push('Catatan SKCK tidak bersih (ada pelanggaran hukum).');
  }
  if (state.schoolGradeAvg < spec.minSchoolGrade) {
    reasons.push(`Nilai Rapor Sekolah minimal ${spec.minSchoolGrade} (saat ini ${state.schoolGradeAvg}).`);
  }
  const trainedDrills = getTrainedDrillCount(state.samaptaBreakdown);
  if (trainedDrills < spec.minTrainedDrills) {
    reasons.push(`Wajib mengikuti minimal ${spec.minTrainedDrills} cabang latihan fisik berbeda (baru ${trainedDrills}/5).`);
  }
  if (state.cashIdr < spec.feeIdr) {
    reasons.push(`Biaya administrasi berkas & seleksi butuh ${formatIdr(spec.feeIdr)}.`);
  }
  if (state.stats.health < spec.minHealth) {
    reasons.push(`Kesehatan minimal ${spec.minHealth} (saat ini ${state.stats.health}).`);
  }
  if (state.stats.fitness < spec.minFitness) {
    reasons.push(`Fisik minimal ${spec.minFitness} (saat ini ${state.stats.fitness}).`);
  }
  if (state.stats.discipline < spec.minDiscipline) {
    reasons.push(`Disiplin minimal ${spec.minDiscipline} (saat ini ${state.stats.discipline}).`);
  }
  if (state.stats.intellect < spec.minIntellect) {
    reasons.push(`Kecerdasan minimal ${spec.minIntellect} (saat ini ${state.stats.intellect}).`);
  }

  const traitBonus = state.physicalTrait === 'POSTUR_PRIMA' ? 4 : state.physicalTrait === 'MATA_ELANG' ? 3 : 2;
  const rikkesScore = clampStat(
    state.stats.health * 0.55 + state.stats.fitness * 0.4 + traitBonus
  );

  return {
    passed: reasons.length === 0,
    reasons,
    rikkesScore,
  };
}

export function getPsikotesQuestionsForPath(
  path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA'
): PsikotesQuestion[] {
  const spec = ENLISTMENT_SPECS.find((s) => s.id === path) ?? ENLISTMENT_SPECS[0];
  const primary = PSIKOTES_BANK.filter((q) => q.difficulty === spec.psikotesDifficulty);
  const fallback = PSIKOTES_BANK.filter((q) => q.difficulty !== spec.psikotesDifficulty);
  return [...primary, ...fallback].slice(0, spec.psikotesCount);
}

export function evaluatePantukhir(
  state: CharacterState,
  path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
  psikotesCorrect: number,
  psikotesTotal: number
): { passed: boolean; compositeScore: number; passingScore: number; breakdown: string } {
  const spec = ENLISTMENT_SPECS.find((s) => s.id === path) ?? ENLISTMENT_SPECS[0];
  const psikotesPct = psikotesTotal > 0 ? (psikotesCorrect / psikotesTotal) * 100 : 0;
  const schoolSpec = SCHOOL_TRACK_CATALOG.find((s) => s.id === state.schoolTrack);
  const talentBonus =
    (state.talent === 'TAKTIS' && path === 'PERWIRA' ? 4 : 0) +
    (state.background === 'PRAJURIT' ? 2 : 0) +
    (state.dreamMatra !== 'BEBAS' ? 1 : 0) +
    (schoolSpec?.pantukhirBonus ?? 0);

  const compositeScore = Math.round(
    psikotesPct * 0.35 +
      state.samaptaScore * 0.35 +
      state.stats.discipline * 0.2 +
      state.stats.health * 0.1 +
      talentBonus
  );

  const samaptaOk = state.samaptaScore >= spec.minSamapta;
  const drillsOk = getTrainedDrillCount(state.samaptaBreakdown) >= spec.minTrainedDrills;
  const passed = samaptaOk && drillsOk && compositeScore >= spec.passingCompositeScore;

  return {
    passed,
    compositeScore,
    passingScore: spec.passingCompositeScore,
    breakdown: `Psikotes ${Math.round(psikotesPct)} · Samapta ${state.samaptaScore}/${spec.minSamapta} · Nilai Akhir ${compositeScore}/${spec.passingCompositeScore}`,
  };
}

export function recordFailedEnlistmentAttempt(
  state: CharacterState,
  path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
  reasonText: string,
  rng: () => number = Math.random
): CharacterState {
  const spec = ENLISTMENT_SPECS.find((s) => s.id === path) ?? ENLISTMENT_SPECS[0];
  const adminCost = Math.min(state.cashIdr, Math.round(spec.feeIdr * 0.5));
  const msg = `Gugur Seleksi ${spec.schoolName}: ${reasonText}. Kuota pendaftaran tahun ini habis, coba lagi tahun depan.`;
  return {
    ...state,
    cashIdr: state.cashIdr - adminCost,
    enlistmentAttemptedThisYear: true,
    stats: applyDeltaToStats(state.stats, { mental: -5 }),
    logs: [
      makeLog(state.age, state.birthYear + state.age, 'karier', msg, 'Gugur Seleksi', rng),
      ...state.logs,
    ],
  };
}

export function enlistTni(
  state: CharacterState,
  matra: Matra,
  path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
  rng: () => number = Math.random,
  korpsId?: string
): EnlistResult {
  if (!state.alive) {
    return { state, accepted: false, message: 'Karakter sudah wafat.' };
  }
  if (state.track !== 'SIPIL') {
    return { state, accepted: false, message: 'Kamu sudah terdaftar dalam dinas TNI.' };
  }

  const stage1 = evaluateSelectionStage1(state, path);
  const spec = ENLISTMENT_SPECS.find((s) => s.id === path) ?? ENLISTMENT_SPECS[0];

  const failures = [...stage1.reasons];
  if (state.samaptaScore < spec.minSamapta) {
    failures.push(`Skor Samapta Terpadu minimal ${spec.minSamapta} (saat ini ${state.samaptaScore})`);
  }

  if (failures.length > 0) {
    const failedState = recordFailedEnlistmentAttempt(state, path, failures[0], rng);
    return {
      accepted: false,
      message: `Gagal Seleksi ${spec.schoolName}: ${failures.join(', ')}.`,
      state: failedState,
    };
  }

  // Tight national quota check for Akademi TNI if intellect is borderline
  if (path === 'PERWIRA' && state.stats.intellect < 86 && rng() < 0.15) {
    const quotaMsg = 'Nilai cukup, namun tersisih peringkat kuota nasional Akademi TNI tahun ini.';
    return {
      accepted: false,
      message: quotaMsg,
      state: recordFailedEnlistmentAttempt(state, path, quotaMsg, rng),
    };
  }

  const startOrder = path === 'TAMTAMA' ? 0 : path === 'BINTARA' ? 6 : 12;
  const startRank = getRankDisplayName(startOrder, matra);
  const startAppointment = getDefaultAppointment(startOrder, matra);
  const defaultKorps = KORPS_BY_MATRA[matra][0].id;
  const chosenKorps = korpsId ?? defaultKorps;
  const matraName = getMatraFullName(matra);

  const gradAge = state.age + spec.trainingYears;
  const gradYear = state.birthYear + gradAge;
  const agedFamily = state.family.map((m) =>
    m.alive ? { ...m, age: m.age + spec.trainingYears } : m
  );

  const msg = `Lulus ${spec.schoolName} (${spec.trainingYears} thn pendidikan)! Resmi dilantik pada usia ${gradAge} thn sebagai prajurit ${matraName} (${chosenKorps}) berpangkat ${startRank} dengan jabatan ${startAppointment}.`;

  const nextState = syncAchievements({
    ...state,
    age: gradAge,
    cashIdr: Math.max(0, state.cashIdr - spec.feeIdr),
    family: agedFamily,
    matra,
    korps: chosenKorps,
    appointment: startAppointment,
    track: path,
    rankOrder: startOrder,
    peakRankOrder: Math.max(state.peakRankOrder, startOrder),
    educationLevel: path === 'PERWIRA' ? 'Akmil / Dikmil' : state.educationLevel,
    yearsInCurrentRank: 0,
    yearlyActionsUsed: 0,
    yearlyTrainingCount: 0,
    enlistmentAttemptedThisYear: false,
    reputation: clampStat(state.reputation + 8),
    stats: applyDeltaToStats(state.stats, { discipline: 6, mental: 6, fitness: 4 }),
    logs: [
      makeLog(
        gradAge,
        gradYear,
        'karier',
        msg,
        `${matraName} · ${startRank}`,
        rng
      ),
      ...state.logs,
    ],
  });

  return {
    accepted: true,
    message: msg,
    state: nextState,
  };
}

export function applyTrainingResult(
  state: CharacterState,
  result: TrainingResult,
  rng: () => number = Math.random
): CharacterState {
  if (!state.alive) return state;

  // Age-gating: Balita (0-5) terkunci total; Usia 6-17 hanya latihan fisik dasar (pushup, lari, renang)
  if (state.age < 6) {
    return state;
  }
  const combatDrills: TrainingType[] = ['halang_rintang', 'menembak', 'senjata'];
  if (state.age < 18 && combatDrills.includes(result.type)) {
    return state;
  }

  // Overtraining injury risk beyond 3 intensive sessions/year
  if (state.yearlyTrainingCount >= 3) {
    const injuryMsg = `Overtraining! Memaksakan ${state.yearlyTrainingCount + 1}x latihan berat dalam setahun menyebabkan cedera otot (Kesehatan -10, Mental -5).`;
    return {
      ...state,
      yearlyTrainingCount: state.yearlyTrainingCount + 1,
      yearlyActionsUsed: Math.min(MAX_YEARLY_ACTIONS, state.yearlyActionsUsed + ACTION_QUOTA_COSTS.training_intense),
      stats: applyDeltaToStats(state.stats, { health: -10, mental: -5 }),
      logs: [
        makeLog(
          state.age,
          state.birthYear + state.age,
          'latihan',
          injuryMsg,
          'Cedera Latihan',
          rng
        ),
        ...state.logs,
      ],
    };
  }

  // Weighted quota: Latihan Fisik Intensif memakan 2 kuota
  if (state.yearlyActionsUsed + ACTION_QUOTA_COSTS.training_intense > MAX_YEARLY_ACTIONS) {
    return state;
  }

  const talentBoost = state.talent === 'ATLETIS' ? 1.2 : 1;
  const fitnessGain = Math.round(
    (result.grade === 'A' ? 4 : result.grade === 'B' ? 3 : result.grade === 'C' ? 1 : 0) * talentBoost
  );
  const disciplineGain =
    result.grade === 'A' ? 3 : result.grade === 'B' ? 2 : result.grade === 'C' ? 1 : 0;
  const mentalGain = result.grade === 'A' ? 2 : result.grade === 'B' ? 1 : 0;
  const meritGain =
    state.track !== 'SIPIL' && state.track !== 'PENSIUN' && result.grade === 'A' ? 3 : 0;

  const prevBreakdown = state.samaptaBreakdown ?? { ...EMPTY_SAMAPTA_BREAKDOWN };
  const prevDrillScore = prevBreakdown[result.type] ?? 0;
  const updatedDrillScore =
    prevDrillScore === 0
      ? result.score
      : Math.max(
          prevDrillScore,
          Math.round(prevDrillScore * 0.25 + result.score * 0.75)
        );
  const nextBreakdown: Record<TrainingType, number> = {
    ...prevBreakdown,
    [result.type]: clampStat(updatedDrillScore),
  };
  const nextSamapta = computeCompositeSamapta(nextBreakdown, state.age);

  const labelMap: Record<TrainingResult['type'], string> = {
    pushup: state.age < 18 ? 'Push-Up Dasar' : 'Push-Up & Sit-Up Samapta',
    lari: state.age < 18 ? 'Lari Pagi Stamina' : 'Lari 12 Menit (Tes Cooper)',
    renang: 'Renang Dasar Militer',
    halang_rintang: 'Halang Rintang Tempur',
    menembak: 'Latihan Menembak Presisi',
    senjata: 'Bongkar Pasang Senjata SS2',
  };

  const capNote = state.age < 17 && nextSamapta >= 55 ? ' (Batas Maks Pelajar <17 Thn: 55)' : '';
  const summary = `Nilai ${result.grade} (${result.score}/100) · Samapta Terpadu ${nextSamapta}/100${capNote}`;
  const text = `Menyelesaikan ${labelMap[result.type]}: ${result.detailText}`;

  return syncAchievements({
    ...state,
    samaptaBreakdown: nextBreakdown,
    samaptaScore: nextSamapta,
    meritPoints: state.meritPoints + meritGain,
    yearlyTrainingCount: state.yearlyTrainingCount + 1,
    yearlyActionsUsed: state.yearlyActionsUsed + ACTION_QUOTA_COSTS.training_intense,
    stats: applyDeltaToStats(state.stats, {
      fitness: fitnessGain,
      discipline: disciplineGain,
      mental: mentalGain,
    }),
    logs: [
      makeLog(
        state.age,
        state.birthYear + state.age,
        'latihan',
        text,
        summary,
        rng
      ),
      ...state.logs,
    ],
  });
}

export function applyEventChoice(
  state: CharacterState,
  choiceId: string,
  rng: () => number = Math.random
): CharacterState {
  if (!state.pendingEvent || !state.alive) return state;

  const choice =
    state.pendingEvent.choices.find((c) => c.id === choiceId) ??
    state.pendingEvent.choices[0];
  const event = state.pendingEvent;

  let newStats = applyDeltaToStats(state.stats, choice.delta);
  let newCash = state.cashIdr + (choice.delta.cashIdr ?? 0);
  let newMerit = Math.max(0, state.meritPoints + (choice.delta.meritPoints ?? 0));
  let newMedals = [...state.medals];
  if (choice.addMedal && !newMedals.includes(choice.addMedal)) {
    newMedals.push(choice.addMedal);
  }

  let alive: boolean = state.alive;
  let causeOfDeath = state.causeOfDeath;
  if (choice.riskDeathChance && rng() < choice.riskDeathChance) {
    alive = false;
    causeOfDeath = choice.deathReason ?? 'Gugur dalam tugas negara.';
    newStats = { ...newStats, health: 0 };
  } else if (newStats.health <= 0) {
    alive = false;
    causeOfDeath = 'Meninggal dunia akibat kondisi kesehatan kritis.';
  }

  const logEntry = makeLog(
    state.age,
    state.birthYear + state.age,
    event.category,
    `${event.title}: ${choice.outcomeText}${choice.addMedal ? ` Dianugerahi ${choice.addMedal}.` : ''}`,
    undefined,
    rng
  );

  let skckClean = state.skckClean;
  let violationsCount = state.violationsCount;
  if (choice.tarnishSkck) {
    skckClean = false;
    violationsCount += 1;
  }

  let serviceInfractions = state.serviceInfractions;
  if (choice.tarnishMilitaryRecord) {
    serviceInfractions += 1;
  }

  const nextSchoolGrade = clampStat(state.schoolGradeAvg + (choice.schoolGradeDelta ?? 0));
  const nextReputation = clampStat(state.reputation + (choice.reputationDelta ?? 0));

  return {
    ...state,
    alive,
    causeOfDeath,
    stats: newStats,
    cashIdr: newCash,
    meritPoints: newMerit,
    skckClean,
    violationsCount,
    serviceInfractions,
    schoolGradeAvg: nextSchoolGrade,
    reputation: nextReputation,
    missionsCompleted:
      event.category === 'operasi' ? state.missionsCompleted + 1 : state.missionsCompleted,
    medals: newMedals,
    pendingEvent: null,
    logs: [logEntry, ...state.logs],
  };
}

function pickRandomEventForAge(
  state: CharacterState,
  rng: () => number
): LifeEvent | null {
  const isTni = state.track !== 'SIPIL' && state.track !== 'PENSIUN';
  const recent = state.recentEventIds ?? [];
  const eligibleAll = LIFE_EVENTS.filter((ev) => {
    if (state.age < ev.minAge || state.age > ev.maxAge) return false;
    if (ev.requiresTni && !isTni) return false;
    if (ev.requiresCivilian && isTni) return false;
    if (ev.minRankOrder !== undefined && state.rankOrder < ev.minRankOrder) return false;
    return true;
  });

  if (eligibleAll.length === 0) return null;
  const freshPool = eligibleAll.filter((ev) => !recent.includes(ev.id));
  const pool = freshPool.length > 0 ? freshPool : eligibleAll.filter((ev) => ev.id !== recent[0]);
  return pickRandom(pool.length > 0 ? pool : eligibleAll, rng);
}

function buildAnnualNarrativeLog(
  state: CharacterState,
  nextAge: number,
  nextYear: number,
  rng: () => number
): LogEntry {
  if (nextAge <= 5) {
    const toddlerByAge: Record<number, { text: string; summary: string }> = {
      1: {
        text: 'Belajar merangkak lincah dan mulai mengucapkan kata pertamanya di pelukan keluarga.',
        summary: 'Milestone Balita · Usia 1',
      },
      2: {
        text: 'Berlari kecil keliling halaman rumah sambil menirukan langkah tegap tentara.',
        summary: 'Tumbuh Kembang · Usia 2',
      },
      3: {
        text: 'Mulai berani bergaul dengan teman sebaya di lingkungan sekitar dan menggemari lagu kebangsaan.',
        summary: 'Sosialisasi Awal · Usia 3',
      },
      5: {
        text: 'Menyelesaikan tahun terakhir TK dengan penuh semangat, bersiap memasuki Sekolah Dasar tahun depan.',
        summary: 'Siap Masuk SD · Usia 5',
      },
    };
    const hit = toddlerByAge[nextAge] ?? {
      text: 'Tumbuh sehat di bawah asuhan hangat orang tua dan mulai mengenal kedisiplinan dasar di rumah.',
      summary: 'Fase Balita',
    };
    return makeLog(nextAge, nextYear, 'kehidupan', hit.text, hit.summary, rng);
  }

  if (nextAge <= 17 && state.track === 'SIPIL') {
    const schoolSpec =
      SCHOOL_TRACK_CATALOG.find((s) => s.id === state.schoolTrack) ?? SCHOOL_TRACK_CATALOG[0];
    const pool = [
      {
        text: `Mengikuti kegiatan belajar dan upacara rutin di ${schoolSpec.shortLabel} (Rata-rata Rapor: ${state.schoolGradeAvg}).`,
        summary: `Rapor ${state.schoolGradeAvg}/100`,
      },
      {
        text: `Menjaga ritme kebugaran dasar dan memperdalam wawasan kebangsaan bersama teman sekolah.`,
        summary: schoolSpec.shortLabel,
      },
      {
        text: `Melatih ketertiban waktu belajar serta membantu orang tua di rumah sepulang sekolah.`,
        summary: `Fase Pelajar`,
      },
    ];
    const chosen = pickRandom(pool, rng);
    return makeLog(nextAge, nextYear, 'pendidikan', chosen.text, chosen.summary, rng);
  }

  if (state.track !== 'SIPIL' && state.track !== 'PENSIUN') {
    const rankName = getRankDisplayName(state.rankOrder, state.matra);
    const pool = [
      {
        text: `Menjalani tugas dinas harian sebagai ${rankName} (${state.appointment}) dengan kesiapsiagaan penuh di kesatuan.`,
        summary: `${rankName}`,
      },
      {
        text: `Mengikuti apel kesiapsiagaan markas, pembinaan jasmani satuan, serta evaluasi kondite tahunan prajurit.`,
        summary: `Dinas ${state.totalYearsServed + 1} Thn`,
      },
      {
        text: `Menjaga kekompakan regu dan kehormatan korps ${state.korps ?? 'TNI'} sepanjang tahun penugasan.`,
        summary: state.korps ?? 'TNI Aktif',
      },
    ];
    const chosen = pickRandom(pool, rng);
    return makeLog(nextAge, nextYear, 'karier', chosen.text, chosen.summary, rng);
  }

  if (state.track === 'PENSIUN') {
    const chosen = pickRandom(
      [
        {
          text: 'Menikmati masa purnawirawan dengan berolahraga ringan pagi hari dan membimbing generasi penerus keluarga.',
          summary: 'Masa Purna Bakti',
        },
        {
          text: 'Menghabiskan waktu tenang di rumah bersama keluarga sambil mengikuti perkembangan pertahanan tanah air.',
          summary: 'Kehidupan Purnawirawan',
        },
      ],
      rng
    );
    return makeLog(nextAge, nextYear, 'kehidupan', chosen.text, chosen.summary, rng);
  }

  const adultCiv = pickRandom(
    [
      {
        text: 'Bekerja mandiri sebagai warga sipil sambil terus mempersiapkan syarat fisik dan berkas jika ingin mendaftar TNI.',
        summary: 'Warga Sipil',
      },
      {
        text: 'Menjaga kesehatan, mengasah wawasan, dan mengelola tabungan pribadi sepanjang tahun.',
        summary: 'Kehidupan Sipil',
      },
    ],
    rng
  );
  return makeLog(nextAge, nextYear, 'kehidupan', adultCiv.text, adultCiv.summary, rng);
}

export function advanceYear(
  state: CharacterState,
  rng: () => number = Math.random
): CharacterState {
  if (!state.alive || state.pendingEvent) return state;

  const nextAge = state.age + 1;
  const nextYear = state.birthYear + nextAge;
  const newLogs = [...state.logs];
  const bgDef = FAMILY_BACKGROUNDS.find((b) => b.id === state.background) ?? FAMILY_BACKGROUNDS[1];

  // 1. Education progression & school track effects
  let educationLevel = state.educationLevel;
  let schoolTrack = state.schoolTrack ?? 'NEGERI';
  let cashIdr = state.cashIdr;
  let investmentsIdr = Math.round(state.investmentsIdr * 1.06); // 6% annual return

  if (nextAge === 4) {
    educationLevel = 'TK';
    newLogs.unshift(makeLog(nextAge, nextYear, 'pendidikan', 'Memulai pendidikan Taman Kanak-Kanak (TK) dan belajar baris-berbaris sederhana.', 'Masuk TK', rng));
  } else if (nextAge === 6) {
    educationLevel = 'SD';
    const pocket = bgDef.pocketMoneySdIdr;
    cashIdr += pocket;
    newLogs.unshift(
      makeLog(
        nextAge,
        nextYear,
        'pendidikan',
        `Masuk Sekolah Dasar (SD)! Latihan fisik dasar kini terbuka dan mulai menerima uang saku tahunan (${formatIdr(pocket)}/thn).`,
        `+${formatIdr(pocket)} Uang Saku`,
        rng
      )
    );
  } else if (nextAge === 12) {
    educationLevel = 'SMP';
    const pocket = bgDef.pocketMoneySmpIdr;
    cashIdr += pocket;
    newLogs.unshift(
      makeLog(
        nextAge,
        nextYear,
        'pendidikan',
        `Lulus SD dan melanjutkan ke SMP! Uang saku naik menjadi ${formatIdr(pocket)}/thn dan jalur sekolah unggulan bisa dipilih di tab Aksi.`,
        `+${formatIdr(pocket)} Uang Saku`,
        rng
      )
    );
  } else if (nextAge === 15) {
    educationLevel = 'SMA';
    const schoolSpec = SCHOOL_TRACK_CATALOG.find((s) => s.id === schoolTrack) ?? SCHOOL_TRACK_CATALOG[0];
    newLogs.unshift(
      makeLog(
        nextAge,
        nextYear,
        'pendidikan',
        `Memasuki jenjang menengah atas di ${schoolSpec.name}. Rapor & pilihan sekolah kini menentukan kesiapan seleksi TNI.`,
        schoolSpec.shortLabel,
        rng
      )
    );
  } else if (nextAge === 18 && state.track === 'SIPIL') {
    newLogs.unshift(
      makeLog(
        nextAge,
        nextYear,
        'pendidikan',
        'Lulus SMA/SMK! Pintu seleksi TNI (Tamtama, Bintara, maupun Akademi TNI) & Latihan Tempur Penuh kini terbuka di tab Karier & Latihan.',
        'Usia 18 · Siap Mengabdi',
        rng
      )
    );
  }

  // Annual school pocket money (ages 7..17, age 6 and 12 already handled above)
  if (state.track === 'SIPIL' && nextAge >= 7 && nextAge <= 17 && nextAge !== 12) {
    const annualPocket = nextAge <= 11 ? bgDef.pocketMoneySdIdr : bgDef.pocketMoneySmpIdr;
    cashIdr += annualPocket;
  }

  // School track tuition / internship grant (ages 12..17)
  let schoolFitnessDelta = 0;
  let schoolDisciplineDelta = 0;
  let schoolIntellectDelta = 0;
  let schoolMentalDelta = 0;

  if (state.track === 'SIPIL' && nextAge >= 12 && nextAge <= 17) {
    const activeSchool = SCHOOL_TRACK_CATALOG.find((s) => s.id === schoolTrack) ?? SCHOOL_TRACK_CATALOG[0];
    const scholarship =
      schoolTrack === 'TARUNA_NUSANTARA' &&
      (state.background === 'PRAJURIT' || state.schoolGradeAvg >= 84);
    const tuition = scholarship ? 0 : activeSchool.annualTuitionIdr;
    if (tuition > 0 && cashIdr >= tuition) {
      cashIdr -= tuition;
    } else if (tuition > 0 && cashIdr < tuition && nextAge >= 15) {
      // Fallback to Negeri if unable to afford private semi-military tuition
      schoolTrack = 'NEGERI';
      newLogs.unshift(
        makeLog(
          nextAge,
          nextYear,
          'pendidikan',
          `Biaya SPP ${activeSchool.shortLabel} (${formatIdr(tuition)}) belum mencukupi, melanjutkan pendidikan di Sekolah Negeri.`,
          'Pindah ke Negeri',
          rng
        )
      );
    }

    if (schoolTrack === 'SMK' && nextAge >= 15) {
      cashIdr += activeSchool.annualGrantIdr;
    }

    const appliedSchool = SCHOOL_TRACK_CATALOG.find((s) => s.id === schoolTrack) ?? SCHOOL_TRACK_CATALOG[0];
    schoolFitnessDelta += appliedSchool.annualDelta.fitness ?? 0;
    schoolDisciplineDelta += appliedSchool.annualDelta.discipline ?? 0;
    schoolIntellectDelta += appliedSchool.annualDelta.intellect ?? 0;
    schoolMentalDelta += appliedSchool.annualDelta.mental ?? 0;
  }

  // 2. Career, salary, retirement
  let track = state.track;
  let yearsInCurrentRank = state.yearsInCurrentRank;
  let totalYearsServed = state.totalYearsServed;

  if (track !== 'SIPIL' && track !== 'PENSIUN') {
    yearsInCurrentRank += 1;
    totalYearsServed += 1;
    const rankDef = getRankDef(state.rankOrder);
    const annualIncome = (rankDef.monthlySalaryIdr + rankDef.benefit.positionAllowanceIdr) * 12;
    const dependents = state.family.filter((f) => f.alive && (f.relation === 'Anak' || f.relation === 'Pasangan')).length;
    const housingDiscount = rankDef.order >= 6 ? 4_000_000 : 0;
    const livingCost = Math.max(8_000_000, 18_000_000 + dependents * 7_500_000 - housingDiscount);
    const netSavings = annualIncome - livingCost;
    cashIdr += netSavings;

    const retireAge = getRetirementAge(state.rankOrder);
    if (nextAge >= retireAge) {
      track = 'PENSIUN';
      const rankTitle = getRankDisplayName(state.rankOrder, state.matra);
      newLogs.unshift(
        makeLog(
          nextAge,
          nextYear,
          'karier',
          `Memasuki masa Purna Tugas (Pensiun) dengan pangkat terakhir ${rankTitle} (Purn.) setelah ${totalYearsServed} tahun mengabdi kepada negara.`,
          'Purnawirawan TNI',
          rng
        )
      );
    }
  } else if (track === 'PENSIUN') {
    const rankDef = getRankDef(state.rankOrder);
    const pensionAnnual = Math.round(rankDef.monthlySalaryIdr * 0.7 * 12);
    cashIdr += pensionAnnual - 15_000_000;
  } else if (nextAge >= 18) {
    // Civilian modest job income if not enlisted yet
    cashIdr += 3_500_000;
  }

  // Active deployment multi-year tracking & completion
  let activeDeployment: ActiveDeployment | null = state.activeDeployment;
  let meritPoints = state.meritPoints;
  let missionsCompleted = state.missionsCompleted;
  let medals = [...state.medals];
  let reputation = state.reputation;

  if (activeDeployment && track !== 'SIPIL' && track !== 'PENSIUN') {
    cashIdr += activeDeployment.annualBonusIdr;
    const rem = activeDeployment.yearsRemaining - 1;
    if (rem <= 0) {
      meritPoints += activeDeployment.meritReward;
      missionsCompleted += 1;
      reputation = clampStat(reputation + 8);
      if (!medals.includes(activeDeployment.medalReward)) {
        medals.push(activeDeployment.medalReward);
      }
      newLogs.unshift(
        makeLog(
          nextAge,
          nextYear,
          'operasi',
          `Menuntaskan penugasan ${activeDeployment.name} dengan gemilang! Meraih ${activeDeployment.medalReward} (+${activeDeployment.meritReward} Jasa).`,
          activeDeployment.medalReward,
          rng
        )
      );
      activeDeployment = null;
    } else {
      activeDeployment = { ...activeDeployment, yearsRemaining: rem };
      newLogs.unshift(
        makeLog(
          nextAge,
          nextYear,
          'operasi',
          `Sedang bertugas di ${activeDeployment.name} (sisa ${rem} thn). Menerima tunjangan operasi ${formatIdr(activeDeployment.annualBonusIdr)}.`,
          undefined,
          rng
        )
      );
    }
  }

  // Asset passive income, maintenance & appreciation (BitLife style)
  let updatedAssets = state.assets;
  if (state.assets.length > 0) {
    let netAssetCash = 0;
    updatedAssets = state.assets.map((a) => {
      netAssetCash += a.annualIncomeIdr - a.annualCostIdr;
      const appRate = a.category === 'properti' || a.category === 'usaha' ? 1.05 : 0.92;
      return { ...a, valueIdr: Math.round(a.valueIdr * appRate) };
    });
    cashIdr += netAssetCash;
  }

  // 3. Family aging & natural parent passing
  const updatedFamily: FamilyMember[] = state.family.map((member) => {
    if (!member.alive) return member;
    const mAge = member.age + 1;
    let mAlive = true;
    if ((member.relation === 'Ayah' || member.relation === 'Ibu') && mAge >= 74) {
      const deathProb = mAge >= 86 ? 0.35 : 0.12;
      if (rng() < deathProb) {
        mAlive = false;
        newLogs.unshift(
          makeLog(
            nextAge,
            nextYear,
            'keluarga',
            `${member.relation} tercinta (${member.name}) berpulang ke Rahmatullah di usia ${mAge} tahun.`,
            undefined,
            rng
          )
        );
      }
    }
    return { ...member, age: mAge, alive: mAlive };
  });

  // 4. Natural stat aging curve + school track + school club passive gains
  let healthDelta = 0;
  let fitnessDelta = schoolFitnessDelta;
  let disciplineDelta = schoolDisciplineDelta;
  let mentalDelta = schoolMentalDelta;
  let intellectDelta = (nextAge <= 12 ? 1 : 0) + schoolIntellectDelta;

  if (nextAge <= 18 && state.activeClub) {
    const club = CLUB_CATALOG.find((c) => c.id === state.activeClub);
    if (club) {
      healthDelta += club.annualDelta.health ?? 0;
      fitnessDelta += club.annualDelta.fitness ?? 0;
      disciplineDelta += club.annualDelta.discipline ?? 0;
      intellectDelta += club.annualDelta.intellect ?? 0;
      mentalDelta += club.annualDelta.mental ?? 0;
    }
  }

  if (nextAge > 45) {
    healthDelta += nextAge > 68 ? -4 : -2;
    fitnessDelta += nextAge > 60 ? -3 : -1;
  } else if (nextAge <= 15) {
    fitnessDelta += 1;
  }

  // School grade decays slightly if not studying during school years
  const schoolGradeAvg =
    nextAge >= 7 && nextAge <= 18 && state.yearlyActionsUsed === 0
      ? clampStat(state.schoolGradeAvg - 1, 35, 100)
      : state.schoolGradeAvg;

  // Multi-drill Samapta breakdown decays annually so soldiers must stay active
  const drillDecay = nextAge > 40 ? 6 : 4;
  const prevBreakdown = state.samaptaBreakdown ?? { ...EMPTY_SAMAPTA_BREAKDOWN };
  const decayedBreakdown: Record<TrainingType, number> = {
    pushup: Math.max(0, (prevBreakdown.pushup ?? 0) - drillDecay),
    lari: Math.max(0, (prevBreakdown.lari ?? 0) - drillDecay),
    renang: Math.max(0, (prevBreakdown.renang ?? 0) - drillDecay),
    halang_rintang: Math.max(0, (prevBreakdown.halang_rintang ?? 0) - drillDecay),
    menembak: Math.max(0, (prevBreakdown.menembak ?? 0) - drillDecay),
    senjata: Math.max(0, (prevBreakdown.senjata ?? 0) - drillDecay),
  };
  const decayedSamapta = computeCompositeSamapta(decayedBreakdown, nextAge);

  const updatedStats = applyDeltaToStats(state.stats, {
    health: healthDelta,
    fitness: fitnessDelta,
    discipline: disciplineDelta,
    intellect: intellectDelta,
    mental: mentalDelta,
  });

  // 5. Mortality check
  let alive: boolean = true;
  let causeOfDeath: string | null = null;
  if (updatedStats.health <= 0) {
    alive = false;
    causeOfDeath = 'Meninggal dunia karena kondisi kesehatan menurun.';
  } else if (nextAge >= 72) {
    const oldAgeRisk =
      nextAge >= 92 ? 0.55 : nextAge >= 85 ? 0.28 : nextAge >= 78 ? 0.12 : 0.04;
    const adjustedRisk = Math.max(0.01, oldAgeRisk - (updatedStats.health - 50) * 0.001);
    if (rng() < adjustedRisk) {
      alive = false;
      causeOfDeath = `Wafat dengan tenang karena usia senja di umur ${nextAge} tahun.`;
    }
  }

  if (!alive) {
    newLogs.unshift(
      makeLog(
        nextAge,
        nextYear,
        'kehidupan',
        `${getFullName(state)} wafat pada usia ${nextAge} tahun. ${causeOfDeath}`,
        undefined,
        rng
      )
    );
  }

  // 6. Trigger random/interactive annual life event across all ages (1+)
  let pendingEvent: LifeEvent | null = null;
  let recentEventIds = state.recentEventIds ?? [];
  if (alive && rng() < 0.85) {
    pendingEvent = pickRandomEventForAge(
      { ...state, age: nextAge, track, recentEventIds },
      rng
    );
    if (pendingEvent) {
      recentEventIds = [pendingEvent.id, ...recentEventIds].slice(0, 4);
    }
  }

  // Guarantee at least 1 narrative chronicle entry every +1 year if alive and no log added yet for nextAge
  if (alive && !newLogs.some((l) => l.age === nextAge)) {
    newLogs.unshift(
      buildAnnualNarrativeLog(
        {
          ...state,
          age: nextAge,
          track,
          schoolTrack,
          schoolGradeAvg,
          totalYearsServed,
        },
        nextAge,
        nextYear,
        rng
      )
    );
  }

  return syncAchievements({
    ...state,
    age: nextAge,
    alive,
    causeOfDeath,
    stats: updatedStats,
    reputation,
    cashIdr,
    investmentsIdr,
    assets: updatedAssets,
    educationLevel,
    schoolTrack,
    schoolGradeAvg,
    track,
    yearsInCurrentRank,
    totalYearsServed,
    samaptaBreakdown: decayedBreakdown,
    samaptaScore: decayedSamapta,
    meritPoints,
    missionsCompleted,
    medals,
    activeDeployment,
    yearlyTrainingCount: 0,
    yearlyActionsUsed: 0,
    yearlyFamilyChatIds: [],
    enlistmentAttemptedThisYear: false,
    promotionAttemptedThisYear: false,
    injuryRecoveryYears: Math.max(0, state.injuryRecoveryYears - 1),
    family: updatedFamily,
    logs: newLogs.slice(0, 120),
    pendingEvent,
    recentEventIds,
  });
}

export type LifeActionId =
  | 'study'
  | 'workout'
  | 'medical'
  | 'find_partner'
  | 'marry'
  | 'have_child'
  | 'invest'
  | 'special_mission'
  | 'part_time_work'
  | 'charity'
  | 'vacation'
  | 'pensiun_activity';

export function performLifeAction(
  state: CharacterState,
  actionId: LifeActionId,
  rng: () => number = Math.random
): { state: CharacterState; message: string; ok: boolean } {
  if (!state.alive) return { state, message: 'Karakter sudah wafat.', ok: false };
  const year = state.birthYear + state.age;
  const maxYearlyActions = MAX_YEARLY_ACTIONS;

  if (actionId === 'study') {
    const costQuota = ACTION_QUOTA_COSTS.study;
    if (state.age < 5) {
      return { state, message: 'Usia minimal 5 tahun untuk belajar mandiri.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: 'Batas kuota tahun ini tercapai. Lanjutkan +1 Tahun.', ok: false };
    }
    const gain = 2 + Math.floor(rng() * 3);
    const gradeGain = state.age <= 18 ? 4 : 0;
    const nextGrade = clampStat(state.schoolGradeAvg + gradeGain);
    const msg =
      state.age <= 18
        ? `Belajar taktik, matematika & pengetahuan umum (Kecerdasan +${gain}, Rapor +${gradeGain} -> ${nextGrade}).`
        : `Belajar taktik, doktrin militer, dan kepemimpinan (Kecerdasan +${gain}).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        schoolGradeAvg: nextGrade,
        stats: applyDeltaToStats(state.stats, { intellect: gain, discipline: 1 }),
        logs: [makeLog(state.age, year, 'pendidikan', msg, `Kecerdasan +${gain}`, rng), ...state.logs],
      },
    };
  }

  if (actionId === 'workout') {
    const costQuota = ACTION_QUOTA_COSTS.workout;
    if (state.age < 6) {
      return { state, message: 'Olahraga mandiri baru dibuka mulai usia 6 tahun (SD).', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: 'Batas kuota tahun ini tercapai. Lanjutkan +1 Tahun.', ok: false };
    }
    const gain = 2 + Math.floor(rng() * 2);
    const msg = `Jogging pagi dan kalistenik ringan (Fisik +${gain}, Kesehatan +1). Latihan Samapta intensif ada di tab Latihan.`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        stats: applyDeltaToStats(state.stats, { fitness: gain, health: 1 }),
        logs: [makeLog(state.age, year, 'latihan', msg, `Fisik +${gain}`, rng), ...state.logs],
      },
    };
  }

  if (actionId === 'medical') {
    const costQuota = ACTION_QUOTA_COSTS.medical;
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Butuh ${costQuota} kuota tahun ini untuk pemeriksaan RSPAD.`, ok: false };
    }
    const rankDef = getRankDef(state.rankOrder);
    const coverage = rankDef.benefit.medicalCoveragePct / 100;
    const cost = Math.round(1_500_000 * (1 - coverage));
    if (state.cashIdr < cost) {
      return { state, message: `Dana tidak cukup (butuh ${formatIdr(cost)}).`, ok: false };
    }
    const heal = 14 + Math.floor(rng() * 8);
    const msg =
      cost === 0
        ? `Menjalani pemeriksaan medis lengkap di RSPAD GRATIS (fasilitas prajurit · Kesehatan +${heal}).`
        : `Menjalani pemeriksaan medis lengkap dan pemulihan di RSPAD (Biaya ${formatIdr(cost)} · Kesehatan +${heal}).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr - cost,
        stats: applyDeltaToStats(state.stats, { health: heal, mental: 4 }),
        logs: [makeLog(state.age, year, 'kehidupan', msg, `Kesehatan +${heal}`, rng), ...state.logs],
      },
    };
  }

  if (actionId === 'invest') {
    const costQuota = ACTION_QUOTA_COSTS.invest;
    if (state.age < 15) {
      return { state, message: 'Simpanan berjangka dibuka mulai usia 15 tahun.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Butuh ${costQuota} kuota tahun ini untuk transaksi koperasi.`, ok: false };
    }
    const amount = 10_000_000;
    if (state.cashIdr < amount) {
      return { state, message: `Saldo tunai minimal ${formatIdr(amount)} untuk deposito koperasi.`, ok: false };
    }
    const msg = `Menempatkan ${formatIdr(amount)} pada simpanan berjangka koperasi prajurit (+6%/tahun).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr - amount,
        investmentsIdr: state.investmentsIdr + amount,
        logs: [makeLog(state.age, year, 'kehidupan', msg, undefined, rng), ...state.logs],
      },
    };
  }

  if (actionId === 'find_partner') {
    if (state.age < 19) {
      return { state, message: 'Usia minimal 19 tahun untuk menjalin hubungan serius.', ok: false };
    }
    const existing = state.family.find((f) => f.relation === 'Pasangan' && f.alive);
    if (existing) {
      return { state, message: `Kamu sudah memiliki pasangan (${existing.name}).`, ok: false };
    }
    const partnerGender: Gender = state.gender === 'L' ? 'P' : 'L';
    const pName =
      partnerGender === 'P'
        ? `${pickRandom(INDONESIAN_FIRST_NAMES_F, rng)} ${pickRandom(INDONESIAN_FAMILY_NAMES, rng)}`
        : `${pickRandom(INDONESIAN_FIRST_NAMES_M, rng)} ${pickRandom(INDONESIAN_FAMILY_NAMES, rng)}`;
    const partner: FamilyMember = {
      id: `pasangan_${Date.now()}_${Math.floor(rng() * 1000)}`,
      name: pName,
      relation: 'Pasangan',
      age: Math.max(19, state.age - 2 + Math.floor(rng() * 4)),
      gender: partnerGender,
      alive: true,
      occupation: pickRandom(['Perawat', 'Guru', 'Pegawai Bank', 'Bidan', 'Wirausaha'], rng),
      closeness: 78,
      inheritedFitnessBonus: 0,
      inheritedIntellectBonus: 0,
      inheritedDisciplineBonus: 0,
      trait: 'Setia',
    };
    const msg = `Berkenalan dan menjalin hubungan serius dengan ${pName} (${partner.occupation}).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        family: [...state.family, partner],
        stats: applyDeltaToStats(state.stats, { mental: 8 }),
        logs: [makeLog(state.age, year, 'keluarga', msg, 'Mental +8', rng), ...state.logs],
      },
    };
  }

  if (actionId === 'marry') {
    const partner = state.family.find((f) => f.relation === 'Pasangan' && f.alive);
    if (!partner) {
      return { state, message: 'Cari pasangan terlebih dahulu sebelum menikah.', ok: false };
    }
    if (partner.trait.includes('Menikah')) {
      return { state, message: 'Kamu sudah menikah.', ok: false };
    }
    const cost = 5_000_000;
    if (state.cashIdr < cost) {
      return { state, message: `Biaya resepsi sederhana membutuhkan ${formatIdr(cost)}.`, ok: false };
    }
    const updatedFamily = state.family.map((f) =>
      f.id === partner.id ? { ...f, closeness: 95, trait: 'Pasangan Menikah' } : f
    );
    const msg = `Melangsungkan pernikahan Pedang Pora / sederhana bersama ${partner.name}!`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        cashIdr: state.cashIdr - cost,
        family: updatedFamily,
        stats: applyDeltaToStats(state.stats, { mental: 12 }),
        logs: [makeLog(state.age, year, 'keluarga', msg, 'Mental +12', rng), ...state.logs],
      },
    };
  }

  if (actionId === 'have_child') {
    const partner = state.family.find((f) => f.relation === 'Pasangan' && f.alive);
    if (!partner) {
      return { state, message: 'Memerlukan pasangan untuk memiliki keturunan.', ok: false };
    }
    const childrenCount = state.family.filter((f) => f.relation === 'Anak').length;
    if (childrenCount >= 4) {
      return { state, message: 'Maksimal 4 anak dalam satu keluarga dinasti.', ok: false };
    }
    const childGender: Gender = rng() < 0.65 ? 'L' : 'P';
    const childFirst =
      childGender === 'L'
        ? pickRandom(INDONESIAN_FIRST_NAMES_M, rng)
        : pickRandom(INDONESIAN_FIRST_NAMES_F, rng);
    const trait = pickRandom(CHILD_TRAITS, rng);

    const child: FamilyMember = {
      id: `anak_${childrenCount + 1}_${Math.floor(rng() * 100_000)}`,
      name: `${childFirst} ${state.familyName}`,
      relation: 'Anak',
      age: 0,
      gender: childGender,
      alive: true,
      occupation: 'Bayi',
      closeness: 95,
      inheritedFitnessBonus: Math.round(state.stats.fitness * 0.12),
      inheritedIntellectBonus: Math.round(state.stats.intellect * 0.12),
      inheritedDisciplineBonus: Math.round(state.stats.discipline * 0.14),
      trait,
    };

    const msg = `Kelahiran buah hati: ${child.name} lahir dengan selamat (Bakat: ${trait}).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        family: [...state.family, child],
        stats: applyDeltaToStats(state.stats, { mental: 10 }),
        logs: [makeLog(state.age, year, 'keluarga', msg, 'Keturunan Baru', rng), ...state.logs],
      },
    };
  }

  if (actionId === 'special_mission') {
    const costQuota = ACTION_QUOTA_COSTS.special_mission;
    if (state.track === 'SIPIL' || state.track === 'PENSIUN') {
      return { state, message: 'Hanya prajurit TNI aktif yang dapat mengajukan misi operasi.', ok: false };
    }
    if (state.stats.health < 55 || state.stats.mental < 35) {
      return {
        state,
        message: 'Kondisi kesehatan (<55) atau mental (<35) belum layak diberangkatkan ke operasi lapangan!',
        ok: false,
      };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Operasi lapangan butuh ${costQuota} kuota tahun ini. Lanjutkan +1 Tahun.`, ok: false };
    }
    const successScore =
      state.stats.fitness * 0.35 +
      state.stats.discipline * 0.3 +
      state.stats.intellect * 0.2 +
      state.samaptaScore * 0.15;
    const odds = successScore >= 78 ? 0.84 : successScore >= 64 ? 0.66 : 0.44;
    const isSuccess = rng() < odds;

    if (isSuccess) {
      const bonusCash = 6_500_000 + Math.max(0, state.rankOrder) * 900_000;
      const meritGain = 14;
      const msg = `Misi Operasi Teritorial & Keamanan berhasil tuntas! Tunjangan ${formatIdr(bonusCash)} (+${meritGain} Jasa, Kesehatan -8).`;
      const newMedals = [...state.medals];
      if (state.missionsCompleted + 1 >= 5 && !newMedals.includes('Satya Lencana Wira Karya')) {
        newMedals.push('Satya Lencana Wira Karya');
      }
      return {
        ok: true,
        message: msg,
        state: syncAchievements({
          ...state,
          yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
          cashIdr: state.cashIdr + bonusCash,
          meritPoints: state.meritPoints + meritGain,
          missionsCompleted: state.missionsCompleted + 1,
          reputation: clampStat(state.reputation + 3),
          medals: newMedals,
          stats: applyDeltaToStats(state.stats, { discipline: 2, fitness: 1, health: -8, mental: -5 }),
          logs: [makeLog(state.age, year, 'operasi', msg, `Prestasi +${meritGain}`, rng), ...state.logs],
        }),
      };
    } else {
      const msg = `Misi operasi menghadapi penyergapan dan cuaca ekstrem! Pasukan mundur taktis dengan cedera lapangan.`;
      return {
        ok: true,
        message: msg,
        state: {
          ...state,
          yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
          meritPoints: Math.max(0, state.meritPoints - 4),
          stats: applyDeltaToStats(state.stats, { health: -16, mental: -10, fitness: -3 }),
          logs: [makeLog(state.age, year, 'operasi', msg, 'Cedera Medan (-16 Kesehatan)', rng), ...state.logs],
        },
      };
    }
  }

  if (actionId === 'part_time_work') {
    const costQuota = ACTION_QUOTA_COSTS.part_time_work; // 3 kuota
    if (state.age < 14 || state.track !== 'SIPIL') {
      return { state, message: 'Kerja paruh waktu khusus warga sipil usia 14+ tahun.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Kerja paruh waktu butuh ${costQuota} kuota energi tahun ini. Lanjutkan +1 Tahun.`, ok: false };
    }
    const pay = 3_200_000 + Math.floor(rng() * 1_800_000);
    const msg = `Bekerja paruh waktu membantu logistik & toko lokal (Upah ${formatIdr(pay)} · Disiplin +2 · -${costQuota} Kuota).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr + pay,
        stats: applyDeltaToStats(state.stats, { discipline: 2, mental: -1 }),
        logs: [makeLog(state.age, year, 'kehidupan', msg, `+${formatIdr(pay)}`, rng), ...state.logs],
      },
    };
  }

  if (actionId === 'charity') {
    const costQuota = ACTION_QUOTA_COSTS.charity;
    if (state.age < 15) {
      return { state, message: 'Minimal usia 15 tahun untuk ikut aksi bakti sosial & donor darah.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: 'Batas kuota tahun ini tercapai.', ok: false };
    }
    const cost = 500_000;
    if (state.cashIdr < cost) {
      return { state, message: `Butuh dana donasi minimal ${formatIdr(cost)}.`, ok: false };
    }
    const meritBonus = state.track !== 'SIPIL' && state.track !== 'PENSIUN' ? 6 : 0;
    const msg = 'Berpartisipasi dalam donor darah & bakti sosial warga (Reputasi +7, Mental +6).';
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr - cost,
        reputation: clampStat(state.reputation + 7),
        meritPoints: state.meritPoints + meritBonus,
        stats: applyDeltaToStats(state.stats, { mental: 6, discipline: 1 }),
        logs: [makeLog(state.age, year, 'kehidupan', msg, 'Reputasi +7', rng), ...state.logs],
      },
    };
  }

  if (actionId === 'vacation') {
    const costQuota = ACTION_QUOTA_COSTS.vacation;
    if (state.age < 18) {
      return { state, message: 'Usia minimal 18 tahun untuk merencanakan liburan keluarga.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Liburan keluarga membutuhkan ${costQuota} kuota tahun ini.`, ok: false };
    }
    const cost = 6_000_000;
    if (state.cashIdr < cost) {
      return { state, message: `Biaya liburan keluarga membutuhkan ${formatIdr(cost)}.`, ok: false };
    }
    const updatedFamily = state.family.map((m) =>
      m.alive ? { ...m, closeness: clampStat(m.closeness + 10) } : m
    );
    const msg = 'Menikmati liburan keluarga ke wisata pegunungan & pantai! Mental +15, seluruh keluarga +10 Kedekatan.';
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr - cost,
        family: updatedFamily,
        stats: applyDeltaToStats(state.stats, { mental: 15, health: 5 }),
        logs: [makeLog(state.age, year, 'keluarga', msg, 'Mental +15', rng), ...state.logs],
      },
    };
  }

  if (actionId === 'pensiun_activity') {
    const costQuota = ACTION_QUOTA_COSTS.pensiun_activity;
    if (state.track !== 'PENSIUN') {
      return { state, message: 'Kegiatan ini khusus untuk Purnawirawan TNI.', ok: false };
    }
    if (state.yearlyActionsUsed + costQuota > maxYearlyActions) {
      return { state, message: `Seminar pertahanan membutuhkan ${costQuota} kuota tahun ini.`, ok: false };
    }
    const fee = 12_000_000 + Math.max(0, state.peakRankOrder) * 1_000_000;
    const msg = `Menjadi pembicara seminar pertahanan & pembina Resimen Mahasiswa (Honor ${formatIdr(fee)} · Reputasi +5).`;
    return {
      ok: true,
      message: msg,
      state: {
        ...state,
        yearlyActionsUsed: state.yearlyActionsUsed + costQuota,
        cashIdr: state.cashIdr + fee,
        reputation: clampStat(state.reputation + 5),
        stats: applyDeltaToStats(state.stats, { mental: 8, intellect: 2 }),
        logs: [makeLog(state.age, year, 'karier', msg, `+${formatIdr(fee)}`, rng), ...state.logs],
      },
    };
  }

  return { state, message: 'Aksi tidak dikenal.', ok: false };
}

export function buildAncestorRecord(state: CharacterState): AncestorRecord {
  const assetTotal = state.assets.reduce((acc, a) => acc + a.valueIdr, 0);
  return {
    generation: state.generation,
    fullName: getFullName(state),
    matra: state.matra,
    peakRankName: getRankDisplayName(state.peakRankOrder, state.matra),
    peakRankOrder: state.peakRankOrder,
    peakAppointment: state.appointment,
    ageAtDeath: state.age,
    yearsServed: state.totalYearsServed,
    medals: [...state.medals],
    finalCashIdr: state.cashIdr + state.investmentsIdr + assetTotal,
    causeOfDeath: state.causeOfDeath ?? 'Purna bakti sepanjang hayat.',
  };
}

export function takeMilitaryCourse(
  state: CharacterState,
  courseId: string,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  const course = COURSES_CATALOG.find((c) => c.id === courseId);
  if (!course) return { state, ok: false, message: 'Kursus tidak ditemukan.' };
  if (state.track === 'SIPIL' || state.track === 'PENSIUN') {
    return { state, ok: false, message: 'Hanya prajurit aktif TNI yang dapat mengikuti diklat spesialisasi.' };
  }
  if (state.certifications.includes(course.id)) {
    return { state, ok: false, message: `Kamu sudah memiliki sertifikasi ${course.name}.` };
  }
  if (state.rankOrder < course.minRankOrder) {
    return { state, ok: false, message: `Pangkat belum memenuhi syarat minimal kursus ini.` };
  }
  if (state.cashIdr < course.costIdr) {
    return { state, ok: false, message: `Biaya administrasi butuh ${formatIdr(course.costIdr)}.` };
  }
  const msg = `Lulus ${course.name}! Kecerdasan +${course.intellectGain}, Disiplin +${course.disciplineGain}, Jasa +${course.meritGain}.`;
  return {
    ok: true,
    message: msg,
    state: syncAchievements({
      ...state,
      cashIdr: state.cashIdr - course.costIdr,
      educationLevel: course.id === 'S2 Pertahanan Unhan' ? 'S2 Pertahanan' : state.educationLevel,
      meritPoints: state.meritPoints + course.meritGain,
      certifications: [...state.certifications, course.id],
      stats: applyDeltaToStats(state.stats, {
        intellect: course.intellectGain,
        discipline: course.disciplineGain,
      }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'pendidikan', msg, `Brevet: ${course.id}`, rng), ...state.logs],
    }),
  };
}

export function changeKorps(
  state: CharacterState,
  korpsId: string,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (!state.matra || state.track === 'SIPIL' || state.track === 'PENSIUN') {
    return { state, ok: false, message: 'Harus berdinas aktif di salah satu matra TNI.' };
  }
  const msg = `Mutasi satuan resmi disetujui: Kini bertugas di Korps ${korpsId} (${getMatraFullName(state.matra)}).`;
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      korps: korpsId,
      logs: [makeLog(state.age, state.birthYear + state.age, 'karier', msg, undefined, rng), ...state.logs],
    },
  };
}

export function buyAsset(
  state: CharacterState,
  catalogId: string,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  const item = ASSET_CATALOG.find((a) => a.catalogId === catalogId);
  if (!item) return { state, ok: false, message: 'Aset tidak ditemukan.' };
  if (state.age < 18) return { state, ok: false, message: 'Usia minimal 18 tahun untuk transaksi aset.' };
  if (state.cashIdr < item.priceIdr) {
    return { state, ok: false, message: `Dana tidak cukup (butuh ${formatIdr(item.priceIdr)}).` };
  }
  const asset: AssetItem = {
    id: `ast_${Date.now()}_${Math.floor(rng() * 10000)}`,
    catalogId: item.catalogId,
    name: item.name,
    category: item.category,
    valueIdr: item.priceIdr,
    annualIncomeIdr: item.annualIncomeIdr,
    annualCostIdr: item.annualCostIdr,
    acquiredAge: state.age,
  };
  const msg = `Membeli aset ${item.name} seharga ${formatIdr(item.priceIdr)}.`;
  return {
    ok: true,
    message: msg,
    state: syncAchievements({
      ...state,
      cashIdr: state.cashIdr - item.priceIdr,
      assets: [...state.assets, asset],
      stats: applyDeltaToStats(state.stats, { mental: 4 }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'aset', msg, undefined, rng), ...state.logs],
    }),
  };
}

export function sellAsset(
  state: CharacterState,
  assetId: string,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  const asset = state.assets.find((a) => a.id === assetId);
  if (!asset) return { state, ok: false, message: 'Aset tidak ditemukan.' };
  const msg = `Menjual ${asset.name} dan menerima hasil penjualan ${formatIdr(asset.valueIdr)}.`;
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      cashIdr: state.cashIdr + asset.valueIdr,
      assets: state.assets.filter((a) => a.id !== assetId),
      logs: [makeLog(state.age, state.birthYear + state.age, 'aset', msg, undefined, rng), ...state.logs],
    },
  };
}

export function clearSkckRecord(
  state: CharacterState,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.skckClean) return { state, ok: false, message: 'SKCK kamu sudah bersih.' };
  const cost = 3_000_000;
  if (state.cashIdr < cost) {
    return { state, ok: false, message: `Mengikuti program pembinaan & pemulihan catatan butuh biaya administrasi ${formatIdr(cost)}.` };
  }
  const msg = 'Menyelesaikan program pengabdian masyarakat & rehabilitasi catatan SKCK. Catatan hukum kembali bersih!';
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      cashIdr: state.cashIdr - cost,
      skckClean: true,
      stats: applyDeltaToStats(state.stats, { discipline: 8 }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'kehidupan', msg, 'SKCK Bersih', rng), ...state.logs],
    },
  };
}

export function rehabilitateMilitaryRecord(
  state: CharacterState,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.serviceInfractions <= 0) {
    return { state, ok: false, message: 'Tidak ada catatan pelanggaran dinas aktif.' };
  }
  const cost = 2_000_000;
  if (state.cashIdr < cost) {
    return { state, ok: false, message: `Biaya administrasi pembinaan kesatuan membutuhkan ${formatIdr(cost)}.` };
  }
  const msg = 'Menuntaskan pembinaan disiplin kesatriaan & tugas berat kesatuan. 1 catatan pelanggaran dinas dihapus!';
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      cashIdr: state.cashIdr - cost,
      serviceInfractions: Math.max(0, state.serviceInfractions - 1),
      stats: applyDeltaToStats(state.stats, { discipline: 5, mental: -2 }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'karier', msg, 'Disiplin Pulih', rng), ...state.logs],
    },
  };
}

export type FamilyInteractionType =
  | 'chat'
  | 'gift'
  | 'quality_time'
  | 'mentor'
  | 'hero_story'
  | 'play_soldier'
  | 'count_study';

export function interactWithFamilyMember(
  state: CharacterState,
  memberId: string,
  interaction: FamilyInteractionType,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  const member = state.family.find((f) => f.id === memberId && f.alive);
  if (!member) return { state, ok: false, message: 'Anggota keluarga tidak ditemukan.' };

  const isFreeChatType =
    interaction === 'chat' ||
    interaction === 'hero_story' ||
    interaction === 'play_soldier' ||
    interaction === 'count_study';

  const chattedIds = state.yearlyFamilyChatIds ?? [];
  if (isFreeChatType && chattedIds.includes(memberId)) {
    return {
      state,
      ok: false,
      message: `Sudah berinteraksi akrab dengan ${member.name} tahun ini (maks. 1x/tahun per orang).`,
    };
  }

  if (
    (interaction === 'hero_story' || interaction === 'play_soldier' || interaction === 'count_study') &&
    state.age > 5
  ) {
    return { state, ok: false, message: 'Interaksi ini khusus untuk fase Balita (usia 0–5 tahun).' };
  }

  if ((interaction === 'gift' || interaction === 'quality_time') && state.age < 6) {
    return { state, ok: false, message: 'Aksi finansial belum tersedia di usia Balita (0–5 tahun).' };
  }

  let cost = 0;
  let quotaCost = 0;
  let closenessGain = 6;
  let mentalGain = 3;
  let fitnessGain = 0;
  let intellectGain = 0;
  let disciplineGain = 0;
  let childFitnessBonus = 0;
  let childDisciplineBonus = 0;
  let msg = '';

  if (interaction === 'chat') {
    quotaCost = ACTION_QUOTA_COSTS.family_chat; // 0 kuota
    msg = `Berbincang hangat dengan ${member.name} (${member.relation}). Hubungan semakin erat (0 Kuota · 1x/Thn).`;
  } else if (interaction === 'hero_story') {
    quotaCost = ACTION_QUOTA_COSTS.family_chat;
    closenessGain = 8;
    mentalGain = 4;
    intellectGain = 2;
    disciplineGain = 1;
    msg = `${member.name} membacakan kisah kepahlawanan Jenderal Soedirman sebelum tidur (+2 Cerdas, +1 Disiplin).`;
  } else if (interaction === 'play_soldier') {
    quotaCost = ACTION_QUOTA_COSTS.family_chat;
    closenessGain = 8;
    mentalGain = 4;
    fitnessGain = 2;
    disciplineGain = 1;
    msg = `Bermain perang-perangan & baris ceria bersama ${member.name} (+2 Fisik, +1 Disiplin).`;
  } else if (interaction === 'count_study') {
    quotaCost = ACTION_QUOTA_COSTS.family_chat;
    closenessGain = 7;
    mentalGain = 2;
    intellectGain = 3;
    msg = `Belajar berhitung & mengenal huruf bersama ${member.name} (+3 Kecerdasan).`;
  } else if (interaction === 'gift') {
    quotaCost = ACTION_QUOTA_COSTS.family_gift;
    if (state.yearlyActionsUsed + quotaCost > MAX_YEARLY_ACTIONS) {
      return { state, ok: false, message: `Butuh ${quotaCost} kuota tahun ini untuk memberi hadiah.` };
    }
    cost = 1_000_000;
    if (state.cashIdr < cost) {
      return { state, ok: false, message: `Biaya hadiah membutuhkan ${formatIdr(cost)}.` };
    }
    closenessGain = 14;
    mentalGain = 6;
    msg = `Memberikan hadiah dan tanda kasih kepada ${member.name}.`;
  } else if (interaction === 'quality_time') {
    quotaCost = ACTION_QUOTA_COSTS.family_quality_time;
    if (state.yearlyActionsUsed + quotaCost > MAX_YEARLY_ACTIONS) {
      return { state, ok: false, message: `Butuh ${quotaCost} kuota tahun ini untuk rekreasi keluarga.` };
    }
    cost = 500_000;
    if (state.cashIdr < cost) {
      return { state, ok: false, message: `Biaya makan bersama / rekreasi butuh ${formatIdr(cost)}.` };
    }
    closenessGain = 12;
    mentalGain = 8;
    msg = `Menghabiskan akhir pekan berkualitas bersama ${member.name}.`;
  } else if (interaction === 'mentor') {
    quotaCost = ACTION_QUOTA_COSTS.family_mentor;
    if (state.yearlyActionsUsed + quotaCost > MAX_YEARLY_ACTIONS) {
      return { state, ok: false, message: `Butuh ${quotaCost} kuota tahun ini untuk membina anak.` };
    }
    if (member.relation !== 'Anak') {
      return { state, ok: false, message: 'Pembinaan khusus hanya untuk anak penerus.' };
    }
    closenessGain = 8;
    childFitnessBonus = 2;
    childDisciplineBonus = 3;
    msg = `Melatih disiplin, lari pagi, dan wawasan kebangsaan kepada ${member.name} (+Bakat Warisan)!`;
  }

  const updatedFamily = state.family.map((f) =>
    f.id === memberId
      ? {
          ...f,
          closeness: clampStat(f.closeness + closenessGain),
          inheritedFitnessBonus: f.inheritedFitnessBonus + childFitnessBonus,
          inheritedDisciplineBonus: f.inheritedDisciplineBonus + childDisciplineBonus,
        }
      : f
  );

  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      cashIdr: state.cashIdr - cost,
      yearlyActionsUsed: state.yearlyActionsUsed + quotaCost,
      yearlyFamilyChatIds: isFreeChatType ? [...chattedIds, memberId] : chattedIds,
      family: updatedFamily,
      stats: applyDeltaToStats(state.stats, {
        mental: mentalGain,
        fitness: fitnessGain,
        intellect: intellectGain,
        discipline: disciplineGain,
      }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'keluarga', msg, undefined, rng), ...state.logs],
    },
  };
}

export function selectSchoolTrack(
  state: CharacterState,
  track: SchoolTrack,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.track !== 'SIPIL' || state.age < 6 || state.age > 17) {
    return { state, ok: false, message: 'Pemilihan sekolah khusus pelajar sipil usia 6–17 tahun.' };
  }
  const spec = SCHOOL_TRACK_CATALOG.find((s) => s.id === track);
  if (!spec) return { state, ok: false, message: 'Jalur sekolah tidak ditemukan.' };
  if (state.schoolTrack === track) {
    return { state, ok: false, message: `Sudah terdaftar pada jalur ${spec.name}.` };
  }
  const msg = `Memilih jalur pendidikan: ${spec.name}. ${spec.desc}`;
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      schoolTrack: track,
      logs: [makeLog(state.age, state.birthYear + state.age, 'pendidikan', msg, spec.shortLabel, rng), ...state.logs],
    },
  };
}

export function joinClub(
  state: CharacterState,
  clubId: ClubId,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.age > 18 || state.track !== 'SIPIL') {
    return { state, ok: false, message: 'Ekstrakurikuler sekolah khusus untuk pelajar usia hingga 18 tahun.' };
  }
  const club = CLUB_CATALOG.find((c) => c.id === clubId);
  if (!club) return { state, ok: false, message: 'Klub tidak ditemukan.' };
  if (state.age < club.minAge) {
    return { state, ok: false, message: `Usia minimal ${club.minAge} tahun untuk bergabung di ${club.name}.` };
  }
  if (state.activeClub === clubId) {
    return { state, ok: false, message: `Kamu sudah aktif di ${club.name}.` };
  }
  const msg = `Resmi bergabung ke ${club.name}! Akan memberikan pengembangan karakter otomatis setiap tahun sekolah.`;
  return {
    ok: true,
    message: msg,
    state: syncAchievements({
      ...state,
      activeClub: clubId,
      stats: applyDeltaToStats(state.stats, club.annualDelta),
      logs: [makeLog(state.age, state.birthYear + state.age, 'pendidikan', msg, club.name, rng), ...state.logs],
    }),
  };
}

export function doHobby(
  state: CharacterState,
  hobbyId: HobbyId,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  const hobby = HOBBY_CATALOG.find((h) => h.id === hobbyId);
  if (!hobby) return { state, ok: false, message: 'Hobi tidak ditemukan.' };
  if (state.age < hobby.minAge) {
    return { state, ok: false, message: `Usia minimal ${hobby.minAge} tahun untuk ${hobby.name}.` };
  }
  if (state.yearlyActionsUsed + hobby.actionCost > MAX_YEARLY_ACTIONS) {
    return { state, message: `Butuh ${hobby.actionCost} kuota tahun ini untuk ${hobby.name}. Lanjutkan +1 Tahun.`, ok: false };
  }
  if (state.cashIdr < hobby.costIdr) {
    return { state, ok: false, message: `Biaya kegiatan butuh ${formatIdr(hobby.costIdr)}.` };
  }
  const rawSamapta = hobby.samaptaBoost
    ? clampStat(Math.max(state.samaptaScore, state.samaptaScore + hobby.samaptaBoost))
    : state.samaptaScore;
  const nextSamapta = state.age < 17 ? Math.min(55, rawSamapta) : rawSamapta;
  const msg = `Menjalani hobi ${hobby.name}. Pikiran segar dan fokus kembali tajam!`;
  return {
    ok: true,
    message: msg,
    state: syncAchievements({
      ...state,
      cashIdr: state.cashIdr - hobby.costIdr,
      samaptaScore: nextSamapta,
      yearlyActionsUsed: state.yearlyActionsUsed + hobby.actionCost,
      stats: applyDeltaToStats(state.stats, hobby.delta),
      logs: [makeLog(state.age, state.birthYear + state.age, 'kehidupan', msg, undefined, rng), ...state.logs],
    }),
  };
}

export function takeDrivingLicenseTest(
  state: CharacterState,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.hasDrivingLicense) return { state, ok: false, message: 'Kamu sudah memiliki SIM A & C resmi.' };
  if (state.age < 17) return { state, ok: false, message: 'Usia minimal 17 tahun untuk membuat SIM.' };
  const cost = 750_000;
  if (state.cashIdr < cost) return { state, ok: false, message: `Biaya ujian teori & praktik SIM butuh ${formatIdr(cost)}.` };
  const passScore = state.stats.intellect * 0.5 + state.stats.discipline * 0.5;
  if (passScore < 42 && rng() < 0.45) {
    const failMsg = 'Belum lulus ujian praktik lintasan angka-8 SIM. Coba tingkatkan Disiplin/Kecerdasan atau ulangi ujian.';
    return {
      ok: false,
      message: failMsg,
      state: {
        ...state,
        cashIdr: state.cashIdr - Math.round(cost / 2),
        logs: [makeLog(state.age, state.birthYear + state.age, 'kehidupan', failMsg, undefined, rng), ...state.logs],
      },
    };
  }
  const msg = 'Lulus ujian teori & praktik berkendara! Resmi mengantongi SIM A & SIM C.';
  return {
    ok: true,
    message: msg,
    state: syncAchievements({
      ...state,
      cashIdr: state.cashIdr - cost,
      hasDrivingLicense: true,
      stats: applyDeltaToStats(state.stats, { discipline: 3, mental: 4 }),
      logs: [makeLog(state.age, state.birthYear + state.age, 'kehidupan', msg, 'SIM A & C', rng), ...state.logs],
    }),
  };
}

export function startDeployment(
  state: CharacterState,
  deploymentId: string,
  rng: () => number = Math.random
): { state: CharacterState; ok: boolean; message: string } {
  if (state.track === 'SIPIL' || state.track === 'PENSIUN') {
    return { state, ok: false, message: 'Hanya prajurit aktif TNI yang dapat diberangkatkan ke Satgas Operasi.' };
  }
  if (state.activeDeployment) {
    return { state, ok: false, message: `Sedang menjalankan tugas ${state.activeDeployment.name} (sisa ${state.activeDeployment.yearsRemaining} thn).` };
  }
  const spec = DEPLOYMENT_CATALOG.find((d) => d.id === deploymentId);
  if (!spec) return { state, ok: false, message: 'Satgas tidak ditemukan.' };
  if (state.rankOrder < spec.minRankOrder) {
    return { state, ok: false, message: `Pangkat belum memenuhi syarat untuk penugasan ${spec.name}.` };
  }
  const deployment: ActiveDeployment = {
    id: spec.id,
    name: spec.name,
    yearsRemaining: spec.durationYears,
    totalYears: spec.durationYears,
    medalReward: spec.medalReward,
    meritReward: spec.meritReward,
    annualBonusIdr: spec.annualBonusIdr,
  };
  const msg = `Berangkat menuju daerah operasi: ${spec.name} (${spec.durationYears} tahun)! Tunjangan ${formatIdr(spec.annualBonusIdr)}/thn.`;
  return {
    ok: true,
    message: msg,
    state: {
      ...state,
      activeDeployment: deployment,
      logs: [makeLog(state.age, state.birthYear + state.age, 'operasi', msg, `Satgas ${spec.durationYears} Thn`, rng), ...state.logs],
    },
  };
}

export interface SpecialAssignmentRiskAssessment {
  eligible: boolean;
  blockReasons: string[];
  failureProb: number;
  failureProbPct: number;
  successProbPct: number;
  fitnessGap: number;
  mentalGap: number;
}

export function calculateSpecialAssignmentRisk(
  state: CharacterState,
  spec: SpecialAssignmentSpec
): SpecialAssignmentRiskAssessment {
  const blockReasons: string[] = [];
  if (!state.alive) {
    blockReasons.push('Karakter sudah wafat.');
  }
  if (state.track === 'SIPIL' || state.track === 'PENSIUN') {
    blockReasons.push('Khusus prajurit TNI aktif.');
  } else if (state.rankOrder < spec.minRankOrder) {
    blockReasons.push(`Minimal pangkat ${getRankDisplayName(spec.minRankOrder, state.matra)}.`);
  }
  if (state.stats.health < 45) {
    blockReasons.push('Kesehatan di bawah 45 (belum layak tempur).');
  }
  if (state.yearlyActionsUsed + spec.actionCost > 6) {
    blockReasons.push(`Butuh ${spec.actionCost} kuota aksi tahun ini.`);
  }

  const fitnessGap = state.stats.fitness - spec.recommendedFitness;
  const mentalGap = state.stats.mental - spec.recommendedMental;
  const weightedGap = fitnessGap * 0.52 + mentalGap * 0.48;
  const statAdjustment = weightedGap < 0 ? -weightedGap * 0.0085 : -weightedGap * 0.0055;
  const healthPenalty = state.stats.health < 65 ? 0.08 : 0;
  const injuryPenalty = state.injuryRecoveryYears > 0 ? 0.1 : 0;

  const rawFailure =
    spec.baseFailureRate + statAdjustment + healthPenalty + injuryPenalty;
  const failureProb = Math.min(0.9, Math.max(0.08, Number(rawFailure.toFixed(3))));
  const failureProbPct = Math.round(failureProb * 100);

  return {
    eligible: blockReasons.length === 0,
    blockReasons,
    failureProb,
    failureProbPct,
    successProbPct: 100 - failureProbPct,
    fitnessGap,
    mentalGap,
  };
}

export function executeSpecialAssignment(
  state: CharacterState,
  assignmentId: string,
  rng: () => number = Math.random
): {
  state: CharacterState;
  ok: boolean;
  success: boolean;
  failureProbPct: number;
  message: string;
} {
  const spec = SPECIAL_ASSIGNMENTS_CATALOG.find((a) => a.id === assignmentId);
  if (!spec) {
    return {
      state,
      ok: false,
      success: false,
      failureProbPct: 0,
      message: 'Penugasan Khusus tidak ditemukan.',
    };
  }

  const risk = calculateSpecialAssignmentRisk(state, spec);
  if (!risk.eligible) {
    return {
      state,
      ok: false,
      success: false,
      failureProbPct: risk.failureProbPct,
      message: risk.blockReasons[0] ?? 'Belum memenuhi syarat penugasan khusus.',
    };
  }

  const year = state.birthYear + state.age;
  const isFailure = rng() < risk.failureProb;

  if (!isFailure) {
    const newMedals = [...state.medals];
    const earnedNewMedal = Boolean(spec.medalReward && !newMedals.includes(spec.medalReward));
    if (spec.medalReward && earnedNewMedal) {
      newMedals.push(spec.medalReward);
    }
    const nextStats = applyDeltaToStats(state.stats, {
      fitness: 2,
      discipline: 3,
      intellect: 2,
      health: -spec.successHealthCost,
      mental: -spec.successMentalCost,
    });
    const msg = `${spec.codename} (${spec.title}) BERHASIL! (Risiko gagal ${risk.failureProbPct}%). Reputasi +${spec.reputationGain}, Jasa +${spec.meritGain}, Tunjangan ${formatIdr(spec.cashBonusIdr)}.${earnedNewMedal ? ` Meraih ${spec.medalReward}!` : ''}`;

    const updated = syncAchievements({
      ...state,
      yearlyActionsUsed: state.yearlyActionsUsed + spec.actionCost,
      cashIdr: state.cashIdr + spec.cashBonusIdr,
      reputation: clampStat(state.reputation + spec.reputationGain),
      meritPoints: state.meritPoints + spec.meritGain,
      missionsCompleted: state.missionsCompleted + 1,
      medals: newMedals,
      stats: nextStats,
      logs: [
        makeLog(
          state.age,
          year,
          'operasi',
          msg,
          `Reputasi +${spec.reputationGain} · Jasa +${spec.meritGain}`,
          rng
        ),
        ...state.logs,
      ],
    });

    return {
      state: updated,
      ok: true,
      success: true,
      failureProbPct: risk.failureProbPct,
      message: msg,
    };
  }

  // High-risk failure consequence
  const repPenalty = Math.max(4, Math.round(spec.reputationGain * 0.45));
  const meritPenalty = 6;
  let nextStats = applyDeltaToStats(state.stats, {
    health: -spec.failureHealthLoss,
    mental: -spec.failureMentalLoss,
    fitness: -3,
  });

  let alive: boolean = state.alive;
  let causeOfDeath = state.causeOfDeath;
  if (nextStats.health <= 0 || rng() < spec.failureDeathChance) {
    alive = false;
    causeOfDeath = `Gugur sebagai kusuma bangsa dalam ${spec.codename} (${spec.title}).`;
    nextStats = { ...nextStats, health: 0 };
  }

  const msg = !alive
    ? `${spec.codename} GAGAL TOTAL (Risiko ${risk.failureProbPct}%): Prajurit gugur di medan operasi khusus.`
    : `${spec.codename} (${spec.title}) GAGAL! (Risiko gagal ${risk.failureProbPct}%). Cedera tempur: Kesehatan -${spec.failureHealthLoss}, Mental -${spec.failureMentalLoss}, Reputasi -${repPenalty}.`;

  return {
    state: {
      ...state,
      alive,
      causeOfDeath,
      yearlyActionsUsed: state.yearlyActionsUsed + spec.actionCost,
      reputation: clampStat(state.reputation - repPenalty),
      meritPoints: Math.max(0, state.meritPoints - meritPenalty),
      injuryRecoveryYears: Math.max(state.injuryRecoveryYears, 1),
      stats: nextStats,
      logs: [
        makeLog(
          state.age,
          year,
          'operasi',
          msg,
          !alive ? 'Gugur Dalam Tugas' : `Gagal · Kes -${spec.failureHealthLoss}`,
          rng
        ),
        ...state.logs,
      ],
    },
    ok: true,
    success: false,
    failureProbPct: risk.failureProbPct,
    message: msg,
  };
}

export function regenerateAsHeir(
  deceased: CharacterState,
  heirId?: string,
  rng: () => number = Math.random
): CharacterState {
  const children = deceased.family.filter((f) => f.relation === 'Anak' && f.alive);
  const chosenHeir =
    children.find((c) => c.id === heirId) ?? children[0] ?? null;

  const assetTotal = deceased.assets.reduce((acc, a) => acc + a.valueIdr, 0);
  const totalEstate = Math.max(0, deceased.cashIdr + deceased.investmentsIdr + assetTotal);
  const inheritedCashIdr = Math.round(totalEstate * 0.75) + 1_000_000;

  const peakRankBonus = Math.max(0, Math.floor((deceased.peakRankOrder + 1) / 3));
  const inheritedBonuses: Partial<Stats> = chosenHeir
    ? {
        fitness: chosenHeir.inheritedFitnessBonus + peakRankBonus,
        intellect: chosenHeir.inheritedIntellectBonus + peakRankBonus,
        discipline: chosenHeir.inheritedDisciplineBonus + peakRankBonus + 4,
      }
    : {
        discipline: 4 + peakRankBonus,
        fitness: 3 + peakRankBonus,
      };

  const heirFirstName = chosenHeir
    ? chosenHeir.name.split(' ')[0]
    : pickRandom(INDONESIAN_FIRST_NAMES_M, rng);

  const parentRankTitle = getRankDisplayName(deceased.peakRankOrder, deceased.matra);
  const fatherOcc =
    deceased.peakRankOrder >= 0
      ? `${parentRankTitle} ${deceased.matra ?? 'TNI'} (Alm.)`
      : 'Warga Sipil (Alm.)';

  return createInitialCharacter({
    firstName: heirFirstName,
    familyName: deceased.familyName,
    gender: chosenHeir?.gender ?? 'L',
    birthPlace: deceased.birthPlace,
    generation: deceased.generation + 1,
    birthYear: deceased.birthYear + deceased.age,
    background: deceased.peakRankOrder >= 6 ? 'PRAJURIT' : deceased.background,
    talent: deceased.talent,
    physicalTrait: deceased.physicalTrait,
    dreamMatra: deceased.matra ?? deceased.dreamMatra,
    inheritedFromName: `${getFullName(deceased)} (${parentRankTitle})`,
    inheritedCashIdr,
    inheritedBonuses,
    fatherOccupation: fatherOcc,
    rng,
  });
}
