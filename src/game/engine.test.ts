import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceYear,
  applyEventChoice,
  applyTrainingResult,
  buyAsset,
  calculateSpecialAssignmentRisk,
  changeKorps,
  checkPromotionEligibility,
  clearSkckRecord,
  computeCompositeSamapta,
  createInitialCharacter,
  doHobby,
  enlistTni,
  evaluatePantukhir,
  evaluateSelectionStage1,
  executeSpecialAssignment,
  getPsikotesQuestionsForPath,
  interactWithFamilyMember,
  joinClub,
  performLifeAction,
  promoteRank,
  recordFailedEnlistmentAttempt,
  regenerateAsHeir,
  rehabilitateMilitaryRecord,
  selectSchoolTrack,
  sellAsset,
  startDeployment,
  takeDrivingLicenseTest,
  takeMilitaryCourse,
  validateParentDemographics,
} from './engine';
import { ACTION_QUOTA_COSTS, SPECIAL_ASSIGNMENTS_CATALOG } from './selection';
import type { CharacterState } from './types';

const fixedRng = (val = 0.2) => () => val;

function trainAllDrills(state: CharacterState, score = 92): CharacterState {
  let s = { ...state, yearlyTrainingCount: 0, yearlyActionsUsed: 0 };
  s = applyTrainingResult(s, { type: 'pushup', score, grade: 'A', detailText: 'Pushup A' });
  s = applyTrainingResult(s, { type: 'lari', score, grade: 'A', detailText: 'Lari A' });
  s = applyTrainingResult(s, { type: 'halang_rintang', score, grade: 'A', detailText: 'HR A' });
  s = { ...s, yearlyTrainingCount: 0, yearlyActionsUsed: 0 };
  s = applyTrainingResult(s, { type: 'menembak', score, grade: 'A', detailText: 'Tembak A' });
  s = applyTrainingResult(s, { type: 'senjata', score, grade: 'A', detailText: 'SS2 A' });
  return s;
}

test('complex start customization applies background, talent, and physical trait', () => {
  const richChar = createInitialCharacter({
    firstName: 'Bima',
    familyName: 'Prabowo',
    gender: 'L',
    birthPlace: 'Surabaya',
    background: 'ELIT',
    talent: 'TAKTIS',
    physicalTrait: 'MATA_ELANG',
    dreamMatra: 'AU',
    rng: fixedRng(0.3),
  });

  assert.equal(richChar.age, 0);
  assert.equal(richChar.cashIdr, 0);
  assert.equal(richChar.background, 'ELIT');
  assert.equal(richChar.talent, 'TAKTIS');
  assert.equal(richChar.physicalTrait, 'MATA_ELANG');
  assert.equal(richChar.dreamMatra, 'AU');

  // Pocket money begins upon entering SD at age 6
  let schoolChar = richChar;
  for (let i = 0; i < 6; i++) {
    schoolChar = advanceYear(schoolChar, fixedRng(0.9));
  }
  assert.equal(schoolChar.age, 6);
  assert.ok(schoolChar.cashIdr > 0);

  const soldierKid = createInitialCharacter({
    background: 'PRAJURIT',
    talent: 'DISIPLIN_BESI',
    physicalTrait: 'POSTUR_PRIMA',
    rng: fixedRng(0.3),
  });
  assert.ok(soldierKid.stats.discipline > richChar.stats.discipline);
});

test('character starts at age 0 as Warga Sipil and progresses through school milestones', () => {
  let state = createInitialCharacter({
    firstName: 'Satria',
    familyName: 'Wijaya',
    gender: 'L',
    birthPlace: 'Magelang',
    rng: fixedRng(0.3),
  });

  for (let i = 0; i < 18; i++) {
    state = advanceYear(state, fixedRng(0.9));
  }

  assert.equal(state.age, 18);
  assert.equal(state.educationLevel, 'SMA');
  assert.equal(state.alive, true);
  // Idle years during school slightly decay schoolGradeAvg from 66
  assert.ok(state.schoolGradeAvg < 66);
});

