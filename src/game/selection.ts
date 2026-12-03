import type {
  FamilyBackground,
  PhysicalTraitId,
  PsikotesQuestion,
  SchoolTrack,
  Stats,
  TalentId,
} from './types';

export const FAMILY_BACKGROUNDS: {
  id: FamilyBackground;
  name: string;
  startingCashIdr: number;
  pocketMoneySdIdr: number;
  pocketMoneySmpIdr: number;
  fatherOccupation: string;
  statBonuses: Partial<Stats>;
  desc: string;
}[] = [
  {
    id: 'PRASEJAHTERA',
    name: 'Keluarga Prasejahtera',
    startingCashIdr: 250_000,
    pocketMoneySdIdr: 180_000,
    pocketMoneySmpIdr: 420_000,
    fatherOccupation: 'Buruh Tani / Pekerja Harian',
    statBonuses: { mental: 7, discipline: 5, fitness: 4 },
    desc: 'Hidup serba terbatas sejak kecil, namun menempa mental baja dan etos kerja tinggi.',
  },
  {
    id: 'PEKERJA',
    name: 'Keluarga Pekerja / Pegawai',
    startingCashIdr: 1_500_000,
    pocketMoneySdIdr: 450_000,
    pocketMoneySmpIdr: 1_050_000,
    fatherOccupation: 'Guru Sekolah / Teknisi',
    statBonuses: { intellect: 5, mental: 3 },
    desc: 'Keluarga kelas menengah yang stabil dengan perhatian cukup pada pendidikan sekolah.',
  },
  {
    id: 'PRAJURIT',
    name: 'Keluarga Prajurit / Veteran',
    startingCashIdr: 2_800_000,
    pocketMoneySdIdr: 550_000,
    pocketMoneySmpIdr: 1_300_000,
    fatherOccupation: 'Purnawirawan Bintara TNI',
    statBonuses: { discipline: 9, fitness: 6 },
    desc: 'Tumbuh dalam lingkungan asrama militer yang keras, teratur, dan penuh kebanggaan korps.',
  },
  {
    id: 'ELIT',
    name: 'Keluarga Pengusaha / Tokoh',
    startingCashIdr: 14_000_000,
    pocketMoneySdIdr: 1_500_000,
    pocketMoneySmpIdr: 3_500_000,
    fatherOccupation: 'Pengusaha / Tokoh Daerah',
    statBonuses: { intellect: 8, mental: 5, health: 4 },
    desc: 'Dukungan ekonomi keluarga kuat saat memasuki usia sekolah, mudah mengakses kursus & latihan.',
  },
];

export const EARLY_RETIREMENT_REASONS = [
  'Purnawirawan Dini — Cedera Operasi Seroja/Papua',
  'Purnawirawan Dini — Alih Tugas Sipil',
  'Purnawirawan Dini — Alih Status Instansi Pemerintah',
];

export const MAX_YEARLY_ACTIONS = 6;

export const ACTION_QUOTA_COSTS = {
  study: 1,
  workout: 1,
  medical: 1,
  invest: 1,
  charity: 1,
  vacation: 2,
  part_time_work: 3,
  special_mission: 2,
  pensiun_activity: 2,
  training_intense: 2,
  family_chat: 0,
  family_gift: 1,
  family_quality_time: 1,
  family_mentor: 1,
} as const;

