import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crown,
  Database,
  Download,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  Moon,
  Network,
  RefreshCw,
  RotateCcw,
  Sun,
  Timer,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  fetchAiHealth,
  saveGeminiConfig,
  triggerPdfReindex,
} from './api/aiClient';
import { ActivitiesView } from './components/ActivitiesView';
import { AiAnalyticsView } from './components/AiAnalyticsView';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AuthModal } from './components/AuthModal';
import { ConceptMapsView } from './components/ConceptMapsView';
import { DashboardView } from './components/DashboardView';
import { ErrorNotebookView } from './components/ErrorNotebookView';
import { LessonsView } from './components/LessonsView';
import { PomodoroModal } from './components/PomodoroModal';
import {
  type AiFactoryPrefill,
  type EngineSubTab,
  TestEngineView,
} from './components/TestEngineView';
import { portalData } from './data/dataLoader';
import { useAuth } from './state/useAuth';
import { useStudyStore } from './state/useStudyStore';
import type {
  ActiveQuizConfig,
  AiHealthStatus,
  EnrichedQuestion,
  QuizMode,
  SubjectId,
} from './types';

type TabId = 'dashboard' | 'lessons' | 'tests' | 'maps' | 'errors' | 'flashcards' | 'ai-analysis';

export default function App() {
  const auth = useAuth();
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showPomodoro, setShowPomodoro] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMoreMenu) return;
    const onDown = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMoreMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [showMoreMenu]);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ekys_theme_v1') === 'dark';
    } catch {
      return false;
    }
  });
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>(() => {
    try {
      const v = window.localStorage.getItem('ekys_font_scale_v1');
      if (v === 'sm' || v === 'md' || v === 'lg') return v;
    } catch {
      // ignore
    }
    return 'md';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem('ekys_theme_v1', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.dataset.fontScale = fontScale;
    try {
      window.localStorage.setItem('ekys_font_scale_v1', fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  const {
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
  } = useStudyStore(auth.user?.id ?? null);

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const navigateTab = (next: TabId) => {
    if (next === activeTab) return;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (doc.startViewTransition && !prefersReduced) {
      doc.startViewTransition(() => setActiveTab(next));
    } else {
      setActiveTab(next);
    }
  };
  const [testSubTab, setTestSubTab] = useState<EngineSubTab>('bank');
  const [selectedSubjectForTests, setSelectedSubjectForTests] = useState<SubjectId | 'all'>('all');
  const [selectedModulForTests, setSelectedModulForTests] = useState<string>('all');
  const [aiPrefill, setAiPrefill] = useState<AiFactoryPrefill | null>(null);
  const [externalQuiz, setExternalQuiz] = useState<ActiveQuizConfig | null>(null);

  // Clear any in-flight quiz / filter context when the signed-in account changes
  useEffect(() => {
    setExternalQuiz(null);
    setSelectedSubjectForTests('all');
    setSelectedModulForTests('all');
  }, [auth.user?.id]);

  // Live AI & PDF Memory modal state
  const [aiHealth, setAiHealth] = useState<AiHealthStatus | null>(null);
  const [showDataModal, setShowDataModal] = useState<boolean>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [modelInput, setModelInput] = useState<string>('gemini-3.5-flash-lite');
  const [savingKey, setSavingKey] = useState<boolean>(false);
  const [reindexing, setReindexing] = useState<boolean>(false);
  const [modalFeedback, setModalFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshHealth = useCallback(async () => {
    try {
      const h = await fetchAiHealth();
      setAiHealth(h);
      if (h.model) setModelInput(h.model);
    } catch {
      setAiHealth(null);
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  // Merge static bank + user's AI-generated custom tests
  const allTests = useMemo(
    () => [...state.customAiTests, ...portalData.tests],
    [state.customAiTests]
  );

  const allQuestions = useMemo(() => {
    const map = new Map<string, EnrichedQuestion>();
    for (const q of portalData.allQuestions) map.set(q.id, q);
    for (const t of state.customAiTests) {
      for (const q of t.sorular) map.set(q.id, q);
    }
    return Array.from(map.values());
  }, [state.customAiTests]);

  const questionById = useMemo(
    () => Object.fromEntries(allQuestions.map((q) => [q.id, q])),
    [allQuestions]
  );

  const poolCount = Object.keys(state.errorPool).length;

  const handleStartSubjectTest = (subjectId: SubjectId | 'all', modulId?: string) => {
    setSelectedSubjectForTests(subjectId);
    setSelectedModulForTests(modulId || 'all');
    setTestSubTab('bank');
    setActiveTab('tests');
  };

  const handleStartWeakDrill = (questions: EnrichedQuestion[], title: string) => {
    setExternalQuiz({
      title,
      subtitle: `${questions.length} soru • Zayıf kazanım odaklı çalışma`,
      dersId: questions[0]?.ders_id ?? 'all',
      modulId: questions[0]?.modul_id ?? 'all',
      mode: 'study',
      isReinforcement: true,
      questions,
    });
    setActiveTab('tests');
  };

  const handleStartReinforcementQuiz = (
    questions: EnrichedQuestion[],
    mode: QuizMode,
    filterLabel: string
  ) => {
    setExternalQuiz({
      title: 'Pekiştirme Testi',
      subtitle: `${filterLabel} • ${questions.length} havuz sorusu (Üst üste 2 doğru = temizlenir)`,
      dersId: 'all',
      modulId: 'all',
      mode,
      isReinforcement: true,
      questions,
    });
    setActiveTab('tests');
  };

  const handleLaunchAiQuizForTopic = (
    subjectId: SubjectId,
    unitId: string,
    unitTitle: string,
    topicFocus: string
  ) => {
    setAiPrefill({ subjectId, unitId, unitTitle, topicFocus });
    setActiveTab('tests');
  };

  const handleSaveApiKey = async () => {
    setModalFeedback(null);
    setSavingKey(true);
    try {
      const res = await saveGeminiConfig(apiKeyInput, modelInput);
      setModalFeedback({ type: 'ok', text: res.message });
      setApiKeyInput('');
      await refreshHealth();
    } catch (err) {
      setModalFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Anahtar kaydedilemedi.',
      });
    } finally {
      setSavingKey(false);
    }
  };

  const handleReindexPdfs = async () => {
    setModalFeedback(null);
    setReindexing(true);
    try {
      await triggerPdfReindex();
      await refreshHealth();
      setModalFeedback({
        type: 'ok',
        text: '`pdf kaynaklar/` ve `kaynaklar/` klasöründeki tüm PDF belgeleri yeniden indekslenip bilgi hafızasına kaydedildi.',
      });
    } catch (err) {
      setModalFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'PDF indeksleme başarısız.',
      });
    } finally {
      setReindexing(false);
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meb-ekys-ai-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgress(String(reader.result ?? ''));
      setModalFeedback({
        type: ok ? 'ok' : 'err',
        text: ok
          ? 'Çalışma yedeği başarıyla geri yüklendi.'
          : 'Geçersiz yedek dosyası. Lütfen doğru JSON dosyasını seçin.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: {
    id: TabId;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'dashboard',
      label: 'Panel',
      mobileLabel: 'Panel',
      icon: <LayoutDashboard className="h-3.5 w-3.5" />,
    },
    {
      id: 'lessons',
      label: 'Konular',
      mobileLabel: 'Konular',
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
    {
      id: 'tests',
      label: 'Testler',
      mobileLabel: 'Test',
      icon: <BookOpenCheck className="h-3.5 w-3.5" />,
    },
    {
      id: 'maps',
      label: 'Haritalar',
      mobileLabel: 'Harita',
      icon: <Network className="h-3.5 w-3.5" />,
    },
    {
      id: 'errors',
      label: 'Hatalar',
      mobileLabel: 'Hata',
      icon: <AlertTriangle className="h-3.5 w-3.5" />,
      badge: poolCount > 0 ? poolCount : undefined,
    },
    {
      id: 'flashcards',
      label: 'Etkinlikler',
      mobileLabel: 'Etkinlik',
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      id: 'ai-analysis',
      label: 'AI Analiz',
      mobileLabel: 'AI',
      icon: <Brain className="h-3.5 w-3.5" />,
    },
  ];

  const firstName = auth.user ? auth.displayName.split(' ')[0] : 'Giriş Yap';
  const avatarLetter = auth.user
    ? (auth.displayName.trim()[0] || auth.user.email?.[0] || 'A').toLocaleUpperCase('tr-TR')
    : '';

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1A1D21] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#E6E2DA]/90 bg-[#F8F7F4]/92 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Crisp Single-Line Brand */}
          <button
            onClick={() => navigateTab('dashboard')}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
          >
            <img
              src="./ekys-logo.png"
              alt="EKYS"
              className="h-8 w-8 shrink-0 rounded-lg object-cover border border-[#E6E2DA]"
            />
            <span className="font-academic text-[15px] font-bold tracking-tight text-[#1E3A5F] whitespace-nowrap">
              MEB EKYS
            </span>
          </button>

          {/* Center: Clean 7-Tab Editorial Nav (2px bottom active indicator, 0 clipping) */}
          <nav className="hidden lg:flex h-full items-center gap-0.5 xl:gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTab(item.id)}
                  className={`relative inline-flex h-full items-center gap-1.5 whitespace-nowrap px-2 xl:px-2.5 text-xs xl:text-[13px] transition cursor-pointer ${
                    isActive
                      ? 'text-[#1E3A5F] font-semibold'
                      : 'text-[#52555A] font-medium hover:text-[#1A1D21]'
                  }`}
                >
                  <span className={isActive ? 'text-[#1E3A5F]' : 'text-[#7A7E85]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[#F6F1E3] border border-[#E2D5B5] px-1.5 text-[11px] font-semibold text-[#7A5C1B] tabular-nums leading-4">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-2 h-[2px] rounded-t-full bg-[#1E3A5F]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: 2 Borderless Ghost Icons + Divider + Unified Account/Preferences Menu */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowPomodoro((v) => !v)}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer ${
                showPomodoro
                  ? 'bg-[#F6F1E3] text-[#7A5C1B]'
                  : 'text-[#52555A] hover:bg-[#EFECE6] hover:text-[#1A1D21]'
              }`}
              title="Pomodoro Odak Sayacı (25/5 dk)"
              aria-label="Pomodoro"
            >
              <Timer className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52555A] hover:bg-[#EFECE6] hover:text-[#1A1D21] transition cursor-pointer"
              title={darkMode ? 'Gündüz Moduna Geç' : 'Gece Okuma Modu'}
              aria-label={darkMode ? 'Gündüz Modu' : 'Gece Modu'}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <span className="h-4 w-px bg-[#E6E2DA] mx-1" aria-hidden="true" />

            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setShowMoreMenu((v) => !v)}
                aria-expanded={showMoreMenu}
                aria-haspopup="menu"
                className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#E6E2DA] bg-white/90 px-2 sm:px-2.5 text-xs font-semibold text-[#1A1D21] hover:border-[#D5CFC4] transition cursor-pointer"
              >
                <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E3A5F] text-[11px] font-semibold text-white">
                  {auth.user ? avatarLetter : <User className="h-3 w-3" />}
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-white ${
                      aiHealth?.aiConfigured ? 'bg-[#1E6B45]' : 'bg-[#9E7B2F]'
                    }`}
                  />
                </span>
                <span className="hidden sm:inline max-w-[84px] truncate">{firstName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#686C74]" />
              </button>

              {showMoreMenu && (
                <div
                  role="menu"
                  className="absolute right-0 top-10 z-50 w-64 rounded-2xl border border-[#E6E2DA] bg-white p-1.5 shadow-[0_8px_24px_rgba(24,24,27,0.12)] divide-y divide-[#E6E2DA]"
                >
                  {/* Mobile-only Quick Links (Etkinlikler & AI Analiz) */}
                  <div className="lg:hidden pb-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('flashcards');
                        setShowMoreMenu(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                        activeTab === 'flashcards'
                          ? 'bg-[#EDF1F6] text-[#1E3A5F]'
                          : 'text-[#1A1D21] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <Layers className="h-4 w-4 text-[#52555A]" />
                      Etkinlikler
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('ai-analysis');
                        setShowMoreMenu(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                        activeTab === 'ai-analysis'
                          ? 'bg-[#EDF1F6] text-[#1E3A5F]'
                          : 'text-[#1A1D21] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <Brain className="h-4 w-4 text-[#52555A]" />
                      AI Analiz
                    </button>
                  </div>

                  {/* Account Row */}
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowAuthModal(true);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-[#F2EFE9] transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1A1D21] truncate">
                          {auth.user ? auth.displayName : 'Giriş Yap / Kayıt Ol'}
                        </div>
                        <div className="text-[11px] text-[#686C74] truncate">
                          {auth.user ? 'Hesap & Bulut Eşitleme' : 'Verilerini bulutta sakla'}
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#686C74]" />
                    </button>
                  </div>

                  {/* Font Scale Row */}
                  <div className="py-2 px-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#52555A]">Yazı Boyutu</span>
                    <div className="inline-flex rounded-lg border border-[#E6E2DA] bg-[#F2EFE9] p-0.5 text-[11px] font-semibold">
                      {(['sm', 'md', 'lg'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setFontScale(sz)}
                          className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                            fontScale === sz
                              ? 'bg-white text-[#1E3A5F]'
                              : 'text-[#686C74] hover:text-[#1A1D21]'
                          }`}
                        >
                          {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* System & Admin Rows */}
                  <div className="pt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setModalFeedback(null);
                        refreshHealth();
                        setShowDataModal(true);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#1A1D21] hover:bg-[#F2EFE9] transition cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Database className="h-3.5 w-3.5 text-[#52555A]" />
                        Sistem & AI Ayarları
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          aiHealth?.aiConfigured ? 'text-[#1E6B45]' : 'text-[#7A5C1B]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            aiHealth?.aiConfigured ? 'bg-[#1E6B45]' : 'bg-[#9E7B2F]'
                          }`}
                        />
                        {aiHealth?.aiConfigured ? 'Aktif' : 'Ayarla'}
                      </span>
                    </button>

                    {auth.isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowAdminModal(true);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#7A5C1B] hover:bg-[#F6F1E3] transition cursor-pointer"
                      >
                        <Crown className="h-3.5 w-3.5" />
                        Yönetici Paneli
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 py-5 pb-24 sm:px-6 sm:py-7 lg:pb-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            allTests={allTests}
            allQuestions={allQuestions}
            onStartSubjectTest={handleStartSubjectTest}
            onStartWeakDrill={handleStartWeakDrill}
            onGoToLessons={() => setActiveTab('lessons')}
            onGoToErrorPool={() => setActiveTab('errors')}
            onGoToFlashcards={() => setActiveTab('flashcards')}
            onGoToAiAnalysis={() => setActiveTab('ai-analysis')}
            onGoToMockExam={() => {
              setTestSubTab('mock-exam');
              setActiveTab('tests');
            }}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonsView
            state={state}
            aiHealth={aiHealth}
            onToggleCompleted={toggleLessonCompleted}
            onOpenAiConfig={() => setShowDataModal(true)}
            onLaunchAiQuizForTopic={handleLaunchAiQuizForTopic}
          />
        )}

        {activeTab === 'tests' && (
          <TestEngineView
            state={state}
            aiHealth={aiHealth}
            allTests={allTests}
            allQuestions={allQuestions}
            initialSubTab={testSubTab}
            initialSubjectFilter={selectedSubjectForTests}
            initialModulFilter={selectedModulForTests}
            aiPrefill={aiPrefill}
            onClearAiPrefill={() => setAiPrefill(null)}
            externalQuiz={externalQuiz}
            onClearExternalQuiz={() => setExternalQuiz(null)}
            onRecordAnswer={recordAnswer}
            onToggleUnsure={toggleUnsure}
            onToggleFavorite={toggleFavorite}
            onRecordSession={recordSession}
            onSaveCustomAiTest={addCustomAiTest}
            onGoToErrorPool={() => setActiveTab('errors')}
            onOpenAiConfig={() => setShowDataModal(true)}
          />
        )}

        {activeTab === 'maps' && <ConceptMapsView />}

        {activeTab === 'errors' && (
          <ErrorNotebookView
            state={state}
            questionById={questionById}
            onStartReinforcementQuiz={handleStartReinforcementQuiz}
            onRemoveFromPool={removeFromErrorPool}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {activeTab === 'flashcards' && (
          <ActivitiesView
            state={state}
            onSetFlashcardStatus={setFlashcardStatus}
          />
        )}

        {activeTab === 'ai-analysis' && (
          <AiAnalyticsView
            state={state}
            aiHealth={aiHealth}
            allQuestions={allQuestions}
            onSaveReport={saveAiReport}
            onOpenAiConfig={() => setShowDataModal(true)}
            onGenerateRemedialTest={handleLaunchAiQuizForTopic}
          />
        )}
      </main>

      <footer className="hidden lg:block border-t border-[#E6E2DA] bg-[#F2EFE9]/50 py-4 text-center text-xs text-[#686C74]">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>2027 MEB-EKYS Hazırlık Portalı • 5 Ana Ders</span>
          <span className="tabular-nums">
            <strong className="text-[#1A1D21]">{allTests.length}</strong> test ·{' '}
            <strong className="text-[#1A1D21]">{allQuestions.length}</strong> soru ·{' '}
            <strong className="text-[#1A1D21]">{portalData.lessons.length}</strong> konu ·{' '}
            <strong className="text-[#1A1D21]">{portalData.flashcards.length}</strong> kart
          </span>
        </div>
      </footer>

      {/* Native-Style Fixed Bottom Tab Bar for Mobile & Tablet (5 Clean Primary Tabs) */}
      <nav
        aria-label="Mobil Gezinme"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E6E2DA] bg-white/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 px-1">
          {navItems
            .filter((item) =>
              ['dashboard', 'lessons', 'tests', 'maps', 'errors'].includes(item.id)
            )
            .map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setShowMoreMenu(false);
                    navigateTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-2 min-h-[52px] text-[11px] transition cursor-pointer ${
                    isActive
                      ? 'text-[#1E3A5F] font-semibold'
                      : 'text-[#686C74] font-medium active:bg-[#F2EFE9]/60'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-0 inset-x-4 h-[2px] rounded-b-full bg-[#1E3A5F]" />
                  )}
                  <div className="relative flex items-center justify-center">
                    {item.icon}
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-3 min-w-[16px] rounded-full bg-[#9E2A2B] px-1 text-center text-[11px] font-semibold text-white leading-4 tabular-nums">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-full px-0.5">{item.mobileLabel}</span>
                </button>
              );
            })}
        </div>
      </nav>

      <PomodoroModal open={showPomodoro} onClose={() => setShowPomodoro(false)} />

      <AdminPanelModal
        open={showAdminModal}
        onClose={() => setShowAdminModal(false)}
        isAdmin={auth.isAdmin}
      />

      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        auth={auth}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        localSolvedCount={Object.keys(state.attempts).length}
        onPushLocalToCloud={pushLocalToCloud}
      />

      {/* AI Configuration, PDF Knowledge Base & Backup Modal */}
      {showDataModal && (
        <div
          onClick={() => setShowDataModal(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/40 p-0 sm:p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#E6E2DA] bg-white shadow-[0_8px_24px_rgba(24,24,27,0.08)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E6E2DA] bg-white px-5 py-4 shrink-0">
              <div>
                <h2 className="font-academic text-base sm:text-lg font-bold text-[#1E3A5F]">
                  Sistem, Gemini AI ve Yedekleme
                </h2>
                <p className="text-xs text-[#686C74] mt-0.5">
                  API anahtarı tarayıcıda veya yerel{' '}
                  <code className="rounded bg-[#F2EFE9] px-1 py-0.5 text-[11px] text-[#1A1D21]">.env</code>{' '}
                  dosyasında saklanır.
                </p>
              </div>
              <button
                onClick={() => setShowDataModal(false)}
                aria-label="Kapat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#686C74] hover:bg-[#F2EFE9] hover:text-[#1A1D21] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">

            {modalFeedback && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 text-xs font-semibold ${
                  modalFeedback.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                {modalFeedback.text}
              </div>
            )}

            {/* Gemini API Key Config */}
            <div className="rounded-xl border border-[#E8D595] bg-[#FBF6E6]/45 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A5F]">
                  <KeyRound className="h-4 w-4 text-[#C9A227]" />
                  Google Gemini API Bağlantısı
                </div>
                {aiHealth?.aiConfigured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Bağlı ({aiHealth.maskedKey})
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    Anahtar Girilmedi
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="AIza... Gemini API Anahtarı"
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
                />
                <select
                  value={modelInput}
                  onChange={(e) => setModelInput(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800"
                >
                  <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Önerilen)</option>
                  <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-2">
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-semibold text-[#1E3A5F] underline"
                >
                  Ücretsiz Gemini API Anahtarı Al (Google AI Studio)
                </a>
                <button
                  onClick={handleSaveApiKey}
                  disabled={savingKey || !apiKeyInput.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-bold text-white hover:bg-[#162C49] disabled:opacity-45 cursor-pointer"
                >
                  {savingKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Doğrula ve Kaydet
                </button>
              </div>
            </div>

            {/* PDF Knowledge Base Memory */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-[#1E3A5F]">
                  Kayıtlı PDF Bilgi Hafızası (<code className="text-[11px] bg-slate-200/70 px-1 rounded">knowledge_base/</code>)
                </div>
                <button
                  onClick={handleReindexPdfs}
                  disabled={reindexing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold text-[#1E3A5F] hover:bg-[#EEF2F7] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${reindexing ? 'animate-spin' : ''}`} />
                  Yeni PDF&apos;leri Tara ve İndeksle
                </button>
              </div>

              {aiHealth?.knowledgeBase ? (
                <div className="space-y-1.5">
                  {aiHealth.knowledgeBase.sources.map((s) => (
                    <div
                      key={`${s.folder}/${s.fileName}`}
                      className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-3 py-2"
                    >
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        [{s.folder}] {s.fileName}
                      </span>
                      <span className="shrink-0 text-slate-500">
                        {s.chars < 300 ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Görsel PDF — OCR gerekli ({s.pages} s.)
                          </span>
                        ) : (
                          `${s.pages} sayfa • ${Math.round(s.chars / 1000)}K karakter`
                        )}
                      </span>
                    </div>
                  ))}
                  <div className="text-[11px] text-slate-500 pt-1">
                    Toplam <strong>{aiHealth.knowledgeBase.unitCount}</strong> ünite,{' '}
                    <strong>{aiHealth.knowledgeBase.totalChunks}</strong> kaynak parçası AI
                    hafızasında hazır.
                  </div>
                </div>
              ) : (
                <p className="text-slate-500">
                  Yerel API sunucusu bağlı değilse PDF hafıza bilgisi görünmez.{' '}
                  <code>npm.cmd run dev</code> ile başlatın.
                </p>
              )}
            </div>

            {/* LocalStorage Backup / Reset */}
            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
              <button
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Yedeği İndir (.json)
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Yedek Yükle
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />

              <button
                onClick={() => {
                  if (
                    window.confirm(
                      'Tüm çözüm istatistikleri, hata havuzu, AI raporları ve kart durumları sıfırlanacak. Onaylıyor musunuz?'
                    )
                  ) {
                    resetProgress();
                    setModalFeedback({
                      type: 'ok',
                      text: 'Tüm çalışma ilerlemesi sıfırlandı.',
                    });
                  }
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sıfırla
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