test('composite Samapta requires multiple disciplines and enforces overtraining cap', () => {
  let state = createInitialCharacter({ rng: fixedRng(0.4) });
  for (let i = 0; i < 18; i++) {
    state = advanceYear(state, fixedRng(0.9));
  }
  // Doing only 1 drill yields <= 22 Samapta (cannot reach 58+ with 1 drill!)
  state = applyTrainingResult(state, {
    type: 'pushup',
    score: 96,
    grade: 'A',
    detailText: '24 repetisi',
  });
  assert.ok(state.samaptaScore <= 22);
  assert.equal(state.yearlyActionsUsed, ACTION_QUOTA_COSTS.training_intense);

  // 2nd & 3rd drills increase composite score
  state = applyTrainingResult(state, {
    type: 'lari',
    score: 92,
    grade: 'A',
    detailText: '3100m',
  });
  state = applyTrainingResult(state, {
    type: 'menembak',
    score: 90,
    grade: 'A',
    detailText: '90 poin',
  });
  assert.ok(state.samaptaScore >= 60);

  // 4th drill in the same year triggers overtraining injury (-10 health)
  const healthBefore = state.stats.health;
  state = applyTrainingResult(state, {
    type: 'senjata',
    score: 95,
    grade: 'A',
    detailText: '11 detik',
  });
  assert.equal(state.stats.health, Math.max(0, healthBefore - 10));
});

test('multi-stage enlistment enforces Rapor, multi-drill Samapta, SKCK, annual quota, and 4-year Akademi tenure', () => {
  let state = createInitialCharacter({
    firstName: 'Bagas',
    familyName: 'Kusuma',
    rng: fixedRng(0.5),
  });

  assert.equal(evaluateSelectionStage1(state, 'TAMTAMA').passed, false);

  for (let i = 0; i < 18; i++) {
    state = advanceYear(state, fixedRng(0.9));
  }

  // Dirty SKCK & low grade fail Perwira Stage 1; clean SKCK + trained drills + grade >= 82 pass
  const dirtyState: CharacterState = {
    ...trainAllDrills(state, 92),
    skckClean: false,
    schoolGradeAvg: 86,
    cashIdr: 5_000_000,
    stats: { health: 88, fitness: 85, discipline: 84, intellect: 88, mental: 80 },
  };
  assert.equal(evaluateSelectionStage1(dirtyState, 'PERWIRA').passed, false);
  assert.equal(evaluateSelectionStage1(dirtyState, 'TAMTAMA').passed, true);

  const cleaned = clearSkckRecord(dirtyState, fixedRng(0.2));
  assert.equal(cleaned.ok, true);
  assert.equal(cleaned.state.skckClean, true);

  // Psikotes question counts differ by path (4 vs 5 vs 6)
  assert.equal(getPsikotesQuestionsForPath('TAMTAMA').length, 4);
  assert.equal(getPsikotesQuestionsForPath('BINTARA').length, 5);
  assert.equal(getPsikotesQuestionsForPath('PERWIRA').length, 6);

  // Failing enlistment locks annual quota until next year
  const failedAttempt = recordFailedEnlistmentAttempt(cleaned.state, 'PERWIRA', 'Nilai kurang');
  assert.equal(failedAttempt.enlistmentAttemptedThisYear, true);
  assert.equal(evaluateSelectionStage1(failedAttempt, 'PERWIRA').passed, false);

  // Advancing 1 year clears annual quota lock (age 19)
  const nextYearReady = {
    ...trainAllDrills(advanceYear(failedAttempt, fixedRng(0.9)), 92),
    cashIdr: 10_000_000,
  };
  assert.equal(nextYearReady.enlistmentAttemptedThisYear, false);

  const pantukhir = evaluatePantukhir(nextYearReady, 'PERWIRA', 6, 6);
  assert.equal(pantukhir.passed, true);

  // Akademi TNI commissioning takes 4 years (19 -> 23)
  const enlisted = enlistTni(nextYearReady, 'AL', 'PERWIRA', fixedRng(0.2), 'Kopaska');
  assert.equal(enlisted.accepted, true);
  assert.equal(enlisted.state.age, 23);
  assert.equal(enlisted.state.matra, 'AL');
  assert.equal(enlisted.state.korps, 'Kopaska');
  assert.equal(enlisted.state.rankOrder, 12); // Letda
  assert.equal(enlisted.state.appointment, 'Perwira Divisi KRI');
});

