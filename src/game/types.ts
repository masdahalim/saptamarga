export type Matra = 'AD' | 'AL' | 'AU';

export type CareerTrack =
  | 'SIPIL'
  | 'TAMTAMA'
  | 'BINTARA'
  | 'PERWIRA'
  | 'PENSIUN';

export type RankTier =
  | 'SIPIL'
  | 'TAMTAMA'
  | 'BINTARA'
  | 'PERWIRA_PERTAMA'
  | 'PERWIRA_MENENGAH'
  | 'PERWIRA_TINGGI';

export type Gender = 'L' | 'P';

export interface Stats {
  health: number;     // 0 - 100
  fitness: number;    // 0 - 100
  discipline: number; // 0 - 100
  intellect: number;  // 0 - 100
  mental: number;     // 0 - 100
}

export type FamilyBackground = 'PRASEJAHTERA' | 'PEKERJA' | 'PRAJURIT' | 'ELIT';

export type TalentId = 'ATLETIS' | 'TAKTIS' | 'DISIPLIN_BESI' | 'KHARISMA';

export type PhysicalTraitId = 'POSTUR_PRIMA' | 'MATA_ELANG' | 'PARU_BAJA';

export interface RankBenefit {
  housing: string;
  vehicle: string;
  medicalCoveragePct: number; // 0..100
  educationPerk: string;
  positionAllowanceIdr: number;
  commandAuthority: string;
}

export interface RankDef {
  id: string;
  order: number; // -1 for Sipil, 0..21 for Prada..Jenderal
  tier: RankTier;
  names: Record<Matra, string>;
  shortNames: Record<Matra, string>;
  appointments: Record<Matra, string>;
  monthlySalaryIdr: number;
  minYearsInRank: number;
  reqFitness: number;
  reqDiscipline: number;
  reqIntellect: number;
  reqSamapta: number; // 0-100 Samapta readiness score
  reqMerit: number;
  insigniaCount: number; // 1..4 bars/chevrons/melati/stars
  insigniaColor: 'slate' | 'red' | 'gold' | 'brass';
  insigniaShape: 'none' | 'chevron' | 'wavy' | 'bar' | 'melati' | 'star';
  benefit: RankBenefit;
}

export interface AssetItem {
  id: string;
  catalogId: string;
  name: string;
  category: 'kendaraan' | 'properti' | 'usaha';
  valueIdr: number;
  annualIncomeIdr: number;
  annualCostIdr: number;
  acquiredAge: number;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: 'Ayah' | 'Ibu' | 'Pasangan' | 'Anak';
  age: number;
  gender: Gender;
  alive: boolean;
  occupation: string;
  statusTag?: string;
  closeness: number; // 0 - 100
  inheritedFitnessBonus: number;
  inheritedIntellectBonus: number;
  inheritedDisciplineBonus: number;
  trait: string;
}

export interface LogEntry {
  id: string;
  age: number;
  year: number;
  category: 'kehidupan' | 'pendidikan' | 'latihan' | 'karier' | 'operasi' | 'keluarga' | 'aset';
  text: string;
  deltaSummary?: string;
}

export interface StatDelta {
  health?: number;
  fitness?: number;
  discipline?: number;
  intellect?: number;
  mental?: number;
  cashIdr?: number;
  samaptaScore?: number;
  meritPoints?: number;
}

export interface LifeEventChoice {
  id: string;
  label: string;
  hint?: string;
  outcomeText: string;
  delta: StatDelta;
  addMedal?: string;
  riskDeathChance?: number; // 0..1
  deathReason?: string;
  gainChildChance?: number;
  tarnishSkck?: boolean;
  tarnishMilitaryRecord?: boolean;
  schoolGradeDelta?: number;
  reputationDelta?: number;
}

export interface LifeEvent {
  id: string;
  title: string;
  category: LogEntry['category'];
  minAge: number;
  maxAge: number;
  requiresTni?: boolean;
  requiresCivilian?: boolean;
  minRankOrder?: number;
  prompt: string;
  choices: LifeEventChoice[];
}

