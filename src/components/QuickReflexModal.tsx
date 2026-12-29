import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

interface QuickReflexModalProps {
  open: boolean;
  onClose: () => void;
}

type ReflexCategory = 'Süre' | 'Oran' | 'Yetki' | 'Kronoloji';

interface ReflexQuestion {
  id: number;
  source: string;
  category: ReflexCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

const BEST_SCORE_KEY = 'ekys_reflex_best_v1';
const DURATION_SECONDS = 120;
const AUTO_ADVANCE_MS = 500;

const REFLEX_QUESTIONS: ReflexQuestion[] = [
  // --- ANAYASA (5) ---
  {
    id: 1,
    source: '1982 Anayasası',
    category: 'Oran',
    question: 'TBMM’nin toplantı yeter sayısı (üye tamsayısının 1/3’ü) kaç milletvekilidir?',
    options: ['151', '200', '301', '360'],
    correctIndex: 1,
    explanation: 'TBMM üye tamsayısının 1/3’ü olan 200 milletvekili ile toplanır; karar yeter sayısı 151’den az olamaz.',
  },
  {
    id: 2,
    source: '1982 Anayasası',
    category: 'Oran',
    question: 'TBMM’de karar yeter sayısı hiçbir surette kaçın altına düşemez?',
    options: ['150', '151', '200', '301'],
    correctIndex: 1,
    explanation: 'Karar yeter sayısı üye tamsayısının dörtte birinin bir fazlası olan 151’den az olamaz.',
  },
  {
    id: 3,
    source: '1982 Anayasası',
    category: 'Oran',
    question: 'TBMM’de salt çoğunluk ile Anayasa değişikliği 3/5 ve 2/3 kabul barajları sırasıyla kaçtır?',
    options: ['200 / 301 / 360', '301 / 360 / 400', '300 / 360 / 450', '301 / 350 / 400'],
    correctIndex: 1,
    explanation: '600 üyeli TBMM’de salt çoğunluk 301, 3/5 çoğunluk 360, 2/3 çoğunluk ise 400 milletvekilidir.',
  },
  {
    id: 4,
    source: '1982 Anayasası',
    category: 'Yetki',
    question: 'Anayasa Mahkemesi (AYM) ile HSK’nın üye sayıları ve görev süreleri sırasıyla nedir?',
    options: [
      'AYM: 15 üye / 12 yıl — HSK: 13 üye / 4 yıl',
      'AYM: 17 üye / 12 yıl — HSK: 13 üye / 6 yıl',
      'AYM: 15 üye / 8 yıl — HSK: 11 üye / 4 yıl',
      'AYM: 13 üye / 12 yıl — HSK: 15 üye / 4 yıl',
    ],
    correctIndex: 0,
    explanation: 'AYM 15 üyeden oluşur (12 yıl görev); HSK ise 13 üyeden oluşur (seçilen üyeler 4 yıl görev yapar).',
  },
  {
    id: 5,
    source: '1982 Anayasası',
    category: 'Süre',
    question: 'Milletvekillerinin yazılı soruları en geç kaç gün içinde yazılı olarak cevaplanır?',
    options: ['7 gün', '10 gün', '15 gün', '30 gün'],
    correctIndex: 2,
    explanation: 'Anayasa m.98’e göre yazılı sorular Cumhurbaşkanı yardımcıları ve bakanlarca en geç 15 gün içinde cevaplanır.',
  },

  // --- 657 DMK (10) ---
  {
    id: 6,
    source: '657 DMK',
    category: 'Süre',
    question: '657 DMK’ya göre aday memurluk süresi en az ve en çok kaç yıldır?',
    options: ['6 ay – 1 yıl', '1 – 2 yıl', '1 – 3 yıl', '2 – 3 yıl'],
    correctIndex: 1,
    explanation: 'Aday olarak atanmış devlet memurunun adaylık süresi 1 yıldan az, 2 yıldan çok olamaz.',
  },
  {
    id: 7,
    source: '657 DMK',
    category: 'Süre',
    question: '657 DMK’ya göre disiplin soruşturmasında memura tanınan savunma süresi en az kaç gündür?',
    options: ['5 gün', '7 gün', '10 gün', '15 gün'],
    correctIndex: 1,
    explanation: '657 DMK m.130’a göre memura 7 günden az olmamak üzere savunma süresi verilir.',
  },
  {
    id: 8,
    source: '657 DMK',
    category: 'Süre',
    question: '657 DMK’ya göre disiplin cezalarına itiraz süresi, kararın tebliğinden itibaren kaç gündür?',
    options: ['5 gün', '7 gün', '10 gün', '15 gün'],
    correctIndex: 1,
    explanation: 'Disiplin cezalarına karşı tebliğ tarihinden itibaren 7 gün içinde yetkili merci veya kurula itiraz edilebilir.',
  },
  {
    id: 9,
    source: '657 DMK',
    category: 'Süre',
    question: 'Uyarma/kınama ile aylıktan kesme/kademe ilerlemesi cezalarının özlük dosyasından silinme süreleri sırasıyla nedir?',
    options: ['3 yıl / 5 yıl', '5 yıl / 10 yıl', '5 yıl / 15 yıl', '7 yıl / 10 yıl'],
    correctIndex: 1,
    explanation: 'Uyarma ve kınama 5 yıl, aylıktan kesme ve kademe ilerlemesinin durdurulması 10 yıl sonra silinmesi istenebilir.',
  },
  {
    id: 10,
    source: '657 DMK',
    category: 'Süre',
    question: '1–10 yıl (10 yıl dâhil) ve 10 yıldan fazla hizmeti olan memurların yıllık izin süreleri kaç gündür?',
    options: ['15 gün / 25 gün', '20 gün / 30 gün', '20 gün / 40 gün', '25 gün / 30 gün'],
    correctIndex: 1,
    explanation: 'Hizmeti 1–10 yıl arası olanlara 20 gün, 10 yıldan fazla olanlara 30 gün yıllık izin verilir.',
  },
  {
    id: 11,
    source: '657 DMK',
    category: 'Oran',
    question: 'Görevden uzaklaştırılan memura aylığının ne kadarı ödenir, soruşturmaya en geç kaç iş gününde başlanır?',
    options: [
      '1/2 aylık / 7 iş günü',
      '2/3 aylık / 10 iş günü',
      '2/3 aylık / 15 iş günü',
      '3/4 aylık / 10 iş günü',
    ],
    correctIndex: 1,
    explanation: 'Görevden uzaklaştırmada 2/3 aylık ödenir, 10 iş günü içinde soruşturmaya başlanır ve tedbir en çok 3 ay sürer.',
  },
  {
    id: 12,
    source: '657 DMK',
    category: 'Süre',
    question: 'Disiplin soruşturması nedeniyle görevden uzaklaştırma tedbiri en çok ne kadar sürebilir?',
    options: ['1 ay', '2 ay', '3 ay', '6 ay'],
    correctIndex: 2,
    explanation: 'Disiplin soruşturması yüzünden görevden uzaklaştırma en çok 3 ay devam edebilir; süre sonunda karar yoksa göreve başlatılır.',
  },
  {
    id: 13,
    source: '657 DMK',
    category: 'Süre',
    question: 'Usulüne uygun çekilen, usulsüz çekilen ve devir-teslim yapmadan çekilen memurların dönüş bekleme süreleri sırasıyla nedir?',
    options: ['6 ay / 1 yıl / 3 yıl', '3 ay / 1 yıl / 2 yıl', '6 ay / 2 yıl / 3 yıl', '1 yıl / 2 yıl / 5 yıl'],
    correctIndex: 0,
    explanation: 'Usulüne uygun çekilmede 6 ay, usulsüz çekilmede 1 yıl, devir-teslim yapmadan çekilmede 3 yıl memuriyete dönülemez.',
  },
  {
    id: 14,
    source: '657 DMK',
    category: 'Oran',
    question: 'Memurluktan çekilenler en fazla kaç defa yeniden atanabilir; özürsüz kesintisiz kaç gün gelmeyen müstafi sayılır?',
    options: ['2 defa / 10 gün', '3 defa / 10 gün', '2 defa / 7 gün', '3 defa / 15 gün'],
    correctIndex: 0,
    explanation: 'Çekilen memurlar en fazla 2 defa yeniden atanabilir; özürsüz ve kesintisiz 10 gün göreve gelmeyen çekilmiş (müstafi) sayılır.',
  },
  {
    id: 15,
    source: '657 DMK',
    category: 'Oran',
    question: 'MEB kadrolarında bir mali yılda ödül verilebilecek personel sayısı, dolu kadro mevcudunun en fazla binde kaçıdır?',
    options: ['Binde 10', 'Binde 15', 'Binde 20', 'Binde 25'],
    correctIndex: 2,
    explanation: 'Genel üst sınır binde 10 olmakla birlikte Millî Eğitim Bakanlığı ve Emniyet kadroları için binde 20 olarak uygulanır.',
  },

  // --- 222 SAYILI KANUN (7) ---
  {
    id: 16,
    source: '222 s.K.',
    category: 'Oran',
    question: '222 sayılı Kanun’a göre birleştirilmiş sınıflar dâhil bir öğretmene düşen öğrenci sayısı en fazla kaçtır?',
    options: ['30', '35', '40', '45'],
    correctIndex: 2,
    explanation: '222 sayılı Kanun m.50’ye göre bir öğretmene düşen öğrenci sayısı 40’tan fazla olamaz.',
  },
  {
    id: 17,
    source: '222 s.K.',
    category: 'Oran',
    question: 'Köy okullarına uygulama bahçesi için verilecek arazi kaç dönümden az, kaç dönümden çok olamaz?',
    options: ['1 – 5 dönüm', '2 – 10 dönüm', '3 – 12 dönüm', '5 – 15 dönüm'],
    correctIndex: 1,
    explanation: '222 sayılı Kanun’a göre köy okullarına uygulama bahçesi için 2 dönümden az, 10 dönümden çok olmamak üzere arazi ayrılır.',
  },
  {
    id: 18,
    source: '222 s.K.',
    category: 'Oran',
    question: '222 sayılı Kanun’a göre ilköğretim gelirlerinde Devlet, Köy ve İl Özel İdare bütçesi alt sınır oranları sırasıyla nedir?',
    options: ['%3 / %10 / %20', '%5 / %10 / %20', '%3 / %15 / %25', '%2 / %10 / %15'],
    correctIndex: 0,
    explanation: 'Devlet bütçesinin en az %3’ü, köy bütçesinin en az %10’u, il özel idare bütçesinin en az %20’si ilköğretime ayrılır.',
  },
  {
    id: 19,
    source: '222 s.K.',
    category: 'Oran',
    question: 'Meyhane, kahvehane, kıraathane ve bar gibi yerler okul binalarından kapıdan kapıya en az kaç metre uzakta olmalıdır?',
    options: ['50 metre', '100 metre', '150 metre', '200 metre'],
    correctIndex: 1,
    explanation: '222 sayılı Kanun m.61’e göre bu tür yerler okul binalarından kapıdan kapıya en az 100 metre uzaklıkta bulunmalıdır.',
  },
  {
    id: 20,
    source: '222 s.K.',
    category: 'Süre',
    question: '222 sayılı Kanun’a göre ilköğretim kurumlarında bir eğitim-öğretim yılı kaç iş gününden az olamaz?',
    options: ['160 iş günü', '170 iş günü', '180 iş günü', '200 iş günü'],
    correctIndex: 2,
    explanation: '222 sayılı Kanun’a göre bir öğretim yılı 180 iş gününden az olamaz.',
  },
  {
    id: 21,
    source: '222 s.K.',
    category: 'Oran',
    question: '222 sayılı Kanun’a göre çocuğunu okula göndermeyen veliye günlük ve ısrar halinde uygulanan idari para cezaları sırasıyla nedir?',
    options: ['10 TL / 250 TL', '15 TL / 500 TL', '25 TL / 500 TL', '50 TL / 1.000 TL'],
    correctIndex: 1,
    explanation: 'Her devamsız gün için 15 TL, mülki amir tebliğine rağmen göndermemekte ısrar edene 500 TL idari para cezası verilir.',
  },
  {
    id: 22,
    source: '222 s.K. & Yön.',
    category: 'Süre',
    question: 'Zorunlu ilköğretim başlama yaşı 222 s.K.’da (31 Aralık) ve MEB Yönetmeliği’nde (Eylül sonu) sırasıyla kaç aydır?',
    options: ['66 ay / 60 ay', '72 ay / 69 ay', '72 ay / 66 ay', '69 ay / 66 ay'],
    correctIndex: 1,
    explanation: '222 sayılı Kanun’da 31 Aralık itibarıyla 72 ay; MEB Yönetmeliği’nde Eylül sonu itibarıyla 69 ay kesin kayıt ölçütüdür.',
  },

  // --- 3071 DİLEKÇE HAKKI (2) ---
  {
    id: 23,
    source: '3071 s.K.',
    category: 'Süre',
    question: '3071 sayılı Kanun’a göre idari makamların ve TBMM Dilekçe Komisyonu’nun dilekçeyi sonuçlandırma süreleri sırasıyla nedir?',
    options: ['15 gün / 30 gün', '30 gün / 60 gün', '30 gün / 90 gün', '15 gün / 60 gün'],
    correctIndex: 1,
    explanation: 'Yetkili idari makamlar en geç 30 gün içinde gerekçeli cevap verir; TBMM Dilekçe Komisyonu 60 gün içinde sonuçlandırır.',
  },
  {
    id: 24,
    source: '3071 s.K.',
    category: 'Yetki',
    question: '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun hükümlerini kim yürütür?',
    options: [
      'Yalnızca Cumhurbaşkanı',
      'TBMM Başkanı ve Cumhurbaşkanı',
      'İçişleri Bakanı ve Adalet Bakanı',
      'TBMM Dilekçe Komisyonu',
    ],
    correctIndex: 1,
    explanation: '3071 sayılı Kanun m.10’a göre bu Kanunu TBMM Başkanı ile Cumhurbaşkanı birlikte yürütür.',
  },

  // --- 4483 MEMURLARIN YARGILANMASI (3) ---
  {
    id: 25,
    source: '4483 s.K.',
    category: 'Süre',
    question: '4483 sayılı Kanun’a göre yetkili merci soruşturma izni kararını (uzatma dâhil) en geç kaç günde verir?',
    options: ['15 + 15 gün', '30 + 10 gün', '30 + 15 gün', '45 + 15 gün'],
    correctIndex: 2,
    explanation: 'Soruşturma izni kararı 30 gün içinde verilir; zorunlu hallerde bu süre 15 günü geçmemek üzere bir defa uzatılabilir.',
  },
  {
    id: 26,
    source: '4483 s.K.',
    category: 'Süre',
    question: '4483 sayılı Kanun’a göre soruşturma izni kararına karşı itiraz süresi tebliğden itibaren kaç gündür?',
    options: ['7 gün', '10 gün', '15 gün', '30 gün'],
    correctIndex: 1,
    explanation: 'Soruşturma izni verilmesine veya verilmemesine ilişkin karara karşı 10 gün içinde itiraz edilebilir.',
  },
  {
    id: 27,
    source: '4483 s.K.',
    category: 'Süre',
    question: '4483 sayılı Kanun’a göre Bölge İdare Mahkemesi veya Danıştay, itirazı en geç kaç ay içinde kesin karara bağlar?',
    options: ['1 ay', '2 ay', '3 ay', '6 ay'],
    correctIndex: 2,
    explanation: 'İtirazlar öncelikle incelenir ve BİM veya Danıştay 2. Dairesince en geç 3 ay içinde kesin karara bağlanır.',
  },

  // --- 4688 SENDİKALAR KANUNU (3) ---
  {
    id: 28,
    source: '4688 s.K.',
    category: 'Süre',
    question: '4688 sayılı Kanun’a göre işyeri sendika temsilcisi ile şube yöneticisinin haftalık ücretli izin süreleri sırasıyla nedir?',
    options: ['2 saat / 1 gün', '4 saat / 1 gün', '4 saat / 2 gün', '6 saat / 1 gün'],
    correctIndex: 1,
    explanation: 'İşyeri sendika temsilcisine haftada 4 saat, amatör sendika şube yöneticisine haftada 1 gün ücretli sendikal izin verilir.',
  },
  {
    id: 29,
    source: '4688 s.K.',
    category: 'Süre',
    question: '4688 sayılı Kanun’a göre sendikadan çekilme kaç gün sonra geçerli olur ve Kurum İdari Kurulu (KİK) hangi aylarda toplanır?',
    options: [
      '15 gün / Mart – Eylül',
      '30 gün / Nisan – Ekim',
      '30 gün / Ocak – Temmuz',
      '15 gün / Nisan – Ekim',
    ],
    correctIndex: 1,
    explanation: 'Üyelikten çekilme bildirimi 30 gün sonra geçerli olur; Kurum İdari Kurulları yılda iki kez Nisan ve Ekim aylarında toplanır.',
  },
  {
    id: 30,
    source: '4688 s.K.',
    category: 'Yetki',
    question: '4688 sayılı Kanun’a göre Kamu Görevlileri Hakem Kurulu kaç üyeden oluşur ve kararını kaç günde verir?',
    options: ['9 üye / 5 gün', '11 üye / 5 gün', '11 üye / 10 gün', '13 üye / 7 gün'],
    correctIndex: 1,
    explanation: 'Kamu Görevlileri Hakem Kurulu 11 üyeden oluşur ve başvuru tarihinden itibaren 5 gün içinde kesin kararını verir.',
  },

  // --- 5018 KAMU MALİ YÖNETİMİ (2) ---
  {
    id: 31,
    source: '5018 s.K.',
    category: 'Süre',
    question: '5018 sayılı Kanun’a göre kamu zararı zamanaşımı ile kesin hesap kanunu teklifi sunma süresi sırasıyla nedir?',
    options: ['5 yıl / 6 ay', '10 yıl / 6 ay', '10 yıl / 3 ay', '15 yıl / 6 ay'],
    correctIndex: 1,
    explanation: 'Kamu zararı 10 yılda zamanaşımına uğrar; kesin hesap kanunu teklifi izleyen mali yılın haziran sonuna (6 ay) kadar sunulur.',
  },
  {
    id: 32,
    source: '5018 s.K.',
    category: 'Yetki',
    question: '5018 sayılı Kanun’da Genel Bütçe (MEB), Özel Bütçe (Üniversiteler), DDK ve SGK sırasıyla hangi cetvellerdedir?',
    options: ['I / II / III / IV', 'I / III / II / IV', 'II / I / III / IV', 'I / II / IV / III'],
    correctIndex: 0,
    explanation: 'I: Genel Bütçe (MEB), II: Özel Bütçe (YÖK/Üniversiteler), III: Düzenleyici-Denetleyici Kurumlar, IV: Sosyal Güvenlik Kurumları.',
  },

  // --- 5442 İL İDARESİ KANUNU (2) ---
  {
    id: 33,
    source: '5442 s.K.',
    category: 'Yetki',
    question: '5442 sayılı Kanun’a göre Vali ile Kaymakamın il/ilçedeki sıfat farkı nedir?',
    options: [
      'İkisi de Devletin ve Cumhurbaşkanının temsilcisidir',
      'Vali: Temsilci + yürütme; Kaymakam: Sadece yürütme vasıtası',
      'Vali: Sadece yürütme; Kaymakam: Temsilci + yürütme',
      'İkisi de yalnızca idari yürütme vasıtasıdır',
    ],
    correctIndex: 1,
    explanation: 'Vali ilde Cumhurbaşkanının temsilcisi ve idari yürütme vasıtasıdır; Kaymakam ise yalnızca idari yürütme vasıtasıdır.',
  },
  {
    id: 34,
    source: '5442 s.K.',
    category: 'Yetki',
    question: '5442 sayılı Kanun’a göre Valinin ve Kaymakamın re’sen verebileceği en ağır disiplin cezaları sırasıyla nedir?',
    options: [
      'Vali: Kınama — Kaymakam: Uyarma',
      'Vali: 5 güne kadar aylıktan kesme — Kaymakam: Uyarma/Kınama',
      'Vali: 15 güne kadar aylıktan kesme — Kaymakam: 5 gün kesme',
      'Vali: Kademe durdurma — Kaymakam: Aylıktan kesme',
    ],
    correctIndex: 1,
    explanation: '5442 sayılı Kanun’a göre Vali 5 güne kadar aylıktan kesme, Kaymakam ise uyarma ve kınama cezası verebilir.',
  },

  // --- 7528 ÖĞRETMENLİK MESLEĞİ KANUNU (3) ---
  {
    id: 35,
    source: '7528 ÖMK',
    category: 'Süre',
    question: '7528 sayılı ÖMK’ya göre Millî Eğitim Akademisi’ndeki hazırlık eğitimi kaç dönem sürer?',
    options: ['2 dönem', '3 veya 4 dönem', '4 veya 6 dönem', '1 eğitim yılı'],
    correctIndex: 1,
    explanation: 'Hazırlık eğitimi 4 dönemdir; mezun olunan yükseköğretim programına göre 3 dönem olarak da uygulanabilir.',
  },
  {
    id: 36,
    source: '7528 ÖMK',
    category: 'Süre',
    question: '7528 sayılı ÖMK’ya göre Uzman Öğretmenlik ve Başöğretmenlik için aranan hizmet süreleri sırasıyla nedir?',
    options: [
      '8 yıl / 15 yıl',
      '10 yıl / 10 yıl uzman (veya 20 yıl öğretmen)',
      '10 yıl / 15 yıl öğretmen',
      '5 yıl / 10 yıl uzman',
    ],
    correctIndex: 1,
    explanation: 'Uzman öğretmenlik için 10 yıl öğretmenlik; başöğretmenlik için 10 yıl uzman öğretmenlik veya toplam 20 yıl öğretmenlik gerekir.',
  },
  {
    id: 37,
    source: '7528 ÖMK',
    category: 'Oran',
    question: '7528 ÖMK’ya göre eğitim çalışanlarına görevleri sebebiyle işlenen şiddet suçlarında ceza artırım oranı ve öğretmenliğin sona ermesi maddesi nedir?',
    options: ['%25 artırım / m.20', '%50 artırım / m.25', '%100 artırım / m.25', '%50 artırım / m.18'],
    correctIndex: 1,
    explanation: 'Eğitim çalışanlarına yönelik ilgili TCK suçlarında ceza %50 artırılır (ertelenmez); öğretmenliğin sona ermesi m.25’te yer alır.',
  },

  // --- TYMM (2) ---
  {
    id: 38,
    source: 'TYMM',
    category: 'Oran',
    question: 'TYMM’de Çatı Değerler, Toplam Değerler, Sistem Okuryazarlığı ve Öğrenci Profili sayıları sırasıyla nedir?',
    options: ['3 / 20 / 9 / 10', '3 / 10 / 9 / 10', '4 / 20 / 8 / 10', '3 / 20 / 10 / 9'],
    correctIndex: 0,
    explanation: 'TYMM: 3 Çatı Değer, 20 Değer, 9 Sistem Okuryazarlığı ve 10 Yetkin ve Erdemli İnsan Profili özelliğinden oluşur.',
  },
  {
    id: 39,
    source: 'TYMM',
    category: 'Yetki',
    question: 'TYMM Erdem-Değer-Eylem Çerçevesi’ndeki 3 Çatı Değer hangileridir?',
    options: [
      'Adalet, Saygı, Sorumluluk',
      'Sevgi, Saygı, Vatanseverlik',
      'Adalet, Dürüstlük, Merhamet',
      'Sorumluluk, Özgürlük, Sabır',
    ],
    correctIndex: 0,
    explanation: 'TYMM’de 20 değerin merkezinde yer alan 3 çatı değer Adalet, Saygı ve Sorumluluktur.',
  },

  // --- İNKILAP TARİHİ (2) ---
  {
    id: 40,
    source: 'İnkılap Tarihi',
    category: 'Kronoloji',
    question: 'Halifeliğin kaldırılması, Tevhid-i Tedrisat ve Şer’iye ve Evkaf Vekâleti’nin kaldırılması hangi tarihte gerçekleşmiştir?',
    options: ['29 Ekim 1923', '3 Mart 1924', '20 Nisan 1924', '30 Kasım 1925'],
    correctIndex: 1,
    explanation: '3 Mart 1924 tarihinde Halifelik, Tevhid-i Tedrisat ve Şer’iye-Evkaf Vekâleti düzenlemeleri aynı gün kabul edilmiştir.',
  },
  {
    id: 41,
    source: 'İnkılap Tarihi',
    category: 'Kronoloji',
    question: 'Medeni Kanun (17 Şub 1926), Kabotaj (1 Tem 1926), Montrö ve Hatay’ın anavatana katılış yılları sırasıyla nedir?',
    options: [
      '1926 → 1926 → 1934 → 1938',
      '1926 → 1926 → 1936 → 1939',
      '1925 → 1926 → 1936 → 1939',
      '1926 → 1927 → 1936 → 1938',
    ],
    correctIndex: 1,
    explanation: 'Medeni Kanun 17 Şubat 1926, Kabotaj 1 Temmuz 1926, Montrö 20 Temmuz 1936, Hatay’ın katılımı 1939’dur.',
  },

  // --- 5176 ETİK KURULU (1) ---
  {
    id: 42,
    source: '5176 Etik',
    category: 'Yetki',
    question: '5176 sayılı Kanun’a göre Kamu Görevlileri Etik Kurulu kaç üyeden oluşur, görev süresi ve etik sözleşme imzalama süresi nedir?',
    options: [
      '9 üye / 4 yıl / 15 gün',
      '11 üye / 4 yıl / 1 ay',
      '11 üye / 5 yıl / 1 ay',
      '13 üye / 4 yıl / 30 gün',
    ],
    correctIndex: 1,
    explanation: 'Etik Kurulu 11 üyeden oluşur, görev süresi 4 yıldır ve kamu görevlileri işe başlarken 1 ay içinde Etik Sözleşmesini imzalar.',
  },
];

function shuffleQuestions(items: ReflexQuestion[]): ReflexQuestion[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // ignore storage quota / private mode errors
  }
}