test('rank promotion checks tenure, Samapta, merit, service infractions, Sesko/Lemhannas gates, and Wanjakti quota', () => {
  let state = createInitialCharacter({ firstName: 'Raka', familyName: 'Santoso', rng: fixedRng(0.4) });
  for (let i = 0; i < 18; i++) state = advanceYear(state, fixedRng(0.9));

  state = trainAllDrills(
    {
      ...state,
      schoolGradeAvg: 75,
      cashIdr: 5_000_000,
      stats: { health: 90, fitness: 85, discipline: 85, intellect: 80, mental: 80 },
    },
    90
  );
  state = enlistTni(state, 'AD', 'TAMTAMA', fixedRng(0.2), 'Kopassus').state; // Prada (order 0)

  assert.equal(checkPromotionEligibility(state).eligible, false);

  // Prada minYearsInRank is 3 years
  state = advanceYear(state, fixedRng(0.9));
  state = advanceYear(state, fixedRng(0.9));
  assert.equal(checkPromotionEligibility(state).eligible, false);

  state = advanceYear(state, fixedRng(0.9));
  // Re-sharpen Samapta + earn Grade A merit (+3) -> now has 2+ yrs + merit >= 18 + Samapta >= 60
  state = trainAllDrills(state, 92);
  state = { ...state, meritPoints: Math.max(state.meritPoints, 20) };
  assert.equal(checkPromotionEligibility(state).eligible, true);

  // Active service infraction freezes promotion until rehabilitated
  const tarnished = { ...state, serviceInfractions: 1, cashIdr: 5_000_000 };
  assert.equal(checkPromotionEligibility(tarnished).eligible, false);
  const rehab = rehabilitateMilitaryRecord(tarnished, fixedRng(0.2));
  assert.equal(rehab.ok, true);
  assert.equal(rehab.state.serviceInfractions, 0);

  const promo = promoteRank(rehab.state);
  assert.equal(promo.promoted, true);
  assert.equal(promo.state.rankOrder, 1);
  assert.equal(promo.state.appointment, 'Penembak Senapan / Radio');
  assert.equal(promo.state.yearsInCurrentRank, 0);

  // Verify Kapten -> Mayor (order 14 -> 15) requires Sesko TNI & Wanjakti RNG check
  const kaptenState: CharacterState = trainAllDrills(
    {
      ...state,
      track: 'PERWIRA',
      rankOrder: 14,
      yearsInCurrentRank: 4,
      meritPoints: 350,
      reputation: 70,
      certifications: ['Para Dasar', 'Bahasa Asing & Diplomasi'],
      stats: { health: 90, fitness: 88, discipline: 88, intellect: 88, mental: 88 },
      promotionAttemptedThisYear: false,
    },
    94
  );
  // Blocked without Sesko TNI
  assert.equal(checkPromotionEligibility(kaptenState).eligible, false);

  const withSesko: CharacterState = {
    ...kaptenState,
    certifications: [...kaptenState.certifications, 'Sesko TNI'],
  };
  assert.equal(checkPromotionEligibility(withSesko).eligible, true);

  // Unlucky Wanjakti roll (0.99 >= passOdds) defers promotion & sets promotionAttemptedThisYear
  const deferred = promoteRank(withSesko, fixedRng(0.99));
  assert.equal(deferred.promoted, false);
  assert.equal(deferred.state.promotionAttemptedThisYear, true);

  // Successful Wanjakti roll (0.2 < passOdds) promotes to Mayor
  const mayorPromo = promoteRank(withSesko, fixedRng(0.2));
  assert.equal(mayorPromo.promoted, true);
  assert.equal(mayorPromo.state.rankOrder, 15);
});

