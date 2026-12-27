import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  FlashcardStatus,
  LoadedTest,
  OptionKey,
  SavedAiReport,
  StudyState,
  TestSessionRecord,
} from '../types';

const STORAGE_KEY = 'tymm_ekys_study_state_v1';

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
  };
}

function loadState(): StudyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<StudyState>;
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
    };
  } catch {
    return createInitialState();
  }
}

export interface AnswerOutcome {
  wasInPool: boolean;
  clearedFromPool: boolean;
  newStreak: number | null;
}

export function useStudyStore() {
  const [state, setState] = useState<StudyState>(() => loadState());
  const stateRef = useRef<StudyState>(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage quota exceeded or disabled
    }
  }, [state]);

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
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    recordAnswer,
    toggleUnsure,
    recordSession,
    setFlashcardStatus,
    toggleLessonCompleted,
    saveAiReport,
    addCustomAiTest,
    removeFromErrorPool,
    resetProgress,
    exportProgress,
    importProgress,
  };
}
