import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionsPanel } from './components/ActionsPanel';
import { AssetsPanel } from './components/AssetsPanel';
import { CareerPanel } from './components/CareerPanel';
import { DynastyModal } from './components/DynastyModal';
import { EndOfLifeModal } from './components/EndOfLifeModal';
import { FamilyPanel } from './components/FamilyPanel';
import { LifeLogPanel } from './components/LifeLogPanel';
import { PhysicalTrainingArena } from './components/PhysicalTrainingArena';
import { TitleScreen, type StartNewOptions } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import {
  advanceYear,
  applyEventChoice,
  applyTrainingResult,
  buildAncestorRecord,
  buyAsset,
  changeKorps,
  clearSkckRecord,
  createInitialCharacter,
  doHobby,
  EMPTY_SAMAPTA_BREAKDOWN,
  enlistTni,
  executeSpecialAssignment,
  getFullName,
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
  type FamilyInteractionType,
  type LifeActionId,
} from './game/engine';
import { getDefaultAppointment } from './game/ranks';
import type {
  AncestorRecord,
  CharacterState,
  ClubId,
  GameScreenState,
  HobbyId,
  Matra,
  SchoolTrack,
  TrainingResult,
} from './game/types';
import { tacticalAudio } from './utils/audio';

type RightTab = 'aksi' | 'latihan' | 'karier' | 'keluarga' | 'aset';

const SAVE_KEY = 'saptamarga_tni_save_v1';

interface SavedData {
  character: CharacterState;
  ancestors: AncestorRecord[];
}

function hydrateCharacter(rawChar: CharacterState): CharacterState {
  const defaults = createInitialCharacter({
    firstName: rawChar.firstName,
    familyName: rawChar.familyName,
    gender: rawChar.gender,
    birthPlace: rawChar.birthPlace,
  });

  return {
    ...defaults,
    ...rawChar,
    background: rawChar.background ?? 'PEKERJA',
    talent: rawChar.talent ?? 'ATLETIS',
    physicalTrait: rawChar.physicalTrait ?? 'POSTUR_PRIMA',
    dreamMatra: rawChar.dreamMatra ?? 'BEBAS',
    assets: Array.isArray(rawChar.assets) ? rawChar.assets : [],
    skckClean: typeof rawChar.skckClean === 'boolean' ? rawChar.skckClean : true,
    violationsCount: rawChar.violationsCount ?? 0,
    korps: rawChar.korps ?? null,
    appointment:
      rawChar.appointment ??
      getDefaultAppointment(rawChar.rankOrder ?? -1, rawChar.matra ?? null),
    certifications: Array.isArray(rawChar.certifications) ? rawChar.certifications : [],
    reputation: typeof rawChar.reputation === 'number' ? rawChar.reputation : 50,
    hasDrivingLicense: typeof rawChar.hasDrivingLicense === 'boolean' ? rawChar.hasDrivingLicense : false,
    activeClub: rawChar.activeClub ?? null,
    achievements: Array.isArray(rawChar.achievements) ? rawChar.achievements : [],
    activeDeployment: rawChar.activeDeployment ?? null,
    schoolTrack: rawChar.schoolTrack ?? 'NEGERI',
    yearlyFamilyChatIds: Array.isArray(rawChar.yearlyFamilyChatIds)
      ? rawChar.yearlyFamilyChatIds
      : [],
    schoolGradeAvg: typeof rawChar.schoolGradeAvg === 'number' ? rawChar.schoolGradeAvg : 66,
    samaptaBreakdown: {
      ...EMPTY_SAMAPTA_BREAKDOWN,
      ...(rawChar.samaptaBreakdown ?? {}),
    },
    serviceInfractions: rawChar.serviceInfractions ?? 0,
    enlistmentAttemptedThisYear: Boolean(rawChar.enlistmentAttemptedThisYear),
    promotionAttemptedThisYear: Boolean(rawChar.promotionAttemptedThisYear),
    injuryRecoveryYears: rawChar.injuryRecoveryYears ?? 0,
    family: Array.isArray(rawChar.family)
      ? rawChar.family.map((m) => {
          const base = {
            ...m,
            closeness: typeof m.closeness === 'number' ? m.closeness : 80,
          };
          if (base.relation === 'Ayah' && base.alive && !base.statusTag) {
            const demo = validateParentDemographics(base.occupation, base.age);
            return { ...base, occupation: demo.occupation, statusTag: demo.statusTag };
          }
          return base;
        })
      : defaults.family,
  };
}

