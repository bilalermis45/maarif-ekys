import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import type {
  FlashcardStatus,
  LoadedTest,
  OptionKey,
  SavedAiReport,
  StudyState,
  TestSessionRecord,
} from '../types';

const STORAGE_KEY = 'tymm_ekys_study_state_v1';

function storageKeyForUser(userId: string | null): string {
  return userId ? `tymm_ekys_study_state_user_${userId}` : STORAGE_KEY;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createInitialState(): StudyState {
  return {
    version: 2,
    attempts: {},
    errorPool: {},
    dailyLog: {},
    sessions: [],
    flashcardStatus: {},
    completedLessons: {},
    aiReports: [],
    customAiTests: [],
    clearedCount: 0,
    favoriteQuestions: {},
  };
}

function normalizeState(parsed: Partial<StudyState> | null | undefined): StudyState {
  if (!parsed || typeof parsed !== 'object') return createInitialState();
  return {
    version: 2,
    attempts: parsed.attempts ?? {},
    errorPool: parsed.errorPool ?? {},
    dailyLog: parsed.dailyLog ?? {},
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    flashcardStatus: parsed.flashcardStatus ?? {},
    completedLessons: parsed.completedLessons ?? {},
    aiReports: Array.isArray(parsed.aiReports) ? parsed.aiReports : [],
    customAiTests: Array.isArray(parsed.customAiTests) ? parsed.customAiTests : [],
    clearedCount: typeof parsed.clearedCount === 'number' ? parsed.clearedCount : 0,
    favoriteQuestions: parsed.favoriteQuestions ?? {},
  };
}

function loadState(key = STORAGE_KEY): StudyState {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw) as Partial<StudyState>);
  } catch {
    return createInitialState();
  }
}

export interface AnswerOutcome {
  wasInPool: boolean;
  clearedFromPool: boolean;
  newStreak: number | null;
}