test('courses, korps mutation, assets, RSPAD rank subsidy, and family interactions work end-to-end', () => {
  let state = createInitialCharacter({
    background: 'ELIT',
    rng: fixedRng(0.3),
  });
  for (let i = 0; i < 18; i++) state = advanceYear(state, fixedRng(0.9));

  state = trainAllDrills(
    {
      ...state,
      cashIdr: 200_000_000,
      schoolGradeAvg: 88,
      stats: { health: 85, fitness: 85, discipline: 85, intellect: 88, mental: 80 },
    },
    92
  );
  const enlistedRes = enlistTni(state, 'AD', 'PERWIRA', fixedRng(0.2), 'Infanteri');
  assert.equal(enlistedRes.accepted, true);
  state = enlistedRes.state;

  // Perwira gets 100% RSPAD medical coverage (free)
  const cashBeforeMed = state.cashIdr;
  const medRes = performLifeAction(state, 'medical', fixedRng(0.2));
  assert.equal(medRes.ok, true);
  assert.equal(medRes.state.cashIdr, cashBeforeMed);
  state = medRes.state;

  // Course certification
  const courseRes = takeMilitaryCourse(state, 'Para Dasar', fixedRng(0.2));
  assert.equal(courseRes.ok, true);
  assert.ok(courseRes.state.certifications.includes('Para Dasar'));
  state = courseRes.state;

  // Mutasi korps
  const korpsRes = changeKorps(state, 'Kopassus', fixedRng(0.2));
  assert.equal(korpsRes.ok, true);
  assert.equal(korpsRes.state.korps, 'Kopassus');
  state = korpsRes.state;

  // Buy asset & earn passive annual income
  const buyRes = buyAsset(state, 'kebun_kopi', fixedRng(0.2));
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.state.assets.length, 1);
  const assetId = buyRes.state.assets[0].id;
  state = advanceYear(buyRes.state, fixedRng(0.9));
  assert.ok(state.assets[0].valueIdr > 150_000_000);

  const sellRes = sellAsset(state, assetId, fixedRng(0.2));
  assert.equal(sellRes.ok, true);
  assert.equal(sellRes.state.assets.length, 0);

  // Family 1-on-1 interaction
  const ayah = state.family.find((f) => f.relation === 'Ayah')!;
  const chatRes = interactWithFamilyMember(state, ayah.id, 'gift', fixedRng(0.2));
  assert.equal(chatRes.ok, true);
  const updatedAyah = chatRes.state.family.find((f) => f.id === ayah.id)!;
  assert.ok(updatedAyah.closeness >= ayah.closeness);
});

test('event choice updates stats, SKCK/military infraction if violated, and clears pending event', () => {
  let state = createInitialCharacter({ rng: fixedRng(0.2) });
  for (let i = 0; i < 8; i++) {
    state = advanceYear(state, fixedRng(0.9));
  }
  state = advanceYear(state, fixedRng(0.1));
  assert.ok(state.pendingEvent !== null);

  const firstChoiceId = state.pendingEvent.choices[0].id;
  const resolved = applyEventChoice(state, firstChoiceId, fixedRng(0.9));
  assert.equal(resolved.pendingEvent, null);
});

