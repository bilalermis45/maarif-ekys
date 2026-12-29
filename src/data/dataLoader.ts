import type {
  EnrichedFlashcard,
  EnrichedQuestion,
  Flashcard,
  InteractiveLesson,
  LoadedTest,
  ModuleDefinition,
  SubjectDefinition,
  SubjectId,
  TestFile,
} from '../types';

const SUBJECTS_RAW: SubjectDefinition[] = [
  {
    id: 'tymm',
    code: 'TYMM',
    name: 'MEB Türkiye Yüzyılı Maarif Modeli',
    shortName: 'Maarif Modeli',
    examWeightPercent: 30,
    examQuestionTarget: 24,
    description:
      'Ortak Metin 6 ana modülü: Öğrenci Profili, Erdem-Değer-Eylem, Beceriler, Yaşantılar, Farklılaştırma ve Ölçme.',
    units: [
      { id: 'modul-1', title: 'Modül 1: Temel Yaklaşım ve Öğrenci Profili' },
      { id: 'modul-2', title: 'Modül 2: Erdem-Değer-Eylem Çerçevesi' },
      { id: 'modul-3', title: 'Modül 3: Beceriler Çerçevesi (KB, Eğilim, SDB, OB)' },
      { id: 'modul-4', title: 'Modül 4: Öğrenme-Öğretme Yaşantıları' },
      { id: 'modul-5', title: 'Modül 5: Farklılaştırma, Destekleme ve OTP' },
      { id: 'modul-6', title: 'Modül 6: Öğrenme Kanıtları (Ölçme ve Değerlendirme)' },
    ],
  },
  {
    id: 'egitim-bilimleri',
    code: 'EB',
    name: 'Eğitim Bilimleri',
    shortName: 'Eğitim Bilimleri',
    examWeightPercent: 15,
    examQuestionTarget: 12,
    description:
      'Eğitim Yönetimi ve Denetimi, İnsan Kaynakları, Yönetici Yeterlilikleri, Öğretim Uygulamaları ve Okul Güvenliği.',
    units: [
      { id: 'eb-yonetim-denetim', title: 'Eğitim Yönetimi ve Denetimi' },
      { id: 'eb-insan-kaynaklari', title: 'Eğitimde İnsan Kaynakları Yönetimi' },
      { id: 'eb-yeterlilik', title: 'Eğitim Yöneticilerinin Yeterlilik Alanları' },
      { id: 'eb-uygulamalar', title: 'Eğitim ve Öğretim Uygulamaları' },
      { id: 'eb-okul-guvenligi', title: 'Okul Güvenliği, Sağlığı ve Kriz Yönetimi' },
    ],
  },
  {
    id: 'mevzuat',
    code: 'MEV',
    name: 'Mevzuat',
    shortName: 'Mevzuat',
    examWeightPercent: 20,
    examQuestionTarget: 16,
    description:
      'Anayasa, 222, 657 DMK, 1739, 3071, 4483, 4688, 5018, 5442 ve 1 Sayılı Cumhurbaşkanlığı Kararnamesi.',
    units: [
      { id: 'mev-anayasa', title: 'T.C. Anayasası' },
      { id: 'mev-222', title: '222 Sayılı İlköğretim ve Eğitim Kanunu' },
      { id: 'mev-657', title: '657 Sayılı Devlet Memurları Kanunu' },
      { id: 'mev-1739', title: '1739 Sayılı Millî Eğitim Temel Kanunu' },
      { id: 'mev-3071', title: '3071 Sayılı Dilekçe Hakkı Kanunu' },
      { id: 'mev-4483', title: '4483 Sayılı Memurların Yargılanması Kanunu' },
      { id: 'mev-4688', title: '4688 Sayılı Kamu Görevlileri Sendikaları Kanunu' },
      { id: 'mev-5018', title: '5018 Sayılı Kamu Malî Yönetimi Kanunu' },
      { id: 'mev-5442', title: '5442 Sayılı İl İdaresi Kanunu' },
      { id: 'mev-cbk1', title: '1 Sayılı Cumhurbaşkanlığı Kararnamesi (MEB)' },
      { id: 'mev-karma', title: "Karışık Mevzuat Denemeleri (15'li)" },
    ],
  },
  {
    id: 'genel-kultur',
    code: 'GK',
    name: 'Genel Kültür',
    shortName: 'Genel Kültür',
    examWeightPercent: 20,
    examQuestionTarget: 16,
    description:
      'İslamiyet Öncesi, Türk-İslam ve Osmanlı Tarihi; Türkiye Fiziki, Ekonomik ve Beşerî Coğrafyası; Güncel Olaylar.',
    units: [
      { id: 'gk-tarih', title: 'Tarih (Kültür ve Medeniyet)' },
      { id: 'gk-cografya', title: 'Türkiye Coğrafyası' },
      { id: 'gk-guncel', title: 'Güncel Olaylar' },
    ],
  },
  {
    id: 'inkilap-tarihi',
    code: 'AİİT',
    name: 'Atatürk İlkeleri ve İnkılap Tarihi',
    shortName: 'İnkılap Tarihi',
    examWeightPercent: 15,
    examQuestionTarget: 12,
    description:
      'Millî Mücadele Hazırlık, Cepheler, Lozan, Atatürk İlkeleri, İnkılaplar ve Atatürk Dönemi Dış Politika.',
    units: [
      { id: 'ink-milli-mucadele', title: 'Millî Mücadele Hazırlık ve Cepheler' },
      { id: 'ink-inkilaplar-ilkeler', title: 'Atatürk İlkeleri, İnkılaplar ve Dış Politika' },
    ],
  },
];