export const SCHOOL_TRACK_CATALOG: {
  id: SchoolTrack;
  name: string;
  shortLabel: string;
  annualTuitionIdr: number;
  annualGrantIdr: number;
  annualDelta: Partial<Stats>;
  pantukhirBonus: number;
  desc: string;
}[] = [
  {
    id: 'NEGERI',
    name: 'SD / SMP / SMA Negeri',
    shortLabel: 'Sekolah Negeri',
    annualTuitionIdr: 0,
    annualGrantIdr: 0,
    annualDelta: { intellect: 1 },
    pantukhirBonus: 0,
    desc: 'Jalur sekolah umum bebas SPP dengan kurikulum akademik seimbang dan peluang organisasi OSIS/Paskibra.',
  },
  {
    id: 'TARUNA_NUSANTARA',
    name: 'SMA Taruna Nusantara / Semi-Militer',
    shortLabel: 'Semi-Militer / Taruna',
    annualTuitionIdr: 2_800_000,
    annualGrantIdr: 0,
    annualDelta: { discipline: 3, fitness: 2, intellect: 2 },
    pantukhirBonus: 5,
    desc: 'Pendidikan berasrama semi-militer ketat (usia 12–17). Mendongkrak Disiplin, Fisik & nilai Pantukhir Akademi (+5).',
  },
  {
    id: 'SMK',
    name: 'SMK Teknik & Kejuruan',
    shortLabel: 'SMK Kejuruan',
    annualTuitionIdr: 500_000,
    annualGrantIdr: 1_500_000,
    annualDelta: { intellect: 2, mental: 1, discipline: 1 },
    pantukhirBonus: 2,
    desc: 'Fokus praktik kejuruan & magang industri (usia 15–17 memberi insentif magang +Rp 1,5 Jt/thn dan kecerdasan teknis).',
  },
];

export const TALENT_CATALOG: {
  id: TalentId;
  name: string;
  statBonuses: Partial<Stats>;
  desc: string;
}[] = [
  {
    id: 'ATLETIS',
    name: 'Bakat Atletis',
    statBonuses: { fitness: 11, health: 4 },
    desc: 'Otot dan stamina berkembang 20% lebih cepat saat menjalani latihan jasmani.',
  },
  {
    id: 'TAKTIS',
    name: 'Cerdas Taktis',
    statBonuses: { intellect: 12 },
    desc: 'Unggul dalam tes psikotes seleksi TNI, pendidikan perwira, dan operasi taktis.',
  },
  {
    id: 'DISIPLIN_BESI',
    name: 'Disiplin Besi',
    statBonuses: { discipline: 11, mental: 5 },
    desc: 'Tahan tekanan barak dan sangat disegani dalam sidang kepangkatan.',
  },
  {
    id: 'KHARISMA',
    name: 'Kharisma Pemimpin',
    statBonuses: { mental: 10, discipline: 4, intellect: 4 },
    desc: 'Relasi keluarga cepat akrab dan unggul dalam pengangkatan jabatan komando.',
  },
];

export const PHYSICAL_TRAIT_CATALOG: {
  id: PhysicalTraitId;
  name: string;
  statBonuses: Partial<Stats>;
  desc: string;
}[] = [
  {
    id: 'POSTUR_PRIMA',
    name: 'Postur Tinggi Atletis',
    statBonuses: { fitness: 5, health: 4 },
    desc: 'Nilai plus pada pemeriksaan tinggi/berat badan dan postur saat Rikkes TNI.',
  },
  {
    id: 'MATA_ELANG',
    name: 'Mata Tajam Penembak',
    statBonuses: { discipline: 4, intellect: 3 },
    desc: 'Penglihatan 20/20 sempurna, memudahkan lolos Rikkes mata dan bidikan lapangan tembak.',
  },
  {
    id: 'PARU_BAJA',
    name: 'Ketahanan Kardio Prima',
    statBonuses: { health: 7, fitness: 4 },
    desc: 'Kapasitas paru besar untuk ketahanan lari Cooper 12 menit dan renang militer.',
  },
];

export interface EnlistmentPathSpec {
  id: 'TAMTAMA' | 'BINTARA' | 'PERWIRA';
  title: string;
  schoolName: string;
  startRankLabel: string;
  difficultyLabel: string;
  minAge: number;
  maxAge: number;
  minHealth: number;
  minFitness: number;
  minDiscipline: number;
  minIntellect: number;
  minSamapta: number;
  minSchoolGrade: number;
  minTrainedDrills: number;
  trainingYears: number;
  feeIdr: number;
  requiresCleanSkck: boolean;
  psikotesCount: number;
  psikotesDifficulty: 'dasar' | 'menengah' | 'sulit';
  passingCompositeScore: number;
  desc: string;
}

