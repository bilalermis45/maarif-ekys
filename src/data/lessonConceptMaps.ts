import type { InteractiveLesson, SubjectId } from '../types';

export type BranchTone = 'navy' | 'gold' | 'emerald' | 'indigo' | 'rose' | 'teal';

export interface ConceptMapLeaf {
  label: string;
  detail?: string;
  badge?: string;
}

export interface ConceptMapBranch {
  id: string;
  title: string;
  subtitle?: string;
  tone: BranchTone;
  leaves: ConceptMapLeaf[];
  tip?: string;
}

export interface VisualConceptMap {
  id: string;
  lessonId: string;
  subjectId: SubjectId;
  tabLabel: string;
  rootTitle: string;
  rootSubtitle: string;
  mnemonic?: string;
  branches: ConceptMapBranch[];
  examTrap?: string;
}

export const CUSTOM_CONCEPT_MAPS: VisualConceptMap[] = [
  // ===================== ANAYASA: DANIŞTAY, SAYIŞTAY, YARGITAY, AYM =====================
  {
    id: 'map-ana-danistay',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Danıştay',
    rootTitle: 'DANIŞTAY',
    rootSubtitle: 'İdari Yargının Son İnceleme Mercii (Yüksek Mahkeme)',
    mnemonic: 'D = Devletin İdari Davaları • 3/4 HSK + 1/4 Cumhurbaşkanı',
    branches: [
      {
        id: 'dan-gorev',
        title: 'Temel Görevleri',
        tone: 'navy',
        leaves: [
          { label: 'Son İnceleme', detail: 'İdari mahkemelerce verilen kararların son inceleme mercii' },
          { label: 'İlk Derece', detail: 'Kanunla gösterilen belirli davalara ilk ve son derece mahkemesi olarak bakar' },
          { label: 'Görüş Bildirme', detail: 'Kamu hizmetleri ile ilgili imtiyaz şartlaşma ve sözleşmeleri hakkında 2 ay içinde görüş bildirir' },
        ],
        tip: 'İmtiyaz sözleşmelerinde Danıştay 2 ay içinde düşüncesini bildirir.',
      },
      {
        id: 'dan-secim',
        title: 'Üye Seçim Oranları',
        tone: 'gold',
        leaves: [
          { label: '3/4 Üye', detail: 'İdari yargı hâkim ve savcıları arasından HSK tarafından seçilir', badge: 'HSK' },
          { label: '1/4 Üye', detail: 'Nitelikleri kanunda yazılı görevliler arasından Cumhurbaşkanı seçer', badge: 'CB' },
        ],
        tip: 'Yargıtay’ın TAMAMI HSK, Danıştay’ın ise 3/4’ü HSK + 1/4’ü Cumhurbaşkanınca seçilir.',
      },
      {
        id: 'dan-yonetim',
        title: 'Başkan & Başsavcı',
        tone: 'emerald',
        leaves: [
          { label: 'Seçim Usulü', detail: 'Kendi üyeleri arasından salt çoğunluk ve gizli oyla' },
          { label: 'Görev Süresi', detail: '4 yıl için seçilirler', badge: '4 YIL' },
          { label: 'Tekrar Seçilme', detail: 'Süresi bitenler yeniden seçilebilir' },
        ],
      },
      {
        id: 'dan-statu',
        title: 'Anayasal Statüsü',
        tone: 'indigo',
        leaves: [
          { label: 'Yüksek Mahkeme', detail: 'EVET — Anayasa’daki 4 yüksek mahkemeden biridir', badge: 'EVET' },
          { label: 'Diğer 3 Yüksek Mahkeme', detail: 'AYM, Yargıtay, Uyuşmazlık Mahkemesi' },
        ],
      },
    ],
    examTrap: 'Danıştay’da 3/4 HSK – 1/4 CB kuralını Yargıtay’la (tamamı HSK) karıştırmayın!',
  },
  {
    id: 'map-ana-sayistay',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Sayıştay',
    rootTitle: 'SAYIŞTAY',
    rootSubtitle: 'TBMM Adına Mali Denetim Organı',
    mnemonic: 'S = Sadece Mali Denetim • Yüksek Mahkeme DEĞİLDİR!',
    branches: [
      {
        id: 'say-gorev',
        title: 'Denetim Kapsamı',
        tone: 'navy',
        leaves: [
          { label: 'Kimin Adına?', detail: 'Türkiye Büyük Millet Meclisi (TBMM) adına denetler', badge: 'TBMM' },
          { label: 'Neyi Denetler?', detail: 'Merkezi yönetim bütçesi + Sosyal güvenlik kurumlarının gelir, gider ve malları' },
          { label: 'Mahalli İdareler', detail: 'Hesap ve işlemlerinin yargılanması ve kesin hükme bağlanması' },
        ],
      },
      {
        id: 'say-secim',
        title: 'Başkan & Üye Seçimi',
        tone: 'gold',
        leaves: [
          { label: 'Seçen Organ', detail: 'Başkanı ve üyeleri TBMM tarafından seçilir', badge: 'TBMM' },
          { label: 'Konumu', detail: 'Mali ve Ekonomik Hükümler bölümünde düzenlenir' },
        ],
      },
      {
        id: 'say-hukum',
        title: 'Kesin Hüküm & İtiraz',
        tone: 'rose',
        leaves: [
          { label: 'Karar Düzeltme', detail: 'Yazılı bildirimden itibaren 15 gün içinde bir defaya mahsus', badge: '15 GÜN' },
          { label: 'İdari Yargı Yolu', detail: 'Sayıştay kesin hükümlerine karşı idari yargı yoluna BAŞVURULAMAZ', badge: 'KAPALI' },
        ],
        tip: 'Danıştay ile Sayıştay kararları arasında vergi/mali konularda uyuşmazlık çıkarsa Danıştay kararları esas alınır.',
      },
      {
        id: 'say-tuzak',
        title: 'Sınavda En Kritik Ayrım',
        tone: 'emerald',
        leaves: [
          { label: 'Yüksek Mahkeme mi?', detail: 'HAYIR — Yüksek mahkemeler arasında yer almaz', badge: 'HAYIR' },
          { label: 'Vergi Uyuşmazlığı', detail: 'Danıştay ile çelişirse Danıştay kararı esas alınır' },
        ],
      },
    ],
    examTrap: '“Aşağıdakilerden hangisi yüksek mahkemelerden biri değildir?” sorusunun klasik cevabı: SAYIŞTAY (veya YSK / HSK).',
  },
  {
    id: 'map-ana-yargitay',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Yargıtay',
    rootTitle: 'YARGITAY',
    rootSubtitle: 'Adli Yargının Son İnceleme Mercii (Yüksek Mahkeme)',
    mnemonic: 'Y = Yargıtay Tamamı HSK • Başsavcı Cumhurbaşkanı (5 Aday)',
    branches: [
      {
        id: 'yar-gorev',
        title: 'Temel Görevi',
        tone: 'navy',
        leaves: [
          { label: 'Adli Yargı', detail: 'Adliye mahkemelerince verilen karar ve hükümlerin son inceleme mercii' },
          { label: 'İlk Derece', detail: 'Kanunla gösterilen belli davalara ilk ve son derece mahkemesi olarak bakar' },
        ],
      },
      {
        id: 'yar-uye',
        title: 'Üyelerin Seçimi',
        tone: 'gold',
        leaves: [
          { label: 'Seçen Organ', detail: 'Tamamı Hâkimler ve Savcılar Kurulu (HSK) tarafından seçilir', badge: '%100 HSK' },
          { label: 'Kaynak', detail: 'Birinci sınıfa ayrılmış adli yargı hâkim ve Cumhuriyet savcıları arasından' },
        ],
      },
      {
        id: 'yar-bassavci',
        title: 'Cumhuriyet Başsavcısı',
        tone: 'indigo',
        leaves: [
          { label: 'Aday Gösterme', detail: 'Yargıtay Genel Kurulu 5 aday gösterir', badge: '5 ADAY' },
          { label: 'Seçen Makam', detail: 'Cumhurbaşkanı tarafından 4 yıl için seçilir', badge: 'CB • 4 YIL' },
        ],
      },
      {
        id: 'yar-baskan',
        title: 'Başkan & Vekilleri',
        tone: 'emerald',
        leaves: [
          { label: 'Seçim', detail: 'Yargıtay Genel Kurulu kendi üyeleri arasından salt çoğunluk ve gizli oyla seçer' },
          { label: 'Süre', detail: '4 yıl (süresi bitenler yeniden seçilebilir)', badge: '4 YIL' },
        ],
      },
    ],
    examTrap: 'Yargıtay üyelerini HSK seçer; ancak Yargıtay Cumhuriyet Başsavcısını ve Vekilini Cumhurbaşkanı seçer.',
  },
  {
    id: 'map-ana-aym',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Anayasa Mahkemesi',
    rootTitle: 'ANAYASA MAHKEMESİ (AYM)',
    rootSubtitle: 'Anayasaya Uygunluk Denetimi • Bireysel Başvuru • Yüce Divan',
    mnemonic: '15 Üye = 12 Cumhurbaşkanı + 3 TBMM • 12 Yıl (Tek Dönem)',
    branches: [
      {
        id: 'aym-uye',
        title: 'Üye Yapısı (15 Üye)',
        tone: 'navy',
        leaves: [
          { label: 'TBMM Seçer', detail: '3 üye (2 Sayıştay + 1 baro başkanları adayları)', badge: '3 ÜYE' },
          { label: 'Cumhurbaşkanı Seçer', detail: '12 üye (Yargıtay, Danıştay, YÖK, üst kademe yöneticiler/avukatlar)', badge: '12 ÜYE' },
          { label: 'Görev Süresi', detail: '12 yıl — bir kimse iki defa seçilemez (65 yaş sınırı)', badge: '12 YIL' },
        ],
      },
      {
        id: 'aym-denetim',
        title: 'Norm Denetimi',
        tone: 'gold',
        leaves: [
          { label: 'Şekil + Esas', detail: 'Kanunlar, CB Kararnameleri ve TBMM İçtüzüğü' },
          { label: 'Yalnızca Şekil', detail: 'Anayasa değişiklikleri (esas denetimi YAPILAMAZ)', badge: 'SADECE ŞEKİL' },
          { label: 'Denetleyemez', detail: 'Milletlerarası antlaşmalar ve OHAL CBK’ları' },
        ],
      },
      {
        id: 'aym-diger',
        title: 'Özel Görevleri',
        tone: 'emerald',
        leaves: [
          { label: 'Bireysel Başvuru', detail: 'Olağan kanun yolları tüketildikten sonra temel hak ihlali başvurusu' },
          { label: 'Yüce Divan', detail: 'CB, CB Yardımcıları, Bakanlar, yüksek yargı başkan/üyelerini yargılar' },
          { label: 'Siyasi Partiler', detail: 'Kapatma davaları ve mali denetim (Sayıştay yardımıyla)' },
        ],
      },
      {
        id: 'aym-sure',
        title: 'İptal Davası Süreleri',
        tone: 'rose',
        leaves: [
          { label: 'Şekil Bozukluğu', detail: 'Resmî Gazete’de yayımdan itibaren 10 gün', badge: '10 GÜN' },
          { label: 'Esas Bakımından', detail: 'Resmî Gazete’de yayımdan itibaren 60 gün', badge: '60 GÜN' },
        ],
      },
    ],
    examTrap: 'Anayasa değişikliklerinde AYM yalnızca ŞEKİL denetimi yapar (10 gün içinde); milletlerarası antlaşmalara karşı iptal davası açılamaz.',
  },
  // ===================== 657 DMK =====================
  {
    id: 'map-657-disiplin',
    lessonId: 'konu-mev-03',
    subjectId: 'mevzuat',
    tabLabel: 'Disiplin & Süreler Haritası',
    rootTitle: '657 DMK — DİSİPLİN & İHTİYATİ TEDBİR',
    rootSubtitle: '5 Disiplin Cezası • Savunma • İtiraz • Silinme • Görevden Uzaklaştırma',
    mnemonic: 'U-K = 5 Yıl • A-K = 10 Yıl • Çıkarma = Silinmez',
    branches: [
      {
        id: 'dmk-5yil',
        title: '5 Yılda Silinenler',
        tone: 'emerald',
        leaves: [
          { label: 'Uyarma', detail: 'Görevde daha dikkatli olunması bildirimi — Disiplin Amiri', badge: '5 YIL' },
          { label: 'Kınama', detail: 'Davranışta kusurlu olunduğu bildirimi — Disiplin Amiri', badge: '5 YIL' },
        ],
      },
      {
        id: 'dmk-10yil',
        title: '10 Yılda Silinenler',
        tone: 'gold',
        leaves: [
          { label: 'Aylıktan Kesme', detail: 'Brüt aylıktan 1/30 ile 1/8 arası — Disiplin Amiri', badge: '10 YIL' },
          { label: 'Kademe Durdurma', detail: '1–3 yıl durdurma — Disiplin Kurulu + Atamaya Yetkili Amir', badge: '10 YIL' },
        ],
      },
      {
        id: 'dmk-cikarma',
        title: 'Silinmeyen En Ağır Ceza',
        tone: 'rose',
        leaves: [
          { label: 'Memurluktan Çıkarma', detail: 'Bir daha Devlet memurluğuna atanmamak üzere', badge: 'SİLİNMEZ' },
          { label: 'Yetkili Kurul', detail: 'Yüksek Disiplin Kurulu verir', badge: 'YDK' },
        ],
      },
      {
        id: 'dmk-sureler',
        title: 'Kritik Süreler & Tedbir',
        tone: 'navy',
        leaves: [
          { label: 'Savunma Hakkı', detail: 'En az 7 gün süre verilir (savunmasız ceza yok)', badge: 'EN AZ 7 GÜN' },
          { label: 'İtiraz Süresi', detail: 'Tebliğden itibaren 7 gün içinde üst merciye', badge: '7 GÜN' },
          { label: 'Görevden Uzaklaştırma', detail: 'Tedbirdir! 10 iş gününde soruşturma, 2/3 aylık, disiplin azami 3 ay', badge: 'TEDBİR' },
        ],
      },
    ],
    examTrap: 'Görevden uzaklaştırma bir DİSİPLİN CEZASI değildir; 10 İŞ GÜNÜ içinde soruşturma başlar ve maaşın 2/3’ü ödenir.',
  },
  // ===================== 5442 İL İDARESİ =====================
  {
    id: 'map-5442-vali-kaymakam',
    lessonId: 'konu-mev-09',
    subjectId: 'mevzuat',
    tabLabel: 'Vali vs. Kaymakam Haritası',
    rootTitle: '5442 — VALİ vs. KAYMAKAM',
    rootSubtitle: 'Taşra İdaresinde Yetki, Temsil ve Genel Emir Farkları',
    mnemonic: 'Vali = Devlet + CB + Genel Emir • Kaymakam = Sadece CB',
    branches: [
      {
        id: 'vk-temsil',
        title: 'Temsil Yetkisi',
        tone: 'navy',
        leaves: [
          { label: 'Vali', detail: 'İlde DEVLETİN ve CUMHURBAŞKANININ temsilcisidir', badge: 'DEVLET + CB' },
          { label: 'Kaymakam', detail: 'İlçede yalnızca CUMHURBAŞKANININ idari yürütme vasıtasıdır', badge: 'SADECE CB' },
        ],
      },
      {
        id: 'vk-emir',
        title: 'Genel Emir & Yönetmelik',
        tone: 'gold',
        leaves: [
          { label: 'Vali', detail: 'Genel emir çıkarabilir ve ilan edebilir', badge: 'VAR' },
          { label: 'Kaymakam', detail: 'Genel emir ÇIKARAMAZ', badge: 'YOK' },
        ],
      },
      {
        id: 'vk-atama',
        title: 'Statü & Atama',
        tone: 'emerald',
        leaves: [
          { label: 'Vali', detail: 'İstisnai memur — Cumhurbaşkanı kararı ile atanır' },
          { label: 'Kaymakam', detail: 'Meslek (kariyer) memuru — Cumhurbaşkanı onayı ile atanır' },
        ],
      },
      {
        id: 'vk-sinir',
        title: 'Ortak Denetim Sınırları',
        tone: 'rose',
        leaves: [
          { label: 'Denetleyemezler', detail: 'Adli yargı organları ve askeri birlikler denetim dışındadır' },
          { label: 'Kolluk Yardımı', detail: 'Vali olağanüstü hâllerde en yakın askeri birlikten yardım isteyebilir' },
        ],
      },
    ],
    examTrap: '“Kaymakam ilçede devletin temsilcisidir ve genel emir çıkarabilir” ifadesi ÇİFT YANLIŞTIR!',
  },
  // ===================== 5018 KMYK =====================
  {
    id: 'map-5018-ucgen',
    lessonId: 'konu-mev-08',
    subjectId: 'mevzuat',
    tabLabel: 'Mali Görevliler Üçgeni',
    rootTitle: '5018 — MALİ GÖREVLİLER ÜÇGENİ',
    rootSubtitle: 'Görevler Ayrılığı İlkesi: Harcama • Gerçekleştirme • Muhasebe',
    mnemonic: 'Harcama Talimat Verir • Gerçekleştirme İş Yapar • Muhasebe Öder',
    branches: [
      {
        id: 'm5018-hy',
        title: 'Harcama Yetkilisi',
        tone: 'navy',
        leaves: [
          { label: 'Kimdir?', detail: 'Bütçeyle ödenek tahsis edilen her bir harcama biriminin en üst yöneticisi' },
          { label: 'Görevi', detail: 'Harcama talimatı verir ve ödeneklerin etkili/ekonomik kullanımından sorumludur' },
          { label: 'Yasak', detail: 'Muhasebe yetkilisi ve gerçekleştirme görevlisi ile BİRLEŞEMEZ', badge: 'AYRI KİŞİ' },
        ],
      },
      {
        id: 'm5018-gg',
        title: 'Gerçekleştirme Görevlisi',
        tone: 'gold',
        leaves: [
          { label: 'Kim Atar?', detail: 'Harcama yetkilisi tarafından belirlenir' },
          { label: 'Görevi', detail: 'İşin yaptırılması, mal/hizmetin teslim alınması ve ödeme emri belgesi düzenlenmesi' },
        ],
      },
      {
        id: 'm5018-my',
        title: 'Muhasebe Yetkilisi',
        tone: 'emerald',
        leaves: [
          { label: 'Görevi', detail: 'Gelirlerin tahsili, giderlerin hak sahiplerine ödenmesi ve muhasebe kayıtları' },
          { label: 'Kontrol', detail: 'Ödeme aşamasında yetkili imza ve belgelerin tamamlığını kontrol eder' },
        ],
      },
    ],
    examTrap: 'Harcama yetkilisi ile muhasebe yetkilisi görevi aynı kişide birleşemez; harcama talimatını harcama yetkilisi verir.',
  },
  // ===================== TYMM MODÜL 1, 2, 3 =====================
  {
    id: 'map-tymm-m1',
    lessonId: 'konu-tymm-01',
    subjectId: 'tymm',
    tabLabel: '4 Bütünlük Boyutu Haritası',
    rootTitle: 'TYMM — YETKİN VE ERDEMLİ İNSAN',
    rootSubtitle: 'Köklerden Geleceğe • 4 Bütünlük-Olgunluk Boyutu',
    mnemonic: 'NİZAM (Nefis-Vicdan • İnsan-Toplum • Zaman-Mekân • Akıl-Duygu • Madde-Mana)',
    branches: [
      {
        id: 'm1-onto',
        title: 'Ontolojik Bütünlük',
        tone: 'navy',
        leaves: [
          { label: 'Odak', detail: 'Ruh ve beden bütünlüğü — insanın varoluşsal dengesi' },
          { label: 'Profil', detail: 'Sağlıklı, dengeli, fıtrata saygılı birey' },
        ],
      },
      {
        id: 'm1-epis',
        title: 'Epistemolojik Bütünlük',
        tone: 'gold',
        leaves: [
          { label: 'Odak', detail: 'Bilgi ile hikmetin, akıl ile duygunun bütünleşmesi' },
          { label: 'Profil', detail: 'Sorgulayan, üreten, bilge ve eleştirel düşünen birey' },
        ],
      },
      {
        id: 'm1-zaman',
        title: 'Zamansal Bütünlük',
        tone: 'emerald',
        leaves: [
          { label: 'Odak', detail: 'Geçmiş (kökler) – Şimdi – Gelecek sürekliliği' },
          { label: 'Profil', detail: 'Tarih bilinci güçlü, geleceği inşa eden birey' },
        ],
      },
      {
        id: 'm1-aksi',
        title: 'Aksiyolojik Olgunluk',
        tone: 'indigo',
        leaves: [
          { label: 'Odak', detail: 'Ahlaki, estetik ve manevi değerlerin eyleme dönüşmesi' },
          { label: 'Profil', detail: 'Ahlaklı, merhametli, estetik duyarlılığı yüksek birey' },
        ],
      },
    ],
    examTrap: 'Ontolojik = varlık/ruh-beden, Epistemolojik = bilgi/hikmet, Zamansal = geçmiş-gelecek, Aksiyolojik = değer/ahlak!',
  },
  {
    id: 'map-tymm-m2',
    lessonId: 'konu-tymm-02',
    subjectId: 'tymm',
    tabLabel: 'Erdem-Değer-Eylem Haritası',
    rootTitle: 'ERDEM – DEĞER – EYLEM ÇERÇEVESİ',
    rootSubtitle: '3 Çatı Değer + 3 Değer Alanı = Huzurlu Aile & Toplum',
    mnemonic: 'Çatı = S-S-A (Saygı • Sorumluluk • Adalet)',
    branches: [
      {
        id: 'm2-cati',
        title: '3 Çatı Değer',
        tone: 'gold',
        leaves: [
          { label: 'Saygı', detail: 'Kendine, insana, kültüre ve tüm canlılara hürmet', badge: 'ÇATI 1' },
          { label: 'Sorumluluk', detail: 'Üstlenilen görevi bilinçle ve zamanında yerine getirme', badge: 'ÇATI 2' },
          { label: 'Adalet', detail: 'Hakkaniyet, dürüstlük ve herkese hakkını verme', badge: 'ÇATI 3' },
        ],
      },
      {
        id: 'm2-insan',
        title: 'İnsan (Birey) Alanı',
        tone: 'navy',
        leaves: [
          { label: 'İçsel Değerler', detail: 'Sabır, dürüstlük, mahremiyet, özgürlük, çalışkanlık, mütevazılık' },
          { label: 'Amaç', detail: 'İç huzuru ve öz denetimi güçlü erdemli şahsiyet' },
        ],
      },
      {
        id: 'm2-aile',
        title: 'Aile & Sosyal Çevre',
        tone: 'emerald',
        leaves: [
          { label: 'Toplumsal Değerler', detail: 'Aile bütünlüğü, vatanseverlik, sevgi, dostluk, merhamet, yardımseverlik' },
          { label: 'Amaç', detail: 'Huzurlu aile, dayanışmacı ve güçlü toplum' },
        ],
      },
      {
        id: 'm2-fizik',
        title: 'Fiziksel Çevre Alanı',
        tone: 'teal',
        leaves: [
          { label: 'Çevre Değerleri', detail: 'Temizlik, tasarruf, sağlıklı yaşam, duyarlılık, estetik' },
          { label: 'Amaç', detail: 'Yaşanabilir ve sürdürülebilir çevre' },
        ],
      },
    ],
    examTrap: 'Çatı değerler YALNIZCA 3 tanedir: Saygı, Sorumluluk, Adalet (Sevgi veya Vatanseverlik çatı değer değil, alt değerdir!).',
  },
  {
    id: 'map-tymm-m3',
    lessonId: 'konu-tymm-03',
    subjectId: 'tymm',
    tabLabel: 'Beceriler Ekosistemi Haritası',
    rootTitle: 'TYMM BECERİLER ÇERÇEVESİ',
    rootSubtitle: '4 Ana Bileşen: Kavramsal • Eğilimler • SDB • Okuryazarlık',
    mnemonic: 'K-E-S-O (Kavramsal • Eğilim • SDB • Okuryazarlık)',
    branches: [
      {
        id: 'm3-kb',
        title: 'Kavramsal Beceriler (KB)',
        tone: 'navy',
        leaves: [
          { label: 'KB1 Temel', detail: 'Sayma, okuma, yazma, çizme gibi yalın beceriler', badge: 'KB1' },
          { label: 'KB2 Bütünleşik', detail: 'Çözümleme, sınıflandırma, yorumlama, yapılandırma', badge: 'KB2' },
          { label: 'KB3 Üst Düzey', detail: 'Karar verme, problem çözme, eleştirel/yaratıcı düşünme', badge: 'KB3' },
        ],
      },
      {
        id: 'm3-egilim',
        title: '21 Eğilim (E1–E3)',
        tone: 'gold',
        leaves: [
          { label: 'E1 Benlik', detail: 'Merak, bağımsızlık, azim, öz güven, kararlılık' },
          { label: 'E2 Sosyal', detail: 'Empati, sorumluluk, girişkenlik, güven' },
          { label: 'E3 Entelektüel', detail: 'Odaklanma, yaratıcılık, gerçeği arama, açık fikirlilik' },
        ],
      },
      {
        id: 'm3-sdb',
        title: 'Sosyal-Duygusal Öğrenme (SDB)',
        tone: 'emerald',
        leaves: [
          { label: 'SDB1 Benlik', detail: 'Kendini tanıma, öz düzenleme, öz yansıtma', badge: 'SDB1' },
          { label: 'SDB2 Sosyal Yaşam', detail: 'İletişim, iş birliği, sosyal farkındalık', badge: 'SDB2' },
          { label: 'SDB3 Ortak/Birleşik', detail: 'Uyum, esneklik, sorumlu karar verme', badge: 'SDB3' },
        ],
      },
      {
        id: 'm3-ob',
        title: '9 Sistem Okuryazarlığı (OB)',
        tone: 'indigo',
        leaves: [
          { label: 'OB1–OB5', detail: 'Bilgi, Dijital, Finansal, Görsel, Kültür okuryazarlığı' },
          { label: 'OB6–OB9', detail: 'Vatandaşlık, Veri, Sürdürülebilirlik, Sanat okuryazarlığı' },
        ],
      },
    ],
    examTrap: 'Eğilimler 3 kümede 21 tanedir; Sistem Okuryazarlığı 9 tanedir (OB1–OB9).',
  },
  // ===================== İNKILAP & GK & EB =====================
  {
    id: 'map-ink-ilkeler',
    lessonId: 'konu-ink-03',
    subjectId: 'inkilap-tarihi',
    tabLabel: '6 İlke Kavram Haritası',
    rootTitle: 'ATATÜRK İLKELERİ (6 İLKE)',
    rootSubtitle: 'Anahtar Kelime → İnkılap Eşleştirme Haritası',
    mnemonic: 'C-M-H-D-L-İ (Cumhuriyetçilik • Milliyetçilik • Halkçılık • Devletçilik • Laiklik • İnkılapçılık)',
    branches: [
      {
        id: 'ilke-cum',
        title: 'Cumhuriyetçilik & Milliyetçilik',
        tone: 'navy',
        leaves: [
          { label: 'Cumhuriyetçilik', detail: 'Ulusal egemenlik, TBMM, seçim, çok partili hayat, saltanatın kaldırılması' },
          { label: 'Milliyetçilik', detail: 'Ulusal bağımsızlık, TTK, TDK, Kabotaj Kanunu, Misak-ı Millî' },
        ],
      },
      {
        id: 'ilke-halk',
        title: 'Halkçılık & Devletçilik',
        tone: 'gold',
        leaves: [
          { label: 'Halkçılık', detail: 'Eşitlik, imtiyazsız toplum, Soyadı Kanunu, Aşar vergisinin kaldırılması' },
          { label: 'Devletçilik', detail: 'Karma ekonomi, Sümerbank, Etibank, 1. Beş Yıllık Sanayi Planı' },
        ],
      },
      {
        id: 'ilke-laik',
        title: 'Laiklik & İnkılapçılık',
        tone: 'emerald',
        leaves: [
          { label: 'Laiklik', detail: 'Din-devlet ayrımı, akıl/bilim, Halifeliğin kaldırılması, Medeni Kanun' },
          { label: 'İnkılapçılık', detail: 'Çağdaşlaşma, dinamizm, Harf İnkılabı, ölçü/takvim/saat değişiklikleri' },
        ],
      },
    ],
    examTrap: 'Aşar vergisinin kaldırılması ve Soyadı Kanunu doğrudan HALKÇILIK; Kabotaj Kanunu ise MİLLİYETÇİLİK ilkesiyle ilgilidir.',
  },
  {
    id: 'map-eb-yonetim',
    lessonId: 'konu-eb-01',
    subjectId: 'egitim-bilimleri',
    tabLabel: 'Yönetim Kuramları Haritası',
    rootTitle: 'EĞİTİM YÖNETİMİ KURAMLARI',
    rootSubtitle: 'Klasik → Neo-Klasik → Modern → Çağdaş Denetim',
    mnemonic: 'K-N-M (Makine → İnsan → Çevre/Sistem)',
    branches: [
      {
        id: 'eb-klasik',
        title: 'Klasik Kuram (1900–1930)',
        tone: 'navy',
        leaves: [
          { label: 'Taylor', detail: 'Bilimsel Yönetim — zaman/hareket etüdü, verimlilik' },
          { label: 'Fayol', detail: 'Yönetim Süreçleri — POCCC (Planlama, Örgütleme, Emir, Koordinasyon, Kontrol)' },
          { label: 'Weber', detail: 'Bürokrasi — yazılı kurallar, hiyerarşi, liyakat' },
        ],
      },
      {
        id: 'eb-neo',
        title: 'Neo-Klasik (1930–1950)',
        tone: 'gold',
        leaves: [
          { label: 'Elton Mayo', detail: 'Hawthorne araştırmaları — insan ilişkileri ve informal gruplar' },
          { label: 'Maslow & McGregor', detail: 'İhtiyaçlar hiyerarşisi ve X–Y kuramı' },
        ],
      },
      {
        id: 'eb-modern',
        title: 'Modern Yaklaşımlar (1950+)',
        tone: 'emerald',
        leaves: [
          { label: 'Sistem Yaklaşımı', detail: 'Girdi → Süreç → Çıktı → Dönüt (Açık sistem)' },
          { label: 'Durumsallık', detail: '“Her koşulda geçerli tek en iyi yönetim tarzı yoktur”' },
        ],
      },
    ],
    examTrap: 'Hawthorne araştırmaları (Elton Mayo) Neo-Klasik yaklaşımın miladıdır; Bürokrasi (Weber) Klasik dönemdedir.',
  },
];