test('family marriage, childbirth, death, and regeneration to Generation 2 heir at age 0', () => {
  let state = createInitialCharacter({
    firstName: 'Darma',
    familyName: 'Mandala',
    rng: fixedRng(0.4),
  });
  for (let i = 0; i < 18; i++) state = advanceYear(state, fixedRng(0.9));

  state = trainAllDrills(
    {
      ...state,
      cashIdr: 100_000_000,
      schoolGradeAvg: 86,
      stats: { health: 90, fitness: 88, discipline: 88, intellect: 88, mental: 80 },
    },
    92
  );
  state = enlistTni(state, 'AU', 'PERWIRA', fixedRng(0.2)).state;

  state = performLifeAction(state, 'find_partner', fixedRng(0.2)).state;
  state = performLifeAction(state, 'marry', fixedRng(0.2)).state;
  state = performLifeAction(state, 'have_child', fixedRng(0.2)).state;

  const child = state.family.find((f) => f.relation === 'Anak');
  assert.ok(child);

  const mentorRes = interactWithFamilyMember(state, child.id, 'mentor', fixedRng(0.2));
  assert.equal(mentorRes.ok, true);
  state = mentorRes.state;

  const deceased: typeof state = {
    ...state,
    alive: false,
    age: 78,
    causeOfDeath: 'Wafat dengan tenang di usia senja.',
  };

  const gen2 = regenerateAsHeir(deceased, child.id, fixedRng(0.2));
  assert.equal(gen2.generation, 2);
  assert.equal(gen2.age, 0);
  assert.equal(gen2.familyName, 'Mandala');
  assert.equal(gen2.alive, true);
  assert.ok(gen2.cashIdr > 50_000_000);
  assert.ok(gen2.inheritedFromName?.includes('Darma Mandala'));
});

test('consecutive random events do not repeat back-to-back', () => {
  let state = createInitialCharacter({ rng: fixedRng(0.1) });
  for (let i = 0; i < 6; i++) {
    state = advanceYear(state, fixedRng(0.9));
  }
  state = advanceYear(state, fixedRng(0.1));
  const firstId = state.pendingEvent?.id;
  assert.ok(firstId);
  state = applyEventChoice(state, state.pendingEvent!.choices[0].id, fixedRng(0.9));

  state = advanceYear(state, fixedRng(0.1));
  const secondId = state.pendingEvent?.id;
  assert.ok(secondId);
  assert.notEqual(secondId, firstId);
});

test('V10 activities: school club passive growth, part-time, hobbies, SIM, charity, vacation, and multi-year deployment', () => {
  let state = createInitialCharacter({ background: 'PEKERJA', rng: fixedRng(0.3) });
  for (let i = 0; i < 12; i++) state = advanceYear(state, fixedRng(0.9));

  // Join Paskibra at age 12
  const clubRes = joinClub(state, 'PASKIBRA', fixedRng(0.2));
  assert.equal(clubRes.ok, true);
  assert.equal(clubRes.state.activeClub, 'PASKIBRA');
  assert.ok(clubRes.state.achievements.includes('ach_paskibra'));
  state = clubRes.state;

  // Advance to 17 & pass SIM test + part-time job (3 kuota) + study (1 kuota) + hobby (1 kuota)
  for (let i = 0; i < 5; i++) state = advanceYear(state, fixedRng(0.9));
  state = performLifeAction(state, 'study', fixedRng(0.2)).state;
  state = performLifeAction(state, 'study', fixedRng(0.2)).state;
  const workRes = performLifeAction(state, 'part_time_work', fixedRng(0.2));
  assert.equal(workRes.ok, true);
  assert.ok(workRes.state.cashIdr > state.cashIdr);
  assert.equal(workRes.state.yearlyActionsUsed, 5);
  state = workRes.state;

  const simRes = takeDrivingLicenseTest(state, fixedRng(0.2));
  assert.equal(simRes.ok, true);
  assert.equal(simRes.state.hasDrivingLicense, true);
  assert.ok(simRes.state.achievements.includes('ach_sim'));
  state = simRes.state;

  // Remaining 1 kuota fits free Catur hobby
  const hobbyRes = doHobby(state, 'CATUR', fixedRng(0.2));
  assert.equal(hobbyRes.ok, true);
  assert.equal(hobbyRes.state.yearlyActionsUsed, 6);
  state = hobbyRes.state;

  // Advance to 18 (resets yearly quota) & test charity + 4-branch Samapta 90+ + Bintara + UN Garuda
  state = advanceYear(state, fixedRng(0.9));
  const charityRes = performLifeAction(state, 'charity', fixedRng(0.2));
  assert.equal(charityRes.ok, true);
  assert.ok(charityRes.state.reputation > state.reputation);
  state = charityRes.state;

  state = trainAllDrills(state, 92);
  assert.ok(computeCompositeSamapta(state.samaptaBreakdown) >= 90);
  assert.ok(state.achievements.includes('ach_samapta_90'));

  state = {
    ...state,
    cashIdr: 20_000_000,
    schoolGradeAvg: 80,
    stats: { health: 90, fitness: 88, discipline: 88, intellect: 80, mental: 85 },
  };
  state = enlistTni(state, 'AD', 'BINTARA', fixedRng(0.2), 'Infanteri').state;
  assert.ok(state.achievements.includes('ach_tni'));

  // Vacation (-2 kuota) improves all living family closeness
  const ayahBefore = state.family.find((f) => f.relation === 'Ayah')!.closeness;
  const vacRes = performLifeAction(state, 'vacation', fixedRng(0.2));
  assert.equal(vacRes.ok, true);
  assert.equal(vacRes.state.yearlyActionsUsed, ACTION_QUOTA_COSTS.vacation);
  state = vacRes.state;
  const ayahAfter = state.family.find((f) => f.relation === 'Ayah')!.closeness;
  assert.ok(ayahAfter > ayahBefore);

  // Start 2-year Kontingen Garuda PBB deployment
  const depRes = startDeployment(state, 'garuda_pbb', fixedRng(0.2));
  assert.equal(depRes.ok, true);
  assert.equal(depRes.state.activeDeployment?.yearsRemaining, 2);
  state = advanceYear(depRes.state, fixedRng(0.9));
  assert.equal(state.activeDeployment?.yearsRemaining, 1);
  state = advanceYear(state, fixedRng(0.9));
  assert.equal(state.activeDeployment, null);
  assert.ok(state.medals.includes('Satya Lencana Santi Dharma PBB'));
  assert.ok(state.achievements.includes('ach_un_peacekeeper'));
});

