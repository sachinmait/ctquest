import {getMathGame} from '@/features/maths/catalog';
import {sanitizeLearningAnswers} from '@/features/learning/catalog';
import { sanitizeAdventureDrafts, type FieldRecord } from '@/features/adventures/catalog';
import { getStudio, validStudioValues, type StudioId } from '@/features/studio/catalog';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isActiveGame } from '@/features/arcade/release';
import { getMissionLessonConfig } from '@/data/missions/registry';
import type { CompanionId } from '@/features/companions/companions';
import type { MissionLessonConfig } from '@/features/worksheets/types';
import {
  clearLocalEnvelope,
  computeMissionProgress,
  createDefaultEnvelope,
  createEmptyDraft,
  loadLocalEnvelope,
  reconcileChoiceChecks,
  sanitizeAlias,
  saveLocalEnvelope,
  type ContrastMode,
  type FontScale,
  type MissionDraft,
  type ProgressEnvelope,
  type StorageStatus,
} from './storage';

interface ProgressContextValue {
  envelope: ProgressEnvelope;
  storageStatus: StorageStatus;
  setCompanion: (id: CompanionId) => void;
  setAlias: (alias: string) => void;
  setGuestMode: (guest: boolean) => void;
  setFontScale: (scale: FontScale) => void;
  setContrastMode: (mode: ContrastMode) => void;
  setReducedMotion: (reduced: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setJourneyMode: (mode: 'guided' | 'free') => void;
  recordLearningAnswer: (id:string, answer:number) => void;
  saveAdventure: (key: string, draft: FieldRecord) => void;
  saveStudio: (id: StudioId, values: number[], saved: boolean) => void;
  completeMathLevel: (id:string,level:number)=>void;
  completeGameLevel: (missionId: string, level: number) => void;
  setLastVisitedRoute: (route: string) => void;
  getMissionDraft: (config: MissionLessonConfig) => MissionDraft;
  saveMissionDraft: (config: MissionLessonConfig, update: (draft: MissionDraft) => MissionDraft) => void;
  resetMissionDraft: (config: MissionLessonConfig) => void;
  setTeacherReviewed: (config: MissionLessonConfig, reviewed: boolean) => void;
  importEnvelope: (nextEnvelope: ProgressEnvelope) => void;
  clearAllLocalData: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => {
    const loaded = loadLocalEnvelope();
    return { ...loaded, envelope: reconcileChoiceChecks(loaded.envelope, getMissionLessonConfig) };
  }, []);
  const [envelope, setEnvelope] = useState<ProgressEnvelope>(initial.envelope);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>(initial.status);

  const persist = useCallback((updater: (prev: ProgressEnvelope) => ProgressEnvelope) => {
    setEnvelope((prev) => {
      const next = updater(prev);
      const result = saveLocalEnvelope(next);
      setStorageStatus((prevStatus) =>
        prevStatus === 'unavailable' && next.guestMode ? 'unavailable' : result,
      );
      return next;
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = envelope.preferences.fontScale;
    root.dataset.contrast = envelope.preferences.contrastMode;
    root.dataset.reducedMotion = envelope.preferences.reducedMotion ? 'true' : 'false';
  }, [
    envelope.preferences.fontScale,
    envelope.preferences.contrastMode,
    envelope.preferences.reducedMotion,
  ]);

  const setCompanion = useCallback(
    (companionId: CompanionId) => {
      persist((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, companionId },
      }));
    },
    [persist],
  );

  const setAlias = useCallback(
    (alias: string) => {
      persist((prev) => ({ ...prev, alias: sanitizeAlias(alias) }));
    },
    [persist],
  );

  const setGuestMode = useCallback(
    (guestMode: boolean) => {
      if (guestMode) {
        setEnvelope((prev) => ({ ...prev, guestMode: true }));
        setStorageStatus('guest-only');
      } else {
        persist((prev) => ({ ...prev, guestMode: false }));
      }
    },
    [persist],
  );

  const setFontScale = useCallback(
    (fontScale: FontScale) => {
      persist((prev) => ({ ...prev, preferences: { ...prev.preferences, fontScale } }));
    },
    [persist],
  );

  const setContrastMode = useCallback(
    (contrastMode: ContrastMode) => {
      persist((prev) => ({ ...prev, preferences: { ...prev.preferences, contrastMode } }));
    },
    [persist],
  );

  const setReducedMotion = useCallback(
    (reducedMotion: boolean) => {
      persist((prev) => ({ ...prev, preferences: { ...prev.preferences, reducedMotion } }));
    },
    [persist],
  );

  const setJourneyMode = useCallback((journeyMode:'guided'|'free')=>{
    persist(prev=>({...prev,preferences:{...prev.preferences,journeyMode}}));
  },[persist]);

  const setAudioEnabled = useCallback(
    (audioEnabled: boolean) => {
      persist((prev) => ({ ...prev, preferences: { ...prev.preferences, audioEnabled } }));
    },
    [persist],
  );

  const setLastVisitedRoute = useCallback(
    (route: string) => {
      persist((prev) =>
        prev.lastVisitedRoute === route ? prev : { ...prev, lastVisitedRoute: route },
      );
    },
    [persist],
  );