export function useStudyStore(userId: string | null = null) {
  const [state, setState] = useState<StudyState>(() => loadState(storageKeyForUser(userId)));
  const [ownerUserId, setOwnerUserId] = useState<string | null>(userId);
  const stateRef = useRef<StudyState>(state);
  stateRef.current = state;

  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const cloudReadyRef = useRef<boolean>(false);
  const dirtyRef = useRef<boolean>(false);
  const activeUserRef = useRef<string | null>(userId);

  // Switch local cache & pull from Supabase whenever user changes
  useEffect(() => {
    activeUserRef.current = userId;
    cloudReadyRef.current = false;
    dirtyRef.current = false;

    if (!userId) {
      setState(loadState(STORAGE_KEY));
      setOwnerUserId(null);
      setSyncStatus('idle');
      return;
    }

    let cancelled = false;
    const userKey = storageKeyForUser(userId);
    const cachedUser = loadState(userKey);
    const guestState = loadState(STORAGE_KEY);
    setState(cachedUser);
    setOwnerUserId(userId);
    setSyncStatus('syncing');

    (async () => {
      try {
        const { data, error } = await supabase
          .from('user_study_state')
          .select('state, updated_at')
          .eq('user_id', userId)
          .maybeSingle();

        if (cancelled) return;
        if (error) {
          // Do NOT mark cloudReadyRef true on pull error — prevents offline device overwriting newer cloud data
          setSyncStatus('error');
          return;
        }

        const hasCloudData =
          data?.state &&
          typeof data.state === 'object' &&
          Object.keys((data.state as Partial<StudyState>).attempts ?? {}).length +
            Object.keys((data.state as Partial<StudyState>).completedLessons ?? {}).length +
            ((data.state as Partial<StudyState>).sessions?.length ?? 0) >
            0;

        if (hasCloudData) {
          const next = normalizeState(data.state as Partial<StudyState>);
          setState(next);
          setOwnerUserId(userId);
          setLastSyncedAt(data.updated_at ?? new Date().toISOString());
          setSyncStatus('synced');
          cloudReadyRef.current = true;
        } else {
          // First sign-in: migrate existing device progress if present
          const guestCount =
            Object.keys(guestState.attempts).length +
            Object.keys(guestState.completedLessons).length +
            guestState.sessions.length;
          const seed = guestCount > 0 ? guestState : cachedUser;
          setState(seed);
          setOwnerUserId(userId);
          const { error: upErr } = await supabase
            .from('user_study_state')
            .upsert({ user_id: userId, state: seed });
          if (cancelled) return;
          if (upErr) {
            setSyncStatus('error');
          } else {
            setLastSyncedAt(new Date().toISOString());
            setSyncStatus('synced');
            cloudReadyRef.current = true;
          }
        }
      } catch {
        if (!cancelled) setSyncStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Persist locally ONLY when state belongs to the active user (prevents cross-user overwrite on switch)
  useEffect(() => {
    if (ownerUserId !== activeUserRef.current) return;
    try {
      window.localStorage.setItem(storageKeyForUser(ownerUserId), JSON.stringify(state));
    } catch {
      // localStorage quota exceeded or disabled
    }
  }, [state, ownerUserId]);

  // Debounced cloud sync when signed in + flush on tab hide/close
  useEffect(() => {
    if (!userId || !cloudReadyRef.current || ownerUserId !== userId) return;
    dirtyRef.current = true;
    const timer = window.setTimeout(async () => {
      dirtyRef.current = false;
      setSyncStatus('syncing');
      const { error } = await supabase
        .from('user_study_state')
        .upsert({ user_id: userId, state: stateRef.current });
      if (error) {
        dirtyRef.current = true;
        setSyncStatus('error');
      } else {
        setLastSyncedAt(new Date().toISOString());
        setSyncStatus('synced');
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [state, userId, ownerUserId]);

  useEffect(() => {
    if (!userId) return;
    const flushNow = () => {
      if (!cloudReadyRef.current || !dirtyRef.current || activeUserRef.current !== userId) return;
      dirtyRef.current = false;
      void supabase
        .from('user_study_state')
        .upsert({ user_id: userId, state: stateRef.current })
        .then(({ error }) => {
          if (error) dirtyRef.current = true;
        });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [userId]);

  const pushLocalToCloud = useCallback(async () => {
    if (!userId) return;
    setSyncStatus('syncing');
    const { error } = await supabase
      .from('user_study_state')
      .upsert({ user_id: userId, state: stateRef.current });
    if (error) {
      setSyncStatus('error');
    } else {
      setLastSyncedAt(new Date().toISOString());
      setSyncStatus('synced');
    }
  }, [userId]);

  const recordAnswer = useCallback(
    (
      questionId: string,
      selected: OptionKey,
      isCorrect: boolean,
      durationDeltaSec = 0
    ): AnswerOutcome => {
      const currentPoolEntry = stateRef.current.errorPool[questionId];
      let outcome: AnswerOutcome = {
        wasInPool: Boolean(currentPoolEntry),
        clearedFromPool: false,
        newStreak: currentPoolEntry ? currentPoolEntry.streak : null,
      };

      if (!isCorrect) {
        outcome = {
          wasInPool: Boolean(currentPoolEntry),
          clearedFromPool: false,
          newStreak: 0,
        };
      } else if (currentPoolEntry) {
        const incremented = currentPoolEntry.streak + 1;
        outcome = {
          wasInPool: true,
          clearedFromPool: incremented >= 2,
          newStreak: incremented,
        };
      }

      setState((prev) => {
        const nowIso = new Date().toISOString();
        const today = getTodayKey();
        const prevAttempt = prev.attempts[questionId];
        const nextAttempts = {
          ...prev.attempts,
          [questionId]: {
            totalAttempts: (prevAttempt?.totalAttempts ?? 0) + 1,
            correctCount: (prevAttempt?.correctCount ?? 0) + (isCorrect ? 1 : 0),
            wrongCount: (prevAttempt?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
            lastResult: isCorrect ? ('correct' as const) : ('wrong' as const),
            lastSelected: selected,
            lastAttemptAt: nowIso,
          },
        };

        const nextPool = { ...prev.errorPool };
        let nextClearedCount = prev.clearedCount;
        const existingPool = nextPool[questionId];

        if (!isCorrect) {
          const reasons = new Set<'wrong' | 'unsure'>(existingPool?.reasons ?? []);
          reasons.add('wrong');
          nextPool[questionId] = {
            questionId,
            reasons: Array.from(reasons),
            addedAt: existingPool?.addedAt ?? nowIso,
            streak: 0,
          };
        } else if (existingPool) {
          const incremented = existingPool.streak + 1;
          if (incremented >= 2) {
            delete nextPool[questionId];
            nextClearedCount += 1;
          } else {
            nextPool[questionId] = {
              ...existingPool,
              streak: incremented,
            };
          }
        }

        const prevDaily = prev.dailyLog[today] ?? {
          solved: 0,
          correct: 0,
          wrong: 0,
          studySeconds: 0,
        };

        const nextDailyLog = {
          ...prev.dailyLog,
          [today]: {
            solved: prevDaily.solved + 1,
            correct: prevDaily.correct + (isCorrect ? 1 : 0),
            wrong: prevDaily.wrong + (isCorrect ? 0 : 1),
            studySeconds: prevDaily.studySeconds + Math.max(0, durationDeltaSec),
          },
        };

        return {
          ...prev,
          attempts: nextAttempts,
          errorPool: nextPool,
          dailyLog: nextDailyLog,
          clearedCount: nextClearedCount,
        };
      });

      return outcome;
    },
    []
  );

  const toggleUnsure = useCallback((questionId: string) => {
    setState((prev) => {
      const nextPool = { ...prev.errorPool };
      const existing = nextPool[questionId];
      const nowIso = new Date().toISOString();

      if (existing && existing.reasons.includes('unsure')) {
        const remaining = existing.reasons.filter((r) => r !== 'unsure');
        if (remaining.length === 0) {
          delete nextPool[questionId];
        } else {
          nextPool[questionId] = {
            ...existing,
            reasons: remaining,
          };
        }
      } else {
        const reasons = new Set<'wrong' | 'unsure'>(existing?.reasons ?? []);
        reasons.add('unsure');
        nextPool[questionId] = {
          questionId,
          reasons: Array.from(reasons),
          addedAt: existing?.addedAt ?? nowIso,
          streak: 0,
        };
      }

      return {
        ...prev,
        errorPool: nextPool,
      };
    });
  }, []);

  const recordSession = useCallback((session: TestSessionRecord, addStudySeconds = 0) => {
    setState((prev) => {
      const today = getTodayKey();
      const prevDaily = prev.dailyLog[today] ?? {
        solved: 0,
        correct: 0,
        wrong: 0,
        studySeconds: 0,
      };
      return {
        ...prev,
        sessions: [session, ...prev.sessions].slice(0, 80),
        dailyLog: {
          ...prev.dailyLog,
          [today]: {
            ...prevDaily,
            studySeconds: prevDaily.studySeconds + Math.max(0, addStudySeconds),
          },
        },
      };
    });
  }, []);

  const setFlashcardStatus = useCallback((cardId: string, status: FlashcardStatus | null) => {
    setState((prev) => {
      const next = { ...prev.flashcardStatus };
      if (status === null) delete next[cardId];
      else next[cardId] = status;
      return { ...prev, flashcardStatus: next };
    });
  }, []);

  const toggleLessonCompleted = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      completedLessons: {
        ...prev.completedLessons,
        [lessonId]: !prev.completedLessons[lessonId],
      },
    }));
  }, []);

  const saveAiReport = useCallback((report: SavedAiReport) => {
    setState((prev) => ({
      ...prev,
      aiReports: [report, ...prev.aiReports].slice(0, 25),
    }));
  }, []);

  const addCustomAiTest = useCallback((test: LoadedTest) => {
    setState((prev) => ({
      ...prev,
      customAiTests: [test, ...prev.customAiTests].slice(0, 30),
    }));
  }, []);

  const removeFromErrorPool = useCallback((questionId: string) => {
    setState((prev) => {
      const nextPool = { ...prev.errorPool };
      delete nextPool[questionId];
      return { ...prev, errorPool: nextPool };
    });
  }, []);

  const toggleFavorite = useCallback((questionId: string) => {
    setState((prev) => {
      const nextFav = { ...(prev.favoriteQuestions ?? {}) };
      if (nextFav[questionId]) delete nextFav[questionId];
      else nextFav[questionId] = new Date().toISOString();
      return { ...prev, favoriteQuestions: nextFav };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState(createInitialState());
  }, []);

  const exportProgress = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgress = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<StudyState>;
      if (!parsed || typeof parsed !== 'object') return false;
      setState({
        version: 2,
        attempts: parsed.attempts ?? {},
        errorPool: parsed.errorPool ?? {},
        dailyLog: parsed.dailyLog ?? {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        flashcardStatus: parsed.flashcardStatus ?? {},
        completedLessons: parsed.completedLessons ?? {},
        aiReports: Array.isArray(parsed.aiReports) ? parsed.aiReports : [],
        customAiTests: Array.isArray(parsed.customAiTests) ? parsed.customAiTests : [],
        clearedCount: typeof parsed.clearedCount === 'number' ? parsed.clearedCount : 0,
        favoriteQuestions: parsed.favoriteQuestions ?? {},
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    syncStatus,
    lastSyncedAt,
    pushLocalToCloud,
    recordAnswer,
    toggleUnsure,
    recordSession,
    setFlashcardStatus,
    toggleLessonCompleted,
    saveAiReport,
    addCustomAiTest,
    removeFromErrorPool,
    toggleFavorite,
    resetProgress,
    exportProgress,
    importProgress,
  };
}