// 2027 MEB-EKYS ağırlık sırası: TYMM %30 • GK %20 • Mevzuat %20 • İnkılap %15 • Eğitim Bilimleri %15
const EKYS_2027_ORDER: SubjectId[] = ['tymm', 'genel-kultur', 'mevzuat', 'inkilap-tarihi', 'egitim-bilimleri'];

export const SUBJECTS: SubjectDefinition[] = [...SUBJECTS_RAW].sort(
  (a, b) => EKYS_2027_ORDER.indexOf(a.id) - EKYS_2027_ORDER.indexOf(b.id)
);

export const SUBJECT_MAP: Record<SubjectId, SubjectDefinition> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s])
) as Record<SubjectId, SubjectDefinition>;

export const MODULES: ModuleDefinition[] = [
  {
    id: 'modul-1',
    no: 1,
    shortTitle: 'Temel Yaklaşım ve Öğrenci Profili',
    fullTitle: '1. Temel Yaklaşım ve Öğrenci Profili',
    description:
      'Köklerden Geleceğe yaklaşımı, 4 bütünlük/olgunluk boyutu, Yetkin ve Erdemli İnsan profili ve program yapıları.',
  },
  {
    id: 'modul-2',
    no: 2,
    shortTitle: 'Erdem-Değer-Eylem Çerçevesi',
    fullTitle: '2. Erdem-Değer-Eylem Çerçevesi',
    description:
      'Saygı-Sorumluluk-Adalet çatı değerleri, İnsan / Aile-Sosyal Çevre / Fiziksel Çevre değer alanları ve birikimli yapı.',
  },
  {
    id: 'modul-3',
    no: 3,
    shortTitle: 'Beceriler Çerçevesi',
    fullTitle: '3. Beceriler Çerçevesi (Kavramsal Beceriler, Eğilimler, SDB, Okuryazarlık)',
    description:
      'KB1-KB2-KB3 kavramsal becerileri, 21 eğilim (E1-E3), SDB (Benlik, Sosyal Yaşam, Ortak/Birleşik) ve 9 sistem okuryazarlığı.',
  },
  {
    id: 'modul-4',
    no: 4,
    shortTitle: 'Öğrenme-Öğretme Yaşantıları',
    fullTitle: '4. Öğrenme-Öğretme Yaşantıları',
    description:
      '5 temel öğrenme yaklaşımı, Temel Kabuller, Ön Değerlendirme, Köprü Kurma, bilgi kümeleri, öğrenme ortamları ve KGRP.',
  },
  {
    id: 'modul-5',
    no: 5,
    shortTitle: 'Farklılaştırma ve Kapsayıcılık',
    fullTitle: '5. Farklılaştırma ve Kapsayıcılık (Zenginleştirme, Destekleme, Okul Temelli Planlama)',
    description:
      'Farklılaştırılmış öğretim ilkeleri, esnek gruplama, zenginleştirme, destekleme (evrensel tasarım) ve okul temelli planlama.',
  },
  {
    id: 'modul-6',
    no: 6,
    shortTitle: 'Ölçme ve Değerlendirme',
    fullTitle: '6. Ölçme ve Değerlendirme',
    description:
      'Sürekli-geliştirici değerlendirme, çoklu öğrenme kanıtları, performans görevleri, öz/akran değerlendirme ve norm referanslı raporlama.',
  },
];

export const MODULE_MAP: Record<string, ModuleDefinition> = Object.fromEntries(
  MODULES.map((m) => [m.id, m])
);

interface RawJsonModule {
  default?: unknown;
}

const rawDataModules = import.meta.glob<RawJsonModule>(
  ['/data/*.json', '/data/ai_tests/*.json'],
  { eager: true }
);

const rawLessonModules = import.meta.glob<RawJsonModule>('/data/konular/*.json', {
  eager: true,
});

function inferSubjectId(modulId: string, explicit?: SubjectId): SubjectId {
  if (explicit && SUBJECT_MAP[explicit]) return explicit;
  if (modulId.startsWith('modul-')) return 'tymm';
  if (modulId.startsWith('gk-')) return 'genel-kultur';
  if (modulId.startsWith('ink-')) return 'inkilap-tarihi';
  if (modulId.startsWith('eb-')) return 'egitim-bilimleri';
  if (modulId.startsWith('mev-')) return 'mevzuat';
  return 'tymm';
}