  // Game achievements are separate from curriculum checks and human-reviewed evidence.
  const completeGameLevel = useCallback((missionId:string,level:number)=>{
    if(!isActiveGame(missionId)||!Number.isInteger(level)||level<1||level>3)return;
    persist(prev=>{
      const existing=prev.arcadeProgress?.[missionId]??[];
      if(existing.includes(level))return prev;
      return {...prev,arcadeProgress:{...prev.arcadeProgress,[missionId]:[...existing,level].sort((a,b)=>a-b)},lastVisitedRoute:`/play/${missionId}`};
    });
  },[persist]);

  const completeMathLevel=useCallback((id:string,level:number)=>{
    const g=getMathGame(id);
    if(!g||!Number.isInteger(level)||level<1||level>g.levels.length)return;
    persist(prev=>{
      const existing=prev.mathProgress?.[id]??[];
      return {...prev,mathProgress:{...prev.mathProgress,[id]:[...new Set([...existing,level])].sort((a,b)=>a-b)},lastVisitedRoute:'/maths/play/'+id+'?level='+level};
    });
  },[persist]);

  const recordLearningAnswer=useCallback((id:string,answer:number)=>{
    const clean=sanitizeLearningAnswers({[id]:answer});
    if(clean[id]===undefined)return;
    persist(prev=>({...prev,learningAnswers:{...prev.learningAnswers,...clean}}));
  },[persist]);

  const saveAdventure = useCallback((key:string, draft:FieldRecord)=>{
    const clean=sanitizeAdventureDrafts({[key]:draft})[key];
    if(!clean)return;
    persist(prev=>({...prev,adventureDrafts:{...prev.adventureDrafts,[key]:clean}}));
  },[persist]);

  const saveStudio = useCallback((id:StudioId, values:number[], saved:boolean)=>{
    const spec=getStudio(id);
    if(!spec||!validStudioValues(spec,values))return;
    persist(prev=>({...prev,studioDrafts:{...prev.studioDrafts,[id]:{values:[...values],saved}}}));
  },[persist]);

  const getMissionDraft = useCallback(
    (config: MissionLessonConfig): MissionDraft => {
      return envelope.drafts[config.missionId] ?? createEmptyDraft(config);
    },
    [envelope.drafts],
  );

  const saveMissionDraft = useCallback(
    (config: MissionLessonConfig, update: (draft: MissionDraft) => MissionDraft) => {
      persist((prev) => {
        const draft = prev.drafts[config.missionId] ?? createEmptyDraft(config);
        const stamped = { ...update(draft), updatedAt: new Date().toISOString() };
        return {
          ...prev,
          lastVisitedRoute: `/mission/${config.missionId}`,
          drafts: { ...prev.drafts, [config.missionId]: stamped },
          progress: { ...prev.progress, [config.missionId]: computeMissionProgress(stamped, config) },
        };
      });
    },
    [persist],
  );

  const resetMissionDraft = useCallback(
    (config: MissionLessonConfig) => {
      const empty = createEmptyDraft(config);
      persist((prev) => {
        const nextDrafts = { ...prev.drafts };
        delete nextDrafts[config.missionId];
        const nextProgress = { ...prev.progress };
        delete nextProgress[config.missionId];
        return {
          ...prev,
          drafts: nextDrafts,
          progress: nextProgress,
        };
      });
      return empty;
    },
    [persist],
  );

  const setTeacherReviewed = useCallback(
    (config: MissionLessonConfig, reviewed: boolean) => {
      persist((prev) => {
        const currentDraft = prev.drafts[config.missionId] ?? createEmptyDraft(config);
        const updatedDraft: MissionDraft = {
          ...currentDraft,
          teacherReviewed: reviewed,
          updatedAt: new Date().toISOString(),
        };
        const updatedProgress = computeMissionProgress(updatedDraft, config);
        return {
          ...prev,
          drafts: {
            ...prev.drafts,
            [config.missionId]: updatedDraft,
          },
          progress: {
            ...prev.progress,
            [config.missionId]: updatedProgress,
          },
        };
      });
    },
    [persist],
  );

  const importEnvelope = useCallback((nextEnvelope: ProgressEnvelope) => {
    const reconciled = reconcileChoiceChecks(nextEnvelope, getMissionLessonConfig);
    const result = saveLocalEnvelope(reconciled);
    setEnvelope(reconciled);
    setStorageStatus(result);
  }, []);

  const clearAllLocalData = useCallback(() => {
    const status = clearLocalEnvelope();
    const fresh = createDefaultEnvelope(status === 'unavailable');
    setEnvelope(fresh);
    setStorageStatus(status);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      envelope,
      storageStatus,
      setCompanion,
      setAlias,
      setGuestMode,
      setFontScale,
      setContrastMode,
      setReducedMotion,
      setAudioEnabled,
      setJourneyMode,
      setLastVisitedRoute,
      completeGameLevel,
      completeMathLevel,
      saveStudio,
      saveAdventure,
      recordLearningAnswer,
      getMissionDraft,
      saveMissionDraft,
      resetMissionDraft,
      setTeacherReviewed,
      importEnvelope,
      clearAllLocalData,
    }),
    [
      envelope,
      storageStatus,
      setCompanion,
      setAlias,
      setGuestMode,
      setFontScale,
      setContrastMode,
      setReducedMotion,
      setAudioEnabled,
      setJourneyMode,
      setLastVisitedRoute,
      completeGameLevel,
      completeMathLevel,
      saveStudio,
      saveAdventure,
      recordLearningAnswer,
      getMissionDraft,
      saveMissionDraft,
      resetMissionDraft,
      setTeacherReviewed,
      importEnvelope,
      clearAllLocalData,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}