export const ENLISTMENT_SPECS: EnlistmentPathSpec[] = [
  {
    id: 'TAMTAMA',
    title: 'Jalur Tamtama (Secata PK)',
    schoolName: 'Secata PK',
    startRankLabel: 'Prada / Kelasi Dua',
    difficultyLabel: 'Menantang',
    minAge: 18,
    maxAge: 23,
    minHealth: 66,
    minFitness: 64,
    minDiscipline: 58,
    minIntellect: 50,
    minSamapta: 58,
    minSchoolGrade: 62,
    minTrainedDrills: 3,
    trainingYears: 1,
    feeIdr: 500_000,
    requiresCleanSkck: false,
    psikotesCount: 4,
    psikotesDifficulty: 'dasar',
    passingCompositeScore: 64,
    desc: 'Wajib Rapor >= 62, minimal 3 cabang latihan fisik (Samapta 58+), psikotes 4 soal, & Dikma 1 tahun.',
  },
  {
    id: 'BINTARA',
    title: 'Jalur Bintara (Secaba PK)',
    schoolName: 'Secaba PK',
    startRankLabel: 'Sersan Dua (Serda)',
    difficultyLabel: 'Ketat',
    minAge: 18,
    maxAge: 24,
    minHealth: 74,
    minFitness: 72,
    minDiscipline: 70,
    minIntellect: 65,
    minSamapta: 70,
    minSchoolGrade: 74,
    minTrainedDrills: 4,
    trainingYears: 1,
    feeIdr: 1_000_000,
    requiresCleanSkck: true,
    psikotesCount: 5,
    psikotesDifficulty: 'menengah',
    passingCompositeScore: 76,
    desc: 'Wajib SKCK bersih, Rapor >= 74, minimal 4 cabang latihan (Samapta 70+), psikotes 5 soal, & Dikma 1 tahun.',
  },
  {
    id: 'PERWIRA',
    title: 'Akademi TNI (Akmil / AAL / AAU)',
    schoolName: 'Akademi TNI',
    startRankLabel: 'Letnan Dua (Letda)',
    difficultyLabel: 'Sangat Sulit (Elit)',
    minAge: 18,
    maxAge: 22,
    minHealth: 80,
    minFitness: 78,
    minDiscipline: 78,
    minIntellect: 78,
    minSamapta: 80,
    minSchoolGrade: 82,
    minTrainedDrills: 4,
    trainingYears: 4,
    feeIdr: 2_000_000,
    requiresCleanSkck: true,
    psikotesCount: 6,
    psikotesDifficulty: 'sulit',
    passingCompositeScore: 86,
    desc: 'Seleksi terketat! Usia 18–22, Rapor >= 82, Samapta 80+ (4+ cabang), Kuota Nasional ketat, & Taruna 4 tahun.',
  },
];