export interface AncestorRecord {
  generation: number;
  fullName: string;
  matra: Matra | null;
  peakRankName: string;
  peakRankOrder: number;
  peakAppointment?: string;
  ageAtDeath: number;
  yearsServed: number;
  medals: string[];
  finalCashIdr: number;
  causeOfDeath: string;
}

export type ClubId = 'PRAMUKA' | 'PASKIBRA' | 'SILAT' | 'PMR' | 'SAINS';

export type HobbyId = 'CATUR' | 'MANCING' | 'PERBAKIN' | 'FOTOGRAFI';

export type SchoolTrack = 'NEGERI' | 'TARUNA_NUSANTARA' | 'SMK';

export interface ActiveDeployment {
  id: string;
  name: string;
  yearsRemaining: number;
  totalYears: number;
  medalReward: string;
  meritReward: number;
  annualBonusIdr: number;
}

export interface SpecialAssignmentSpec {
  id: string;
  codename: string;
  title: string;
  minRankOrder: number;
  recommendedFitness: number;
  recommendedMental: number;
  baseFailureRate: number; // baseline failure probability at recommended stats
  actionCost: number;
  reputationGain: number;
  meritGain: number;
  cashBonusIdr: number;
  medalReward?: string;
  successHealthCost: number;
  successMentalCost: number;
  failureHealthLoss: number;
  failureMentalLoss: number;
  failureDeathChance: number;
  desc: string;
}

export interface CharacterState {
  id: string;
  generation: number;
  firstName: string;
  familyName: string;
  gender: Gender;
  birthYear: number;
  birthPlace: string;
  age: number;
  alive: boolean;
  causeOfDeath: string | null;

  // Complex Start Identity & Talents
  background: FamilyBackground;
  talent: TalentId;
  physicalTrait: PhysicalTraitId;
  dreamMatra: Matra | 'BEBAS';

  stats: Stats;
  reputation: number; // 0 - 100
  cashIdr: number;
  investmentsIdr: number;
  assets: AssetItem[];

  educationLevel: 'Belum Sekolah' | 'TK' | 'SD' | 'SMP' | 'SMA' | 'Diploma / S1' | 'Akmil / Dikmil' | 'S2 Pertahanan';
  schoolTrack: SchoolTrack;
  schoolGradeAvg: number; // 0 - 100
  skckClean: boolean;
  violationsCount: number;
  hasDrivingLicense: boolean;
  activeClub: ClubId | null;

  matra: Matra | null;
  korps: string | null;
  appointment: string;
  track: CareerTrack;
  rankOrder: number; // -1 for Sipil, 0..21 for TNI ranks
  peakRankOrder: number;
  yearsInCurrentRank: number;
  totalYearsServed: number;
  samaptaScore: number; // 0 - 100 composite physical readiness
  samaptaBreakdown: Record<TrainingType, number>; // per-drill scores
  meritPoints: number;  // Prestasi / Jasa Dinas
  missionsCompleted: number;
  medals: string[];
  certifications: string[];
  achievements: string[];
  activeDeployment: ActiveDeployment | null;
  yearlyTrainingCount: number;
  yearlyActionsUsed: number;
  yearlyFamilyChatIds: string[];
  serviceInfractions: number;
  enlistmentAttemptedThisYear: boolean;
  promotionAttemptedThisYear: boolean;
  injuryRecoveryYears: number;

  family: FamilyMember[];
  logs: LogEntry[];
  pendingEvent: LifeEvent | null;
  recentEventIds?: string[];
  inheritedFromName: string | null;
}

export type TrainingType = 'pushup' | 'lari' | 'renang' | 'halang_rintang' | 'menembak' | 'senjata';

export interface TrainingResult {
  type: TrainingType;
  score: number; // 0 - 100
  grade: 'A' | 'B' | 'C' | 'D';
  detailText: string;
}

export interface PsikotesQuestion {
  id: string;
  difficulty: 'dasar' | 'menengah' | 'sulit';
  prompt: string;
  options: string[];
  correctIndex: number;
}

export type GameScreenState = 'title' | 'playing' | 'paused' | 'gameover';