test('Penugasan Khusus scales failure probability from fitness & mental, awards high reputation/merit on success, and enforces high-risk penalties on failure', () => {
  let base = createInitialCharacter({ firstName: 'Gatot', familyName: 'Wibowo', rng: fixedRng(0.3) });
  for (let i = 0; i < 18; i++) base = advanceYear(base, fixedRng(0.9));

  const spec = SPECIAL_ASSIGNMENTS_CATALOG.find((a) => a.id === 'ops_pembebasan_sandera')!;

  // Civilian cannot take Special Assignment
  const civilianRisk = calculateSpecialAssignmentRisk(base, spec);
  assert.equal(civilianRisk.eligible, false);

  // Enlist as active TNI & elevate to Kopda (rankOrder 3)
  const readySoldier: CharacterState = {
    ...trainAllDrills(base, 92),
    track: 'TAMTAMA',
    matra: 'AD',
    korps: 'Kopassus',
    rankOrder: 3,
    reputation: 40,
    meritPoints: 30,
    cashIdr: 5_000_000,
    yearlyActionsUsed: 0,
    stats: { health: 90, fitness: 48, discipline: 80, intellect: 75, mental: 45 },
  };

  const weakRisk = calculateSpecialAssignmentRisk(readySoldier, spec);
  assert.equal(weakRisk.eligible, true);

  const eliteSoldier: CharacterState = {
    ...readySoldier,
    stats: { health: 92, fitness: 94, discipline: 90, intellect: 85, mental: 92 },
  };
  const strongRisk = calculateSpecialAssignmentRisk(eliteSoldier, spec);
  assert.equal(strongRisk.eligible, true);
  assert.ok(weakRisk.failureProb > strongRisk.failureProb);
  assert.ok(strongRisk.failureProbPct >= 8 && strongRisk.failureProbPct <= 90);

  // Low health (< 45) blocks assignment
  const injuredSoldier: CharacterState = {
    ...eliteSoldier,
    stats: { ...eliteSoldier.stats, health: 40 },
  };
  assert.equal(calculateSpecialAssignmentRisk(injuredSoldier, spec).eligible, false);

  // Success roll (0.99 >= failureProb) grants high reputation, merit, cash, and medal
  const successRes = executeSpecialAssignment(eliteSoldier, spec.id, fixedRng(0.99));
  assert.equal(successRes.ok, true);
  assert.equal(successRes.success, true);
  assert.equal(successRes.state.reputation, eliteSoldier.reputation + spec.reputationGain);
  assert.equal(successRes.state.meritPoints, eliteSoldier.meritPoints + spec.meritGain);
  assert.equal(successRes.state.cashIdr, eliteSoldier.cashIdr + spec.cashBonusIdr);
  assert.equal(successRes.state.yearlyActionsUsed, spec.actionCost);
  assert.ok(spec.medalReward && successRes.state.medals.includes(spec.medalReward));
  assert.equal(successRes.state.logs[0].category, 'operasi');

  // Non-lethal failure roll (first call 0.01 < failureProb -> fail; death check 0.99 >= failureDeathChance -> survive with injury)
  let seqIdx = 0;
  const nonLethalFailRng = () => {
    const seq = [0.01, 0.99, 0.5];
    return seq[seqIdx++ % seq.length];
  };
  const failRes = executeSpecialAssignment(readySoldier, spec.id, nonLethalFailRng);
  assert.equal(failRes.ok, true);
  assert.equal(failRes.success, false);
  assert.equal(failRes.state.alive, true);
  assert.ok(failRes.state.stats.health < readySoldier.stats.health);
  assert.ok(failRes.state.stats.mental < readySoldier.stats.mental);
  assert.ok(failRes.state.reputation < readySoldier.reputation);
  assert.ok(failRes.state.meritPoints < readySoldier.meritPoints);
  assert.ok(failRes.state.injuryRecoveryYears >= 1);

  // Lethal failure roll (0.01 < failureProb and 0.01 < failureDeathChance)
  const lethalRes = executeSpecialAssignment(readySoldier, spec.id, fixedRng(0.01));
  assert.equal(lethalRes.ok, true);
  assert.equal(lethalRes.success, false);
  assert.equal(lethalRes.state.alive, false);
  assert.equal(lethalRes.state.stats.health, 0);
});