export const PSIKOTES_BANK: PsikotesQuestion[] = [
  // DASAR
  {
    id: 'psi_d1',
    difficulty: 'dasar',
    prompt: 'Lanjutkan deret angka berikut: 4, 8, 12, 16, ...',
    options: ['18', '20', '22', '24'],
    correctIndex: 1,
  },
  {
    id: 'psi_d2',
    difficulty: 'dasar',
    prompt: 'Manakah yang merupakan dasar negara Republik Indonesia?',
    options: ['Saptamarga', 'Pancasila', 'Tridharma', 'Bhineka'],
    correctIndex: 1,
  },
  {
    id: 'psi_d3',
    difficulty: 'dasar',
    prompt: 'KOMPAS berhubungan dengan ARAH, sebagaimana JAM berhubungan dengan ...',
    options: ['JARUM', 'WAKTU', 'ANGKA', 'LENGAN'],
    correctIndex: 1,
  },
  {
    id: 'psi_d4',
    difficulty: 'dasar',
    prompt: 'Jika 1 regu terdiri dari 10 prajurit, berapa prajurit dalam 3 peleton (masing-masing 3 regu)?',
    options: ['30', '60', '90', '100'],
    correctIndex: 2,
  },

  // MENENGAH
  {
    id: 'psi_m1',
    difficulty: 'menengah',
    prompt: 'Lanjutkan pola bilangan: 3, 6, 12, 24, 48, ...',
    options: ['72', '84', '96', '108'],
    correctIndex: 2,
  },
  {
    id: 'psi_m2',
    difficulty: 'menengah',
    prompt: 'Hari Juang Kartika (Hari TNI AD) diperingati mengenang Pertempuran Ambarawa setiap tanggal ...',
    options: ['5 Oktober', '10 November', '15 Desember', '17 Agustus'],
    correctIndex: 2,
  },
  {
    id: 'psi_m3',
    difficulty: 'menengah',
    prompt: 'Jika semua Taruna disiplin, dan Raka adalah seorang Taruna, maka ...',
    options: [
      'Raka mungkin tidak disiplin',
      'Raka pasti disiplin',
      'Sebagian Taruna bukan Raka',
      'Tidak dapat disimpulkan',
    ],
    correctIndex: 1,
  },
  {
    id: 'psi_m4',
    difficulty: 'menengah',
    prompt: 'Sebuah konvoi logistik menempuh 180 km dalam 3 jam. Berapa kecepatan rata-ratanya?',
    options: ['45 km/jam', '55 km/jam', '60 km/jam', '65 km/jam'],
    correctIndex: 2,
  },
  {
    id: 'psi_m5',
    difficulty: 'menengah',
    prompt: 'Pedoman hidup prajurit TNI yang berisi 7 butir ikrar disebut ...',
    options: ['Sumpah Prajurit', 'Sapta Marga', 'Delapan Wajib TNI', 'Dasa Darma'],
    correctIndex: 1,
  },

  // SULIT
  {
    id: 'psi_s1',
    difficulty: 'sulit',
    prompt: 'Pola bilangan: 2, 5, 11, 23, 47, ... Angka selanjutnya adalah:',
    options: ['91', '94', '95', '99'],
    correctIndex: 2,
  },
  {
    id: 'psi_s2',
    difficulty: 'sulit',
    prompt: 'Pada peta skala 1:50.000, jarak pos ke sasaran adalah 6 cm. Jarak sebenarnya adalah:',
    options: ['300 meter', '3 kilometer', '30 kilometer', '6 kilometer'],
    correctIndex: 1,
  },
  {
    id: 'psi_s3',
    difficulty: 'sulit',
    prompt: 'Dalam doktrin Pertahanan Semesta (Sishankamrata), komponen utama pertahanan negara adalah:',
    options: ['Polri', 'TNI', 'Bela Negara Sipil', 'Satpol PP'],
    correctIndex: 1,
  },
  {
    id: 'psi_s4',
    difficulty: 'sulit',
    prompt: 'Dua regu patroli berangkat berlawanan arah dari titik A: 12 km ke utara, lalu masing-masing belok 5 km ke timur dan barat? Berapa jarak regu pertama dari titik A?',
    options: ['13 km', '15 km', '17 km', '14 km'],
    correctIndex: 0,
  },
  {
    id: 'psi_s5',
    difficulty: 'sulit',
    prompt: 'Siapakah Panglima Besar TNI pertama yang memimpin perang gerilya meski dalam kondisi sakit?',
    options: [
      'Jenderal Ahmad Yani',
      'Jenderal Besar Soedirman',
      'Jenderal A.H. Nasution',
      'Jenderal Gatot Soebroto',
    ],
    correctIndex: 1,
  },
  {
    id: 'psi_s6',
    difficulty: 'sulit',
    prompt: 'Baterai artileri menembak dengan sudut elevasi tetap. Jika pasokan munisi 480 butir habis dalam 12 salvo untuk 4 pucuk meriam, berapa butir tiap pucuk per salvo?',
    options: ['8 butir', '10 butir', '12 butir', '15 butir'],
    correctIndex: 1,
  },
];