function loadSaved(): SavedData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedData;
    if (parsed && parsed.character && typeof parsed.character.age === 'number') {
      return {
        character: hydrateCharacter(parsed.character),
        ancestors: Array.isArray(parsed.ancestors) ? parsed.ancestors : [],
      };
    }
  } catch {
    // ignore corrupted save
  }
  return null;
}

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<SavedData | null>(() =>
    loadSaved()
  );
  const [screen, setScreen] = useState<GameScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [character, setCharacter] = useState<CharacterState>(() => {
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    if (params?.get('autostart') === '1') {
      return createInitialCharacter({
        firstName: 'Satria',
        familyName: 'Wijaya',
        gender: 'L',
        birthPlace: 'Magelang',
      });
    }
    return createInitialCharacter();
  });

  const [ancestors, setAncestors] = useState<AncestorRecord[]>([]);
  const [activeTab, setActiveTab] = useState<RightTab>('aksi');
  const [notice, setNotice] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [showDynasty, setShowDynasty] = useState(false);
  const tabScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (tabScrollRef.current) {
      tabScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // Sync game state to body[data-state]
  useEffect(() => {
    const bodyState: GameScreenState =
      screen === 'playing' && !character.alive ? 'gameover' : screen;
    document.body.dataset.state = bodyState;
  }, [screen, character.alive]);

  // Persist active run to localStorage
  useEffect(() => {
    if (screen === 'playing') {
      const payload: SavedData = { character, ancestors };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        setSavedSnapshot(payload);
      } catch {
        // ignore storage quota errors
      }
    }
  }, [character, ancestors, screen]);

  const showToast = useCallback((msg: string) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleStartNew = (opts: StartNewOptions) => {
    tacticalAudio.playFanfare();
    const fresh = createInitialCharacter(opts);
    setCharacter(fresh);
    setAncestors([]);
    setActiveTab('aksi');
    setNotice(null);
    setScreen('playing');
  };

  const handleContinueSaved = () => {
    if (!savedSnapshot) return;
    tacticalAudio.playClick();
    setCharacter(hydrateCharacter(savedSnapshot.character));
    setAncestors(savedSnapshot.ancestors ?? []);
    setActiveTab('aksi');
    setScreen('playing');
  };

  const handleAdvanceYear = () => {
    tacticalAudio.playClick();
    setCharacter((prev) => advanceYear(prev));
  };

  const handleResolveEvent = (choiceId: string) => {
    tacticalAudio.playClick();
    setCharacter((prev) => applyEventChoice(prev, choiceId));
  };

  const handleEnlist = (
    matra: Matra,
    path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
    korpsId: string
  ) => {
    const res = enlistTni(character, matra, path, Math.random, korpsId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.accepted) {
      tacticalAudio.playFanfare();
    } else {
      tacticalAudio.playMiss();
    }
  };

  const handlePromote = () => {
    const res = promoteRank(character);
    setCharacter(res.state);
    showToast(res.message);
    if (res.promoted) {
      tacticalAudio.playFanfare();
    } else {
      tacticalAudio.playMiss();
    }
  };

  const handleTakeCourse = (courseId: string) => {
    const res = takeMilitaryCourse(character, courseId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleChangeKorps = (korpsId: string) => {
    const res = changeKorps(character, korpsId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playClick();
  };

  const handleBuyAsset = (catalogId: string) => {
    const res = buyAsset(character, catalogId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleSellAsset = (assetId: string) => {
    const res = sellAsset(character, assetId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleClearSkck = () => {
    const res = clearSkckRecord(character);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleRehabilitateDiscipline = () => {
    const res = rehabilitateMilitaryRecord(character);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleRecordEnlistmentFail = (
    path: 'TAMTAMA' | 'BINTARA' | 'PERWIRA',
    reasonText: string
  ) => {
    const nextState = recordFailedEnlistmentAttempt(character, path, reasonText);
    setCharacter(nextState);
    tacticalAudio.playMiss();
    showToast('Gugur seleksi TNI. Kuota pendaftaran tahun ini telah habis.');
  };

  const handleInteractMember = (
    memberId: string,
    interaction: FamilyInteractionType
  ) => {
    const res = interactWithFamilyMember(character, memberId, interaction);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleCompleteTraining = useCallback(
    (result: TrainingResult) => {
      setCharacter((prev) => {
        const next = applyTrainingResult(prev, result);
        if (next.yearlyTrainingCount > 3 && prev.yearlyTrainingCount >= 3) {
          showToast('Overtraining! Memaksakan latihan tambahan memicu cedera otot (-10 Kesehatan).');
        } else {
          showToast(
            `Latihan selesai: Nilai ${result.grade} (${result.score}/100) · Samapta Terpadu: ${next.samaptaScore}/100`
          );
        }
        return next;
      });
    },
    [showToast]
  );

  const handleAction = (id: LifeActionId) => {
    const res = performLifeAction(character, id);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) {
      tacticalAudio.playHit();
    } else {
      tacticalAudio.playMiss();
    }
  };

  const handleJoinClub = (clubId: ClubId) => {
    const res = joinClub(character, clubId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleSelectSchoolTrack = (schoolTrack: SchoolTrack) => {
    const res = selectSchoolTrack(character, schoolTrack);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleDoHobby = (hobbyId: HobbyId) => {
    const res = doHobby(character, hobbyId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playHit();
    else tacticalAudio.playMiss();
  };

  const handleTakeDrivingLicense = () => {
    const res = takeDrivingLicenseTest(character);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playFanfare();
    else tacticalAudio.playMiss();
  };

  const handleStartDeployment = (deploymentId: string) => {
    const res = startDeployment(character, deploymentId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok) tacticalAudio.playFanfare();
    else tacticalAudio.playMiss();
  };

  const handleExecuteSpecialAssignment = (assignmentId: string) => {
    const res = executeSpecialAssignment(character, assignmentId);
    setCharacter(res.state);
    showToast(res.message);
    if (res.ok && res.success) tacticalAudio.playFanfare();
    else tacticalAudio.playMiss();
  };

  const handleContinueAsHeir = (heirId?: string) => {
    tacticalAudio.playFanfare();
    const record = buildAncestorRecord(character);
    const nextGen = regenerateAsHeir(character, heirId);
    setAncestors((prev) => [record, ...prev]);
    setCharacter(nextGen);
    setActiveTab('aksi');
    showToast(
      `Chapter Generasi ke-${nextGen.generation} dimulai sebagai ${getFullName(nextGen)}!`
    );
  };

  const handleToggleMute = () => {
    const next = !muted;
    tacticalAudio.muted = next;
    setMuted(next);
  };

  if (screen === 'title') {
    const savedSummary = savedSnapshot
      ? `${getFullName(savedSnapshot.character)} · Usia ${savedSnapshot.character.age}`
      : null;

    return (
      <TitleScreen
        hasSavedRun={Boolean(savedSnapshot)}
        savedSummary={savedSummary}
        onStartNew={handleStartNew}
        onContinueSaved={handleContinueSaved}
      />
    );
  }

  return (
    <div className="bg-topo-grid flex min-h-screen flex-col bg-[#111512] text-[#E8E6DF] lg:h-screen lg:overflow-hidden">
      <TopHud
        character={character}
        muted={muted}
        ancestorCount={ancestors.length}
        onToggleMute={handleToggleMute}
        onOpenDynasty={() => setShowDynasty(true)}
        onReturnTitle={() => setScreen('title')}
      />

      {notice && (
        <div
          role="status"
          className="border-b border-[#4A5838] bg-[#1F2A1C] px-6 py-2 text-center text-xs font-medium text-[#F3F1EB]"
        >
          {notice}
        </div>
      )}

      {/* Main Two-Column Tactical Workspace */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 p-4 sm:p-5 lg:min-h-0 lg:grid-cols-12">
        {/* Left: Life Chronology & Active Events */}
        <div className="flex max-h-[44vh] flex-col lg:col-span-5 lg:max-h-none lg:min-h-0">
          <LifeLogPanel
            character={character}
            onAdvanceYear={handleAdvanceYear}
            onResolveEvent={handleResolveEvent}
          />
        </div>

        {/* Right: Modular Command Tabs */}
        <section className="flex flex-col overflow-hidden rounded-lg border border-[#2C352D] bg-[#141915] lg:col-span-7 lg:min-h-0">
          <nav
            aria-label="Menu Simulasi"
            className="grid grid-cols-5 gap-1 border-b border-[#2C352D] bg-[#111512] p-1.5"
          >
            {(
              [
                { id: 'aksi', label: 'Aksi' },
                { id: 'latihan', label: 'Latihan' },
                { id: 'karier', label: 'Karier' },
                { id: 'keluarga', label: 'Relasi' },
                { id: 'aset', label: 'Aset' },
              ] as { id: RightTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    tacticalAudio.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`rounded-md px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-[#C99A2E] text-[#111512]'
                      : 'text-[#B2BBB0] hover:bg-[#1D241E] hover:text-[#F3F1EB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div ref={tabScrollRef} className="dossier-scroll flex-1 overflow-y-auto p-4 sm:p-5">
            {activeTab === 'aksi' && (
              <ActionsPanel
                character={character}
                onAction={handleAction}
                onSelectSchoolTrack={handleSelectSchoolTrack}
                onJoinClub={handleJoinClub}
                onDoHobby={handleDoHobby}
                onTakeDrivingLicense={handleTakeDrivingLicense}
                onClearSkck={handleClearSkck}
                onRehabilitateDiscipline={handleRehabilitateDiscipline}
                onExecuteSpecialAssignment={handleExecuteSpecialAssignment}
                onOpenTraining={() => setActiveTab('latihan')}
              />
            )}
            {activeTab === 'latihan' && (
              <PhysicalTrainingArena
                age={character.age}
                samaptaScore={character.samaptaScore}
                samaptaBreakdown={character.samaptaBreakdown}
                yearlyTrainingCount={character.yearlyTrainingCount}
                yearlyActionsUsed={character.yearlyActionsUsed}
                fitnessStat={character.stats.fitness}
                rankOrder={character.rankOrder}
                track={character.track}
                onCompleteTraining={handleCompleteTraining}
              />
            )}
            {activeTab === 'karier' && (
              <CareerPanel
                character={character}
                onEnlist={handleEnlist}
                onRecordEnlistmentFail={handleRecordEnlistmentFail}
                onPromote={handlePromote}
                onTakeCourse={handleTakeCourse}
                onChangeKorps={handleChangeKorps}
                onStartDeployment={handleStartDeployment}
                onExecuteSpecialAssignment={handleExecuteSpecialAssignment}
                onOpenTraining={() => setActiveTab('latihan')}
              />
            )}
            {activeTab === 'keluarga' && (
              <FamilyPanel
                character={character}
                onAction={handleAction}
                onInteractMember={handleInteractMember}
              />
            )}
            {activeTab === 'aset' && (
              <AssetsPanel
                character={character}
                onBuyAsset={handleBuyAsset}
                onSellAsset={handleSellAsset}
              />
            )}
          </div>
        </section>
      </main>

      {/* Dynasty Modal */}
      {showDynasty && (
        <DynastyModal
          ancestors={ancestors}
          onClose={() => setShowDynasty(false)}
        />
      )}

      {/* End of Life / Regenerate Heir Modal */}
      {!character.alive && (
        <EndOfLifeModal
          character={character}
          onContinueAsHeir={handleContinueAsHeir}
          onStartFresh={() => setScreen('title')}
        />
      )}
    </div>
  );
}
