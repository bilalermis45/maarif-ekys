import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Crown,
  Database,
  Download,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  MoreHorizontal,
  Network,
  RefreshCw,
  RotateCcw,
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
import { AiAnalyticsView } from './components/AiAnalyticsView';
import { AdminPanelModal } from './components/AdminPanelModal';
import { AuthModal } from './components/AuthModal';
import { ConceptMapsView } from './components/ConceptMapsView';
import { DashboardView } from './components/DashboardView';
import { ErrorNotebookView } from './components/ErrorNotebookView';
import { FlashcardsView } from './components/FlashcardsView';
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
    resetProgress,
    exportProgress,
    importProgress,
  } = useStudyStore(auth.user?.id ?? null);

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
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
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'lessons',
      label: 'Konu Anlatımı',
      mobileLabel: 'Konular',
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: 'tests',
      label: 'Test & Deneme',
      mobileLabel: 'Test',
      icon: <BookOpenCheck className="h-4 w-4" />,
    },
    {
      id: 'maps',
      label: 'Haritalar',
      mobileLabel: 'Harita',
      icon: <Network className="h-4 w-4" />,
    },
    {
      id: 'errors',
      label: 'Hata Defteri',
      mobileLabel: 'Hata',
      icon: <AlertTriangle className="h-4 w-4" />,
      badge: poolCount > 0 ? poolCount : undefined,
    },
    {
      id: 'flashcards',
      label: 'Kartlar',
      mobileLabel: 'Kartlar',
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: 'ai-analysis',
      label: 'AI Analiz',
      mobileLabel: 'AI',
      icon: <Brain className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/96 backdrop-blur-xs pt-safe">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 py-2.5">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 sm:gap-2.5 text-left min-w-0 cursor-pointer"
          >
            <img
              src="./ekys-logo.png"
              alt="EKYS"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-lg object-cover border border-slate-200"
            />
            <div className="min-w-0">
              <div className="font-academic text-sm sm:text-base font-bold leading-tight text-[#1E3A5F] truncate">
                MEB EKYS
              </div>
              <div className="hidden sm:block text-[10px] font-medium text-slate-500 whitespace-nowrap">
                2027 Sınav Hazırlığı
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50/80 p-1 shrink-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#1E3A5F] text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white hover:text-[#1E3A5F]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#C9A227] text-slate-950'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative lg:hidden">
              <button
                onClick={() => setShowMoreMenu((v) => !v)}
                className={`inline-flex items-center justify-center rounded-lg border p-2 text-xs font-semibold transition cursor-pointer ${
                  showMoreMenu || activeTab === 'flashcards' || activeTab === 'ai-analysis'
                    ? 'border-[#1E3A5F] bg-[#EEF2F7] text-[#1E3A5F]'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
                title="Diğer Araçlar (Kartlar, AI Analiz)"
                aria-label="Diğer Araçlar"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {showMoreMenu && (
                <div className="absolute left-0 top-11 z-50 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg space-y-1">
                  <button
                    onClick={() => {
                      setActiveTab('flashcards');
                      setShowMoreMenu(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                      activeTab === 'flashcards'
                        ? 'bg-[#EEF2F7] text-[#1E3A5F]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                    Kartlar
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('ai-analysis');
                      setShowMoreMenu(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                      activeTab === 'ai-analysis'
                        ? 'bg-[#EEF2F7] text-[#1E3A5F]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Brain className="h-4 w-4" />
                    AI Analiz
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowPomodoro((v) => !v)}
              className={`inline-flex items-center justify-center rounded-lg border p-2 text-xs font-semibold transition cursor-pointer ${
                showPomodoro
                  ? 'border-[#C9A227] bg-[#FBF6E6] text-[#7D610C]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#1E3A5F]'
              }`}
              title="Pomodoro Odak Sayacı (25/5 dk)"
              aria-label="Pomodoro"
            >
              <Timer className="h-3.5 w-3.5" />
            </button>

            {auth.isAdmin && (
              <button
                onClick={() => setShowAdminModal(true)}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#C9A227] bg-[#1E3A5F] px-2.5 py-2 text-xs font-bold text-[#F3DE9A] hover:bg-[#162C49] cursor-pointer"
                title="Yönetici Paneli"
              >
                <Crown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <button
              onClick={() => setShowAuthModal(true)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 sm:px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                auth.user
                  ? 'border-[#1E3A5F]/25 bg-[#EEF2F7] text-[#1E3A5F]'
                  : 'border-[#E8D595] bg-[#FBF6E6] text-[#7D610C] hover:bg-[#F3DE9A]/50'
              }`}
              title={auth.user ? `Hesabım: ${auth.displayName}` : 'Giriş Yap / Kayıt Ol'}
            >
              <User className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[84px] truncate">
                {auth.user ? auth.displayName.split(' ')[0] : 'Giriş Yap'}
              </span>
            </button>

            <button
              onClick={() => {
                setModalFeedback(null);
                refreshHealth();
                setShowDataModal(true);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#1E3A5F]/40 hover:text-[#1E3A5F] cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  aiHealth?.aiConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <Database className="h-3.5 w-3.5 text-[#C9A227]" />
              <span className="hidden sm:inline">
                {aiHealth?.aiConfigured ? 'Sistem' : 'Ayarlar'}
              </span>
            </button>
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
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardsView state={state} onSetStatus={setFlashcardStatus} />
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

      <footer className="hidden lg:block border-t border-slate-100 bg-slate-50/40 py-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            MEB EKYS Yapay Zekâ Destekli Tam Kapsamlı Hazırlık Platformu (5 Ana Ders)
          </span>
          <span>
            Yüklü: <strong>{allTests.length}</strong> test,{' '}
            <strong>{allQuestions.length}</strong> soru,{' '}
            <strong>{portalData.lessons.length}</strong> etkileşimli konu,{' '}
            <strong>{portalData.flashcards.length}</strong> kavram kartı
          </span>
        </div>
      </footer>

      {/* Native-Style Fixed Bottom Tab Bar for Mobile & Tablet (5 Clean Primary Tabs) */}
      <nav
        aria-label="Mobil Gezinme"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/96 backdrop-blur-md pb-safe shadow-[0_-4px_18px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 gap-1 px-1.5 pt-1.5">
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
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 min-h-[50px] text-[11px] font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#EEF2F7] text-[#1E3A5F] font-bold'
                      : 'text-slate-500 active:bg-slate-100'
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    {item.icon}
                    {item.badge !== undefined && (
                      <span className="absolute -top-1.5 -right-3 min-w-[16px] rounded-full bg-[#C9A227] px-1 text-center text-[10px] font-bold text-slate-950 leading-4">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-academic text-lg font-bold text-[#1E3A5F]">
                  Canlı Gemini AI, PDF Hafızası ve Yedekleme
                </h2>
                <p className="text-xs text-slate-500">
                  API anahtarınız yalnızca bu bilgisayardaki yerel <code>.env</code>{' '}
                  dosyasında saklanır.
                </p>
              </div>
              <button
                onClick={() => setShowDataModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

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
      )}
    </div>
  );
}