export const ASSET_CATALOG: {
  catalogId: string;
  name: string;
  category: 'kendaraan' | 'properti' | 'usaha';
  priceIdr: number;
  annualIncomeIdr: number;
  annualCostIdr: number;
  desc: string;
}[] = [
  {
    catalogId: 'motor_trail',
    name: 'Motor Trail Pribadi',
    category: 'kendaraan',
    priceIdr: 28_000_000,
    annualIncomeIdr: 0,
    annualCostIdr: 1_200_000,
    desc: 'Kendaraan tangguh untuk mobilitas pribadi di segala medan.',
  },
  {
    catalogId: 'mobil_suv',
    name: 'Mobil Keluarga SUV',
    category: 'kendaraan',
    priceIdr: 240_000_000,
    annualIncomeIdr: 0,
    annualCostIdr: 6_500_000,
    desc: 'Kenyamanan perjalanan jauh bersama pasangan dan anak-anak.',
  },
  {
    catalogId: 'kebun_kopi',
    name: 'Lahan Kebun Produktif',
    category: 'properti',
    priceIdr: 150_000_000,
    annualIncomeIdr: 18_000_000,
    annualCostIdr: 3_000_000,
    desc: 'Menghasilkan panen tahunan bersih dan nilai tanah terus naik.',
  },
  {
    catalogId: 'rumah_pribadi',
    name: 'Rumah Pribadi Permanen',
    category: 'properti',
    priceIdr: 450_000_000,
    annualIncomeIdr: 0,
    annualCostIdr: 4_500_000,
    desc: 'Hunian hak milik untuk keluarga setelah purna tugas.',
  },
  {
    catalogId: 'ruko_sewa',
    name: 'Ruko Komersial 2 Lantai',
    category: 'usaha',
    priceIdr: 720_000_000,
    annualIncomeIdr: 64_000_000,
    annualCostIdr: 8_000_000,
    desc: 'Pendapatan sewa tahunan besar untuk membangun kekayaan dinasti.',
  },
];

export const CLUB_CATALOG: {
  id: 'PRAMUKA' | 'PASKIBRA' | 'SILAT' | 'PMR' | 'SAINS';
  name: string;
  minAge: number;
  annualDelta: Partial<Stats>;
  desc: string;
}[] = [
  {
    id: 'PRAMUKA',
    name: 'Gerakan Pramuka (Saka Wira Kartika)',
    minAge: 7,
    annualDelta: { discipline: 1, fitness: 1 },
    desc: 'Melatih kemandirian, survival hutan, dan kepemimpinan regu sejak dini.',
  },
  {
    id: 'PASKIBRA',
    name: 'Paskibra Sekolah',
    minAge: 12,
    annualDelta: { discipline: 2, fitness: 1 },
    desc: 'Baris-berbaris tegap dan disiplin apel yang membantu kelulusan seleksi TNI.',
  },
  {
    id: 'SILAT',
    name: 'Perguruan Pencak Silat Nasional',
    minAge: 8,
    annualDelta: { fitness: 2, mental: 1 },
    desc: 'Meningkatkan kebugaran fisik, refleks pertarungan, dan ketahanan tubuh.',
  },
  {
    id: 'PMR',
    name: 'Palang Merah Remaja (PMR)',
    minAge: 10,
    annualDelta: { health: 1, intellect: 1 },
    desc: 'Membekali pengetahuan pertolongan pertama lapangan dan kepedulian sosial.',
  },
  {
    id: 'SAINS',
    name: 'Klub Matematika & Strategi',
    minAge: 9,
    annualDelta: { intellect: 2 },
    desc: 'Mengasah logika spasial untuk menembus Psikotes Akademi TNI.',
  },
];

