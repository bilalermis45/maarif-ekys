import type { SubjectId } from '../types';

export interface ConceptTableCard {
  id: string;
  subjectId: SubjectId;
  category: string;
  title: string;
  subtitle: string;
  mnemonic?: string;
  columns: string[];
  rows: string[][];
  examTip: string;
}

export const CONCEPT_TABLES: ConceptTableCard[] = [
  // ===================== MEVZUAT: ANAYASA YÜKSEK MAHKEMELERİ =====================
  {
    id: 'ana-danistay',
    subjectId: 'mevzuat',
    category: 'T.C. Anayasası • Yüksek Yargı',
    title: 'Danıştay (İdari Yargı)',
    subtitle: 'İdari mahkemelerce verilen karar ve hükümlerin son inceleme mercii',
    mnemonic: 'D = Devletin İdari Davaları (3/4 Üye HSK, 1/4 Cumhurbaşkanı)',
    columns: ['Başlık', 'Anayasal Kural / Detay'],
    rows: [
      ['Görevi', 'İdari yargıda son inceleme mercii; kanunla belirlenen davalara ilk ve son derece mahkemesi olarak bakar.'],
      ['Üye Seçimi (3/4)', 'İdari yargı hâkim ve savcıları arasından Hâkimler ve Savcılar Kurulu (HSK) tarafından seçilir.'],
      ['Üye Seçimi (1/4)', 'Nitelikleri kanunda yazılı görevliler arasından Cumhurbaşkanı tarafından seçilir.'],
      ['Başkan & Başsavcı', 'Kendi üyeleri arasından, üye tamsayısının salt çoğunluğuyla ve gizli oyla 4 yıl için seçilir (yeniden seçilebilir).'],
      ['Yüksek Mahkeme mi?', 'Evet — Anayasa’da sayılan 4 yüksek mahkemeden biridir (AYM, Yargıtay, Danıştay, Uyuşmazlık).'],
    ],
    examTip: 'Danıştay üyelerinin 3/4’ü HSK, 1/4’ü Cumhurbaşkanınca seçilir. Yargıtay’da ise TÜM üyeler HSK tarafından seçilir.',
  },
  {
    id: 'ana-sayistay',
    subjectId: 'mevzuat',
    category: 'T.C. Anayasası • Mali Denetim',
    title: 'Sayıştay (Mali Denetim)',
    subtitle: 'TBMM adına kamu idarelerinin gelir, gider ve mallarını denetler',
    mnemonic: 'S = Sadece Mali Denetim (Yüksek Mahkeme DEĞİLDİR!)',
    columns: ['Başlık', 'Anayasal Kural / Detay'],
    rows: [
      ['Görevi', 'Merkezi yönetim bütçesi kapsamındaki kamu idareleri ile sosyal güvenlik kurumlarının gelir, gider ve mallarını TBMM adına denetler.'],
      ['Kesin Hüküm', 'Sorumluların hesap ve işlemlerini kesin hükme bağlar.'],
      ['Başkan & Üyeler', 'Başkanı ve üyeleri Türkiye Büyük Millet Meclisi (TBMM) tarafından seçilir.'],
      ['Kararlara İtiraz', 'Kesin hükümlere karşı yazılı bildirim tarihinden itibaren 15 gün içinde bir kez karar düzeltilmesi istenebilir; yargı yolu kapalıdır.'],
      ['Yüksek Mahkeme mi?', 'HAYIR — Anayasa’da “Yüksek Mahkemeler” bölümünde değil, Mali ve Ekonomik Hükümler kısmında düzenlenir.'],
    ],
    examTip: 'Sınavda en sık sorulan tuzak: Sayıştay bir yüksek mahkeme DEĞİLDİR ve başkan/üyelerini TBMM seçer.',
  },
  {
    id: 'ana-yargitay',
    subjectId: 'mevzuat',
    category: 'T.C. Anayasası • Yüksek Yargı',
    title: 'Yargıtay (Adli Yargı)',
    subtitle: 'Adliye mahkemelerince verilen karar ve hükümlerin son inceleme mercii',
    mnemonic: 'Y = Yargıtay Tamamı HSK (Başsavcı Cumhurbaşkanı)',
    columns: ['Başlık', 'Anayasal Kural / Detay'],
    rows: [
      ['Görevi', 'Adli yargı (hukuk ve ceza) kararlarının temyiz / son inceleme merciidir.'],
      ['Üye Seçimi', 'Tamamı (1. sınıf adli yargı hâkim ve savcıları arasından) Hâkimler ve Savcılar Kurulu (HSK) tarafından seçilir.'],
      ['Cumhuriyet Başsavcısı', 'Yargıtay Genel Kurulunun göstereceği 5 aday arasından Cumhurbaşkanı tarafından 4 yıl için seçilir.'],
      ['Başkan & Vekilleri', 'Kendi üyeleri arasından salt çoğunluk ve gizli oyla 4 yıl için seçilir.'],
    ],
    examTip: 'Yargıtay üyelerini HSK seçer; Yargıtay Cumhuriyet Başsavcısı ve Vekilini ise Cumhurbaşkanı (5 aday içinden) seçer.',
  },
  {
    id: 'ana-aym',
    subjectId: 'mevzuat',
    category: 'T.C. Anayasası • Yüksek Yargı',
    title: 'Anayasa Mahkemesi (AYM)',
    subtitle: 'Anayasaya uygunluk denetimi, bireysel başvuru ve Yüce Divan',
    mnemonic: '15 Üye = 12 Cumhurbaşkanı + 3 TBMM (12 Yıl Görev)',
    columns: ['Başlık', 'Anayasal Kural / Detay'],
    rows: [
      ['Üye Sayısı & Seçimi', '15 üye: 3 üye TBMM (2 Sayıştay + 1 baro başkanı adayı), 12 üye Cumhurbaşkanı tarafından seçilir.'],
      ['Görev Süresi', '12 yıl için seçilir; bir kimse iki defa üye seçilemez. 65 yaşını doldurunca emekliye ayrılır.'],
      ['Denetim Yetkisi', 'Kanunlar, CB kararnameleri ve TBMM İçtüzüğünün şekil/esas bakımından Anayasaya uygunluğunu denetler.'],
      ['Anayasa Değişikliği', 'Yalnızca ŞEKİL bakımından denetler (esas denetimi yapamaz).'],
      ['Diğer Görevleri', 'Bireysel başvuru inceleme, siyasi parti kapatma/mali denetim ve Yüce Divan sıfatıyla yargılama.'],
    ],
    examTip: '15 üyenin 12’si Cumhurbaşkanı, 3’ü TBMM tarafından seçilir; görev süresi 12 yıldır ve tekrar seçilemezler.',
  },
  // ===================== MEVZUAT: 657 / 5442 / 5018 =====================
  {
    id: 'mev-657-disiplin',
    subjectId: 'mevzuat',
    category: '657 Sayılı DMK',
    title: 'Disiplin Cezaları ve Silinme Süreleri',
    subtitle: '5 disiplin cezası, yetkili merci ve özlük dosyasından silinme',
    mnemonic: 'U-K = 5 Yıl | A-K = 10 Yıl | Çıkarma = Silinmez',
    columns: ['Disiplin Cezası', 'Veren Merci', 'Silinme Süresi', 'Kritik Not'],
    rows: [
      ['Uyarma', 'Disiplin amiri', '5 yıl sonra', 'Savunma süresi en az 7 gün.'],
      ['Kınama', 'Disiplin amiri', '5 yıl sonra', 'Görevde/davranışta kusur bildirimi.'],
      ['Aylıktan Kesme (1/30–1/8)', 'Disiplin amiri', '10 yıl sonra', 'Brüt aylıktan kesilir.'],
      ['Kademe İlerlemesinin Durdurulması', 'Disiplin kurulu kararı + Atamaya yetkili amir', '10 yıl sonra', '1–3 yıl arası uygulanır.'],
      ['Devlet Memurluğundan Çıkarma', 'Yüksek Disiplin Kurulu', 'Silinmez', 'Bir daha memuriyete alınmaz.'],
    ],
    examTip: 'Görevden uzaklaştırma bir disiplin cezası DEĞİL, ihtiyati tedbirdir (2/3 aylık ödenir, 10 iş gününde soruşturma başlar).',
  },
  {
    id: 'mev-5442-vali-kaymakam',
    subjectId: 'mevzuat',
    category: '5442 Sayılı İl İdaresi',
    title: 'Vali vs. Kaymakam (Kim Ne Yapar?)',
    subtitle: 'Taşra teşkilatındaki iki mülki amirin yetki farkları',
    columns: ['Özellik', 'Vali (İl)', 'Kaymakam (İlçe)'],
    rows: [
      ['Temsil Ettiği Makam', 'Devlet ve Cumhurbaşkanı', 'Yalnızca Cumhurbaşkanı'],
      ['Genel Emir Çıkarma', 'VAR (yayım + ilanla)', 'YOK'],
      ['Atama / Meslek', 'İstisnai memuriyet (CB kararı)', 'Meslek/kariyer memuru (CB onayı)'],
      ['Yabancı Devlet Temsilcisi Görüşmesi', 'Cumhurbaşkanlığı/Dışişleri onayıyla', 'Doğrudan yapamaz'],
      ['Adli / Askeri Birimler', 'Denetleyemez (yardım isteyebilir)', 'Denetleyemez'],
    ],
    examTip: '“Genel emir çıkarma yetkisi” yalnızca Vali’dedir; Kaymakam genel emir çıkaramaz.',
  },
  {
    id: 'mev-5018-gorevliler',
    subjectId: 'mevzuat',
    category: '5018 Sayılı KMYK',
    title: 'Mali Görevliler Üçgeni',
    subtitle: 'Harcama sürecinde görevler ayrılığı ilkesi',
    columns: ['Görevli', 'Temel Sorumluluğu', 'Birleşme Yasağı'],
    rows: [
      ['Harcama Yetkilisi', 'Bütçeyle ödenek tahsis edilen her harcama biriminin en üst amiri; harcama talimatını verir.', 'Muhasebe yetkilisi ve gerçekleştirme görevlisi ile birleşemez.'],
      ['Gerçekleştirme Görevlisi', 'İşin yapılması, mal/hizmetin alınması ve ödeme emri belgesinin düzenlenmesini sağlar.', 'Harcama yetkilisi ile birleşemez.'],
      ['Muhasebe Yetkilisi', 'Gelirlerin tahsili, giderlerin hak sahiplerine ödenmesi ve muhasebe hizmetlerinin yürütülmesi.', 'Harcama yetkilisi ile birleşemez.'],
    ],
    examTip: '5018’de en klasik soru: Harcama yetkilisi, gerçekleştirme görevlisi ve muhasebe yetkilisi tek kişide birleşemez.',
  },
  // ===================== TYMM: MAARİF MODELİ =====================
  {
    id: 'tymm-6-modul',
    subjectId: 'tymm',
    category: 'TYMM • Bütüncül Bakış',
    title: 'Maarif Modeli 6 Modül Tek Tabloda',
    subtitle: 'Türkiye Yüzyılı Maarif Modeli Ortak Metni (%30 / 24 Soru)',
    mnemonic: 'P-E-B-Y-F-Ö (Profil • Erdem • Beceri • Yaşantı • Farklılaştırma • Ölçme)',
    columns: ['Modül', 'Ana Odak', 'Kilit Kavramlar'],
    rows: [
      ['Modül 1: Öğrenci Profili', 'Köklerden Geleceğe & Yetkin ve Erdemli İnsan', '4 olgunluk boyutu: Ontolojik, Epistemolojik, Zamansal, Aksiyolojik'],
      ['Modül 2: Erdem-Değer-Eylem', 'Değer eğitimi ve eyleme dönüştürme', '3 Çatı Değer: Saygı, Sorumluluk, Adalet + 3 Değer Alanı'],
      ['Modül 3: Beceriler Çerçevesi', 'Bütünleşik beceri ekosistemi', 'KB1-KB2-KB3, 21 Eğilim, SDB (Benlik/Sosyal/Ortak), 9 Okuryazarlık'],
      ['Modül 4: Öğrenme Yaşantıları', 'Sınıf içi süreç ve ortam tasarımı', 'Temel Kabuller, Ön Değerlendirme, Köprü Kurma, KGRP'],
      ['Modül 5: Farklılaştırma', 'Her öğrenciye uygun esnek öğretim', 'Zenginleştirme, Destekleme (Evrensel Tasarım), OTP'],
      ['Modül 6: Ölçme ve Değerlendirme', 'Sürekli ve geliştirici kanıt toplama', 'Çoklu öğrenme kanıtları, performans görevi, öz/akran değerlendirme'],
    ],
    examTip: '2027 EKYS’de en yüksek ağırlık TYMM’dedir (24 soru / %30). Çatı değerler (Saygı, Sorumluluk, Adalet) çok sık sorulur.',
  },
  // ===================== İNKILAP TARİHİ =====================
  {
    id: 'ink-kronoloji',
    subjectId: 'inkilap-tarihi',
    category: 'İnkılap Tarihi • Kronoloji',
    title: '1919–1938 Kronoloji Şeridi',
    subtitle: 'Millî Mücadele, Cumhuriyet İnkılapları ve Dış Politika dönüm noktaları',
    columns: ['Tarih', 'Olay', 'Önemi / İlke Bağlantısı'],
    rows: [
      ['19 Mayıs 1919', 'Samsun’a Çıkış', 'Millî Mücadele’nin fiilen başlaması'],
      ['22 Haziran 1919', 'Amasya Genelgesi', 'Amaç, gerekçe ve yöntem belirlendi (Milletin azim ve kararı)'],
      ['23 Temmuz 1919', 'Erzurum Kongresi', 'İlk kez millî sınırlardan ve manda reddinden söz edildi'],
      ['4–11 Eylül 1919', 'Sivas Kongresi', 'Tüm cemiyetler tek çatı altında birleşti (Temsil Heyeti ulusal)'],
      ['23 Nisan 1920', 'TBMM’nin Açılması', 'Millî egemenlik ve Halkçılık / Cumhuriyetçilik'],
      ['24 Temmuz 1923', 'Lozan Barış Antlaşması', 'Yeni Türk devletinin uluslararası bağımsızlık tescili'],
      ['29 Ekim 1923', 'Cumhuriyetin İlanı', 'Rejim ve devlet başkanı sorunu çözüldü (Cumhuriyetçilik)'],
      ['3 Mart 1924', 'Halifeliğin Kaldırılması & Tevhid-i Tedrisat', 'Laiklik ve eğitimde birlik (Milliyetçilik + Laiklik)'],
      ['1926', 'Türk Medeni Kanunu', 'Hukukta birlik, kadınlara sosyal haklar (Laiklik + Halkçılık)'],
      ['1928', 'Harf İnkılabı', 'Okuma-yazma kolaylığı (İnkılapçılık + Halkçılık)'],
      ['1936', 'Montrö Boğazlar Sözleşmesi', 'Boğazlarda tam Türk egemenliği'],
    ],
    examTip: 'Tevhid-i Tedrisat (3 Mart 1924) ile aynı gün Halifelik kaldırıldı, Şeriye ve Evkaf Vekâleti kapatıldı.',
  },
  // ===================== GENEL KÜLTÜR =====================
  {
    id: 'gk-kiyi-tipleri',
    subjectId: 'genel-kultur',
    category: 'Genel Kültür • Coğrafya',
    title: 'Türkiye’de Görülen ve Görülmeyen Kıyı Tipleri',
    subtitle: 'EKYS coğrafya sorularında en sık karıştırılan eşleştirme',
    columns: ['Kıyı Tipi', 'Türkiye’deki Yeri', 'Oluşum Özelliği'],
    rows: [
      ['Boyuna Kıyı', 'Karadeniz ve Akdeniz', 'Dağlar kıyıya paralel; doğal liman az, hinterland dar.'],
      ['Enine Kıyı', 'Ege Bölgesi', 'Dağlar kıyıya dik; girintili çıkıntılı, hinterland geniş.'],
      ['Ria Tipi', 'İstanbul & Çanakkale Boğazları, Muğla', 'Akarsu vadilerinin sular altında kalması.'],
      ['Dalmaçya Tipi', 'Antalya – Kaş çevresi', 'Paralel dağlar arasındaki çukurlara denizin dolması.'],
      ['Limanlı Kıyı', 'Büyükçekmece / Küçükçekmece', 'Kıyı set göllerinin önündeki koyların kapanması.'],
      ['Fiyort / Skyer / Haliç', 'Türkiye’de GÖRÜLMEZ', 'Buzul veya gelgit etkisi gerektirdiği için görülmez.'],
    ],
    examTip: 'Fiyort ve Skyer buzul kökenli olduğu için Türkiye’de görülmez; Antalya–Kaş = Dalmaçya tipi kıyıdır.',
  },
  // ===================== EĞİTİM BİLİMLERİ =====================
  {
    id: 'eb-yonetim-kuramlari',
    subjectId: 'egitim-bilimleri',
    category: 'Eğitim Bilimleri • Yönetim',
    title: 'Yönetim Kuramları Tek Tabloda',
    subtitle: 'Klasik, Neo-Klasik ve Modern dönem temel yaklaşımlar',
    columns: ['Dönem', 'Öne Çıkan Kuram & İsimler', 'Odak Noktası'],
    rows: [
      ['Klasik (1900–1930)', 'Taylor (Bilimsel), Fayol (Yönetim Süreçleri), Weber (Bürokrasi)', 'Verimlilik, hiyerarşi, kural, iş bölümü, insan makine gibidir.'],
      ['Neo-Klasik (1930–1950)', 'Elton Mayo (Hawthorne), Maslow, McGregor (X-Y)', 'İnsan ilişkileri, motivasyon, psikolojik ve sosyal ihtiyaçlar.'],
      ['Modern (1950+)', 'Sistem Yaklaşımı, Durumsallık Yaklaşımı', 'Çevreyle etkileşim, açık sistem, “tek en iyi yol yoktur”.'],
    ],
    examTip: 'Hawthorne araştırmaları (Elton Mayo) Neo-Klasik dönemin başlangıcıdır; “tek en iyi yönetim biçimi yoktur” = Durumsallık.',
  },
];