function isTestFile(obj: unknown): obj is TestFile {
  if (!obj || typeof obj !== 'object') return false;
  const record = obj as Record<string, unknown>;
  return (
    typeof record.modul_id === 'string' &&
    typeof record.modul_adi === 'string' &&
    typeof record.test_no === 'number' &&
    Array.isArray(record.sorular)
  );
}

function isFlashcardFile(obj: unknown): obj is { kartlar: Flashcard[] } {
  if (!obj || typeof obj !== 'object') return false;
  const record = obj as Record<string, unknown>;
  return Array.isArray(record.kartlar);
}

function isLessonFile(obj: unknown): obj is { ders_id: SubjectId; konular: InteractiveLesson[] } {
  if (!obj || typeof obj !== 'object') return false;
  const record = obj as Record<string, unknown>;
  return typeof record.ders_id === 'string' && Array.isArray(record.konular);
}

export interface PortalDataset {
  tests: LoadedTest[];
  allQuestions: EnrichedQuestion[];
  questionById: Record<string, EnrichedQuestion>;
  flashcards: EnrichedFlashcard[];
  lessons: InteractiveLesson[];
  discoveredFileCount: number;
}

const SUBJECT_ORDER: Record<SubjectId, number> = {
  tymm: 1,
  'egitim-bilimleri': 2,
  mevzuat: 3,
  'genel-kultur': 4,
  'inkilap-tarihi': 5,
};

function loadPortalDataset(): PortalDataset {
  const tests: LoadedTest[] = [];
  const flashcards: EnrichedFlashcard[] = [];
  const lessons: InteractiveLesson[] = [];
  let discoveredFileCount = 0;

  for (const [filePath, mod] of Object.entries(rawDataModules)) {
    const payload = (mod && 'default' in mod ? mod.default : mod) as unknown;
    discoveredFileCount += 1;

    if (isTestFile(payload)) {
      const dersId = inferSubjectId(payload.modul_id, payload.ders_id);
      const dersAdi = payload.ders_adi || SUBJECT_MAP[dersId].name;
      const isAiGenerated = filePath.includes('/ai_tests/');

      const enrichedQuestions: EnrichedQuestion[] = payload.sorular.map((q) => ({
        ...q,
        ders_id: dersId,
        ders_adi: dersAdi,
        modul_id: payload.modul_id,
        modul_adi: payload.modul_adi,
        test_no: payload.test_no,
        test_adi: payload.test_adi,
        fileKey: filePath,
        isAiGenerated,
      }));

      tests.push({
        ...payload,
        ders_id: dersId,
        ders_adi: dersAdi,
        fileKey: filePath,
        isAiGenerated,
        sorular: enrichedQuestions,
      });
    } else if (isFlashcardFile(payload)) {
      for (const c of payload.kartlar) {
        flashcards.push({
          ...c,
          ders_id: inferSubjectId(c.modul_id, c.ders_id),
        });
      }
    }
  }

  for (const [, mod] of Object.entries(rawLessonModules)) {
    const payload = (mod && 'default' in mod ? mod.default : mod) as unknown;
    discoveredFileCount += 1;
    if (isLessonFile(payload)) {
      lessons.push(...payload.konular);
    }
  }

  tests.sort((a, b) => {
    const sA = SUBJECT_ORDER[a.ders_id] ?? 99;
    const sB = SUBJECT_ORDER[b.ders_id] ?? 99;
    if (sA !== sB) return sA - sB;
    const modA = MODULE_MAP[a.modul_id]?.no ?? 99;
    const modB = MODULE_MAP[b.modul_id]?.no ?? 99;
    if (modA !== modB) return modA - modB;
    return a.test_no - b.test_no;
  });

  lessons.sort((a, b) => {
    const sA = SUBJECT_ORDER[a.ders_id] ?? 99;
    const sB = SUBJECT_ORDER[b.ders_id] ?? 99;
    if (sA !== sB) return sA - sB;
    return a.id.localeCompare(b.id);
  });

  flashcards.sort((a, b) => {
    const sA = SUBJECT_ORDER[a.ders_id] ?? 99;
    const sB = SUBJECT_ORDER[b.ders_id] ?? 99;
    if (sA !== sB) return sA - sB;
    if (a.modul_id !== b.modul_id) return a.modul_id.localeCompare(b.modul_id);
    return a.id.localeCompare(b.id);
  });

  const allQuestions = tests.flatMap((t) => t.sorular);
  const questionById: Record<string, EnrichedQuestion> = Object.fromEntries(
    allQuestions.map((q) => [q.id, q])
  );

  return {
    tests,
    allQuestions,
    questionById,
    flashcards,
    lessons,
    discoveredFileCount,
  };
}

export const portalData: PortalDataset = loadPortalDataset();