export const HOBBY_CATALOG: {
  id: 'CATUR' | 'MANCING' | 'PERBAKIN' | 'FOTOGRAFI';
  name: string;
  costIdr: number;
  minAge: number;
  actionCost: number;
  delta: Partial<Stats>;
  samaptaBoost?: number;
  desc: string;
}[] = [
  {
    id: 'CATUR',
    name: 'Turnamen Catur Taktis',
    costIdr: 0,
    minAge: 7,
    actionCost: 1,
    delta: { intellect: 3, mental: 6, discipline: 1 },
    desc: 'Gratis! Mengasah strategi taktis dan meredakan kepenatan pikiran.',
  },
  {
    id: 'MANCING',
    name: 'Memancing & Rekreasi Alam',
    costIdr: 350_000,
    minAge: 10,
    actionCost: 1,
    delta: { mental: 10, health: 2 },
    desc: 'Memulihkan stres berat akibat tekanan barak maupun pekerjaan.',
  },
  {
    id: 'PERBAKIN',
    name: 'Klub Menembak Perbakin',
    costIdr: 1_800_000,
    minAge: 16,
    actionCost: 2,
    delta: { discipline: 3, mental: 5 },
    samaptaBoost: 4,
    desc: 'Latihan membidik sasaran berbayar yang turut mendongkrak skor Samapta.',
  },
  {
    id: 'FOTOGRAFI',
    name: 'Fotografi & Jelajah Nusantara',
    costIdr: 750_000,
    minAge: 14,
    actionCost: 1,
    delta: { mental: 8, intellect: 2, fitness: 1 },
    desc: 'Mengenal keragaman wilayah Nusantara sambil menyegarkan mental.',
  },
];

export const DEPLOYMENT_CATALOG: {
  id: string;
  name: string;
  durationYears: number;
  minRankOrder: number;
  annualBonusIdr: number;
  meritReward: number;
  medalReward: string;
  desc: string;
}[] = [
  {
    id: 'satgas_pamtas',
    name: 'Satgas Pengamanan Perbatasan (Pamtas)',
    durationYears: 1,
    minRankOrder: 0,
    annualBonusIdr: 18_000_000,
    meritReward: 22,
    medalReward: 'Satya Lencana Dharma Nusa',
    desc: 'Penugasan garis depan menjaga kedaulatan patok perbatasan darat/laut selama 1 tahun.',
  },
  {
    id: 'satgas_pulau_terluar',
    name: 'Satgas Pulau Terluar & Perairan Natuna',
    durationYears: 1,
    minRankOrder: 3,
    annualBonusIdr: 24_000_000,
    meritReward: 26,
    medalReward: 'Satya Lencana Wira Dharma',
    desc: 'Menjaga wilayah kepulauan strategis NKRI dengan tunjangan operasi khusus.',
  },
  {
    id: 'garuda_pbb',
    name: 'Kontingen Garuda PBB (Misi Perdamaian Dunia)',
    durationYears: 2,
    minRankOrder: 6,
    annualBonusIdr: 36_000_000,
    meritReward: 42,
    medalReward: 'Satya Lencana Santi Dharma PBB',
    desc: 'Penugasan bergengsi 2 tahun di luar negeri mengenakan Baret Biru Perserikatan Bangsa-Bangsa.',
  },
  {
    id: 'komando_gabungan',
    name: 'Komando Tugas Gabungan Strategis Nasional',
    durationYears: 2,
    minRankOrder: 14,
    annualBonusIdr: 48_000_000,
    meritReward: 55,
    medalReward: 'Bintang Kartika / Jalasena / Swa Bhuwana Nararya',
    desc: 'Operasi strategis lintas matra khusus Perwira untuk memantapkan karier menuju Pati.',
  },
];