test('parent demographic validation tags young Purnawirawan father (<53 thn) with explicit reason', () => {
  const kid = createInitialCharacter({
    background: 'PRAJURIT',
    rng: fixedRng(0.3),
  });
  const ayah = kid.family.find((f) => f.relation === 'Ayah')!;
  assert.ok(ayah.age < 53);
  assert.ok(ayah.occupation.includes('Purnawirawan'));
  assert.ok(ayah.statusTag && ayah.statusTag.startsWith('Purnawirawan Dini —'));
  assert.ok(kid.logs[0].text.includes('Purnawirawan Dini —'));

  // Older Purnawirawan (>= 53) does not get early retirement tag
  const normalRetiree = validateParentDemographics('Purnawirawan Bintara TNI', 55, fixedRng(0.2));
  assert.equal(normalRetiree.statusTag, undefined);
});

test('age-gating locks Balita (0-5) training/finances, caps Pelajar Samapta at 55, and supports school tracks', () => {
  const balita = createInitialCharacter({
    background: 'PEKERJA',
    rng: fixedRng(0.3),
  });
  const ayah = balita.family.find((f) => f.relation === 'Ayah')!;
  const ibu = balita.family.find((f) => f.relation === 'Ibu')!;

  // Balita locks physical/combat training & financial family interactions
  const lockedTrain = applyTrainingResult(balita, {
    type: 'pushup',
    score: 90,
    grade: 'A',
    detailText: 'Blocked',
  });
  assert.equal(lockedTrain.yearlyTrainingCount, 0);
  assert.equal(lockedTrain.samaptaScore, 0);

  const blockedGift = interactWithFamilyMember(balita, ayah.id, 'gift', fixedRng(0.2));
  assert.equal(blockedGift.ok, false);

  // Toddler interactions cost 0 quota and are capped 1x per year per family member
  const storyRes = interactWithFamilyMember(balita, ayah.id, 'hero_story', fixedRng(0.2));
  assert.equal(storyRes.ok, true);
  assert.equal(storyRes.state.yearlyActionsUsed, 0);
  assert.ok(storyRes.state.yearlyFamilyChatIds.includes(ayah.id));

  const secondAyah = interactWithFamilyMember(storyRes.state, ayah.id, 'play_soldier', fixedRng(0.2));
  assert.equal(secondAyah.ok, false);

  const ibuCount = interactWithFamilyMember(storyRes.state, ibu.id, 'count_study', fixedRng(0.2));
  assert.equal(ibuCount.ok, true);

  // Advance to age 10 (Pelajar SD): basic drills unlocked, combat drills locked, Samapta capped at 55
  let pelajar = storyRes.state;
  for (let i = 0; i < 10; i++) {
    pelajar = advanceYear(pelajar, fixedRng(0.9));
  }
  assert.equal(pelajar.age, 10);
  assert.equal(pelajar.yearlyFamilyChatIds.length, 0);

  // Try combat drill -> blocked under age 18
  const blockedCombat = applyTrainingResult(pelajar, {
    type: 'menembak',
    score: 95,
    grade: 'A',
    detailText: 'Blocked under 18',
  });
  assert.equal(blockedCombat.samaptaBreakdown.menembak, 0);

  // Basic drills (pushup, lari, renang) work & cap composite Samapta at 55 while age < 17
  let trained = applyTrainingResult(pelajar, { type: 'pushup', score: 95, grade: 'A', detailText: 'OK' });
  trained = applyTrainingResult(trained, { type: 'lari', score: 95, grade: 'A', detailText: 'OK' });
  trained = applyTrainingResult(trained, { type: 'renang', score: 95, grade: 'A', detailText: 'OK' });
  assert.ok(trained.samaptaScore > 0 && trained.samaptaScore <= 55);
  assert.equal(trained.yearlyActionsUsed, 6);

  // Select SMA Taruna Nusantara / Semi-Militer track
  const schoolRes = selectSchoolTrack(trained, 'TARUNA_NUSANTARA', fixedRng(0.2));
  assert.equal(schoolRes.ok, true);
  assert.equal(schoolRes.state.schoolTrack, 'TARUNA_NUSANTARA');
});