const AUTO_TONES: BranchTone[] = ['navy', 'gold', 'emerald', 'indigo', 'teal', 'rose'];

/**
 * Herhangi bir dersin 32 konusundan biri için:
 * - Özel elle hazırlanmış haritaları (örn. Anayasa için Danıştay/Sayıştay/Yargıtay/AYM) döndürür,
 * - Ayrıca her konu için `kilit_maddeler` + `hafiza_sifresi` verisinden otomatik zengin bir ana harita üretir.
 */
export function getConceptMapsForLesson(lesson: InteractiveLesson): VisualConceptMap[] {
  const custom = CUSTOM_CONCEPT_MAPS.filter((m) => m.lessonId === lesson.id);

  const autoBranches: ConceptMapBranch[] = lesson.kilit_maddeler.map((km, idx) => {
    const sentences = km.icerik
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const leaves: ConceptMapLeaf[] = sentences.slice(0, 3).map((s, sIdx) => ({
      label: sIdx === 0 ? 'Ana İlke' : sIdx === 1 ? 'Detay' : 'Uygulama',
      detail: s,
    }));
    if (km.kodlama) {
      leaves.push({
        label: `🔑 ${km.kodlama.kod}`,
        detail: km.kodlama.acilim,
        badge: 'ŞİFRE',
      });
    }
    return {
      id: `${lesson.id}-b-${idx}`,
      title: `${idx + 1}. ${km.baslik}`,
      tone: AUTO_TONES[idx % AUTO_TONES.length],
      leaves,
    };
  });

  const autoMap: VisualConceptMap = {
    id: `auto-${lesson.id}`,
    lessonId: lesson.id,
    subjectId: lesson.ders_id,
    tabLabel: custom.length > 0 ? 'Konu Genel Haritası' : 'Kavram Haritası',
    rootTitle: lesson.baslik,
    rootSubtitle: lesson.alt_baslik,
    mnemonic: `${lesson.hafiza_sifresi.kod} — ${lesson.hafiza_sifresi.acilim}`,
    branches: autoBranches,
    examTrap: lesson.sinav_tuzagi,
  };

  return custom.length > 0 ? [...custom, autoMap] : [autoMap];
}