export const SPECIAL_ASSIGNMENTS_CATALOG: import('./types').SpecialAssignmentSpec[] = [
  {
    id: 'ops_patroli_senyap',
    codename: 'OPS SANDI RIMBA',
    title: 'Infiltrasi & Pengintaian Perbatasan',
    minRankOrder: 0,
    recommendedFitness: 68,
    recommendedMental: 65,
    baseFailureRate: 0.34,
    actionCost: 2,
    reputationGain: 10,
    meritGain: 24,
    cashBonusIdr: 12_000_000,
    successHealthCost: 8,
    successMentalCost: 6,
    failureHealthLoss: 20,
    failureMentalLoss: 14,
    failureDeathChance: 0.04,
    desc: 'Patroli pengintaian senyap lintas medan berat untuk memetakan jalur penyelundupan bersenjata.',
  },
  {
    id: 'ops_pembebasan_sandera',
    codename: 'OPS KILAT GARUDA',
    title: 'Penyerbuan & Pembebasan Sandera',
    minRankOrder: 3,
    recommendedFitness: 78,
    recommendedMental: 76,
    baseFailureRate: 0.44,
    actionCost: 2,
    reputationGain: 15,
    meritGain: 36,
    cashBonusIdr: 20_000_000,
    medalReward: 'Satya Lencana Dharma Bakti Khusus',
    successHealthCost: 11,
    successMentalCost: 9,
    failureHealthLoss: 26,
    failureMentalLoss: 18,
    failureDeathChance: 0.08,
    desc: 'Operasi kilat anti-teror berisiko baku tembak jarak dekat untuk menyelamatkan warga sipil.',
  },
  {
    id: 'ops_maritim_siber',
    codename: 'OPS TRISULA NUSANTARA',
    title: 'Penumpasan Pembajakan Laut & Aset Vital',
    minRankOrder: 6,
    recommendedFitness: 82,
    recommendedMental: 82,
    baseFailureRate: 0.5,
    actionCost: 2,
    reputationGain: 19,
    meritGain: 48,
    cashBonusIdr: 28_000_000,
    medalReward: 'Satya Lencana Kesetiaan Operasi',
    successHealthCost: 12,
    successMentalCost: 10,
    failureHealthLoss: 30,
    failureMentalLoss: 20,
    failureDeathChance: 0.11,
    desc: 'Pengamanan objek vital maritim dan perebutan kapal berisiko tinggi di perairan rawan.',
  },
  {
    id: 'ops_komando_rahasia',
    codename: 'OPS RAJAWALI UTAMA',
    title: 'Operasi Khusus Kedaulatan Strategis',
    minRankOrder: 12,
    recommendedFitness: 86,
    recommendedMental: 88,
    baseFailureRate: 0.56,
    actionCost: 2,
    reputationGain: 24,
    meritGain: 64,
    cashBonusIdr: 40_000_000,
    medalReward: 'Bintang Jasa Yudha Pratama',
    successHealthCost: 14,
    successMentalCost: 12,
    failureHealthLoss: 34,
    failureMentalLoss: 24,
    failureDeathChance: 0.15,
    desc: 'Misi rahasia tingkat komando dengan tekanan psikologis ekstrem demi kepentingan strategis negara.',
  },
];

export const ACHIEVEMENT_CATALOG: {
  id: string;
  title: string;
  desc: string;
}[] = [
  { id: 'ach_paskibra', title: 'Aktivis Muda Teladan', desc: 'Aktif bergabung dalam ekstrakurikuler atau organisasi pelajar.' },
  { id: 'ach_sim', title: 'Pengendara Tertib', desc: 'Lulus ujian Surat Izin Mengemudi (SIM) resmi.' },
  { id: 'ach_tni', title: 'Sumpah Prajurit', desc: 'Resmi dilantik menjadi prajurit aktif TNI AD, AL, atau AU.' },
  { id: 'ach_samapta_90', title: 'Fisik Baja 90+', desc: 'Mencapai skor Latihan Samapta minimal 90/100.' },
  { id: 'ach_brevet_2', title: 'Kolektor Brevet Elit', desc: 'Meraih minimal 2 sertifikasi / brevet spesialisasi TNI.' },
  { id: 'ach_un_peacekeeper', title: 'Baret Biru Garuda', desc: 'Menuntaskan penugasan operasi Kontingen Garuda atau Satgas TNI.' },
  { id: 'ach_perwira_menengah', title: 'Komandan Batalyon', desc: 'Mencapai jenjang Perwira Menengah (Mayor / Letkol / Kolonel).' },
  { id: 'ach_pati', title: 'Perwira Tinggi Bintang', desc: 'Menembus pangkat Perwira Tinggi TNI (Bintang 1–4).' },
  { id: 'ach_jutawan', title: 'Keluarga Sejahtera', desc: 'Memiliki total kekayaan bersih (Kas + Deposito + Aset) di atas Rp 500 Juta.' },
  { id: 'ach_dinasti', title: 'Penerus Dinasti Prajurit', desc: 'Memasuki Generasi ke-2 atau lebih dalam satu silsilah keluarga.' },
];