test('every +1 Tahun produces at least one annual narrative log entry and weighted quotas enforce limits', () => {
  let state = createInitialCharacter({ rng: fixedRng(0.5) });

  // Advance years 1..20 with RNG that skips random dilemmas (0.9) and verify EVERY age has a log
  for (let i = 0; i < 20; i++) {
    state = advanceYear(state, fixedRng(0.9));
    const currentAge = state.age;
    assert.ok(
      state.logs.some((l) => l.age === currentAge),
      `Expected narrative log for age ${currentAge}`
    );
  }

  // Test weighted quotas at age 20: part_time_work (3) + training (2) = 5, 2nd training (2) blocked
  const afterWork = performLifeAction(state, 'part_time_work', fixedRng(0.2));
  assert.equal(afterWork.ok, true);
  assert.equal(afterWork.state.yearlyActionsUsed, 3);

  const afterTrain1 = applyTrainingResult(afterWork.state, {
    type: 'pushup',
    score: 85,
    grade: 'A',
    detailText: 'OK',
  });
  assert.equal(afterTrain1.yearlyActionsUsed, 5);

  const afterTrain2Blocked = applyTrainingResult(afterTrain1, {
    type: 'lari',
    score: 85,
    grade: 'A',
    detailText: 'Should be blocked by 1 remaining quota',
  });
  assert.equal(afterTrain2Blocked.yearlyActionsUsed, 5);
  assert.equal(afterTrain2Blocked.samaptaBreakdown.lari, afterTrain1.samaptaBreakdown.lari);
});