const CATEGORY_BADGE_STYLES: Record<ReflexCategory, string> = {
  Süre: 'bg-[#1E3A5F]/10 text-[#1E3A5F] border-[#1E3A5F]/20',
  Oran: 'bg-[#9E7B2F]/12 text-[#82631F] border-[#9E7B2F]/25',
  Yetki: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Kronoloji: 'bg-amber-50 text-amber-900 border-amber-200',
};

export const QuickReflexModal: React.FC<QuickReflexModalProps> = ({ open, onClose }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [secondsLeft, setSecondsLeft] = useState<number>(DURATION_SECONDS);
  const [deck, setDeck] = useState<ReflexQuestion[]>(() => shuffleQuestions(REFLEX_QUESTIONS));
  const [cursor, setCursor] = useState<number>(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongCount, setWrongCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    source: string;
    explanation: string;
  } | null>(null);
  const [missedList, setMissedList] = useState<ReflexQuestion[]>([]);

  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Cleanup when modal closes
  useEffect(() => {
    if (!open) {
      clearAdvanceTimer();
      setPhase('ready');
      setSecondsLeft(DURATION_SECONDS);
      setSelectedIdx(null);
    } else {
      setBestScore(readBestScore());
    }
  }, [open, clearAdvanceTimer]);

  // Countdown timer
  useEffect(() => {
    if (!open || phase !== 'playing') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearAdvanceTimer();
          setPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, phase, clearAdvanceTimer]);

  // Persist best score when finished or beaten
  useEffect(() => {
    if (phase === 'finished' && correctCount > bestScore) {
      setBestScore(correctCount);
      setIsNewRecord(true);
      writeBestScore(correctCount);
    }
  }, [phase, correctCount, bestScore]);

  const startRound = useCallback(() => {
    clearAdvanceTimer();
    setDeck(shuffleQuestions(REFLEX_QUESTIONS));
    setCursor(0);
    setSelectedIdx(null);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setMaxStreak(0);
    setIsNewRecord(false);
    setLastFeedback(null);
    setMissedList([]);
    setSecondsLeft(DURATION_SECONDS);
    setPhase('playing');
  }, [clearAdvanceTimer]);

  const advanceQuestion = useCallback(() => {
    clearAdvanceTimer();
    setSelectedIdx(null);
    setCursor((prev) => {
      const next = prev + 1;
      if (next >= deck.length) {
        setDeck(shuffleQuestions(REFLEX_QUESTIONS));
        return 0;
      }
      return next;
    });
  }, [clearAdvanceTimer, deck.length]);

  const currentQuestion = deck[cursor] ?? REFLEX_QUESTIONS[0];

  const handleSelectOption = (optionIdx: number) => {
    if (phase !== 'playing' || selectedIdx !== null) return;
    setSelectedIdx(optionIdx);

    const isCorrect = optionIdx === currentQuestion.correctIndex;
    setLastFeedback({
      correct: isCorrect,
      source: currentQuestion.source,
      explanation: currentQuestion.explanation,
    });

    if (isCorrect) {
      setCorrectCount((c) => {
        const nextScore = c + 1;
        if (nextScore > bestScore) {
          setBestScore(nextScore);
          setIsNewRecord(true);
          writeBestScore(nextScore);
        }
        return nextScore;
      });
      setStreak((s) => {
        const nextStreak = s + 1;
        setMaxStreak((m) => (nextStreak > m ? nextStreak : m));
        return nextStreak;
      });
    } else {
      setWrongCount((w) => w + 1);
      setStreak(0);
      setMissedList((prev) =>
        prev.some((q) => q.id === currentQuestion.id) ? prev : [...prev, currentQuestion]
      );
    }

    advanceTimerRef.current = window.setTimeout(() => {
      advanceQuestion();
    }, AUTO_ADVANCE_MS);
  };

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timePct = Math.round((secondsLeft / DURATION_SECONDS) * 100);
  const totalAnswered = correctCount + wrongCount;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A1D21]/50 sm:p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-reflex-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#E6E2DA] bg-white shadow-2xl">
        {/* Fixed White Editorial Header */}
        <div className="flex items-center justify-between border-b border-[#E6E2DA] bg-white px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E3A5F] text-[#F3DE9A]">
              <Zap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="quick-reflex-title"
                className="font-academic text-base sm:text-lg font-bold leading-tight text-[#1A1D21] truncate"
              >
                2 Dakikalık Hızlı Refleks
              </h2>
              <p className="text-xs text-[#686C74] truncate">
                Süre • Oran • Yetki • Kronoloji — 42 Güncel 2027 MEB-EKYS Kartı
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {bestScore > 0 && (
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E6E2DA] bg-[#FAF8F4] px-3 py-1 text-xs font-bold text-[#9E7B2F] tabular-nums">
                <Trophy className="h-3.5 w-3.5" />
                Rekor: {bestScore}
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#686C74] hover:bg-[#F2EFE9] hover:text-[#1A1D21] transition cursor-pointer"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#FAF9F6] p-4 sm:p-6">
          {phase === 'ready' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 sm:p-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F]">
                  <Clock className="h-7 w-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-academic text-xl font-bold text-[#1A1D21]">
                    120 Saniyede Kaç Doğru Yapabilirsin?
                  </h3>
                  <p className="mx-auto max-w-md text-sm text-[#52555A] leading-relaxed">
                    Anayasa, 657 DMK, 222, 3071, 4483, 4688, 5018, 5442, 7528 ÖMK, 5176 Etik,
                    TYMM ve İnkılap Tarihi’nden sınavda en çok çıkan 42 kritik sayı, süre ve yetki
                    sorusu seni bekliyor.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#686C74]">
                      Süre
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-[#1E3A5F] tabular-nums">
                      02:00
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#686C74]">
                      Havuz
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-[#1E3A5F] tabular-nums">
                      42 Soru
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#686C74]">
                      En Yüksek
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-bold text-[#9E7B2F] tabular-nums">
                      {bestScore} Doğru
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={startRound}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#162C49] transition cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Refleks Turunu Başlat
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-[#686C74]">
                {(['Süre', 'Oran', 'Yetki', 'Kronoloji'] as ReflexCategory[]).map((cat) => (
                  <span
                    key={cat}
                    className={`rounded-full border px-2.5 py-0.5 ${CATEGORY_BADGE_STYLES[cat]}`}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-4">
              {/* Live HUD */}
              <div className="rounded-2xl border border-[#E6E2DA] bg-white p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-base font-bold tabular-nums ${
                        secondsLeft <= 20
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-[#1E3A5F]/10 text-[#1E3A5F]'
                      }`}
                    >
                      <Clock className="h-4 w-4" />
                      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F4] border border-[#E6E2DA] px-2.5 py-1 text-xs font-bold text-[#9E7B2F] tabular-nums">
                      <Flame className="h-3.5 w-3.5" />
                      Seri: {streak}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {correctCount}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-rose-700">
                      <XCircle className="h-3.5 w-3.5" />
                      {wrongCount}
                    </span>
                    <button
                      type="button"
                      onClick={startRound}
                      className="rounded-lg border border-[#E6E2DA] bg-white p-1.5 text-[#52555A] hover:bg-[#F2EFE9] transition cursor-pointer"
                      title="Yeniden Başlat"
                      aria-label="Yeniden Başlat"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFE9]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      secondsLeft <= 20 ? 'bg-rose-600' : 'bg-[#9E7B2F]'
                    }`}
                    style={{ width: `${timePct}%` }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <div className="rounded-2xl border border-[#E6E2DA] bg-white p-5 space-y-4 shadow-[0_2px_10px_rgba(24,24,27,0.03)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#1E3A5F] px-2 py-0.5 text-[11px] font-bold text-white">
                      {currentQuestion.source}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${CATEGORY_BADGE_STYLES[currentQuestion.category]}`}
                    >
                      {currentQuestion.category}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#686C74] tabular-nums">
                    Soru #{totalAnswered + 1}
                  </span>
                </div>

                <p className="font-academic text-base sm:text-lg font-bold leading-snug text-[#1A1D21]">
                  {currentQuestion.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isAnswered = selectedIdx !== null;
                    const isSelected = selectedIdx === idx;
                    const isCorrectOpt = idx === currentQuestion.correctIndex;

                    let btnClass =
                      'border-[#E6E2DA] bg-white text-[#1A1D21] hover:border-[#1E3A5F] hover:bg-[#FAF8F4]';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        btnClass =
                          'border-emerald-500 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500';
                      } else if (isSelected && !isCorrectOpt) {
                        btnClass =
                          'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
                      } else {
                        btnClass = 'border-[#E6E2DA] bg-white text-[#686C74] opacity-60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition cursor-pointer disabled:cursor-default ${btnClass}`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 bg-white/70 text-xs font-bold">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedIdx !== null && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] px-3.5 py-2.5 text-xs">
                    <span className="text-[#3F4248] leading-snug">
                      {currentQuestion.explanation}
                    </span>
                    <button
                      type="button"
                      onClick={advanceQuestion}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1E3A5F] px-2.5 py-1.5 font-bold text-white hover:bg-[#162C49] transition cursor-pointer"
                    >
                      Sonraki
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Persistent 1-sentence note from just-answered question */}
              {lastFeedback && selectedIdx === null && (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    lastFeedback.correct
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-rose-200 bg-rose-50/70 text-rose-900'
                  }`}
                >
                  {lastFeedback.correct ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div className="leading-snug">
                    <span className="font-bold">{lastFeedback.source}: </span>
                    {lastFeedback.explanation}
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'finished' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E6E2DA] bg-white p-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#9E7B2F]/15 text-[#9E7B2F]">
                  {isNewRecord ? <Trophy className="h-7 w-7" /> : <Award className="h-7 w-7" />}
                </div>

                <div>
                  {isNewRecord && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#9E7B2F]/15 px-3 py-0.5 text-xs font-bold text-[#82631F] mb-2">
                      <Trophy className="h-3.5 w-3.5" /> Yeni Kişisel Rekor!
                    </span>
                  )}
                  <h3 className="font-academic text-xl font-bold text-[#1A1D21]">
                    Süre Doldu!
                  </h3>
                  <p className="mt-1 text-sm text-[#52555A]">
                    2 dakikada toplam <strong className="tabular-nums">{totalAnswered}</strong> soru
                    yanıtladın (İsabet: <strong className="tabular-nums">%{accuracy}</strong>).
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                    <div className="text-[11px] font-semibold text-emerald-800">Doğru</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                      {correctCount}
                    </div>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                    <div className="text-[11px] font-semibold text-rose-800">Yanlış</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-rose-700 tabular-nums">
                      {wrongCount}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-3">
                    <div className="text-[11px] font-semibold text-[#686C74]">En Uzun Seri</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-[#1E3A5F] tabular-nums">
                      {maxStreak}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#9E7B2F]/30 bg-[#FAF8F4] p-3">
                    <div className="text-[11px] font-semibold text-[#82631F]">En Yüksek Skor</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-[#9E7B2F] tabular-nums">
                      {bestScore}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={startRound}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#162C49] transition cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Yeniden Başlat
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E6E2DA] bg-white px-5 py-2.5 text-sm font-bold text-[#52555A] hover:bg-[#F2EFE9] transition cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>
              </div>

              {missedList.length > 0 && (
                <div className="rounded-2xl border border-[#E6E2DA] bg-white p-4 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
                    Kaçırdığın Sorular ({missedList.length}) — Hızlı Tekrar
                  </h4>
                  <div className="space-y-2">
                    {missedList.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#E6E2DA] bg-[#FAF9F6] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#1E3A5F] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {q.source}
                          </span>
                          <span className="font-bold text-[#1A1D21]">{q.question}</span>
                        </div>
                        <div className="text-emerald-800 font-bold">
                          Doğru: {q.options[q.correctIndex]}
                        </div>
                        <div className="text-[#52555A]">{q.explanation}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
