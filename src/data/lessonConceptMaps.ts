import type { InteractiveLesson, SubjectId } from '../types';

export type BranchTone = 'navy' | 'gold' | 'emerald' | 'indigo' | 'rose' | 'teal';

export interface ConceptMapLeaf {
  label: string;
  detail?: string;
  badge?: string;
  symbol?: string;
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
  visualImage?: string;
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
  {
    id: 'map-ana-temel-haklar',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Temel Hak ve Ödevler',
    rootTitle: 'TEMEL HAK VE ÖDEVLER',
    rootSubtitle: 'Üçlü Hak Ayrımı • Md. 13 Sınırlandırma • Md. 15 Çekirdek Haklar',
    mnemonic: 'Kişi (Koruyucu) • Sosyal (İsteme) • Siyasi (Katılma) | Md. 13 = Kanun + Öz + Ölçülülük',
    branches: [
      {
        id: 'hak-kisi',
        title: 'Kişinin Hakları ve Ödevleri',
        subtitle: 'Koruyucu (Negatif Statü) Hakları',
        tone: 'navy',
        leaves: [
          { label: 'Kişi Güvenliği', detail: 'Kişi dokunulmazlığı, özel hayat, konut dokunulmazlığı, haberleşme hürriyeti' },
          { label: 'Düşünce & İnanç', detail: 'Din-vicdan, düşünce-kanaat, basın, ispat hakkı, bilim ve sanat hürriyeti' },
          { label: 'Mülkiyet & Toplantı', detail: 'Mülkiyet hakkı, dernek kurma, toplantı ve gösteri yürüyüşü, hak arama hürriyeti', badge: 'KİŞİ HAKKI' },
        ],
      },
      {
        id: 'hak-sosyal',
        title: 'Sosyal ve Ekonomik Haklar',
        subtitle: 'İsteme (Pozitif Statü) Hakları',
        tone: 'emerald',
        leaves: [
          { label: 'Eğitim & Aile', detail: 'Ailenin korunması, eğitim-öğretim hakkı ve ödevi, gençliğin/sanatın korunması' },
          { label: 'Çalışma & Sendika', detail: 'Çalışma hürriyeti, sendika kurma, toplu iş sözleşmesi, grev ve lokavt' },
          { label: 'Sağlık & Güvenlik', detail: 'Sağlık, konut, sosyal güvenlik hakkı (Md. 65: mali kaynakların yeterliliği ölçüsünde)', badge: 'MD. 65' },
        ],
      },
      {
        id: 'hak-siyasi',
        title: 'Siyasi Haklar ve Ödevler',
        subtitle: 'Katılma (Aktif Statü) Hakları',
        tone: 'gold',
        leaves: [
          { label: 'Vatandaşlık & Seçim', detail: 'Türk vatandaşlığı, seçme-seçilme, siyasi parti kurma ve faaliyette bulunma' },
          { label: 'Kamu & Ödevler', detail: 'Kamu hizmetine girme, mal bildirimi, vatan hizmeti, vergi ödevi' },
          { label: 'Başvuru Hakları', detail: 'Dilekçe, bilgi edinme ve Kamu Denetçisine başvurma hakkı', badge: 'SİYASİ HAK' },
        ],
      },
      {
        id: 'hak-md13',
        title: 'Md. 13 Sınırlandırma Şartları',
        tone: 'indigo',
        leaves: [
          { label: 'Kanunilik', detail: 'Yalnızca KANUNLA sınırlanabilir (olağan CBK ile sınırlanamaz)', badge: 'KANUNLA' },
          { label: 'Özel Sebep & Öz', detail: 'Yalnızca ilgili maddede yazılı sebeplerle ve hakkın ÖZÜNE dokunmadan' },
          { label: 'Ölçülülük', detail: 'Demokratik toplum düzeni, laik Cumhuriyet gerekleri ve ölçülülük ilkesine uygun' },
        ],
      },
      {
        id: 'hak-md15',
        title: 'Md. 15 Çekirdek Haklar (OHAL)',
        tone: 'rose',
        leaves: [
          { label: 'Yaşama & Bütünlük', detail: 'Yaşama hakkı ve maddi-manevi varlığın bütünlüğü (savaş/meşru müdafaa saklı)', badge: 'DOKUNULMAZ' },
          { label: 'Vicdan & Düşünce', detail: 'Kimse din, vicdan, düşünce ve kanaatlerini açıklamaya zorlanamaz' },
          { label: 'Ceza İlkeleri', detail: 'Suç ve cezalar geçmişe yürütülemez; suçluluğu hükmen sabit olana kadar masumiyet karinesi' },
        ],
      },
    ],
    examTrap: 'Eğitim-öğretim hakkı SOSYAL HAK, Mülkiyet ve Toplantı/Gösteri yürüyüşü KİŞİ HAKKI, Dilekçe ve Kamu hizmetine girme SİYASİ HAKTIR! Olağan CBK ile yalnızca Sosyal ve Ekonomik Haklar düzenlenebilir.',
  },
  {
    id: 'map-ana-hsk-uyusmazlik',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'HSK & Uyuşmazlık Mah.',
    rootTitle: 'HSK & UYUŞMAZLIK MAHKEMESİ',
    rootSubtitle: 'Hâkimler ve Savcılar Kurulu (13 Üye) • Uyuşmazlık Mahkemesi',
    mnemonic: 'HSK = 13 Üye (2 Tabii + 4 CB + 7 TBMM) • 2 Daire • 4 Yıl',
    branches: [
      {
        id: 'hsk-yapi',
        title: 'HSK Üye Yapısı (13 Üye)',
        tone: 'navy',
        leaves: [
          { label: 'Tabii Üyeler (2)', detail: 'Başkan: Adalet Bakanı; Tabii üye: Adalet Bakanlığı ilgili Bakan Yardımcısı', badge: '2 TABİİ' },
          { label: 'Cumhurbaşkanı (4)', detail: '3 adli yargı + 1 idari yargı hâkim/savcısı arasından Cumhurbaşkanı seçer', badge: '4 CB' },
          { label: 'TBMM (7)', detail: '3 Yargıtay + 1 Danıştay + 3 hukuk öğretim üyesi/avukat arasından TBMM seçer', badge: '7 TBMM' },
        ],
      },
      {
        id: 'hsk-calisma',
        title: 'HSK Daireleri & Görev Süresi',
        tone: 'gold',
        leaves: [
          { label: 'Daire & Süre', detail: '2 Daire hâlinde çalışır; üyeler 4 yıl için seçilir, yeniden seçilebilir', badge: '2 DAİRE • 4 YIL' },
          { label: 'Temel Görevler', detail: 'Adli ve idari yargı hâkim/savcılarının kabul, atama, nakil, yükselme ve disiplin işleri' },
        ],
      },
      {
        id: 'hsk-yargi',
        title: 'HSK Kararlarına Yargı Yolu',
        tone: 'rose',
        leaves: [
          { label: 'Genel Kural', detail: 'HSK kararlarına karşı yargı mercilerine BAŞVURULAMAZ', badge: 'KAPALI' },
          { label: 'Tek İstisna', detail: 'Meslekten çıkarma cezasına ilişkin kararlara karşı yargı yolu AÇIKTIR', badge: 'İSTİSNA' },
          { label: 'Statü', detail: 'HSK yüksek mahkeme DEĞİLDİR (idari yargı kurulu)' },
        ],
      },
      {
        id: 'hsk-uyusmazlik',
        title: 'Uyuşmazlık Mahkemesi',
        tone: 'emerald',
        leaves: [
          { label: 'Görevi', detail: 'Adli ve idari yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin çözer', badge: 'YÜKSEK MAH.' },
          { label: 'Başkanı', detail: 'Anayasa Mahkemesince kendi üyeleri arasından görevlendirilir', badge: 'AYM ÜYESİ' },
        ],
      },
    ],
    examTrap: 'HSK 13 üyelidir (2017 öncesi 22 idi) ve YÜKSEK MAHKEME DEĞİLDİR! Meslekten çıkarma hariç HSK kararlarına yargı yolu kapalıdır. Uyuşmazlık Mahkemesi başkanını AYM kendi üyeleri arasından görevlendirir.',
  },
  {
    id: 'map-ana-yasama',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Yasama (TBMM) & Yeter Sayılar',
    rootTitle: 'YASAMA (TBMM) — YETKİ & YETER SAYILAR',
    rootSubtitle: '600 Milletvekili • Yeter Sayılar • Dokunulmazlık • Kanun Süreci',
    mnemonic: '200 Toplan • 151 Karar • 301 Salt • 360 (3/5) • 400 (2/3)',
    branches: [
      {
        id: 'yas-yeter',
        title: 'TBMM Yeter Sayıları',
        tone: 'navy',
        leaves: [
          { label: '200 & 151', detail: 'Toplantı yeter sayısı 1/3 (200); en az karar yeter sayısı 1/4+1 (151)', badge: '200 / 151' },
          { label: '301 (Salt)', detail: 'CB vetosundan sonra kanunu aynen kabul; Yüce Divan önergesi', badge: '301' },
          { label: '360 (3/5)', detail: 'Genel/özel af, seçim yenileme, referandumlu Anayasa değişikliği, soruşturma açma', badge: '360' },
          { label: '400 (2/3)', detail: 'Referandumsuz Anayasa değişikliği, Yüce Divana sevk', badge: '400' },
        ],
      },
      {
        id: 'yas-kanun',
        title: 'Kanun Süreci & 15 Gün Kuralı',
        tone: 'gold',
        leaves: [
          { label: 'Teklif Yetkisi', detail: 'Kanun teklifini yalnız milletvekilleri verir (1 vekil yeterli; Anayasa değişikliği 120 vekil)' },
          { label: 'CB İnceleme', detail: 'Cumhurbaşkanı 15 GÜN içinde yayımlar veya geri gönderir (Bütçe kanunu hariç)', badge: '15 GÜN' },
          { label: 'Aynen Kabul', detail: 'TBMM geri gönderilen kanunu 301 oyla aynen kabul ederse CB yayımlar' },
        ],
      },
      {
        id: 'yas-denetim',
        title: 'Bilgi Edinme & Denetim Yolları',
        tone: 'emerald',
        leaves: [
          { label: 'Yazılı Soru', detail: 'CB Yardımcıları ve Bakanlar en geç 15 GÜN içinde yazılı cevaplar', badge: '15 GÜN' },
          { label: 'Diğer 3 Yol', detail: 'Meclis Araştırması, Genel Görüşme, Meclis Soruşturması (301→360→400)' },
          { label: 'Kaldırılanlar', detail: 'Gensoru ve Sözlü Soru 2017 değişikliği ile KALDIRILDI', badge: 'YOK' },
        ],
      },
      {
        id: 'yas-bagisiklik',
        title: 'Sorumsuzluk vs. Dokunulmazlık',
        tone: 'indigo',
        leaves: [
          { label: 'Yasama Sorumsuzluğu', detail: 'Meclisteki oy, söz ve düşüncelerden sorumlu tutulamama — MUTLAKTIR, kaldırılamaz, sürekli', badge: 'MUTLAK' },
          { label: 'Yasama Dokunulmazlığı', detail: 'Tutulma/sorgu/tutuklama/yargılama engeli — NİSPİDİR, TBMM kaldırabilir, vekillik bitince biter', badge: 'NİSPİ' },
        ],
      },
      {
        id: 'yas-baskan',
        title: 'TBMM Başkanlığı & Seçimler',
        tone: 'teal',
        leaves: [
          { label: 'Başkanlık Süresi', detail: 'Bir yasama döneminde 2 kez seçilir: İlk 2 yıl + kalan süre (3 yıl)', badge: '2 + 3 YIL' },
          { label: 'Seçim Dönemi', detail: 'TBMM (600 vekil) ve Cumhurbaşkanı seçimleri 5 yılda bir aynı gün yapılır', badge: '5 YIL' },
        ],
      },
    ],
    examTrap: 'Gensoru ve Sözlü Soru 2017 değişikliği ile KALDIRILDI! CB bütçe kanununu TBMM’ye geri gönderemez. Yazılı soru ve kanun yayım süresi 15 GÜNDÜR.',
  },
  {
    id: 'map-ana-yurutme',
    lessonId: 'konu-mev-01',
    subjectId: 'mevzuat',
    tabLabel: 'Yürütme, CBK, OHAL & İdare',
    rootTitle: 'YÜRÜTME, CBK, OHAL & İDARE',
    rootSubtitle: 'Cumhurbaşkanı • Olağan vs. OHAL CBK • Hiyerarşi vs. İdari Vesayet',
    mnemonic: 'OHAL = 6 Ay İlan • 4 Ay Uzatma • 3 Ay TBMM Onayı',
    branches: [
      {
        id: 'yur-cb',
        title: 'Cumhurbaşkanı & Yürütme',
        tone: 'navy',
        leaves: [
          { label: 'Şartlar & Süre', detail: '40 yaş, yükseköğrenim, vekil seçilme yeterliliği; halkça 5 yıl (en fazla 2 kez)', badge: '40 YAŞ • 5 YIL' },
          { label: 'Aday Gösterme', detail: 'Parti grupları, son seçimde %5 oy alan partiler veya en az 100.000 seçmen' },
        ],
      },
      {
        id: 'yur-cbk',
        title: 'Olağan CBK vs. OHAL CBK',
        tone: 'gold',
        leaves: [
          { label: 'Olağan CBK', detail: 'Yalnız yürütme konularında; Kişi/Siyasi haklar düzenlenemez (sadece Sosyal); AYM denetimine TABİ', badge: 'AYM AÇIK' },
          { label: 'OHAL CBK', detail: 'Çekirdek haklar hariç tüm hakları düzenler; 3 ay içinde TBMM görüşmezse düşer; AYM denetimine KAPALI', badge: '3 AY / AYM KAPALI' },
        ],
      },
      {
        id: 'yur-ohal',
        title: 'OHAL İlan & Uzatma Süreleri',
        tone: 'rose',
        leaves: [
          { label: 'İlan Yetkisi', detail: 'Cumhurbaşkanı en fazla 6 AY için ilan eder; aynı gün RG ve TBMM onayına sunulur', badge: '6 AY' },
          { label: 'Uzatma Yetkisi', detail: 'CB talebiyle TBMM her defasında en fazla 4 AY uzatabilir (savaşta süre sınırı yok)', badge: '4 AY' },
        ],
      },
      {
        id: 'yur-idare',
        title: 'İdarenin Bütünlüğü: Hiyerarşi vs. Vesayet',
        tone: 'emerald',
        leaves: [
          { label: 'Hiyerarşi', detail: 'Aynı tüzel kişilik içinde (Bakan → Vali → İl MEM → Müdür); kanunla ayrıca öngörülmesi gerekmez', badge: 'AYNI TÜZEL' },
          { label: 'İdari Vesayet', detail: 'Merkezin ayrı kamu tüzel kişileri (Belediye, Üniversite, Baro) üzerindeki denetimi; mutlaka KANUNLA', badge: 'AYRI TÜZEL' },
        ],
      },
    ],
    examTrap: 'OHAL’i Cumhurbaşkanı en fazla 6 AY için ilan eder; TBMM her defasında 4 AY uzatır; OHAL CBK’ları 3 AY içinde TBMM’de görüşülmezse düşer. Hiyerarşi aynı tüzel kişilik içinde, İdari Vesayet farklı tüzel kişilikler arasındadır!',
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
          { label: 'İtiraz Süresi', detail: 'Tebliğden itibaren 7 gün içinde üst merciye (30 günde karar)', badge: '7 GÜN' },
          { label: 'Görevden Uzaklaştırma', detail: 'Tedbirdir! 10 iş gününde soruşturma, 2/3 aylık, disiplin azami 3 ay', badge: 'TEDBİR' },
        ],
      },
      {
        id: 'dmk-zamanasimi',
        title: 'Zamanaşımı Süreleri (Md. 127)',
        tone: 'indigo',
        leaves: [
          { label: 'Soruşturma (U-K-AK-KİD)', detail: 'Fiilin öğrenildiği tarihten itibaren 1 AY içinde soruşturmaya başlanmalıdır', badge: '1 AY' },
          { label: 'Soruşturma (Çıkarma)', detail: 'Memurluktan çıkarma cezasında öğrenmeden itibaren 6 AY içinde', badge: '6 AY' },
          { label: 'Ceza Verme Zamanaşımı', detail: 'Fiilin işlendiği tarihten itibaren her hâlde 2 YIL içinde ceza verilmelidir', badge: '2 YIL' },
        ],
      },
    ],
    examTrap: 'Görevden uzaklaştırma bir DİSİPLİN CEZASI değildir; 10 İŞ GÜNÜ içinde soruşturma başlar ve maaşın 2/3’ü ödenir. Zamanaşımı: 1 ay / 6 ay soruşturma, 2 yıl ceza!',
  },
  {
    id: 'map-657-izinler',
    lessonId: 'konu-mev-03',
    subjectId: 'mevzuat',
    tabLabel: 'İzinler Haritası',
    rootTitle: '657 DMK — MEMUR İZİNLERİ HARİTASI',
    rootSubtitle: 'Yıllık • Mazeret • Hastalık & Refakat • Aylıksız İzin Süreleri',
    mnemonic: 'Yıllık 20/30g • Mazeret 7/10g • Refakat 3+3ay • Aylıksız 24ay / 5 Yıla 1 Yıl',
    branches: [
      {
        id: 'izin-yillik',
        title: 'Yıllık İzin (Md. 102–103)',
        tone: 'navy',
        leaves: [
          { label: '1–10 Yıl (dâhil)', detail: '20 gün yıllık izin (zorunlu hâllerde gidiş-dönüş en çok 2+2 gün)', badge: '20 GÜN' },
          { label: '10 Yıldan Fazla', detail: '30 gün yıllık izin (cari yıl + bir önceki yıl birleştirilebilir)', badge: '30 GÜN' },
          { label: 'Öğretmen İstisnası', detail: 'Yaz ve dinlenme tatillerinde izinli sayılırlar; ayrıca yıllık izin verilmez' },
        ],
      },
      {
        id: 'izin-mazeret',
        title: 'Mazeret, Analık & Süt İzni (Md. 104)',
        tone: 'emerald',
        leaves: [
          { label: 'Babalık / Evlenme / Ölüm', detail: 'Babalık 10 gün; evlenme ve ölüm (eş, çocuk, anne, baba, kardeş) 7 gün', badge: '10g / 7g' },
          { label: 'Analık & Süt İzni', detail: 'Doğum öncesi 8 + sonrası 8 = 16 hafta (çoğulda +2h); süt izni ilk 6 ay 3s, ikinci 6 ay 1,5s', badge: '8+8h / 3+1,5s' },
          { label: 'Takdiri Mazeret', detail: 'Yılda 10 gün (zorunlulukta +10 gün yıllık izinden düşülür; öğretmenlere 2. 10 gün YOK)', badge: '10 GÜN' },
        ],
      },
      {
        id: 'izin-hastalik',
        title: 'Hastalık İzni (Md. 105)',
        tone: 'gold',
        leaves: [
          { label: 'Ağır Hastalıklar', detail: 'Kanser, verem, akıl hastalığı vb.: 18 aya kadar (iyileşmezse +18 ay)', badge: '18 AY' },
          { label: 'Diğer Hastalıklar', detail: '12 aya kadar (iyileşmezse +12 ay uzatma)', badge: '12 AY' },
          { label: 'Görev Kazası / Saldırı', detail: 'Görevi sırasında/dolayısıyla kaza veya saldırıda iyileşinceye kadar izinli' },
        ],
      },
      {
        id: 'izin-refakat',
        title: 'Refakat İzni (Md. 105/son)',
        tone: 'indigo',
        leaves: [
          { label: 'Süre & Uzatma', detail: 'Aylık ve özlük hakları korunarak 3 aya kadar; gerektiğinde 1 katı (+3 ay) uzatılır', badge: '3+3 AY' },
          { label: 'Şartı', detail: 'Anne, baba, eş, çocuk veya kardeşin hayati tehlikesi için sağlık kurulu raporu' },
        ],
      },
      {
        id: 'izin-ayliksiz',
        title: 'Aylıksız İzin (Md. 108)',
        tone: 'rose',
        leaves: [
          { label: 'Doğum / Evlat Edinme', detail: 'Analık izni bitiminden itibaren 24 aya kadar aylıksız izin', badge: '24 AY' },
          { label: '5 Yıl Hizmete 1 Yıl', detail: '5 hizmet yılını tamamlayana memuriyet boyunca en fazla 2 defada toplam 1 yıl', badge: '5 YIL → 1 YIL' },
          { label: 'Refakat Sonrası', detail: 'Refakat izni bitiminde sağlık kurulu raporuyla 18 aya kadar', badge: '18 AY' },
        ],
      },
    ],
    examTrap: 'Babalık izni 10 GÜN, Evlenme ve Ölüm izni 7 GÜNDÜR! Öğretmenlere takdiri mazeret izninde ikinci 10 gün (yıllık izinden düşülen) VERİLMEZ. 5 yılını dolduran memur en fazla 2 defada toplam 1 YIL aylıksız izin alabilir.',
  },
  // ===================== 3071 & 4982 =====================
  {
    id: 'map-3071-4982-karsilastirma',
    lessonId: 'konu-mev-05',
    subjectId: 'mevzuat',
    tabLabel: '3071 Dilekçe vs. 4982 Bilgi Edinme',
    rootTitle: '3071 DİLEKÇE vs. 4982 BİLGİ EDİNME',
    rootSubtitle: 'Süreler • Başvuru Şartları • İtiraz & İstisnalar Karşılaştırması',
    mnemonic: '3071 = 30 / 60 Takvim Günü | 4982 = 15 / 30 İş Günü',
    branches: [
      {
        id: 'k3071-sure',
        title: '3071 Dilekçe Hakkı Süreleri',
        tone: 'navy',
        leaves: [
          { label: 'İdari Makam Cevabı', detail: 'Başvurulara en geç 30 GÜN (takvim günü) içinde gerekçeli cevap verilir', badge: '30 GÜN' },
          { label: 'TBMM Komisyonu', detail: 'TBMM Dilekçe Komisyonu 60 GÜN içinde inceler ve karara bağlar', badge: '60 GÜN' },
          { label: 'Kurumun TBMM Cevabı', detail: 'İlgili kamu kurumları Komisyon talebine 30 GÜN içinde yanıt verir', badge: '30 GÜN' },
        ],
      },
      {
        id: 'k3071-sart',
        title: '3071 Şartlar & Md. 11',
        tone: 'gold',
        leaves: [
          { label: 'Zorunlu Bilgiler', detail: 'Ad-soyad, imza, iş veya ikametgâh adresi (T.C. kimlik no zorunlu değil)' },
          { label: 'Yabancılar', detail: 'Türkiye’de ikamet + karşılıklılık + Türkçe yazılma şartıyla başvurabilir' },
          { label: 'Md. 11 Rapor/Bilgi', detail: 'TBMM Başkanı ve Cumhurbaşkanı kanunun uygulanması hakkında bilgilendirme yapar', badge: 'MD. 11' },
        ],
      },
      {
        id: 'k4982-sure',
        title: '4982 Bilgi Edinme Süreleri',
        tone: 'emerald',
        leaves: [
          { label: 'Standart Cevap', detail: 'İdare başvuruya 15 İŞ GÜNÜ içinde cevap verir', badge: '15 İŞ GÜNÜ' },
          { label: 'Uzatılmış Süre', detail: 'Başka birim/kurumdan sağlanacaksa 30 İŞ GÜNÜ (ilk 15 iş gününde bildirimle)', badge: '30 İŞ GÜNÜ' },
          { label: 'Ücret Ödeme', detail: 'Bildirilen ücret 15 iş günü içinde ödenmezse başvuru geri çekilmiş sayılır' },
        ],
      },
      {
        id: 'k4982-itiraz',
        title: '4982 İtiraz (BEDK) & İstisnalar',
        tone: 'rose',
        leaves: [
          { label: 'BEDK İtiraz', detail: 'Ret kararından itibaren 15 GÜN içinde itiraz; BEDK (9 üye) 30 İŞ GÜNÜ içinde karar verir', badge: '15g / 30 İŞ GÜNÜ' },
          { label: 'Kapsam Dışı', detail: 'Devlet sırrı, yargı denetimi dışı işlemler, özel hayatın gizliliği ve soruşturma gizliliği' },
        ],
      },
    ],
    examTrap: '3071’de süreler TAKVİM GÜNÜ (30 gün / 60 gün), 4982’de ise İŞ GÜNÜDÜR (15 iş günü / 30 iş günü)! 3071’de T.C. kimlik numarası zorunlu değildir; ad-soyad, imza ve adres yeterlidir.',
  },
  // ===================== 4483 =====================
  {
    id: 'map-4483-sorusturma',
    lessonId: 'konu-mev-06',
    subjectId: 'mevzuat',
    tabLabel: 'Soruşturma İzni & Süreler',
    rootTitle: '4483 — SORUŞTURMA İZNİ HARİTASI',
    rootSubtitle: 'Yetkili Merciler • 30+15 Gün • 10 Gün İtiraz • BİM vs. Danıştay',
    mnemonic: '30+15 Gün Karar • 10 Gün İtiraz • 3 Ay Kesin Sonuç',
    branches: [
      {
        id: 'm4483-merci',
        title: 'Yetkili İzin Mercileri (Md. 3)',
        tone: 'navy',
        leaves: [
          { label: 'İlçe Memurları', detail: 'İlçede görevli memurlar ve diğer kamu görevlileri için KAYMAKAM', badge: 'KAYMAKAM' },
          { label: 'İl & Merkez İlçe', detail: 'İlde, merkez ilçede ve bölge teşkilatlarında görev yapanlar için VALİ', badge: 'VALİ' },
          { label: 'Merkez Teşkilatı', detail: 'Bakanlık/Cumhurbaşkanlığı merkez teşkilatı memurları için en üst idari amir' },
          { label: 'Ast–Üst Birlikteliği', detail: 'Ast ile üst aynı suça iştirak ederse izin yetkisi ÜST memurun merciindedir' },
        ],
      },
      {
        id: 'm4483-sure',
        title: 'Ön İnceleme & Karar Süreleri',
        tone: 'gold',
        leaves: [
          { label: 'Karar Süresi', detail: 'Ön inceleme dâhil en geç 30 GÜN (+ zorunlu hâlde en fazla 15 gün ek)', badge: '30+15 GÜN' },
          { label: 'İtiraz Süresi', detail: 'Kararın tebliğinden itibaren 10 GÜN içinde itiraz edilebilir', badge: '10 GÜN' },
          { label: 'İtirazın Sonucu', detail: 'İtiraz mercii en geç 3 AY içinde KESİN kararını verir', badge: '3 AY KESİN' },
        ],
      },
      {
        id: 'm4483-itiraz',
        title: 'İtiraz Mercileri (Md. 9)',
        tone: 'emerald',
        leaves: [
          { label: 'Danıştay 2. Daire', detail: 'CB, TBMM Başkanı, Bakanlar, Vali/Kaymakam/Büyükşehir Bld. Bşk. gibi üst düzey kararlara', badge: 'DANIŞTAY 2.' },
          { label: 'Bölge İdare Mahkemesi', detail: 'Vali ve Kaymakamların il/ilçe memurları hakkında verdiği izin kararlarına itiraz', badge: 'BİM' },
        ],
      },
      {
        id: 'm4483-kapsam',
        title: 'Kapsam Dışı Suçlar (Doğrudan Savcı)',
        tone: 'rose',
        leaves: [
          { label: 'Ağır Ceza Suçüstü', detail: 'Ağır ceza mahkemesinin görevine giren suçüstü hâlleri izin dışındadır', badge: 'SUÇÜSTÜ' },
          { label: '3628 & Özel Kanunlar', detail: 'Rüşvet, zimmet, irtikap, ihaleye fesat, işkence/eziyet ve 5816 sayılı Kanun suçları' },
        ],
      },
    ],
    examTrap: '4483 itiraz süresi 7 veya 15 gün değil KESİN 10 GÜNDÜR! İlçedeki öğretmene Kaymakam, merkez ilçedeki öğretmene VALİ izin verir; ağır ceza suçüstü hâlinde izin beklenmez!',
  },
  // ===================== 4688 =====================
  {
    id: 'map-4688-sendika',
    lessonId: 'konu-mev-07',
    subjectId: 'mevzuat',
    tabLabel: 'Sendikalar & Toplu Sözleşme',
    rootTitle: '4688 — SENDİKALAR & TOPLU SÖZLEŞME',
    rootSubtitle: 'Temsilciler • Üyelik & Çekilme • KİK • Kamu Görevlileri Hakem Kurulu',
    mnemonic: 'İşyeri Sendika Tems. = 4 Saat | Şube Yön. = 1 Gün | Çekilme = 30 Gün | Hakem = 11 Üye / 5 Gün',
    branches: [
      {
        id: 's4688-temsilci',
        title: 'Temsilci Farkları & İzin Hakları',
        tone: 'navy',
        leaves: [
          { label: 'İşyeri Sendika Temsilcisi', detail: 'İşyerinde EN ÇOK ÜYEYE SAHİP sendika seçer — haftada 4 SAAT izinli sayılır', badge: '4 SAAT' },
          { label: 'Sendika İşyeri Temsilcisi', detail: 'Yetkili OLMAYAN diğer sendikaların temsilcisidir — haftalık 4 saat izni YOKTUR', badge: 'İZİN YOK' },
          { label: 'Şube Yönetim Kurulu', detail: 'Amatör şube yöneticileri haftada 1 GÜN kurumlarından izinli sayılır', badge: '1 GÜN' },
        ],
      },
      {
        id: 's4688-uyelik',
        title: 'Kuruluş, Çekilme & Üyelik Yasağı',
        tone: 'gold',
        leaves: [
          { label: 'Kuruluş', detail: 'Önceden izin gerekmez; genel merkez ilinin Valiliğine tüzük/belge teslimiyle kurulur' },
          { label: 'Çekilme (İstifa)', detail: 'Kuruma bildirim tarihinden itibaren 30 GÜN sonra geçerli olur', badge: '30 GÜN' },
          { label: 'Üye Olamayanlar', detail: 'Vali, Kaymakam, hâkim/savcı, TSK, Emniyet, MİT, infaz koruma, rektör/dekan, üst yöneticiler' },
        ],
      },
      {
        id: 's4688-toplu',
        title: 'Toplu Sözleşme & Hakem Kurulu',
        tone: 'emerald',
        leaves: [
          { label: 'Görüşme Zamanı', detail: 'Son rakamı TEK olan yılların AĞUSTOS ayında başlar; 2 mali yıl geçerlidir', badge: 'TEK YIL AĞUSTOS' },
          { label: 'Hakem Kurulu (11 Üye)', detail: 'Uzlaşılamazsa 3 iş gününde başvurulur; Sayıştay Bşk. başkanlığında 11 üye', badge: '11 ÜYE' },
          { label: 'Karar Süresi', detail: '5 GÜN içinde karar verir; kararı KESİNDİR ve toplu sözleşme hükmündedir', badge: '5 GÜN KESİN' },
        ],
      },
      {
        id: 's4688-kik',
        title: 'Kurum İdari Kurulu (KİK)',
        tone: 'indigo',
        leaves: [
          { label: 'Toplantı Ayları', detail: 'Kurum düzeyinde yılda 2 kez NİSAN ve EKİM aylarında toplanır', badge: 'NİSAN – EKİM' },
          { label: 'Yapısı', detail: 'Eşit sayıda kamu işvereni temsilcisi ve yetkili sendika temsilcisinden oluşur' },
        ],
      },
    ],
    examTrap: 'Haftada 4 saat izin hakkı SADECE “İşyeri Sendika Temsilcisi”ne (en çok üyeli sendika) aittir; “Sendika İşyeri Temsilcisi”nin 4 saat izni yoktur! Üyelikten çekilme 30 GÜN sonra hüküm doğurur.',
  },
  // ===================== 7528 ÖMK =====================
  {
    id: 'map-7528-omk',
    lessonId: 'konu-mev-11',
    subjectId: 'mevzuat',
    tabLabel: '7528 ÖMK & Akademi Haritası',
    rootTitle: '7528 ÖMK & MİLLÎ EĞİTİM AKADEMİSİ',
    rootSubtitle: 'Hazırlık Eğitimi • 3+1 Kadro • Kariyer Basamakları • Yönetici & Şiddet',
    mnemonic: '3–4 Dönem Akademi → 3+1 Kadro → 10 Yıl Uzman → 10+10 (Geçici m.3: 20 Yıl) Başöğretmen',
    branches: [
      {
        id: 'omk-akademi',
        title: 'Millî Eğitim Akademisi & 3+1',
        tone: 'navy',
        leaves: [
          { label: 'Hazırlık Eğitimi', detail: 'Öğretmenliğe ilk atamada Akademide 4 dönem (bazı alanlarda 3 dönem) zorunlu hazırlık', badge: '3–4 DÖNEM' },
          { label: '3+1 Kadro Kuralı', detail: 'Hazırlığı başaranlar sözleşmeli atanır; 3 yıl sözleşmeli + 1 yıl aynı yerde kadrolu', badge: '3+1' },
        ],
      },
      {
        id: 'omk-kariyer',
        title: 'Kariyer Basamakları (Sınavsız)',
        tone: 'emerald',
        leaves: [
          { label: 'Uzman Öğretmen', detail: 'En az 10 yıl hizmet + kademe durdurma cezası olmamak + Akademi eğitimi (sınav YOK)', badge: '10 YIL' },
          { label: 'Başöğretmen', detail: 'Uzman öğretmenlikte en az 10 yıl + Akademi eğitimi (sınav YOK)', badge: '10+10 YIL' },
          { label: 'Geçici Madde 3', detail: 'Yürürlük tarihinde görevde olup 20 yılını tamamlayanlar doğrudan Başöğretmenliğe başvurabilir', badge: '20 YIL' },
        ],
      },
      {
        id: 'omk-yonetici',
        title: 'Eğitim Kurumu Yöneticiliği',
        tone: 'gold',
        leaves: [
          { label: 'İlk Defa Yönetici', detail: 'Millî Eğitim Akademisi yönetici yetiştirme programında başarılı olma şartı', badge: 'AKADEMİ ŞARTI' },
          { label: 'Görev Süresi', detail: '4 ders yılı için görevlendirme; aynı unvanla aynı kurumda en fazla 8 ders yılı', badge: '4 / 8 YIL' },
        ],
      },
      {
        id: 'omk-disiplin',
        title: 'Md. 24 Disiplin & Md. 25 Sona Erme',
        tone: 'indigo',
        leaves: [
          { label: 'Md. 24 Disiplin', detail: 'İzinsiz ücretli ders/kurs, sınav güvenliğini ihlal, öğrenci görüntüsünü izinsiz paylaşma vb. ek cezalar' },
          { label: 'Md. 25 Sona Erme', detail: 'Cinsel dokunulmazlık, uyuşturucu, terör vb. ağır kasten suç mahkûmiyetinde öğretmenlik sona erer', badge: 'MD. 25' },
        ],
      },
      {
        id: 'omk-siddet',
        title: 'Md. 33 Eğitim Çalışanlarına Şiddet',
        tone: 'rose',
        leaves: [
          { label: '%50 Ceza Artırımı', detail: 'Kasten yaralama, tehdit, hakaret ve görevi yaptırmamak için direnmede ceza yarı oranında artırılır', badge: '+%50 CEZA' },
          { label: 'Erteleme Yasağı', detail: 'Bu suçlarda hapis cezasının ERTELENMESİ hükümleri uygulanmaz', badge: 'ERTELEME YOK' },
        ],
      },
    ],
    examTrap: '7528’de Uzman/Başöğretmenlikte YAZILI SINAV YOKTUR! 20 yıl kıdemli öğretmenler Geçici Md. 3 ile doğrudan Başöğretmen olabilir. Md. 33’te şiddet cezaları %50 artırılır ve erteleme YASAKTIR.',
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
        title: 'Yetki Genişliği, Emir & Yazışma',
        tone: 'gold',
        leaves: [
          { label: 'Yetki Genişliği & Emir', detail: 'Yalnızca VALİ yetki genişliğine sahiptir ve genel emir çıkarabilir (Kaymakam ÇIKARAMAZ)', badge: 'VALİ' },
          { label: 'Yazışma Yetkisi', detail: 'Vali bakanlıklarla doğrudan yazışır; Kaymakam kural olarak Vali kanalıyla (acil hâlde doğrudan + bilgi)' },
        ],
      },
      {
        id: 'vk-atama',
        title: 'Statü, Atama & Disiplin',
        tone: 'emerald',
        leaves: [
          { label: 'Statü & Atama', detail: 'Vali istisnai memur (CB kararı); Kaymakam meslek memuru (CB onayı)' },
          { label: 'Disiplin Yetkisi', detail: 'Vali uyarma/kınama/aylıktan kesme verir; Kaymakam uyarma/kınama verir, ağırını teklif eder' },
        ],
      },
      {
        id: 'vk-sinir',
        title: 'Denetim Sınırları & Askerî Yardım',
        tone: 'rose',
        leaves: [
          { label: 'Denetleyemezler', detail: 'Adli yargı organları ve askerî birlikler denetim dışındadır' },
          { label: 'Askerî Yardım', detail: 'Vali olağanüstü hâllerde en yakın askerî birlikten yardım isteyebilir', badge: 'VALİ' },
        ],
      },
    ],
    examTrap: '“Kaymakam ilçede devletin temsilcisidir ve genel emir çıkarabilir” ifadesi ÇİFT YANLIŞTIR! Yetki genişliği ve genel emir yalnızca Valiye aittir.',
  },
  {
    id: 'map-5442-idare-kurullari',
    lessonId: 'konu-mev-09',
    subjectId: 'mevzuat',
    tabLabel: 'İl & İlçe İdare Kurulları',
    rootTitle: '5442 — İL & İLÇE İDARE KURULLARI',
    rootSubtitle: 'Kurul Üyeleri • İdari & Danışma Görevleri • Bucakların Durumu',
    mnemonic: 'İl = Hukuk + Defterdar + Bayındırlık | İlçe = Yazı İşleri + Malmüdürü (Bayındırlık YOK)',
    branches: [
      {
        id: 'kurul-il',
        title: 'İl İdare Kurulu Üyeleri',
        tone: 'navy',
        leaves: [
          { label: 'Başkan', detail: 'Vali (veya görevlendireceği vali yardımcısı)', badge: 'VALİ' },
          { label: 'Üyeler', detail: 'Hukuk İşleri Müdürü, Defterdar, Millî Eğitim, Çevre-Şehircilik (Bayındırlık), Sağlık, Tarım, Veteriner Müdürleri' },
        ],
      },
      {
        id: 'kurul-ilce',
        title: 'İlçe İdare Kurulu Üyeleri',
        tone: 'gold',
        leaves: [
          { label: 'Başkan', detail: 'Kaymakam', badge: 'KAYMAKAM' },
          { label: 'Üyeler', detail: 'Yazı İşleri Müdürü, Malmüdürü, İlçe MEM, Hükûmet Tabibi (Sağlık), Tarım, Veteriner' },
          { label: 'İl’den Farkı', detail: 'İlçede Hukuk İşleri ve Bayındırlık temsilcisi YOKTUR', badge: 'FARK' },
        ],
      },
      {
        id: 'kurul-gorev',
        title: 'Kurulların Görevleri',
        tone: 'emerald',
        leaves: [
          { label: 'İdari Görevler', detail: 'Köy sınır uyuşmazlıkları, kamu yararı/kamulaştırma, idari para cezası ve ruhsat işlemleri' },
          { label: 'Danışma Görevi', detail: 'Vali veya Kaymakamın yönelttiği idari konularda görüş bildirmek (yargı yetkileri yoktur)' },
        ],
      },
      {
        id: 'kurul-bucak',
        title: 'Bucakların Durumu (6360 / 6552)',
        tone: 'rose',
        leaves: [
          { label: 'Kanun Metni', detail: '5442 metninde il → ilçe → bucak kademelenmesi yer alır' },
          { label: 'Güncel Durum', detail: '6360 (2012) ve 6552 (2014) sayılı Kanunlarla Türkiye’deki tüm bucaklar KALDIRILMIŞTIR', badge: 'KALDIRILDI' },
        ],
      },
    ],
    examTrap: 'İl İdare Kurulunda Hukuk İşleri Müdürü ve Defterdar varken, İlçe İdare Kurulunda bunların yerine Yazı İşleri Müdürü ve Malmüdürü bulunur; ilçede Bayındırlık temsilcisi YOKTUR!',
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
  {
    id: 'map-5018-butce-denetim',
    lessonId: 'konu-mev-08',
    subjectId: 'mevzuat',
    tabLabel: 'Bütçe Cetvelleri & Denetim',
    rootTitle: '5018 — BÜTÇE CETVELLERİ, ÜST YÖNETİCİ & DENETİM',
    rootSubtitle: 'I–IV Sayılı Cetveller • Md. 11 Üst Yönetici • İç/Dış Denetim • Kamu Zararı',
    mnemonic: 'I Genel • II Özel • III DDK • IV SGK | Kamu Zararı = 10 Yıl',
    branches: [
      {
        id: 'm5018-cetvel',
        title: 'I–IV Sayılı Bütçe Cetvelleri',
        tone: 'navy',
        leaves: [
          { label: 'I — Genel Bütçe', detail: 'TBMM, CB, MEB, Bakanlıklar ve yüksek yargı organları', badge: 'I CETVEL' },
          { label: 'II — Özel Bütçe', detail: 'Üniversiteler, YÖK, ÖSYM, TÜBİTAK, KGM vb.', badge: 'II CETVEL' },
          { label: 'III — DDK', detail: 'RTÜK, BDDK, SPK, EPDK, KİK (I+II+III = Merkezi Yönetim Bütçesi)', badge: 'III CETVEL' },
          { label: 'IV — SGK', detail: 'SGK ve İŞKUR (Merkezi Yönetim Bütçesi DIŞINDADIR)', badge: 'IV CETVEL' },
        ],
      },
      {
        id: 'm5018-ust',
        title: 'Md. 11 Üst Yönetici',
        tone: 'gold',
        leaves: [
          { label: 'Bakanlıklar', detail: 'Tüm bakanlıklarda BAKAN üst yöneticidir (703 KHK ile MSB/Müsteşar istisnası kaldırıldı!)', badge: 'BAKAN' },
          { label: 'Mahalli İdareler', detail: 'İl özel idarelerinde VALİ, belediyelerde BELEDİYE BAŞKANI üst yöneticidir' },
          { label: 'Sorumluluk', detail: 'Bakanlar Cumhurbaşkanına, mahalli idare üst yöneticileri meclislerine karşı sorumludur' },
        ],
      },
      {
        id: 'm5018-denetim',
        title: 'İç Kontrol • İç Denetim • Sayıştay',
        tone: 'emerald',
        leaves: [
          { label: 'İç Kontrol', detail: 'İdarenin kendi içinde yürüttüğü ön mali kontrol ve yönetim güvencesi' },
          { label: 'İç Denetim', detail: 'Bağımsız ve nesnel güvence/danışmanlık — İç Denetçiler doğrudan ÜST YÖNETİCİYE bağlıdır' },
          { label: 'Dış Denetim', detail: 'TBMM adına SAYIŞTAY tarafından yapılan harcama sonrası denetim', badge: 'SAYIŞTAY' },
        ],
      },
      {
        id: 'm5018-zarar',
        title: 'Kamu Zararı & Zamanaşımı (Md. 71–74)',
        tone: 'rose',
        leaves: [
          { label: 'Sorumluluk', detail: 'Kamu görevlilerinin kasıt, kusur veya ihmallerinden doğan kamu zararı ilgililerden tahsil edilir' },
          { label: 'Zamanaşımı', detail: 'Zararın oluştuğu tarihi izleyen malî yılın başından itibaren 10 YIL geçmekle zamanaşımına uğrar', badge: '10 YIL' },
        ],
      },
    ],
    examTrap: 'SGK ve İŞKUR (IV Sayılı Cetvel) Merkezi Yönetim Bütçesi (I+II+III) içinde DEĞİLDİR! 703 KHK ile 5018 m.11’deki MSB/Müsteşar ayrımı kaldırılmıştır; tüm bakanlıklarda üst yönetici BAKANDIR.',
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
  // ===================== GENEL KÜLTÜR — TARİH =====================
  {
    id: 'map-gk-islamiyet-oncesi',
    lessonId: 'konu-gk-01',
    subjectId: 'genel-kultur',
    tabLabel: 'İslamiyet Öncesi Türk Tarihi',
    rootTitle: 'İSLAMİYET ÖNCESİ TÜRK DEVLETLERİ & KÜLTÜR',
    rootSubtitle: 'Devlet Yönetimi • Büyük Türk Devletleri • Yazıtlar & Destanlar • Sosyal-Ekonomi-Din',
    visualImage: '/images/history/turk-tarihi.jpg',
    mnemonic: 'O-U-B-B-İ (Oguş → Urug → Boy → Budun → İl) | Asya Hun (Ordu) • Köktürk (Ad) • Uygur (Yerleşik)',
    branches: [
      {
        id: 'io-devlet',
        title: 'Devlet Yönetimi & Töre',
        subtitle: 'Kut • İkili Teşkilat • Kurultay (Toy / Kengeş)',
        tone: 'navy',
        leaves: [
          {
            symbol: '👑',
            label: 'Kut Anlayışı',
            detail: 'Devleti yönetme yetkisinin Gök Tanrı tarafından kağana ve kan yoluyla tüm hanedan erkeklerine verilmesi (taht kavgalarının temel sebebi)',
            badge: 'VERASET',
          },
          {
            symbol: '🧭',
            label: 'İkili Teşkilat',
            detail: 'Ülkenin doğu (merkez/kağan) ve batı (yabgu) olarak ikiye ayrılıp yönetilmesi — federal yapıya yol açar',
            badge: 'DOĞU–BATI',
          },
          {
            symbol: '🏛️',
            label: 'Kurultay (Toy / Kengeş)',
            detail: 'Siyasi, askerî ve ekonomik kararların alındığı danışma/yasama meclisi; Hatun da katılır, son söz kağanındır',
            badge: 'MECLİS',
          },
          {
            symbol: '⚖️',
            label: 'Töre & Ülüş',
            detail: 'Töre: Yazısız hukuk kuralları (kağan dâhil herkes uyar). Ülüş: Ekonomik refahın halka adil paylaştırılması',
            badge: 'HUKUK',
          },
        ],
        tip: 'Kağanın bile töreye uymak zorunda olması İslamiyet öncesi Türklerde hukuk devleti anlayışının göstergesidir.',
      },
      {
        id: 'io-devletler',
        title: 'Büyük Türk Devletleri',
        subtitle: 'Asya Hun • I–II. Köktürk • Uygurlar',
        tone: 'gold',
        leaves: [
          {
            symbol: '⚔️',
            label: 'Asya Hun Devleti',
            detail: 'Kurucu: Teoman; en parlak: Mete Han (MÖ 209 — Onlu Sistem, ilk düzenli Türk ordusu, İpek Yolu mücadelesi)',
            badge: 'MÖ 209',
          },
          {
            symbol: '🛡️',
            label: 'I. & II. Köktürk Devleti',
            detail: 'I. Köktürk (Bumin Kağan, 552 — Türk adıyla kurulan ilk devlet); II. Köktürk / Kutluk (İlteriş, Bilge Kağan, Kültigin, Tonyukuk)',
            badge: '552 / 682',
          },
          {
            symbol: '🏛️',
            label: 'Uygurlar (744–840)',
            detail: 'Kurucu: Kutluk Bilge Kül Kağan; Bögü Kağan döneminde Maniheizm’i benimseyerek YERLEŞİK HAYATA geçen ilk Türk devleti (matbaa, kâğıt, mimari)',
            badge: 'YERLEŞİK',
          },
        ],
      },
      {
        id: 'io-yazit-destan',
        title: 'Yazıtlar & Destanlar',
        subtitle: 'Türkçe İlk Yazılı Belgeler & Sözlü Kültür',
        tone: 'indigo',
        leaves: [
          {
            symbol: '📜',
            label: 'Orhun (Köktürk) Abideleri',
            detail: 'Türk tarihinin ve edebiyatının ilk yazılı belgeleri — Vezir Tonyukuk (720–725), Kültigin (732), Bilge Kağan (735); Yollug Tigin yazdı, W. Thomsen okudu',
            badge: 'İLK YAZIT',
          },
          {
            symbol: '🖋️',
            label: 'Yenisey & Karabalgasun',
            detail: 'Yenisey Yazıtları Kırgızlara (en eski mezar taşları), Karabalgasun ve Sine-Uşi Yazıtları Uygurlara aittir',
            badge: 'YAZITLAR',
          },
          {
            symbol: '🔥',
            label: 'Büyük Destanlar',
            detail: 'Asya Hun: Oğuz Kağan • Köktürk: Bozkurt & Ergenekon • Uygur: Türeyiş & Göç • Kırgız: Manas (en uzun) • İskit: Alp Er Tunga & Şu',
            badge: 'DESTAN',
          },
        ],
      },
      {
        id: 'io-sosyal-din',
        title: 'Sosyal Yapı, Ekonomi & İnanç',
        subtitle: 'Sınıfsız Toplum • Hayvancılık/Ticaret • Gök Tanrı & Maniheizm',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🗺️',
            label: 'Toplum Basamakları',
            detail: 'Oguş (Aile) → Urug (Sülale) → Boy (Kabile) → Budun (Millet) → İl / El (Devlet); kölelik ve sınıf ayrımı yoktur',
            badge: 'O-U-B-B-İ',
          },
          {
            symbol: '🌾',
            label: 'Ekonomi & İpek Yolu',
            detail: 'Temel geçim konar-göçer hayvancılık; İpek ve Kürk Yolu ticareti; Uygurlarla birlikte tarım, sulama kanalları ve ticari hukuk',
            badge: 'EKONOMİ',
          },
          {
            symbol: '⭐',
            label: 'Gök Tanrı & Ahiret',
            detail: 'Tek tanrı inancı; Kurgan (oda mezar), Balbal (mezar taşı), Yuğ (cenaze töreni), Uçmağ (cennet), Tamu (cehennem) — ahiret inancının kanıtı',
            badge: 'AHİRET',
          },
          {
            symbol: '🕊️',
            label: 'Maniheizm Etkisi',
            detail: 'Uygurlarda et yeme ve savaş yasağı savaşçı özellikleri zayıflatmış; yerleşik yaşam, tapınak mimarisi, fresk ve minyatürü geliştirmiştir',
            badge: 'UYGUR',
          },
        ],
      },
    ],
    examTrap: 'Türk adıyla kurulan ilk devlet I. Köktürkler, yerleşik hayata geçen ilk Türk devleti Uygurlardır! Orhun Abideleri I. Köktürklere değil II. Köktürk (Kutluk) Devleti’ne aittir. Kurgan ve balbal ahiret inancının göstergesidir.',
  },
  {
    id: 'map-gk-turk-islam',
    lessonId: 'konu-gk-02',
    subjectId: 'genel-kultur',
    tabLabel: 'Türk-İslam Devletleri',
    rootTitle: 'TÜRK-İSLAM DEVLETLERİ (İLKLER & DİVANLAR)',
    rootSubtitle: 'Karahanlılar • Gazneliler • Büyük Selçuklu • Anadolu Selçuklu • Divanlar & İlk Eserler',
    visualImage: '/images/history/turk-tarihi.jpg',
    mnemonic: 'İstifa = Maliye • İşraf = Teftiş • Arz = Ordu • Tuğra/İnşa = Yazışma | Karahanlı = Orta Asya İlk',
    branches: [
      {
        id: 'ti-devletler',
        title: 'Başlıca Türk-İslam Devletleri',
        subtitle: 'Kuruluşlar & Sınavda Çıkan İlkler',
        tone: 'navy',
        leaves: [
          {
            symbol: '👑',
            label: 'Karahanlılar (840–1212)',
            detail: 'Orta Asya’da kurulan İLK Türk-İslam devleti (Satuk Buğra Han); resmî dil Türkçe, ilk ribatlar (kervansaray), ilk burslu medrese, Bimarhane',
            badge: 'ORTA ASYA İLK',
          },
          {
            symbol: '⚔️',
            label: 'Gazneliler (963–1187)',
            detail: 'Alp Tigin kurdu; Gazneli Mahmut “Sultan” unvanını kullanan İLK Türk hükümdarı, Hindistan’a 17 sefer; 1040 Dandanakan ile yıkılış süreci',
            badge: 'İLK SULTAN',
          },
          {
            symbol: '🛡️',
            label: 'Büyük Selçuklu (1040–1157)',
            detail: '1040 Dandanakan ile kuruldu (Tuğrul–Çağrı Bey); 1048 Pasinler, 1071 Malazgirt (Alparslan — Anadolu’nun kapısı açıldı), Melikşah + Nizamülmülk',
            badge: '1071 MALAZGİRT',
          },
          {
            symbol: '🏛️',
            label: 'Anadolu Selçuklu (1077–1308)',
            detail: 'Süleyman Şah (İznik); 1176 Miryokefalon (Anadolu kesin Türk yurdu), devlet sigortası, ilk donanma (Sinop/Alanya), 1243 Kösedağ ile dağılış',
            badge: '1176 MİRYOKEFALON',
          },
        ],
      },
      {
        id: 'ti-divanlar',
        title: 'Büyük Selçuklu Divan Teşkilatı',
        subtitle: 'Divan-ı Saltanat ve Alt Divanlar',
        tone: 'gold',
        leaves: [
          {
            symbol: '🏛️',
            label: 'Divan-ı Saltanat',
            detail: 'Devletin en yüksek yönetim kurulu; başkanı Büyük Vezir (Sahib-i Divan-ı Devlet), haftada birkaç gün toplanır',
            badge: 'BÜYÜK DİVAN',
          },
          {
            symbol: '⚖️',
            label: 'Divan-ı İstifa & İşraf',
            detail: 'İstifa: Mali işler (başkanı Müstevfi) • İşraf: Mali ve idari teftiş (başkanı Müşrif — askerî ve adli işlere bakmaz)',
            badge: 'MALİYE / TEFTİŞ',
          },
          {
            symbol: '⚔️',
            label: 'Divan-ı Arz',
            detail: 'Ordunun maaş, teçhizat ve ihtiyaçlarını karşılar — başkanı Emir-i Arz (Arızü’l-Ceyş)',
            badge: 'ORDU',
          },
          {
            symbol: '🖋️',
            label: 'Divan-ı Tuğra (İnşa)',
            detail: 'Devletin iç ve dış yazışmalarını yürütür, fermanlara tuğra çeker — başkanı Tuğraî (Münşî)',
            badge: 'YAZIŞMA',
          },
        ],
        tip: 'Divan-ı Mezalim ise hükümdarın başkanlığında ağır siyasi/idari şikâyetlere bakan yüksek mahkemedir.',
      },
      {
        id: 'ti-kurumlar',
        title: 'Toprak, Ordu & Eğitim Kurumları',
        subtitle: 'İkta • Gulam • Nizamiye Medreseleri',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🌾',
            label: 'İkta Sistemi',
            detail: 'Nizamülmülk sistemleştirdi: Miri arazi geliri maaş karşılığı komutan/memura verilir; hazineden para çıkmadan ordu (Sipahiler) + üretim + asayiş sağlanır',
            badge: 'İKTA',
          },
          {
            symbol: '🛡️',
            label: 'Gulam Sistemi',
            detail: 'Farklı milletlerden seçilen gençlerin Gulamhane’de yetiştirilip saray/merkez ordusunda istihdamı; 3 ayda bir Bistegani maaşı alırlar (Osmanlı devşirmesinin temeli)',
            badge: 'BİSTEGANİ',
          },
          {
            symbol: '🎓',
            label: 'Nizamiye Medreseleri',
            detail: 'Alparslan/Melikşah döneminde Vezir Nizamülmülk kurdu (ilk Bağdat); devlet memuru yetiştirmek ve Batınilik zararlı akımlarına karşı Sünni ilmi güçlendirmek',
            badge: 'İLK ÜNİVERSİTE',
          },
        ],
      },
      {
        id: 'ti-eserler',
        title: 'Türk-İslam İlk Edebi Eserleri',
        subtitle: 'Karahanlı Dönemi 4 Büyük Eser + Siyasetname',
        tone: 'indigo',
        leaves: [
          {
            symbol: '📜',
            label: 'Kutadgu Bilig',
            detail: 'Yusuf Has Hacib (1069) — İlk Türk-İslam siyasetnamesi; “Mutluluk Veren Bilgi”, Tabgaç Buğra Han’a sunuldu',
            badge: 'SİYASETNAME',
          },
          {
            symbol: '🖋️',
            label: 'Divan-ı Lügati’t-Türk',
            detail: 'Kaşgarlı Mahmut (1072–1074) — İlk Türkçe sözlük ve Türk dünyası haritası; Araplara Türkçeyi öğretmek için yazıldı',
            badge: 'İLK SÖZLÜK',
          },
          {
            symbol: '⭐',
            label: 'Atabetü’l-Hakayık & Divan-ı Hikmet',
            detail: 'Edip Ahmet Yükneki (ahlak/öğüt kitabı) • Hoca Ahmet Yesevi (ilk Türk tasavvuf eseri, Yesevilik)',
            badge: 'TASAVVUF',
          },
          {
            symbol: '👑',
            label: 'Siyasetname (Nizamülmülk)',
            detail: 'Büyük Selçuklu Veziri Nizamülmülk’ün devlet yönetimi, ikta ve bürokrasi esaslarını anlattığı Farsça klasik eser',
            badge: 'SELÇUKLU',
          },
        ],
      },
    ],
    examTrap: 'İslamiyet’i kabul eden ilk Türk boyu Karluklar, ilk Türk-İslam devleti İtil Bulgarları (Avrupa), Orta Asya’da kurulan ilk Türk-İslam devleti ise Karahanlılardır! Anadolu’yu kesin Türk yurdu yapan savaş Malazgirt (1071) değil MİRYOKEFALON’dur (1176).',
  },
  {
    id: 'map-gk-osmanli-kultur',
    lessonId: 'konu-gk-02',
    subjectId: 'genel-kultur',
    tabLabel: 'Osmanlı Kültür & Medeniyet',
    rootTitle: 'OSMANLI KÜLTÜR VE MEDENİYET',
    rootSubtitle: 'Divan-ı Hümayun • 3 Yönetici Sınıf • Toprak Sistemi • Ordu • Ekonomi & Hukuk',
    visualImage: '/images/history/osmanli-medeniyet.jpg',
    mnemonic: 'Seyfiye (Kılıç) • İlmiye (İlim-Hukuk) • Kalemiye (Kalem-Maliye) | Has > 100 bin • Zeamet 20–100 bin • Tımar < 20 bin',
    branches: [
      {
        id: 'ok-divan',
        title: 'Divan-ı Hümayun & 3 Sınıf',
        subtitle: 'Orhan Bey Kurdu • Fatih Sadrazama Devretti • II. Mahmut Kaldırdı',
        tone: 'navy',
        leaves: [
          {
            symbol: '⚔️',
            label: 'Seyfiye (Yönetim & Askeriye)',
            detail: 'Sadrazam (Veziriazam), Vezirler, Kaptan-ı Derya, Yeniçeri Ağası, Beylerbeyi, Sancakbeyi — kılıç ehli',
            badge: 'KILIÇ',
          },
          {
            symbol: '⚖️',
            label: 'İlmiye (Din, Eğitim, Hukuk)',
            detail: 'Şeyhülislam (fetva/ifta), Kazasker (kadı ve müderris atamaları, temyiz), Kadı ve Müderrisler — devşirme OLAMAZLAR',
            badge: 'İLİM–HUKUK',
          },
          {
            symbol: '🖋️',
            label: 'Kalemiye (Bürokrasi & Maliye)',
            detail: 'Nişancı (tuğra, tahrir/tapu defterleri, örfi hukuk), Defterdar (maliye), Reisülküttab (17. yy sonrası dışişleri)',
            badge: 'BÜROKRASİ',
          },
        ],
        tip: 'Fatih’ten itibaren Divan’a Sadrazam başkanlık etti; Padişah Kasr-ı Adl’den izledi. Bu durum Divan’ı karar organından danışma organına dönüştürdü.',
      },
      {
        id: 'ok-toprak',
        title: 'Toprak Sistemi & Mali Dönüşüm',
        subtitle: 'Miri – Mülk – Vakıf • Dirlik (Has-Zeamet-Tımar) • İltizam & Malikâne',
        tone: 'gold',
        leaves: [
          {
            symbol: '🌾',
            label: 'Miri Arazi & Dirlik',
            detail: 'Mülkiyeti devlete ait topraklar; Dirlik gelirine göre: Has (100.000+ akçe), Zeamet (20.000–100.000), Tımar (3.000–20.000 — her 3.000 akçeye 1 Cebelü)',
            badge: 'DİRLİK',
          },
          {
            symbol: '🏛️',
            label: 'Mülk & Vakıf Topraklar',
            detail: 'Mülk: Öşri (Müslüman) & Haraci (Gayrimüslim). Vakıf: Geliri cami, medrese, imaret, darüşşifa gibi hayır kurumlarına ayrılan, alınıp satılamayan topraklar',
            badge: 'VAKIF',
          },
          {
            symbol: '📜',
            label: 'Mukataa, İltizam & Malikâne',
            detail: 'Mukataa geliri doğrudan hazineye gider; vergi toplama hakkının açık artırmayla mültezime kiralanması İltizam, ömür boyu verilmesi Malikâne’dir (Ayanların doğuşu)',
            badge: 'İLTİZAM',
          },
        ],
      },
      {
        id: 'ok-ordu',
        title: 'Osmanlı Ordusu',
        subtitle: 'Kapıkulu (Merkez) vs. Eyalet (Taşra)',
        tone: 'rose',
        leaves: [
          {
            symbol: '🛡️',
            label: 'Kapıkulu Ocakları (Devşirme)',
            detail: 'Merkezde yaşar, 3 ayda bir Ulufe ve taht değişikliğinde Cülus alır: Acemi Ocağı, Yeniçeriler, Cebeci, Topçu, Altı Bölük Halkı (Süvariler)',
            badge: 'ULUFE',
          },
          {
            symbol: '⚔️',
            label: 'Eyalet Askerleri (Tımarlı Sipahi)',
            detail: 'Ordunun en kalabalık ve Türk unsuru; hazineden maaş almaz, Tımar geliriyle beslenir; Akıncılar, Azaplar, Deliler yardımcı birliklerdir',
            badge: 'CEBELÜ',
          },
          {
            symbol: '⚓',
            label: 'Donanma (Kaptan-ı Derya)',
            detail: 'Karesioğulları ile temel atıldı; ilk büyük tersane Gelibolu (Yıldırım Bayezid), deniz askerlerine Levent denir',
            badge: 'LEVENT',
          },
        ],
      },
      {
        id: 'ok-ekonomi',
        title: 'Eğitim, Hukuk & Ekonomi',
        subtitle: 'Lonca • Gedik • Narh • Müsadere • Enderun',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🎓',
            label: 'Medrese & Enderun',
            detail: 'Medrese: Örgün eğitim (Sahn-ı Seman, Süleymaniye — ilmiye yetişir). Enderun: Saray okulu (devşirmelerden üst düzey bürokrat ve komutan yetişir)',
            badge: 'EĞİTİM',
          },
          {
            symbol: '⚖️',
            label: 'Lonca, Gedik & Narh',
            detail: 'Lonca: Esnaf teşkilatı (kalite, çırak-kalfa-usta, Gayrimüslim de üye olabilir) • Gedik: Dükkân açma ruhsatı • Narh: Devletin tavan fiyat belirlemesi',
            badge: 'ESNAF',
          },
          {
            symbol: '🔥',
            label: 'Müsadere & İaşe-Fiskalizm',
            detail: 'Müsadere: Devletin haksız kazanç/idam hâlinde mala el koyması (özel mülkiyeti engelledi, II. Mahmut kaldırdı). Ekonomi 3 ilkesi: İaşecilik, Gelenekçilik, Fiskalizm',
            badge: 'MÜSADERE',
          },
        ],
      },
    ],
    examTrap: 'İlmiye sınıfına (Şeyhülislam, Kazasker, Kadı, Müderris) devşirmeler GİREMEZ; mutlaka Müslüman-Türk kökenli ve medrese mezunu olmaları gerekir! Lonca teşkilatında Gayrimüslim esnaf yer alabilir, ancak Ahilikte yer alamazdı.',
  },
  {
    id: 'map-gk-osmanli-islahat',
    lessonId: 'konu-gk-02',
    subjectId: 'genel-kultur',
    tabLabel: 'Osmanlı Islahatları (18–20. yy)',
    rootTitle: 'OSMANLI ISLAHATLARI KRONOLOJİSİ (18.–20. YY)',
    rootSubtitle: 'Lale Devri → III. Selim → II. Mahmut → Tanzimat & Islahat → I. & II. Meşrutiyet',
    visualImage: '/images/history/osmanli-medeniyet.jpg',
    mnemonic: '1718 Lale (Askerî YOK) → 1789 Nizam-ı Cedid → 1808 Sened-i İttifak → 1839 Tanzimat → 1856 Islahat → 1876/1908 Meşrutiyet',
    branches: [
      {
        id: 'isl-18yy',
        title: '18. Yüzyıl: Lale Devri & III. Selim',
        subtitle: 'Batı’nın İlk Kez Örnek Alınması & İlk Radikal Islahat',
        tone: 'gold',
        leaves: [
          {
            symbol: '🖋️',
            label: 'Lale Devri (1718–1730)',
            detail: 'III. Ahmet & Nevşehirli Damat İbrahim Paşa: İlk geçici elçilikler (Paris — Yirmisekiz Çelebi Mehmet), ilk Türk matbaası (İbrahim Müteferrika — 1727), çiçek aşısı, Tulumbacılar. ASKERÎ ISLAHAT YOKTUR!',
            badge: '1718–1730',
          },
          {
            symbol: '⚔️',
            label: 'III. Selim — Nizam-ı Cedid',
            detail: 'İlk planlı/radikal ıslahat (Layıhalar); Nizam-ı Cedid ordusu + İrad-ı Cedid hazinesi, ilk DAİMİ elçilik (Londra — Yusuf Agâh Efendi), Fransızca ilk resmî yabancı dil; 1807 Kabakçı Mustafa ile son buldu',
            badge: '1789–1807',
          },
        ],
      },
      {
        id: 'isl-2mahmut',
        title: 'II. Mahmut Dönemi (1808–1839)',
        subtitle: 'Merkezi Otorite & Modern Devletin Kuruluşu',
        tone: 'navy',
        leaves: [
          {
            symbol: '📜',
            label: 'Sened-i İttifak (1808)',
            detail: 'Padişah ile Ayanlar arasında imzalandı — Osmanlı tarihinde padişahın yetkilerinin İLK KEZ sınırlandırıldığı belge (demokratikleşme başlangıcı)',
            badge: '1808',
          },
          {
            symbol: '🔥',
            label: 'Vaka-i Hayriye (1826)',
            detail: 'Yeniçeri Ocağı kaldırıldı → Asakir-i Mansure-i Muhammediye kuruldu; ıslahatların önündeki en büyük engel kalktı',
            badge: '1826',
          },
          {
            symbol: '🏛️',
            label: 'Nazırlıklar, Muhtarlık & Posta',
            detail: 'Divan-ı Hümayun kaldırılıp Nazırlıklar (Bakanlıklar) kuruldu; Tımar ve Müsadere kaldırıldı; ilk nüfus sayımı (askerî/vergi), ilk posta, pasaport/mürur tezkeresi, köy/mahalle muhtarlığı',
            badge: 'İDARİ',
          },
          {
            symbol: '🎓',
            label: 'Takvim-i Vekayi & Eğitim',
            detail: 'İlk resmî gazete Takvim-i Vekayi (1831); İstanbul’da ilköğretim zorunlu, Rüştiyeler, Mekteb-i Tıbbiye/Harbiye, Avrupa’ya ilk kez öğrenci gönderildi',
            badge: '1831',
          },
        ],
      },
      {
        id: 'isl-tanzimat',
        title: 'Tanzimat (1839) & Islahat (1856)',
        subtitle: 'Abdülmecit Dönemi — Hukuk Devleti & Gayrimüslim Eşitliği',
        tone: 'emerald',
        leaves: [
          {
            symbol: '⚖️',
            label: 'Tanzimat Fermanı (3 Kasım 1839)',
            detail: 'Mustafa Reşit Paşa Gülhane’de okudu: Can-mal-namus güvenliği, herkese gelirine göre vergi, askerlik vatan görevi, kanun üstünlüğü İLK KEZ kabul edildi',
            badge: '1839',
          },
          {
            symbol: '🕊️',
            label: 'Islahat Fermanı (18 Şubat 1856)',
            detail: 'Paris Barış Konferansı öncesi Avrupa baskısıyla ilan edildi: Gayrimüslimlere küçük düşürücü söz yasağı, memurluk/okul/banka açma hakkı, bedelli askerlik (Cizye kalktı)',
            badge: '1856',
          },
        ],
        tip: 'Tanzimat tüm tebaaya, Islahat ise özellikle Gayrimüslimlere yönelik haklar getirmiştir; her ikisinde de rejim değişikliği (meclis/anayasa) YOKTUR.',
      },
      {
        id: 'isl-mesrutiyet',
        title: 'I. Meşrutiyet (1876) & II. Meşrutiyet (1908)',
        subtitle: 'Anayasal Monarşi & Parlamenter Sisteme Geçiş',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🏛️',
            label: 'I. Meşrutiyet & Kanun-i Esasi (1876)',
            detail: 'Genç Osmanlılar (Jön Türkler) etkisiyle II. Abdülhamit ilan etti: Türk tarihinin İLK ANAYASASI, halk ilk kez yönetime katıldı (Meclis-i Mebusan + Ayan Meclisi); hükûmet padişaha karşı sorumlu',
            badge: '1876',
          },
          {
            symbol: '⭐',
            label: 'II. Meşrutiyet & 1909 Değişiklikleri',
            detail: 'İttihat ve Terakki + Reval Görüşmeleri etkisiyle ilan edildi (1908); 31 Mart Vakası (1909) sonrası anayasa değişti: Hükûmet Meclise karşı sorumlu oldu, padişahın sürgün/veto yetkisi kısıtlandı, çok partili hayat başladı',
            badge: '1908 / 1909',
          },
        ],
      },
    ],
    examTrap: 'Lale Devri’nde ASKERÎ ISLAHAT YOKTUR! Padişahın yetkisini sınırlayan ilk belge Sened-i İttifak (1808), kanun üstünlüğünün ilk kabulü Tanzimat (1839), ilk anayasa ve rejim değişikliği ise I. Meşrutiyet’tir (1876).',
  },
  {
    id: 'map-gk-birinci-dunya',
    lessonId: 'konu-gk-02',
    subjectId: 'genel-kultur',
    tabLabel: 'I. Dünya Savaşı & Mondros',
    rootTitle: 'I. DÜNYA SAVAŞI CEPHELERİ & MONDROS',
    rootSubtitle: 'Taarruz • Savunma • Yardım Cepheleri • Gizli Antlaşmalar • Wilson • Mondros',
    visualImage: '/images/history/birinci-dunya.jpg',
    mnemonic: 'Taarruz = KK (Kafkas, Kanal) • Yardım = GaRoMa (Galiçya, Romanya, Makedonya) • Mondros = 7. İşgal / 24. Ermeni',
    branches: [
      {
        id: 'bd-taarruz',
        title: 'Taarruz Cepheleri (KK)',
        subtitle: 'Osmanlı’nın Açtığı İki Cephe',
        tone: 'rose',
        leaves: [
          {
            symbol: '⚔️',
            label: 'Kafkas Cephesi (1914–1918)',
            detail: 'İlk açılan cephe: Sarıkamış Harekâtı, 1915 Tehcir Kanunu; Mustafa Kemal Muş ve Bitlis’i geri aldı; 1918 Brest-Litovsk ile Kars, Ardahan, Batum (Elviye-i Selase) geri alındı (toprak kazanılan TEK cephe)',
            badge: 'TOPRAK KAZANILAN',
          },
          {
            symbol: '🗺️',
            label: 'Kanal Cephesi (1915–1916)',
            detail: 'Almanya’nın isteğiyle Süveyş Kanalı’nı alıp İngiltere’nin sömürge yolunu kesmek için Cemal Paşa komutasındaki harekât başarısız oldu',
            badge: 'SÜVEYŞ',
          },
        ],
      },
      {
        id: 'bd-savunma',
        title: 'Savunma Cepheleri',
        subtitle: 'Çanakkale • Irak • Hicaz-Yemen • Suriye-Filistin',
        tone: 'navy',
        leaves: [
          {
            symbol: '🛡️',
            label: 'Çanakkale Cephesi (1915–1916)',
            detail: 'Osmanlı’nın kazandığı TEK cephe: 18 Mart Deniz Zaferi (Nusret, Seyit Onbaşı), Arıburnu–Conkbayırı–Anafartalar (Mustafa Kemal). Savaş 2 yıl uzadı, Çarlık Rusya yıkıldı, Bulgaristan İttifak’a katıldı',
            badge: 'TEK ZAFER',
          },
          {
            symbol: '⚔️',
            label: 'Irak & Hicaz-Yemen Cepheleri',
            detail: 'Irak: Kut’ül Amare Zaferi (Halil Kut Paşa, 1916) ancak Bağdat/Musul elden çıktı. Hicaz-Yemen: Fahrettin Paşa (Çöl Kaplanı / Medine Müdafii) — Arap isyanıyla Ümmetçilik bitti',
            badge: 'KUT’ÜL AMARE',
          },
          {
            symbol: '🧭',
            label: 'Suriye-Filistin Cephesi',
            detail: 'Mustafa Kemal 7. Ordu ve Yıldırım Orduları Grup Komutanı olarak Halep’in kuzeyinde İngiliz ilerleyişini durdurdu (son savaştığı cephe)',
            badge: 'YILDIRIM ORD.',
          },
        ],
      },
      {
        id: 'bd-yardim-gizli',
        title: 'Yardım Cepheleri, Gizli Antlaşmalar & Wilson',
        subtitle: 'Sınır Dışı Cepheler & Paylaşım Planları',
        tone: 'gold',
        leaves: [
          {
            symbol: '🗺️',
            label: 'Yardım Cepheleri (GaRoMa)',
            detail: 'Müttefiklere yardım için sınır dışında savaşılan cepheler: Galiçya, Romanya ve Makedonya',
            badge: 'SINIR DIŞI',
          },
          {
            symbol: '📜',
            label: 'Gizli Antlaşmalar',
            detail: 'Boğazlar (Rusya), Londra (İtalya), Sykes-Picot (İngiltere–Fransa Orta Doğu), Petrograd, MacMahon (Şerif Hüseyin), St. Jean de Maurienne (İzmir İtalya’ya — sonra Yunanistan’a verildi); Sovyet Rusya dünyaya açıkladı',
            badge: 'SYKES-PİCOT',
          },
          {
            symbol: '🕊️',
            label: 'Wilson İlkeleri (8 Ocak 1918)',
            detail: 'Yenenler yenilenlerden toprak ve savaş tazminatı almayacak; Türklerin çoğunlukta olduğu yerlerde kesin egemenlik; Cemiyet-i Akvam (Milletler Cemiyeti) kurulacak',
            badge: 'WİLSON',
          },
        ],
      },
      {
        id: 'bd-mondros',
        title: 'Mondros Ateşkes Antlaşması (30 Ekim 1918)',
        subtitle: 'Rauf Orbay (Osmanlı) & Amiral Calthorpe (İngiltere) — Limni / Agamemnon',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🔥',
            label: '7. Madde (En Tehlikeli)',
            detail: 'İtilaf Devletleri güvenliklerini tehdit eden herhangi bir stratejik noktayı işgal edebilecek — Anadolu’nun tamamının işgaline hukuki kılıf',
            badge: 'MD. 7',
          },
          {
            symbol: '🗺️',
            label: '24. Madde (Vilayet-i Sitte)',
            detail: 'Doğu’daki 6 ilde (Erzurum, Van, Bitlis, Sivas, Harput/Elazığ, Diyarbakır — BESDEV) karışıklık çıkarsa işgal hakkı — amaç Doğu’da Ermeni devleti kurmak',
            badge: 'MD. 24',
          },
          {
            symbol: '📡',
            label: 'Ordu, Ulaşım & Haberleşme',
            detail: 'Osmanlı ordusu terhis edilecek, tüm telsiz-telgraf, demiryolları, Toros tünelleri ve Boğazlar İtilaf denetimine bırakılacak — ilk işgal edilen yer MUSUL (3 Kasım 1918)',
            badge: 'İLK İŞGAL: MUSUL',
          },
        ],
      },
    ],
    examTrap: 'Mustafa Kemal’in I. Dünya Savaşı’nda savaştığı cepheler ÇA-KA-S (Çanakkale, Kafkas, Suriye-Filistin) sırasındadır! Mondros sonrası İLK işgal edilen Osmanlı toprağı Musul (İngiltere), Anadolu’da ilk direniş ise Hatay Dörtyol’dadır.',
  },
  // ===================== GENEL KÜLTÜR: TÜRKİYE COĞRAFYASI (6 HARİTA) =====================
  {
    id: 'map-gk-daglar-ovalar-platolar',
    lessonId: 'konu-gk-03',
    subjectId: 'genel-kultur',
    tabLabel: 'Dağlar, Ovalar & Platolar',
    rootTitle: 'TÜRKİYE’NİN DAĞLARI, OVALARI VE PLATOLARI',
    rootSubtitle: 'Orojenez (Kıvrım & Kırık) • Volkanizma • Delta & Karstik Ovalar • 4 Plato Türü',
    visualImage: '/images/gk/cografya-yer-sekilleri.jpg',
    mnemonic: 'Kırık Dağlar = KAZMA YUTMUŞ BOZ AYI MELEMİŞ (Kaz, Madra, Yunt, Bozdağlar, Aydın, Menteşe + Nur/Amanos) | Karstik Ovalar = TAKKE (Tefenni, Acıpayam, Korkuteli, Kestel, Elmalı)',
    branches: [
      {
        id: 'dop-daglar-orojenez',
        title: 'Kıvrım vs. Kırık Dağlar (Orojenez)',
        subtitle: 'Alp-Himalaya Kıvrım Sistemi & Ege Horst-Grabenleri',
        tone: 'navy',
        leaves: [
          {
            symbol: '🏔️',
            label: 'Kıvrım Dağları (En Yaygın)',
            detail: 'Kuzey Anadolu Dağları (Kaçkar, Küre, Ilgaz, Köroğlu, Bolu) ve Toroslar (Beydağları, Bolkar, Aladağlar, Cilo/Buzul) — esnek tabakaların sıkışmasıyla oluşur',
            badge: 'KUZEY & GÜNEY',
          },
          {
            symbol: '🪨',
            label: 'Kırık Dağlar (Horst – Graben)',
            detail: 'Ege’de KAZMA YUTMUŞ BOZ AYI MELEMİŞ: Kaz, Madra, Yunt, Bozdağlar, Aydın, Menteşe (horstlar); aralarında Edremit, Bakırçay, Gediz, Küçük ve Büyük Menderes grabenleri + Hatay’da Nur (Amanos) Dağları',
            badge: 'KAZMA YUTMUŞ…',
          },
        ],
        tip: 'Nur (Amanos) Dağları Akdeniz’de (Hatay) yer alan tek kırık dağdır; grabeni Amik Ovası’dır.',
      },
      {
        id: 'dop-volkanik',
        title: 'Volkanik Dağlar & Uludağ İstisnası',
        subtitle: 'İç ve Doğu Anadolu’da Çizgisel Dizilim',
        tone: 'rose',
        leaves: [
          {
            symbol: '🌋',
            label: 'Doğu Anadolu Volkanları',
            detail: 'Büyük ve Küçük Ağrı (Türkiye’nin en yüksek dağı — 5.137 m), Tendürek, Süphan, Nemrut — fay hattı boyunca sıralanır',
            badge: 'AĞRI • NEMRUT',
          },
          {
            symbol: '🔥',
            label: 'İç Anadolu, Güneydoğu & Ege',
            detail: 'İç Anadolu: Erciyes, Melendiz, Hasan, Karacadağ, Karadağ | Güneydoğu: Karacadağ (kalkan volkan, yayvan) | Ege: Manisa Kula (Türkiye’nin en genç volkan konileri & ilk jeoparkı)',
            badge: 'ERCİYES • KULA',
          },
          {
            symbol: '⛰️',
            label: 'Uludağ (İç Püskürük / Batolit)',
            detail: 'Lav yüzeye çıkmadan yer kabuğu içinde soğuyup katılaştı; üzerindeki tabakaların aşınmasıyla yüzeye çıktı — volkan konisi DEĞİL, batolittir',
            badge: 'BATOLİT',
          },
        ],
      },
      {
        id: 'dop-ovalar',
        title: 'Delta & Karstik Ovalar',
        subtitle: 'Alüvyal Kıyı Ovaları vs. Polye (Karstik) Ovaları',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🌾',
            label: 'Önemli Delta Ovaları',
            detail: 'Çukurova (Seyhan-Ceyhan — en büyük), Bafra (Kızılırmak), Çarşamba (Yeşilırmak), Silifke (Göksu), Balat (B. Menderes), Selçuk (K. Menderes), Menemen (Gediz), Dikili (Bakırçay)',
            badge: 'ALÜVYAL',
          },
          {
            symbol: '🧭',
            label: 'TAKKE Karstik Ovaları (Polye)',
            detail: 'Akdeniz’in batısında kireçtaşının erimesiyle oluşan polyeler: Tefenni, Acıpayam, Korkuteli, Kestel, Elmalı (+ Muğla Ovası)',
            badge: 'TAKKE',
          },
          {
            symbol: '🗺️',
            label: 'Tektonik İç Ovalar',
            detail: 'Fay hatları boyunca çöken alanlar: Konya, Iğdır, Erzurum, Erzincan, Muş, Amik, Bursa, Adapazarı, Niksar-Erbaa, Malatya',
            badge: 'TEKTONİK',
          },
        ],
      },
      {
        id: 'dop-platolar',
        title: '4 Plato Türü (Akarsularla Yarılmış Düzlükler)',
        subtitle: 'Türkiye’de Platolar En Çok İç Anadolu’da Yer Alır',
        tone: 'gold',
        leaves: [
          {
            symbol: '🏜️',
            label: 'Tabaka Düzlüğü (Yatay Duruşlu)',
            detail: 'İç Anadolu’da Haymana, Cihanbeyli, Obruk, Bozok, Uzunyayla; Ege’de Yazılıkaya; Güneydoğu’da Gaziantep ve Şanlıurfa platoları',
            badge: 'EN YAYGIN',
          },
          {
            symbol: '💎',
            label: 'Karstik & Volkanik (Lav) Platolar',
            detail: 'Karstik: Teke (Antalya batısı) ve Taşeli (Mersin-Karaman — seyrek nüfuslu) | Lav/Volkanik: Erzurum-Kars ve Ardahan (en yüksek, çernezyom toprak, büyükbaş mera)',
            badge: 'TEKE • ERZURUM-KARS',
          },
          {
            symbol: '🏙️',
            label: 'Aşınım Platoları',
            detail: 'Çatalca-Kocaeli (en alçak ve en yoğun nüfuslu sanayi platosu) ile Ordu Perşembe Platosu',
            badge: 'ÇATALCA-KOCAELİ',
          },
        ],
      },
    ],
    examTrap: 'Antalya Ovası delta DEĞİL traverten/karstik ovadır! Uludağ ise klasik bir volkan konisi değil, iç püskürük (batolit) dağıdır. Doğu Karadeniz’de kıta sahanlığı dar olduğu için delta oluşmaz (Bafra ve Çarşamba Orta Karadeniz’dedir).',
  },
  {
    id: 'map-gk-sular-kiyilar',
    lessonId: 'konu-gk-03',
    subjectId: 'genel-kultur',
    tabLabel: 'Akarsular, Göller & Kıyılar',
    rootTitle: 'AKARSULAR, GÖLLER VE KIYI TİPLERİ',
    rootSubtitle: 'Açık & Kapalı Havzalar • Göllerin Oluşum Türleri • Görülen 5 & Görülmeyen 4 Kıyı Tipi',
    visualImage: '/images/gk/cografya-yer-sekilleri.jpg',
    mnemonic: 'Volkanik Set Gölleri = BAHÇEVAN (Balık, Haçlı, Çıldır, Erçek, Van, Nazik) | Görülmeyen Kıyılar: Fiyort/Skyer = Matematik Konum, Haliç/Watt = Özel Konum',
    branches: [
      {
        id: 'sk-akarsular',
        title: 'Akarsular & Havza Özellikleri',
        subtitle: 'Dışa Giden • Dıştan Gelen • Kapalı Havzalar',
        tone: 'navy',
        leaves: [
          {
            symbol: '🌊',
            label: 'Türkiye’den Doğup Dışa Gidenler',
            detail: 'Fırat ve Dicle (Basra Körfezi’ne), Çoruh (Gürcistan’dan Karadeniz’e), Aras ve Kura (Hazar Gölü’ne — kapalı havza!)',
            badge: 'DIŞA GİDEN',
          },
          {
            symbol: '🧭',
            label: 'Dıştan Gelip Türkiye’den Denize Dökülenler',
            detail: 'Meriç (Bulgaristan’dan gelip Ege’ye — Yunanistan sınırı) ve Asi (Lübnan-Suriye’den gelip Hatay’da Akdeniz’e)',
            badge: 'MERİÇ • ASİ',
          },
          {
            symbol: '⭕',
            label: 'Kapalı Havzalar',
            detail: 'Sularını okyanus/denize ulaştıramayan havzalar: Tuz Gölü (en büyük kapalı havza), Van Gölü, Göller Yöresi (Burdur-Acıgöl) ve Aras-Kura (Hazar)',
            badge: '4 KAPALI HAVZA',
          },
        ],
        tip: 'Kızılırmak, Türkiye sınırları içinde doğup yine Türkiye’den denize dökülen EN UZUN akarsudur (1.355 km).',
      },
      {
        id: 'sk-goller-set',
        title: 'Set Gölleri (Volkanik, Heyelan, Lagün)',
        subtitle: 'Doğal Bir Setin Vadi veya Koy Önünü Kapatması',
        tone: 'teal',
        leaves: [
          {
            symbol: '🌋',
            label: 'BAHÇEVAN Volkanik Set Gölleri',
            detail: 'Balık, Haçlı, Çıldır, Erçek, Van (hem tektonik hem volkanik set — karma & Türkiye’nin en büyük gölü, sodalı), Nazik — tamamı Doğu Anadolu’da',
            badge: 'BAHÇEVAN',
          },
          {
            symbol: '⛰️',
            label: 'Heyelan Set Gölleri',
            detail: 'Tortum, Sera (Trabzon), Abant, Yedigöller (Bolu), Zinav, Borabay — tamamı eğim ve yağışın fazla olduğu Karadeniz’dedir',
            badge: 'KARADENİZ',
          },
          {
            symbol: '🏖️',
            label: 'Kıyı Set (Lagün) & Alüvyal Set',
            detail: 'Lagün: Büyükçekmece, Küçükçekmece, Durusu/Terkos (İstanbul), Akyatan (Adana) | Alüvyal Set: Bafa (Çamiçi), Köyceğiz, Marmara, Mogan, Eymir',
            badge: 'LAGÜN • ALÜVYAL',
          },
        ],
      },
      {
        id: 'sk-goller-dogal',
        title: 'Tektonik, Karstik & Buzul Gölleri',
        subtitle: 'Yer Kabuğu Hareketi, Erime ve Buzul Aşındırması',
        tone: 'indigo',
        leaves: [
          {
            symbol: '💧',
            label: 'Tektonik Göller',
            detail: 'Tuz (en sığ ve en tuzlu), Sapanca, İznik, Manyas (Kuş), Ulubat, Beyşehir (en büyük tatlı su gölü), Eğirdir, Burdur, Akşehir, Hazar (Elazığ)',
            badge: 'BEYŞEHİR TATLI',
          },
          {
            symbol: '🧊',
            label: 'Karstik & Buzul (Sirk) Gölleri',
            detail: 'Karstik: Salda (Burdur), Kestel, Avlan, Kızören obruğu | Buzul/Sirk: Uludağ (Aynalı, Kilimli, Karagöl), Kaçkar, Cilo-Sat ve Aladağlar yüksek zirvelerinde',
            badge: 'SALDA • SİRK',
          },
        ],
      },
      {
        id: 'sk-kiyilar',
        title: 'Görülen 5 & Görülmeyen 4 Kıyı Tipi',
        subtitle: 'Dağların Kıyıya Uzantısı • Matematik & Özel Konum Etkisi',
        tone: 'gold',
        leaves: [
          {
            symbol: '🏝️',
            label: 'Türkiye’de Görülen 5 Kıyı Tipi',
            detail: '1) Boyuna (Karadeniz & Akdeniz — dağlar paralel), 2) Enine (Ege — dağlar dik, girinti-çıkıntı & doğal liman çok), 3) Ria (İstanbul-Çanakkale Boğazları, Haliç, Muğla/Gökova), 4) Dalmaçya (Antalya Finike-Kaş), 5) Limanlı (Büyükçekmece-Küçükçekmece-Sinop)',
            badge: '5 KIYI TİPİ',
          },
          {
            symbol: '❄️',
            label: 'Görülmeyenler 1: Fiyort & Skyer',
            detail: 'Buzulların deniz seviyesine inmesiyle oluşur; Türkiye ORTA KUŞAKTA (36°–42° Kuzey) yer aldığı için görülmez → MATEMATİK (MUTLAK) KONUM sonucu',
            badge: 'MATEMATİK KONUM',
          },
          {
            symbol: '🌙',
            label: 'Görülmeyenler 2: Haliç & Watt',
            detail: 'Güçlü okyanus gelgitleri gerekir; Türkiye iç denizlere kıyılı olduğu için gelgit genliği düşüktür → ÖZEL (GÖRECELİ) KONUM sonucu (İstanbul Haliç’i gerçek haliç değil, RİA tipidir!)',
            badge: 'ÖZEL KONUM',
          },
        ],
      },
    ],
    examTrap: 'Fiyort ve Skyer kıyılarının görülmemesi MATEMATİK KONUM, Haliç ve Watt kıyılarının görülmemesi ise ÖZEL KONUM sonucudur! İstanbul’daki “Haliç” adına rağmen jeomorfolojik olarak Haliç değil, RİA kıyı tipidir.',
  },
  {
    id: 'map-gk-iklim-ruzgar-afet',
    lessonId: 'konu-gk-03',
    subjectId: 'genel-kultur',
    tabLabel: 'İklim, Rüzgârlar & Afetler',
    rootTitle: 'İKLİM, YEREL RÜZGÂRLAR VE DOĞAL AFETLER',
    rootSubtitle: '3 Ana İklim Tipi • KAYIP-SAKAL Rüzgârları • Heyelan vs. Erozyon • Deprem Kuşakları',
    visualImage: '/images/gk/cografya-yer-sekilleri.jpg',
    mnemonic: 'Soğuk Kuzey Rüzgârları = KAYIP (Karayel, Yıldız, Poyraz) | Sıcak Güney Rüzgârları = SAKAL (Samyeli/Keşişleme, Kıble, Lodos) | En Fazla Yağış: Karadeniz=Sonbahar, Akdeniz=Kış, İç Anadolu=İlkbahar, Erzurum-Kars=Yaz',
    branches: [
      {
        id: 'ira-iklimler',
        title: 'Türkiye’nin 3 Ana İklimi & Yağış Mevsimleri',
        subtitle: 'Sıcaklık, Yağış Rejimi ve Doğal Bitki Örtüsü',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🌧️',
            label: 'Karadeniz İklimi',
            detail: 'Her mevsim yağışlı (yağış rejimi düzenli), en fazla yağış SONBAHARDA, en az ilkbaharda; yıllık sıcaklık farkı en az; doğal bitki örtüsü orman (Rize Türkiye’nin en yağışlı yeri)',
            badge: 'SONBAHAR • ORMAN',
          },
          {
            symbol: '☀️',
            label: 'Akdeniz İklimi',
            detail: 'Yazlar sıcak ve kurak, kışlar ılık ve yağışlı; en fazla yağış KIŞIN (cephesel yağış); doğal bitki örtüsü kızılçam ve tahribiyle oluşan maki',
            badge: 'KIŞ • MAKİ',
          },
          {
            symbol: '❄️',
            label: 'Karasal & Sert Karasal İklim',
            detail: 'Ilıman Karasal (İç/Güneydoğu Anadolu): En çok yağış İLKBAHARDA (konveksiyonel / kırkikindi), bitki örtüsü bozkır (step) | Sert Karasal (Erzurum-Kars): En çok yağış YAZIN, bitki örtüsü dağ çayırı',
            badge: 'İLKBAHAR / YAZ',
          },
        ],
      },
      {
        id: 'ira-ruzgarlar',
        title: 'Yerel Rüzgârlar (KAYIP – SAKAL & Föhn)',
        subtitle: 'Kuzey Yarım Küre Enlem Etkisiyle Soğuk vs. Sıcak Akımlar',
        tone: 'navy',
        leaves: [
          {
            symbol: '🌬️',
            label: 'KAYIP — Kuzeyden Esen Soğuk Rüzgârlar',
            detail: 'Karayel (KB), Yıldız (K), Poyraz (KD) — kutupsal/kuzey kökenli oldukları için Türkiye’de sıcaklığı DÜŞÜRÜRLER (Matematik konum etkisi)',
            badge: 'KAYIP • SOĞUK',
          },
          {
            symbol: '🔥',
            label: 'SAKAL — Güneyden Esen Sıcak Rüzgârlar',
            detail: 'Samyeli/Keşişleme (GD — kurutucu), Kıble (G), Lodos (GB — soba zehirlenmesi & kar eritme/sel riski) — ekvator yönünden gelip sıcaklığı ARTIRIRLAR',
            badge: 'SAKAL • SICAK',
          },
          {
            symbol: '🏔️',
            label: 'Föhn (Fön) & İmbat Meltemi',
            detail: 'Föhn: Dağ yamacından aşağı inerken her 100 m’de 1 °C ısınan kuru rüzgâr (Rize’de turunçgil, Iğdır’da pamuk mikrokliması) | İmbat: Ege’de yazın gündüz denizden karaya esen serin meltem',
            badge: 'MİKROKLİMA',
          },
        ],
      },
      {
        id: 'ira-heyelan-erozyon',
        title: 'Heyelan vs. Erozyon (En Çok Karıştırılan İkili)',
        subtitle: 'Kütle Hareketi vs. Üst Toprağın Süpürülmesi',
        tone: 'gold',
        leaves: [
          {
            symbol: '⛰️',
            label: 'Heyelan (Toprak Kayması)',
            detail: 'Eğim + aşırı yağış/kar erimesi + KİLLİ toprak nedeniyle toprağın tabaka hâlinde kayması — en çok DOĞU KARADENİZ ve İLKBAHARDA görülür; AĞAÇLANDIRMA heyelanı ÖNLEMEZ!',
            badge: 'DOĞU KARADENİZ',
          },
          {
            symbol: '🏜️',
            label: 'Erozyon (Toprak Aşınması)',
            detail: 'Bitki örtüsünün cılız olduğu kurak/yarı kurak bölgelerde üst verimli toprağın rüzgâr/sel sularıyla süpürülmesi — en çok İÇ ve GÜNEYDOĞU ANADOLU’da; ağaçlandırma, taraçalama ve nöbetleşe ekim ÖNLER',
            badge: 'İÇ & G.DOĞU',
          },
        ],
      },
      {
        id: 'ira-deprem',
        title: 'Deprem Kuşakları (KAF, DAF, BAF) & Çığ',
        subtitle: 'Genç Jeolojik Yapı (III. & IV. Zaman) Nedeniyle Aktif Faylar',
        tone: 'rose',
        leaves: [
          {
            symbol: '⚡',
            label: '3 Büyük Fay Kuşağı',
            detail: 'KAF (Kuzey Anadolu Fayı: Saros → Marmara → Erzincan → Van), DAF (Doğu Anadolu Fayı: Hatay → Maraş → Elazığ → Bingöl Karlıova), BAF (Batı Anadolu Fay Sistemi: Ege grabenleri)',
            badge: 'KAF • DAF • BAF',
          },
          {
            symbol: '🛡️',
            label: 'Deprem Riski Az Olan Alanlar',
            detail: 'Konya-Karaman çevresi (Tuz Gölü güneyi), Mersin-Anamur, Sinop-Kastamonu kıyısı, Yıldız Dağları (Kırklareli) ve Mardin eşiği (Masif araziler)',
            badge: 'DÜŞÜK RİSK',
          },
        ],
      },
    ],
    examTrap: 'Ağaçlandırma EROZYONU önler ama HEYELANI ÖNLEMEZ (hatta ağaç kökleri ve ağırlığı eğimli killi zeminde kaymayı durduramaz)! Ayrıca Karadeniz’de heyelan en çok sonbaharda değil, kar erimelerinin eklendiği İLKBAHARDA yaşanır.',
  },
  {
    id: 'map-gk-tarim-hayvancilik',
    lessonId: 'konu-gk-04',
    subjectId: 'genel-kultur',
    tabLabel: 'Tarım, Hayvancılık & Orman',
    rootTitle: 'TARIM, HAYVANCILIK VE ORMANCILIK',
    rootSubtitle: 'İntansif vs. Ekstansif Tarım • Bölgesel Lider Ürünler • Devlet Denetimi • Besi & Balıkçılık',
    visualImage: '/images/gk/cografya-ekonomi-maden.jpg',
    mnemonic: 'Devlet Denetimindeki Ürünler = ÇE-TÜ-HA-KE (Çeltik=Sıtma, Tütün=Kalite, Haşhaş & Kenevir=Uyuşturucu Güvenliği) + Şeker Pancarı (Kota)',
    branches: [
      {
        id: 'th-tarim-yontem',
        title: 'Tarım Yöntemleri & Nadas Sorunu',
        subtitle: 'Modern Verimlilik vs. İklime Bağımlılık',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🚜',
            label: 'İntansif (Modern) vs. Ekstansif (İlkel)',
            detail: 'İntansif: Sulama, gübreleme, kaliteli tohum, makine kullanımı yüksek — verim yüksek, yıldan yıla dalgalanma az (Ege, Marmara, Çukurova) | Ekstansif: İklime bağımlı, verim düşük ve dalgalı',
            badge: 'İNTANSİF VERİMLİ',
          },
          {
            symbol: '🌾',
            label: 'Nadas vs. Nöbetleşe Ekim',
            detail: 'Nadas (toprağı 1 yıl boş bırakmak) su yetersizliğinden yapılır ama EROZYONU ARTIRIR; çözüm sulamayı yaygınlaştırmak ve NÖBETLEŞE EKİM (münavebe — örn. buğday + baklagil) yapmaktır',
            badge: 'NÖBETLEŞE EKİM',
          },
        ],
      },
      {
        id: 'th-lider-urunler',
        title: 'Bölgesel Lider Tarım Ürünleri',
        subtitle: 'İklim & Sulama (GAP) Etkisiyle Üretim Merkezleri',
        tone: 'gold',
        leaves: [
          {
            symbol: '🍵',
            label: 'Karadeniz & Akdeniz Liderleri',
            detail: 'Çay: %100 Doğu Karadeniz (Rize lider) | Fındık: Karadeniz (Ordu/Giresun — dünya lideri) | Turunçgil (Portakal-Limon-Mandalina) & Muz & Yer Fıstığı: Akdeniz (Adana, Mersin, Antalya)',
            badge: 'ÇAY • FINDIK • TURUNÇGİL',
          },
          {
            symbol: '🫒',
            label: 'Ege & Marmara Liderleri',
            detail: 'Zeytin, İncir (Aydın — dünya lideri), Üzüm (Manisa) ve Haşhaş (Afyon): Ege | Ayçiçeği & Pirinç/Çeltik (Edirne): Marmara (Trakya; ayçiçeğinde Konya da üst sıralarda)',
            badge: 'ZEYTİN • AYÇİÇEĞİ',
          },
          {
            symbol: '☁️',
            label: 'Güneydoğu (GAP) & İç/Doğu Liderleri',
            detail: 'Pamuk & Kırmızı Mercimek & Antep Fıstığı: Güneydoğu Anadolu (GAP sulamasıyla Şanlıurfa pamukta 1.!) | Buğday, Arpa, Şeker Pancarı, Elma: İç Anadolu (Konya) | Kayısı: Malatya',
            badge: 'GAP = PAMUK',
          },
        ],
      },
      {
        id: 'th-devlet-denetimi',
        title: 'Devlet Denetimindeki Tarım Ürünleri',
        subtitle: 'Sağlık, Kalite, Güvenlik ve Kota Gerekçeleri',
        tone: 'rose',
        leaves: [
          {
            symbol: '🦟',
            label: 'Çeltik (Pirinç) — Sağlık Gerekçesi',
            detail: 'Su dolu tavalarda yetiştiği için sivrisinek ve sıtma riski taşır → yerleşim yerlerinin uzağında izinle ekilir (Edirne-Meriç havzası lider)',
            badge: 'SAĞLIK',
          },
          {
            symbol: '⚖️',
            label: 'Haşhaş, Kenevir & Tütün',
            detail: 'Haşhaş (Afyon) ve Kenevir (Samsun): Uyuşturucu madde yapımında kullanılma riski (güvenlik) | Tütün (Ege): Kaliteyi korumak ve ihracat değerini düşürmemek için denetlenir',
            badge: 'GÜVENLİK & KALİTE',
          },
        ],
      },
      {
        id: 'th-hayvancilik-orman',
        title: 'Hayvancılık, Balıkçılık & Ormancılık',
        subtitle: 'Besi–Şeker Fabrikası Bağı & Karadeniz Üstünlüğü',
        tone: 'teal',
        leaves: [
          {
            symbol: '🐄',
            label: 'Besi (Ahır) Hayvancılığı & Şeker Fabrikası Bağı',
            detail: 'Besi hayvancılığı büyük kentler (pazar) ve ŞEKER FABRİKALARI çevresinde (pancar küspesi yemi) yoğunlaşır — iklime bağımlı DEĞİLDİR, et-süt verimi yüksektir',
            badge: 'KÜSPE YEMİ',
          },
          {
            symbol: '🐑',
            label: 'Mera Hayvancılığı & Küçükbaş',
            detail: 'Büyükbaş Mera: Erzurum-Kars & Doğu Karadeniz (yaz yağışlı gür çayır) | Koyun: İç Anadolu (bozkır — Van/Konya) | Kıl Keçisi: Toroslar/Teke-Taşeli | Arıcılık: Ordu, Muğla, Adana',
            badge: 'MERA = İKLİME BAĞLI',
          },
          {
            symbol: '🐟',
            label: 'Balıkçılık & Ormancılık',
            detail: 'Deniz balıkçılığının ~%75’i KARADENİZ’den (soğuk su, bol oksijen/plankton — hamsi); kültür balıkçılığı EGE’de (Muğla) | Orman varlığında 1. Karadeniz, 2. Akdeniz',
            badge: 'KARADENİZ LİDER',
          },
        ],
      },
    ],
    examTrap: 'Pamuk üretiminde geleneksel Çukurova/Ege algısına düşmeyin: GAP sulama projesi sonrası ŞANLIURFA (Güneydoğu Anadolu) açık ara 1. sıradadır! Besi hayvancılığında verim yüksektir ve doğal koşullardan (iklimden) etkilenmez.',
  },
  {
    id: 'map-gk-maden-enerji-sanayi',
    lessonId: 'konu-gk-04',
    subjectId: 'genel-kultur',
    tabLabel: 'Madenler, Enerji & Sanayi',
    rootTitle: 'MADENLER, ENERJİ KAYNAKLARI VE SANAYİ',
    rootSubtitle: 'BEBEK Bor & KADER Bakır • Enerji Santralleri • Sanayi Kuruluş Faktörleri • 5 Aktif Rafineri',
    visualImage: '/images/gk/cografya-ekonomi-maden.jpg',
    mnemonic: 'Bor = BEBEK (Balıkesir-Bigadiç, Eskişehir-Kırka, Bursa-M.Kemalpaşa, Emet-Kütahya) | Bakır = KADER (Küre, Artvin-Murgul, Diyarbakır-Ergani, Elazığ-Maden, Rize-Çayeli)',
    branches: [
      {
        id: 'mes-madenler',
        title: 'Stratejik Madenler (BEBEK & KADER)',
        subtitle: 'Dünya Rezerv Liderliği ve Sanayi Hammaddeleri',
        tone: 'navy',
        leaves: [
          {
            symbol: '💎',
            label: 'Bor (BEBEK) — Dünya Rezervinin ~%73’ü',
            detail: 'Balıkesir (Bigadiç-Susurluk), Eskişehir (Kırka), Bursa (Mustafakemalpaşa), Kütahya (Emet) — roket yakıtı, cam, seramik, deterjan ve yüksek teknoloji',
            badge: 'BEBEK • %73',
          },
          {
            symbol: '🔌',
            label: 'Bakır (KADER) — İletkenlik & Kablo',
            detail: 'Kastamonu (Küre), Artvin (Murgul), Diyarbakır (Ergani), Elazığ (Maden), Rize (Çayeli) — elektrik-elektronik sanayisi (Samsun’da liman/ulaşım nedeniyle işlenir)',
            badge: 'KADER',
          },
          {
            symbol: '⚙️',
            label: 'Demir, Krom, Boksit & Fosfat',
            detail: 'Demir: Sivas-Divriği, Malatya-Hekimhan/Hasançelebi | Krom: Elazığ-Guleman, Muğla-Fethiye/Köyceğiz (paslanmaz çelik) | Boksit (Alüminyum): Konya-Seydişehir | Fosfat (Gübre): Mardin-Mazıdağı | Mermer: Afyon & Marmara Adası (maden ihracat lideri)',
            badge: 'STRATEJİK',
          },
        ],
      },
      {
        id: 'mes-enerji',
        title: 'Enerji Kaynakları (Fosil & Yenilenebilir)',
        subtitle: 'Elektrik Üretimi ve Stratejik Sahalar',
        tone: 'gold',
        leaves: [
          {
            symbol: '⚫',
            label: 'Taşkömürü, Linyit, Doğalgaz & Petrol',
            detail: 'Taşkömürü: Zonguldak (I. Zaman — Çatalağzı santrali) | Linyit: Afşin-Elbistan, Soma, Tunçbilek, Yatağan (III. Zaman — yaygın) | Doğalgaz: Kırklareli-Hamitabat & Karadeniz Sakarya Gaz Sahası | Petrol: Batman (Raman-Garzan) & Şırnak-Gabar',
            badge: 'FOSİL KAYNAKLAR',
          },
          {
            symbol: '⚡',
            label: 'Yenilenebilir & Nükleer Enerji',
            detail: 'Hidroelektrik: Fırat-Dicle (Atatürk, Keban, Karakaya, Ilısu) | Jeotermal: Denizli-Sarayköy, Aydın-Germencik (Ege kırık hatları) | Rüzgâr: Ege-Marmara (Çeşme, Balıkesir) | Güneş: Güneydoğu & İç Anadolu | Nükleer: Mersin Akkuyu',
            badge: 'TEMİZ ENERJİ',
          },
        ],
      },
      {
        id: 'mes-sanayi-faktor',
        title: 'Sanayi Kuruluş Yerini Belirleyen Faktörler',
        subtitle: 'Hammadde • Enerji • Ulaşım/Liman • Pazar',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🔥',
            label: 'Enerji Yakınlığı: Karabük & Ereğli',
            detail: 'Karabük (KARDEMİR) ve Zonguldak Ereğli (ERDEMİR) demir-çelik fabrikaları bölgede demir olduğu için DEĞİL, demiri eritecek TAŞKÖMÜRÜ (enerji) olduğu için kurulmuştur',
            badge: 'ENERJİ',
          },
          {
            symbol: '⚓',
            label: 'Ulaşım–Liman: İskenderun & Samsun',
            detail: 'İskenderun Demir-Çelik (İSDEMİR) ve Samsun Bakır İşletmeleri ham madde çıkmasa da ithalat/ihracat kolaylığı sağlayan LİMAN–ULAŞIM nedeniyle kurulmuştur',
            badge: 'ULAŞIM–LİMAN',
          },
          {
            symbol: '🏭',
            label: 'Hammadde vs. Pazar Yakınlığı',
            detail: 'Hammadde: Çay (Rize), Şeker (İç Anadolu), Zeytinyağı (Ege), Batman Petrol Rafinerisi, Seydişehir Alüminyum | Pazar & Sermaye: İstanbul-Kocaeli-Bursa-İzmir (otomotiv, tekstil, gıda)',
            badge: 'HAMMADDE / PAZAR',
          },
        ],
      },
      {
        id: 'mes-rafineriler',
        title: 'Türkiye’nin 5 Aktif Petrol Rafinerisi',
        subtitle: 'Aktif İşleme Tesisleri vs. Mersin ATAŞ İstisnası',
        tone: 'rose',
        leaves: [
          {
            symbol: '🛢️',
            label: '5 Aktif Petrol Rafinerisi',
            detail: '1) İzmit İPRAŞ (TÜPRAŞ), 2) İzmir Aliağa (TÜPRAŞ), 3) Kırıkkale (Orta Anadolu — güvenlik/iç pazar), 4) Batman (hammaddeye yakın TEK rafineri!), 5) İzmir STAR Rafinerisi (Aliağa/SOCAR)',
            badge: '5 AKTİF RAFİNERİ',
          },
          {
            symbol: '🚫',
            label: 'Mersin ATAŞ (Artık Rafineri DEĞİL!)',
            detail: '2004 yılında rafinaj (petrol işleme) faaliyetini durdurdu; günümüzde yalnızca petrol depolama ve dağıtım TERMİNALİ olarak çalışmaktadır',
            badge: 'DEPOLAMA TERMİNALİ',
          },
        ],
      },
    ],
    examTrap: 'Karabük ve Ereğli’de demir-çelik fabrikası kurulmasının sebebi hammadde DEĞİL, ENERJİ (taşkömürü) kaynağıdır! Hammaddeye yakın TEK petrol rafinerisi BATMAN’dır; Mersin ATAŞ artık aktif rafineri değil, depolama terminalidir.',
  },
  {
    id: 'map-gk-nufus-goc-projeler',
    lessonId: 'konu-gk-05',
    subjectId: 'genel-kultur',
    tabLabel: 'Nüfus, Göç & 6 Kalkınma Projesi',
    rootTitle: 'NÜFUS, YERLEŞME VE 6 BÖLGESEL KALKINMA PROJESİ',
    rootSubtitle: 'Nüfus Sayımları & 3 Yoğunluk Formülü • Göç & Yerleşme • GAP, DAP, DOKAP, KOP, ZBK, YHGP',
    visualImage: '/images/gk/cografya-ekonomi-maden.jpg',
    mnemonic: '6 Kalkınma Projesi = GAP (Sulama/Enerji), DAP (Hayvancılık), DOKAP (Yayla/Ulaşım), KOP (Mavi Tünel Sulama), ZBK (Maden/Sanayi), YHGP (Taşkın/Erozyon)',
    branches: [
      {
        id: 'ngp-nufus',
        title: 'Nüfus Sayımları & 3 Yoğunluk Formülü',
        subtitle: '1927 İlk Sayım • 2007 ADNKS • Tarımsal Yoğunluk Tuzağı',
        tone: 'navy',
        leaves: [
          {
            symbol: '📊',
            label: 'Nüfus Sayımları & Dönüm Noktaları',
            detail: 'Cumhuriyet’in ilk modern nüfus sayımı 1927 (13,6 milyon); 1940–1945 arasında II. Dünya Savaşı seferberliğiyle artış hızı en düşük; 1955–1960’ta en yüksek; 2007’den beri ADNKS (Adrese Dayalı Nüfus Kayıt Sistemi) uygulanır',
            badge: '1927 • 2007 ADNKS',
          },
          {
            symbol: '📐',
            label: 'Aritmetik & Fizyolojik Yoğunluk',
            detail: 'Aritmetik = Toplam Nüfus / Yüzölçümü (En yüksek Marmara/İstanbul, en düşük Tunceli/Doğu Anadolu) | Fizyolojik = Toplam Nüfus / Tarım Alanı (Aritmetikle farkı büyükse yer şekilleri engebelidir)',
            badge: 'ARİTMETİK / FİZYOLOJİK',
          },
          {
            symbol: '🌾',
            label: 'Tarımsal Nüfus Yoğunluğu (Kritik!)',
            detail: 'Formül = Tarımla Uğraşan Nüfus / Ekili-Dikili Tarım Alanı → Tarım alanı DAR ve arazi engebeli olduğu için DOĞU KARADENİZ ve HAKKÂRİ’de YÜKSEK; düz-geniş ovalı Konya ve Çukurova’da DÜŞÜKTÜR!',
            badge: 'DOĞU KARADENİZ YÜKSEK',
          },
        ],
      },
      {
        id: 'ngp-goc-yerlesme',
        title: 'İç/Dış Göç & Yerleşme Tipleri',
        subtitle: 'Sürekli vs. Mevsimlik Göç • Dağınık vs. Toplu Yerleşme',
        tone: 'teal',
        leaves: [
          {
            symbol: '🧳',
            label: 'İç Göç & Dış Göç',
            detail: 'İç Göç: Kırdan kente, doğudan batıya (sanayi, eğitim, tarımda makineleşme); mevsimlik göç (Çukurova pamuk, Karadeniz fındık, Akdeniz-Ege turizm) | Dış Göç: 1961 Almanya işçi göçü, beyin göçü, 1923–1930 mübadele',
            badge: 'GÖÇ DİNAMİĞİ',
          },
          {
            symbol: '🏘️',
            label: 'Dağınık vs. Toplu Yerleşme',
            detail: 'Dağınık Yerleşme: Su kaynakları BOL, yer şekilleri ENGEBELİ, tarım alanları parçalı → DOĞU KARADENİZ | Toplu Yerleşme: Su kaynakları KIT, arazi DÜZ → İÇ ve GÜNEYDOĞU ANADOLU',
            badge: 'SU & YER ŞEKLİ',
          },
          {
            symbol: '⛺',
            label: 'Köyaltı Yerleşmeleri',
            detail: 'Geçici (hayvancılık): Yayla (en yaygın — Karadeniz/Toroslar), Oba, Kom, Ağıl, Dam | Sürekli (tarım): Mahalle, Divan (Batı Karadeniz), Mezra (Doğu-Güneydoğu), Çiftlik (Marmara-Ege)',
            badge: 'GEÇİCİ vs. SÜREKLİ',
          },
        ],
      },
      {
        id: 'ngp-projeler-1',
        title: 'Kalkınma Projeleri 1: GAP, DAP & KOP',
        subtitle: 'Sulama, Enerji ve Hayvancılık Odaklı Büyük Projeler',
        tone: 'emerald',
        leaves: [
          {
            symbol: '💧',
            label: 'GAP (Güneydoğu Anadolu Projesi)',
            detail: 'Uygulamaya geçen İLK ve EN BÜYÜK proje (9 il — Fırat-Dicle üzerinde 22 baraj, 19 HES; Atatürk Barajı) — amaç sulu tarımla pamuk/mısır üretimini ve enerjiyi artırıp göçü önlemek',
            badge: 'GAP • İLK & EN BÜYÜK',
          },
          {
            symbol: '🐄',
            label: 'DAP (Doğu Anadolu) & KOP (Konya Ovası)',
            detail: 'DAP (15 il — en geniş alanlı): Hayvancılık, mera ıslahı ve tarıma dayalı sanayi | KOP (8 il — Konya, Karaman, Aksaray, Niğde, Nevşehir, Yozgat, Kırşehir, Kırıkkale): Göksu Nehri sularını Mavi Tünel ile Konya Ovası’na taşıyarak sulama',
            badge: 'DAP • KOP (MAVİ TÜNEL)',
          },
        ],
      },
      {
        id: 'ngp-projeler-2',
        title: 'Kalkınma Projeleri 2: DOKAP, ZBK & YHGP',
        subtitle: 'Karadeniz ve Batı Karadeniz Bölgesel Gelişim Projeleri',
        tone: 'gold',
        leaves: [
          {
            symbol: '🌲',
            label: 'DOKAP (Doğu Karadeniz Projesi)',
            detail: 'Artvin’den Samsun-Amasya-Çorum-Tokat’a uzanan havzada yayla turizmi (Yeşil Yol), ulaşım (Ovit/Zigana tünelleri), fındık-çay ve balıkçılık geliştirme',
            badge: 'DOKAP • YEŞİL YOL',
          },
          {
            symbol: '⚒️',
            label: 'ZBK (Zonguldak–Bartın–Karabük)',
            detail: 'Taşkömürü ve demir-çelikte özelleştirme/daralma sonrası sanayiyi çeşitlendirmek, Filyos Limanı ve yeni yatırım alanları oluşturmak',
            badge: 'ZBK • FİLYOS',
          },
          {
            symbol: '🌊',
            label: 'YHGP (Yeşilırmak Havzası Gelişim Projesi)',
            detail: 'Amasya, Çorum, Samsun, Tokat illerini kapsar — Yeşilırmak’taki akım düzensizliği, sel/taşkın, erozyon ve çevre kirliliğini önlemek',
            badge: 'YHGP • 4 İL',
          },
        ],
      },
    ],
    examTrap: 'Tarımsal nüfus yoğunluğunun en YÜKSEK olduğu yer verimli Konya veya Çukurova DEĞİL, tarım arazisinin çok dar ve engebeli olduğu DOĞU KARADENİZ ve Hakkâri’dir! Ayrıca 6 kalkınma projesi içinde tarım-sulama yerine maden/sanayi dönüşümü odaklı tek proje ZBK’dir.',
  },
  // ===================== GENEL KÜLTÜR: GÜNCEL OLAYLAR, UNESCO & MİLLÎ TEKNOLOJİ (3 HARİTA) =====================
  {
    id: 'map-gk-unesco-miras',
    lessonId: 'konu-gk-06',
    subjectId: 'genel-kultur',
    tabLabel: 'UNESCO Mirasları & Kültür',
    rootTitle: 'UNESCO DÜNYA MİRASLARI, EĞİTİM VE SANAT SİMGELERİ',
    rootSubtitle: '2018–2025 UNESCO Kronolojisi (22 Miras) • Eğitim Kuramları • Sanat & Nobel Ödülleri',
    visualImage: '/images/gk/unesco-kultur.jpg',
    mnemonic: 'Son UNESCO Mirasları: 2018 Göbeklitepe → 2021 Arslantepe → 2023 Gordion & 5 Ahşap Cami → 2025 Sardis & Bin Tepe (22. Miras!) | Tuba = Emrullah Efendi, Kiraz = Satı Bey',
    branches: [
      {
        id: 'um-unesco-yeni',
        title: 'Son Eklenen UNESCO Dünya Mirasları (2018–2025)',
        subtitle: 'Türkiye’nin UNESCO Listesindeki En Güncel 5 Kaydı',
        tone: 'gold',
        leaves: [
          {
            symbol: '🏛️',
            label: '2018 Göbeklitepe & 2021 Arslantepe',
            detail: '2018 Göbeklitepe (Şanlıurfa): “İnsanlık tarihinin sıfır noktası” — bilinen en eski anıtsal tapınak (Neolitik) | 2021 Arslantepe Höyüğü (Malatya): İlk devlet/bürokrasi izleri ve en eski kılıçlar',
            badge: '2018 & 2021',
          },
          {
            symbol: '🪵',
            label: '2023 Gordion & Ahşap Hipostil Camiler',
            detail: 'Gordion (Ankara-Polatlı — Frigya başkenti, Midas Tümülüsü) ve Anadolu’nun Orta Çağ Dönemi 5 Ahşap Hipostil Camisi: Beyşehir Eşrefoğlu (Konya), Afyon Ulu, Ankara Ahi Şerefeddin (Arslanhane), Sivrihisar Ulu (Eskişehir), Kasabaköy Mahmut Bey (Kastamonu)',
            badge: '2023 • 5 CAMİ',
          },
          {
            symbol: '👑',
            label: '2025 Sardis & Bin Tepe Lidya Tümülüsleri (22. Miras)',
            detail: 'Manisa’da parayı icat eden Lidya Uygarlığı’nın başkenti Sardis Antik Kenti ve Bin Tepe Tümülüsleri Temmuz 2025’te Türkiye’nin 22. UNESCO Dünya Mirası oldu',
            badge: '2025 • 22. MİRAS',
          },
        ],
      },
      {
        id: 'um-unesco-karma',
        title: 'Karma (Kültürel + Doğal) & İlk Miraslar',
        subtitle: '1985’ten Bugüne Liste Yapısı',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🎈',
            label: 'Sadece 2 Karma Miras',
            detail: 'Hem kültürel hem doğal miras statüsündeki İKİ alanımız: Göreme Millî Parkı ve Kapadokya (Nevşehir) ile Pamukkale–Hierapolis (Denizli)',
            badge: '2 KARMA MİRAS',
          },
          {
            symbol: '🕌',
            label: '1985’te Eklenen İlk 3 Miras',
            detail: 'İstanbul’un Tarihi Alanları, Divriği Ulu Cami ve Darüşşifası (Sivas) ve Göreme Millî Parkı–Kapadokya — Türkiye’nin listeye giren ilk varlıklarıdır',
            badge: '1985 İLKLER',
          },
        ],
      },
      {
        id: 'um-egitim-simgeleri',
        title: 'Türk Eğitim Tarihinin 2 Simgesi',
        subtitle: 'Meşrutiyet Döneminin Ünlü Ağaç Metaforları',
        tone: 'navy',
        leaves: [
          {
            symbol: '🌳',
            label: 'Tuba Ağacı Nazariyesi — Emrullah Efendi',
            detail: 'Kökleri yukarıda dalları aşağıda Tuba ağacı gibi eğitim reformunun YUKARIDAN (üniversite / Darülfünun ve aydın yetiştirmekten) başlayıp aşağıya yayılmasını savundu',
            badge: 'YUKARIDAN AŞAĞI',
          },
          {
            symbol: '🍒',
            label: 'Kiraz Ağacı Kuramı — Satı Bey (Mustafa Satı)',
            detail: 'Eğitimde ıslahatın Tuba gibi tepeden değil, kiraz ağacı gibi TABANDAN (ilköğretimden ve öğretmen yetiştirmekten — Darülmuallimin) başlaması gerektiğini savundu',
            badge: 'TABANDAN YUKARI',
          },
        ],
      },
      {
        id: 'um-sanat-nobel',
        title: 'Sanat Öncüleri & Nobel Ödüllü İsimler',
        subtitle: 'Kültür-Sanat & Uluslararası Bilim Başarıları',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🎨',
            label: 'Osman Hamdi Bey',
            detail: '“Kaplumbağa Terbiyecisi”, “Silah Taciri” ve “Arzuhalci” tablolarının ressamı; ilk güzel sanatlar okulu Sanayi-i Nefise Mektebi (Mimar Sinan GSÜ) ve İstanbul Arkeoloji Müzeleri’nin kurucusu',
            badge: 'MÜZECİLİK & RESİM',
          },
          {
            symbol: '🧬',
            label: 'Aziz Sancar (2015 Nobel Kimya)',
            detail: 'Hücrelerin hasarlı DNA’yı nasıl onardığını haritalayan çalışmalarıyla 2015 Nobel Kimya Ödülü’nü kazandı — bilim alanında Nobel alan İLK Türk bilim insanı (ödülünü Anıtkabir’e bağışladı)',
            badge: '2015 NOBEL KİMYA',
          },
          {
            symbol: '🏅',
            label: 'Diğer Nobel Ödülleri (Edebiyat & Ekonomi)',
            detail: 'Orhan Pamuk (2006 Nobel Edebiyat Ödülü — ilk Türk Nobel sahibi) ve Daron Acemoğlu (2024 Nobel Ekonomi Ödülü — kurumların ülkelerin refahına etkisi)',
            badge: '2006 & 2024 NOBEL',
          },
        ],
      },
    ],
    examTrap: 'Türkiye’nin 2025’te eklenen 22. UNESCO Dünya Mirası Manisa’daki SARDİS VE BİN TEPE Lidya Tümülüsleri’dir! Eğitim tarihinde “Tuba Ağacı” Emrullah Efendi’ye (yukarıdan aşağı), “Kiraz Ağacı” ise Satı Bey’e (tabandan yukarı) aittir — ikisini sakın ters eşleştirmeyin.',
  },
  {
    id: 'map-gk-uluslararasi-kuruluslar',
    lessonId: 'konu-gk-06',
    subjectId: 'genel-kultur',
    tabLabel: 'TDT & Uluslararası Kuruluşlar',
    rootTitle: 'TDT, TÜRK DÜNYASI VE ULUSLARARASI KURULUŞLAR',
    rootSubtitle: 'TDT vs. TÜRKSOY Farkı • Ankara Merkezli Kurumlar • BM, UAD, FAO, NATO, OECD & G20',
    visualImage: '/images/gk/unesco-kultur.jpg',
    mnemonic: 'TDT = 5 Tam + 3 Gözlemci (Türkmenistan GÖZLEMCİ, Merkez İSTANBUL) | TÜRKSOY = 6 Tam (Türkmenistan TAM ÜYE, Merkez ANKARA) | BM’nin New York dışındaki TEK ana organı = UAD (LAHEY)',
    branches: [
      {
        id: 'uk-tdt',
        title: 'TDT (Türk Devletleri Teşkilatı)',
        subtitle: '2009 Nahçıvan Antlaşması • Merkez: İstanbul',
        tone: 'navy',
        leaves: [
          {
            symbol: '🌐',
            label: 'Kuruluş & İsim Değişikliği',
            detail: '3 Ekim 2009 Nahçıvan Antlaşması ile “Türk Keneşi” (Türk Konseyi) olarak kuruldu; 2021 İstanbul Zirvesi’nde Türk Devletleri Teşkilatı (TDT) adını aldı; Genel Sekreterliği İSTANBUL’dadır',
            badge: '2009 NAHÇIVAN',
          },
          {
            symbol: '⭐',
            label: '5 Tam Üye + 3 Gözlemci Üye',
            detail: '5 Tam Üye: Türkiye, Azerbaycan, Kazakistan, Kırgızistan, Özbekistan | 3 Gözlemci: Macaristan, TÜRKMENİSTAN (tarafsızlık statüsü nedeniyle gözlemci!) ve KKTC',
            badge: '5 TAM + 3 GÖZLEMCİ',
          },
        ],
        tip: 'Özbekistan 2019’da tam üye oldu; KKTC 2022 Semerkant Zirvesi’nde gözlemci üye kabul edildi.',
      },
      {
        id: 'uk-turksoy-ankara',
        title: 'TÜRKSOY, TİKA, YTB & YEE (Ankara Merkezli)',
        subtitle: 'Türk Dünyasının Kültür, Kalkınma ve Diplomasi Ağı',
        tone: 'teal',
        leaves: [
          {
            symbol: '🎭',
            label: 'TÜRKSOY (Uluslararası Türk Kültürü Teşkilatı)',
            detail: '1993’te Almatı’da kuruldu, genel merkezi ANKARA’dır — “Türk Dünyasının UNESCO’su” olarak bilinir; 6 TAM ÜYESİ vardır (TDT’den farklı olarak TÜRKMENİSTAN burada TAM ÜYEDİR!)',
            badge: '6 TAM • ANKARA',
          },
          {
            symbol: '🤝',
            label: 'TİKA, YTB ve YEE (Ankara Merkezli)',
            detail: 'TİKA: Türk İşbirliği ve Koordinasyon Ajansı (kalkınma yardımı) | YTB: Yurtdışı Türkler ve Akraba Topluluklar Başkanlığı | YEE: Yunus Emre Enstitüsü (dünyada Türkçe ve Türk kültürü diplomasisi)',
            badge: 'ANKARA MERKEZLİ',
          },
        ],
      },
      {
        id: 'uk-bm',
        title: 'Birleşmiş Milletler (BM) & Uzmanlık Kuruluşları',
        subtitle: '1945 Kuruluş • Türkiye Kurucu Üye',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🕊️',
            label: 'BM Genel Merkezi & Güvenlik Konseyi (FİRÇA)',
            detail: 'Merkez NEW YORK (1945); Güvenlik Konseyi’nin veto yetkili 5 daimî üyesi: Fransa, İngiltere, Rusya, Çin, ABD (FİRÇA)',
            badge: 'NEW YORK • FİRÇA',
          },
          {
            symbol: '⚖️',
            label: 'UAD (Lahey) & FAO (Roma)',
            detail: 'UAD (Uluslararası Adalet Divanı): BM’nin New York dışındaki TEK ana organıdır — merkezi LAHEY (Hollanda) | FAO (Gıda ve Tarım Örgütü): ROMA | UNESCO: Paris | WHO: Cenevre',
            badge: 'UAD LAHEY • FAO ROMA',
          },
        ],
      },
      {
        id: 'uk-nato-oecd-g20',
        title: 'NATO, OECD & G20',
        subtitle: 'Güvenlik ve Küresel Ekonomi Platformları',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🛡️',
            label: 'NATO (1949 • Türkiye 1952 Üye)',
            detail: 'Kuzey Atlantik Antlaşması Örgütü — merkezi BRÜKSEL (Belçika); Türkiye, Kore Savaşı’na asker göndermesinin ardından Yunanistan ile birlikte 1952’de üye oldu',
            badge: '1952 • BRÜKSEL',
          },
          {
            symbol: '📈',
            label: 'OECD (Paris) & G20',
            detail: 'OECD (Ekonomik İşbirliği ve Kalkınma Örgütü): Merkezi PARİS, Türkiye kurucu üye (PISA sınavlarını düzenler!) | G20: Dünyanın en büyük 20 ekonomisi — Türkiye kurucu üye (2015 Antalya Zirvesi ev sahibi)',
            badge: 'OECD PARİS • G20',
          },
        ],
      },
    ],
    examTrap: 'Türkmenistan, TDT’de GÖZLEMCİ üye iken TÜRKSOY’da TAM üyedir! Ayrıca TDT’nin merkezi İSTANBUL, TÜRKSOY’un merkezi ise ANKARA’dır. BM’nin ana organları içinde New York dışında bulunan tek organ Lahey’deki Uluslararası Adalet Divanı’dır (UAD).',
  },
  {
    id: 'map-gk-milli-teknoloji-oduller',
    lessonId: 'konu-gk-06',
    subjectId: 'genel-kultur',
    tabLabel: 'Millî Teknoloji & İlk Kadınlar',
    rootTitle: 'MİLLÎ TEKNOLOJİ 4 KATMANI VE ÖNCÜ İLK KADINLAR',
    rootSubtitle: 'Deniz • Kara • Hava & Uzay Hamleleri • Cumhuriyet’in Öncü İlk Kadınları',
    visualImage: '/images/gk/milli-teknoloji.jpg',
    mnemonic: 'Sondaj = 4 Padişah (Fatih, Yavuz, Kanuni, Abdülhamid Han) | Sismik = 2 Kaptan (Barbaros Hayreddin Paşa, Oruç Reis) | İlk Pilot = Bedriye Tahir, İlk SAVAŞ Pilotu = Sabiha Gökçen',
    branches: [
      {
        id: 'mto-deniz',
        title: '1. Katman: Deniz (Mavi Vatan & Enerji Filosu)',
        subtitle: 'SİHA Gemisi • 4 Padişah Sondaj + 2 Kaptan Sismik',
        tone: 'navy',
        leaves: [
          {
            symbol: '🚢',
            label: 'TCG Anadolu (L-400) & MİLGEM',
            detail: 'TCG Anadolu: Dünyanın İLK SİHA gemisi (çok maksatlı amfibi hücum gemisi, 2023’te envantere girdi) | MİLGEM projesiyle yerli korvet ve ilk millî fırkateyn TCG İstanbul üretildi',
            badge: 'İLK SİHA GEMİSİ',
          },
          {
            symbol: '⚓',
            label: '4 Padişah Sondaj + 2 Kaptan Sismik Gemisi',
            detail: '4 Sondaj Gemisi (Padişah isimleri): Fatih, Yavuz, Kanuni, Abdülhamid Han | 2 Sismik Araştırma Gemisi (Kaptan isimleri): Barbaros Hayreddin Paşa ve Oruç Reis',
            badge: '4 PADİŞAH + 2 KAPTAN',
          },
        ],
      },
      {
        id: 'mto-kara',
        title: '2. Katman: Kara (Mobilite & Mega Altyapı)',
        subtitle: 'Yerli Elektrikli Otomobil • Rekor Köprü • Savunma',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🚗',
            label: 'TOGG (T10X & T10F)',
            detail: 'Türkiye’nin Otomobili Girişim Grubu — Bursa Gemlik kampüsünde üretilen doğuştan elektrikli yerli akıllı cihaz (C-SUV T10X ve fastback T10F)',
            badge: 'TOGG • GEMLİK',
          },
          {
            symbol: '🌉',
            label: '1915 Çanakkale Köprüsü & ALTAY Tankı',
            detail: '1915 Çanakkale Köprüsü: 2.023 metre orta açıklığıyla dünyanın en uzun orta açıklıklı asma köprüsü (18 Mart 2022) | ALTAY: Yerli ana muharebe tankı',
            badge: '2.023 M REKOR',
          },
        ],
      },
      {
        id: 'mto-hava-uzay',
        title: '3. & 4. Katman: Hava & Uzay',
        subtitle: 'Millî Muharip Uçak • İnsansız Jet • Yerli Uydular & İlk Astronot',
        tone: 'indigo',
        leaves: [
          {
            symbol: '✈️',
            label: 'KAAN, HÜRJET & Kızılelma',
            detail: 'KAAN: 5. nesil millî muharip uçak (ilk uçuş Şubat 2024) | HÜRJET: İlk yerli jet eğitim ve hafif taarruz uçağı | Bayraktar Kızılelma (insansız savaş uçağı) & ANKA-3 (uçan kanat)',
            badge: 'KAAN • HÜRJET',
          },
          {
            symbol: '🛰️',
            label: 'İMECE & TÜRKSAT 6A Uyduları',
            detail: 'İMECE (2023): Türkiye’nin metre altı çözünürlüklü İLK yerli-millî gözlem uydusu | TÜRKSAT 6A (2024): Türkiye’nin İLK yerli ve millî haberleşme uydusu (kendi haberleşme uydusunu üreten 11 ülkeden biri)',
            badge: 'İMECE • TÜRKSAT 6A',
          },
          {
            symbol: '🚀',
            label: 'Alper Gezeravcı (İlk Türk Astronot)',
            detail: 'Ocak 2024’te Ax-3 göreviyle Uluslararası Uzay İstasyonu’na (ISS) giderek 13 bilimsel deney gerçekleştiren Türkiye’nin İLK astronotu (ardından Tuva Cihangir Atasever yörünge altı uçuş yaptı)',
            badge: '2024 İLK ASTRONOT',
          },
        ],
      },
      {
        id: 'mto-ilk-kadinlar',
        title: 'Cumhuriyet’in Öncü İlk Kadınları',
        subtitle: 'Havacılık • Yerel Yönetim • Hukuk • Tıp & Devlet Yönetimi',
        tone: 'gold',
        leaves: [
          {
            symbol: '👩‍✈️',
            label: 'Bedriye Tahir Gökmen vs. Sabiha Gökçen',
            detail: 'Bedriye Tahir Gökmen: Türkiye’nin İLK kadın pilotu (Gökmen Bacı) | Sabiha Gökçen: Dünyanın ve Türkiye’nin İLK kadın SAVAŞ pilotu',
            badge: 'PİLOT vs. SAVAŞ PİLOTU',
          },
          {
            symbol: '🏛️',
            label: 'Gül Esin, Türkan Akyol & Lale Aytaman',
            detail: 'Gül Esin: 1933’te seçilen İLK kadın muhtar (Aydın-Çine/Demirdere) | Türkan Akyol: İLK kadın bakan (Sağlık) & İLK kadın rektör (Ankara Üni.) | Lale Aytaman: İLK kadın vali (Muğla, 1991)',
            badge: 'MUHTAR • BAKAN • VALİ',
          },
          {
            symbol: '⚖️',
            label: 'Safiye Ali, Süreyya Ağaoğlu & Tülay Tuğcu',
            detail: 'Safiye Ali: İLK kadın tıp doktoru | Süreyya Ağaoğlu: İLK kadın avukat | Tülay Tuğcu: İLK kadın Anayasa Mahkemesi Başkanı (2005)',
            badge: 'TIP • HUKUK • AYM',
          },
        ],
      },
    ],
    examTrap: 'Türkiye’nin İLK kadın pilotu Sabiha Gökçen DEĞİL, Bedriye Tahir Gökmen’dir — Sabiha Gökçen ilk kadın SAVAŞ pilotudur! Sondaj gemileri padişah isimleri (Fatih, Yavuz, Kanuni, Abdülhamid Han), sismik araştırma gemileri ise denizci/kaptan isimleridir (Barbaros Hayreddin Paşa, Oruç Reis).',
  },
  // ===================== ATATÜRK İLKELERİ VE İNKILAP TARİHİ =====================
  {
    id: 'map-ink-hazirlik',
    lessonId: 'konu-ink-01',
    subjectId: 'inkilap-tarihi',
    tabLabel: 'Millî Mücadele Hazırlık',
    rootTitle: 'MİLLÎ MÜCADELE HAZIRLIK KRONOLOJİSİ',
    rootSubtitle: 'Samsun → Havza → Amasya Genelgesi → Erzurum & Sivas → Amasya Görüşmeleri → Misak-ı Millî',
    visualImage: '/images/history/milli-mucadele.jpg',
    mnemonic: 'S-H-A-E-S-AG-MM (Samsun → Havza → Amasya → Erzurum → Sivas → Amasya Görüşm. → Misak-ı Millî) | KABSAR',
    branches: [
      {
        id: 'haz-samsun-amasya',
        title: 'Samsun, Havza & Amasya Genelgesi',
        subtitle: 'Mayıs–Haziran 1919 — Millî Mücadele’nin Doğuşu',
        tone: 'navy',
        leaves: [
          {
            symbol: '⚓',
            label: '19 Mayıs 1919 Samsun & Havza',
            detail: '9. Ordu Müfettişi olarak Samsun’a çıkış; Havza Genelgesi (28 Mayıs): İşgallere karşı ilk ulusal miting/protesto çağrısı, azınlıklara taşkınlık yasağı',
            badge: '19 MAYIS',
          },
          {
            symbol: '📜',
            label: 'Amasya Genelgesi (22 Haziran 1919)',
            detail: 'Kurtuluş Savaşı’nın AMAÇ, GEREKÇE ve YÖNTEMİ ilk kez belirlendi: “Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır” (ulusal egemenliğe ilk vurgu, Sivas Kongresi çağrısı)',
            badge: 'İHTİLAL BİLDİRİSİ',
          },
          {
            symbol: '⭐',
            label: 'Sine-i Millet (8–9 Temmuz)',
            detail: 'Amasya sonrası Mustafa Kemal askerlik görevinden ve 9. Ordu Müfettişliğinden istifa etti; Erzurum Kongresi’ne sivil olarak katıldı',
            badge: 'İSTİFA',
          },
        ],
      },
      {
        id: 'haz-erzurum',
        title: 'Erzurum Kongresi (23 Temmuz–7 Ağustos 1919)',
        subtitle: 'Toplanışı Bölgesel — Aldığı Kararlar Ulusal',
        tone: 'gold',
        leaves: [
          {
            symbol: '🗺️',
            label: 'Millî Sınırlar & Manda Reddi',
            detail: '“Millî sınırlar içinde vatan bir bütündür, parçalanamaz” (ilk kez millî sınırlardan söz edildi); Manda ve himaye İLK KEZ reddedildi',
            badge: 'İLK RED',
          },
          {
            symbol: '🏛️',
            label: 'Temsil Heyeti & Mebusan',
            detail: 'Doğu illerini temsil eden 9 kişilik Temsil Heyeti kuruldu (Başkan: Mustafa Kemal); Mebusan Meclisi’nin derhâl toplanması istendi',
            badge: '9 KİŞİ',
          },
        ],
      },
      {
        id: 'haz-sivas',
        title: 'Sivas Kongresi (4–11 Eylül 1919)',
        subtitle: 'Her Yönüyle Ulusal Kongre',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🛡️',
            label: 'Cemiyetlerin Birleşmesi & Kesin Red',
            detail: 'Tüm yararlı cemiyetler “Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti” çatısında birleşti; Manda ve himaye KESİN olarak reddedildi',
            badge: 'TEK ÇATI',
          },
          {
            symbol: '📡',
            label: 'İrade-i Milliye & Yürütme Yetkisi',
            detail: 'Temsil Heyeti tüm yurdu temsil eder hâle geldi; Ali Fuat Paşa’nın Batı Cephesi’ne atanmasıyla İLK KEZ yürütme yetkisi kullanıldı; İrade-i Milliye gazetesi çıkarıldı',
            badge: 'İLK YÜRÜTME',
          },
        ],
      },
      {
        id: 'haz-amasya-misak',
        title: 'Amasya Görüşmeleri & Misak-ı Millî',
        subtitle: 'Ekim 1919 – Ocak 1920',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🕊️',
            label: 'Amasya Görüşmeleri (20–22 Ekim 1919)',
            detail: 'Temsil Heyeti (Mustafa Kemal) ile İstanbul Hükûmeti (Salih Paşa) arasında: İstanbul Hükûmeti Temsil Heyeti’nin varlığını RESMEN tanıdı',
            badge: 'RESMÎ TANIMA',
          },
          {
            symbol: '📜',
            label: 'Misak-ı Millî (28 Ocak 1920)',
            detail: 'Son Osmanlı Mebusan Meclisi’nde kabul edildi — KABSAR (Kapitülasyonlar, Azınlıklar, Boğazlar, Sınırlar, Araplar, Referandum: Kars-Ardahan-Batum, Batı Trakya, Arap yerleri). Ardından 16 Mart 1920’de İstanbul resmen işgal edildi!',
            badge: 'KABSAR',
          },
        ],
      },
    ],
    examTrap: 'Manda ve himaye Erzurum’da İLK KEZ, Sivas’ta KESİN olarak reddedildi! Misak-ı Millî’de “ulusal egemenlik” değil “ulusal bağımsızlık ve sınırlar” vardır; TBMM’de değil Son Osmanlı Mebusan Meclisi’nde kabul edilmiştir.',
  },
  {
    id: 'map-ink-birinci-tbmm',
    lessonId: 'konu-ink-01',
    subjectId: 'inkilap-tarihi',
    tabLabel: 'I. TBMM, Ayaklanmalar & Sevr',
    rootTitle: 'I. TBMM, AYAKLANMALAR & SEVR ANTLAŞMASI',
    rootSubtitle: '23 Nisan 1920 I. TBMM • Ayaklanma Türleri • Alınan Önlemler • Sevr (10 Ağustos 1920)',
    visualImage: '/images/history/milli-mucadele.jpg',
    mnemonic: 'I. TBMM = Kurucu • Savaş • Güçler Birliği • Meclis Hükûmeti • Tek İnkılap: Saltanatın Kaldırılması',
    branches: [
      {
        id: 'tbmm-ozellik',
        title: 'I. TBMM’nin Özellikleri (23 Nisan 1920)',
        subtitle: '24 Nisan Önergesi & Yönetim Sistemi',
        tone: 'navy',
        leaves: [
          {
            symbol: '🏛️',
            label: 'Kurucu & Olağanüstü Meclis',
            detail: '1921 Teşkilat-ı Esasiye Anayasası’nı yaptığı için KURUCU; savaş şartlarında yasama-yürütme-yargıyı kendinde topladığı için GÜÇLER BİRLİĞİ esasına dayanır',
            badge: 'KURUCU',
          },
          {
            symbol: '⚖️',
            label: 'Meclis Hükûmeti Sistemi',
            detail: 'Meclis Başkanı aynı zamanda hükûmetin de başkanıdır; bakanlar Meclis içinden tek tek oylanarak seçilir (kabine sistemi 1923’te Cumhuriyetle geldi)',
            badge: 'MECLİS HÜK.',
          },
          {
            symbol: '👑',
            label: 'Tek İnkılap & Siyasi Partisizlik',
            detail: 'Önceliği bağımsızlık (savaş meclisi); siyasi partiler yok, gruplar var (Müdafaa-i Hukuk, İstiklal, Tesanüt vb.). Yaptığı TEK inkılap: 1 Kasım 1922 Saltanatın Kaldırılması',
            badge: 'TEK İNKILAP',
          },
        ],
      },
      {
        id: 'tbmm-ayaklanma',
        title: 'TBMM’ye Karşı Ayaklanmalar',
        subtitle: '4 Temel Grup',
        tone: 'rose',
        leaves: [
          {
            symbol: '🔥',
            label: 'Doğrudan İstanbul Hükûmeti',
            detail: 'Ahmet Anzavur Ayaklanması (Balıkesir) ve Kuvayı İnzibatiye / Halifelik Ordusu (İzmit–Adapazarı) — Boğazlar çevresinde',
            badge: 'İSTANBUL',
          },
          {
            symbol: '⚔️',
            label: 'İstanbul + İtilaf Kışkırtması',
            detail: 'Bolu-Düzce-Hendek-Adapazarı, Yozgat (Çapanoğlu), Konya (Delibaş Mehmet), Afyon (Çopur Musa), Millî Aşireti, Cemil Çeto, Şeyh Eşref, Koçgiri',
            badge: 'ANADOLU',
          },
          {
            symbol: '🛡️',
            label: 'Kuvayımilliye Yanlısı & Azınlık',
            detail: 'Düzenli orduya katılmak istemeyen Çerkez Ethem ve Demirci Mehmet Efe isyanları; azınlık isyanları: Pontus Rum ve Ermeni isyanları',
            badge: 'DÜZENLİ ORDU',
          },
        ],
      },
      {
        id: 'tbmm-onlem',
        title: 'TBMM’nin Aldığı Önlemler',
        subtitle: 'Hukuki, Dini ve İletişim Tedbirleri',
        tone: 'emerald',
        leaves: [
          {
            symbol: '⚖️',
            label: 'Hıyanet-i Vataniye & İstiklal Mahkemeleri',
            detail: '29 Nisan 1920 Hıyanet-i Vataniye Kanunu çıkarıldı; milletvekillerinden oluşan İstiklal Mahkemeleri kuruldu (TBMM’nin YARGI yetkisini kullandığının kanıtı)',
            badge: 'YARGI YETKİSİ',
          },
          {
            symbol: '📜',
            label: 'Ankara Fetvası & Anadolu Ajansı',
            detail: 'Dürrizade Abdullah’ın olumsuz fetvasına karşı Ankara Müftüsü Rıfat Börekçi ve 153 müftü karşı fetva yayımladı; halkı doğru bilgilendirmek için Anadolu Ajansı (6 Nisan 1920) ve Hâkimiyet-i Milliye kullanıldı',
            badge: 'ANKARA FETVASI',
          },
        ],
      },
      {
        id: 'tbmm-sevr',
        title: 'Sevr Antlaşması (10 Ağustos 1920)',
        subtitle: 'Ölü Doğan Antlaşma — San Remo Taslağı',
        tone: 'gold',
        leaves: [
          {
            symbol: '📜',
            label: 'Ağır Parçalanma Hükümleri',
            detail: 'İzmir ve Doğu Trakya Yunanistan’a, Güney/Güneybatı Fransa ve İtalya’ya, Doğu’da Ermeni/Kürt devleti, Boğazlar Türk üyesiz uluslararası komisyona, kapitülasyonlar tüm İtilaf’a, ordu 50.700 kişiyle sınırlı',
            badge: '10 AĞUSTOS 1920',
          },
          {
            symbol: '🔥',
            label: 'Neden Hukuken Geçersizdir?',
            detail: 'Saltanat Şûrası imzaladı; Kanun-i Esasi’ye göre antlaşmaların geçerliliği için Mebusan Meclisi onayı şarttır, Meclis kapalı olduğu için onaylanmadı — TBMM imzalayanları vatan haini ilan etti',
            badge: 'ÖLÜ DOĞAN',
          },
        ],
      },
    ],
    examTrap: 'I. TBMM’nin yaptığı TEK inkılap Saltanatın Kaldırılmasıdır (Cumhuriyet, Halifelik vb. II. TBMM dönemindedir)! İstiklal Mahkemeleri’nin üyelerinin milletvekili olması TBMM’nin YARGI yetkisini kullandığının en net kanıtıdır.',
  },
  {
    id: 'map-ink-cepheler-lozan',
    lessonId: 'konu-ink-02',
    subjectId: 'inkilap-tarihi',
    tabLabel: 'Cepheler, Mudanya & Lozan',
    rootTitle: 'KURTULUŞ SAVAŞI CEPHELERİ, MUDANYA & LOZAN',
    rootSubtitle: 'Doğu • Güney • Batı Cephesi (5 Savaş) • Mudanya (1922) • Lozan (1923)',
    visualImage: '/images/history/kurtulus-cepheler.jpg',
    mnemonic: 'I. İnönü Sonuç = MİLAT (Moskova • İstiklal Marşı • Londra • Afganistan • Teşkilat-ı Esasiye)',
    branches: [
      {
        id: 'cl-dogu-guney',
        title: 'Doğu & Güney Cepheleri',
        subtitle: 'Kapanan İlk İki Cephe',
        tone: 'gold',
        leaves: [
          {
            symbol: '⚔️',
            label: 'Doğu Cephesi — Gümrü (3 Aralık 1920)',
            detail: 'Kazım Karabekir (15. Kolordu) Ermenileri yendi → Gümrü Antlaşması: TBMM’nin İLK askerî ve siyasi başarısı, TBMM’yi tanıyan ilk devlet Ermenistan, Sevr’i reddeden ilk devlet',
            badge: 'İLK ANTLAŞMA',
          },
          {
            symbol: '🛡️',
            label: 'Güney Cephesi — 1921 Ankara Antlaşması',
            detail: 'Düzenli ordu değil Kuvayımilliye savaştı (Maraş-Sütçü İmam, Urfa-Ali Saip, Antep-Şahin Bey). Sakarya Zaferi sonrası Fransa ile 20 Ekim 1921 Ankara Antlaşması: TBMM’yi tanıyan İLK İtilaf Devleti (Hatay hariç, Misak-ı Millî’den 2. taviz)',
            badge: 'KUVAYIMİLLİYE',
          },
        ],
      },
      {
        id: 'cl-bati-1',
        title: 'Batı Cephesi: İnönüler & Kütahya-Eskişehir',
        subtitle: 'Düzenli Ordunun Kuruluşu ve İlk Sınavlar',
        tone: 'navy',
        leaves: [
          {
            symbol: '⭐',
            label: 'I. İnönü (6–10 Ocak 1921) — MİLAT',
            detail: 'Düzenli ordunun İLK zaferi (İsmet İnönü). Sonuçları: Teşkilat-ı Esasiye (1921 Anayasası), Londra Konferansı, Afganistan Dostluk, İstiklal Marşı (12 Mart), Moskova Antlaşması (16 Mart — Batum ilk taviz)',
            badge: 'MİLAT',
          },
          {
            symbol: '🛡️',
            label: 'II. İnönü & Kütahya-Eskişehir',
            detail: 'II. İnönü (Mart 1921): “Siz orada yalnız düşmanı değil milletin makûs talihini de yendiniz”; İtalya çekilmeye başladı. Kütahya-Eskişehir (Temmuz 1921): Tek yenilgi → Sakarya’nın doğusuna çekilme, Başkomutanlık Kanunu (5 Ağustos) & Tekalif-i Milliye Emirleri (7–8 Ağustos)',
            badge: 'TEKALİF-İ MİLLİYE',
          },
        ],
      },
      {
        id: 'cl-bati-2',
        title: 'Sakarya & Büyük Taarruz',
        subtitle: 'Savunmadan Kesin Taarruza',
        tone: 'rose',
        leaves: [
          {
            symbol: '🔥',
            label: 'Sakarya Meydan Muharebesi (23 Ağu–13 Eyl 1921)',
            detail: '“Hattı müdafaa yoktur, sathı müdafaa vardır!” — 1683 Viyana’dan beri süren geri çekiliş bitti; Mustafa Kemal’e GAZİ ve MAREŞAL unvanı; Kars Antlaşması (Doğu sınırı kesinleşti) & 1921 Ankara Antlaşması',
            badge: 'GAZİ & MAREŞAL',
          },
          {
            symbol: '⚔️',
            label: 'Büyük Taarruz & Başkomutanlık (26–30 Ağu 1922)',
            detail: '“Ordular, ilk hedefiniz Akdeniz’dir, ileri!” — 30 Ağustos Dumlupınar Zaferi, 9 Eylül İzmir’in kurtuluşu, 18 Eylül Batı Anadolu’nun tamamen temizlenmesi',
            badge: '30 AĞUSTOS',
          },
        ],
      },
      {
        id: 'cl-mudanya-lozan',
        title: 'Mudanya (1922) & Lozan (1923)',
        subtitle: 'Askerî Zaferden Diplomatik Bağımsızlığa',
        tone: 'emerald',
        leaves: [
          {
            symbol: '🕊️',
            label: 'Mudanya Ateşkesi (11 Ekim 1922)',
            detail: 'İsmet İnönü imzaladı: Doğu Trakya, İstanbul ve Boğazlar SAVAŞSIZ kurtarıldı; İstanbul’un TBMM’ye devriyle Osmanlı Devleti HUKUKEN sona erdi',
            badge: 'SAVAŞSIZ KAZANIM',
          },
          {
            symbol: '📜',
            label: 'Lozan Barış Antlaşması (24 Temmuz 1923)',
            detail: 'Kapitülasyonlar ve Düyun-ı Umumiye kesin kaldırıldı; azınlıklar Türk vatandaşı sayıldı; savaş tazminatı olarak Karaağaç alındı. Çözülemeyen tek konu: Irak/Musul (ikili görüşmeye bırakıldı); Boğazlar komisyona (başkanı Türk) bırakıldı',
            badge: 'TAPU SENEDİ',
          },
        ],
      },
    ],
    examTrap: 'Tekalif-i Milliye Emirleri TBMM tarafından değil, Başkomutanlık yetkisine dayanarak doğrudan MUSTAFA KEMAL tarafından çıkarılmıştır! Doğu sınırı Gümrü ile çizildi, Moskova ile şekillendi, KARS ANTLAŞMASI (1921) ile kesinleşti.',
  },
  {
    id: 'map-ink-ilkeler',
    lessonId: 'konu-ink-03',
    subjectId: 'inkilap-tarihi',
    tabLabel: '6 İlke Kavram Haritası',
    rootTitle: 'ATATÜRK İLKELERİ (6 İLKE)',
    rootSubtitle: 'Anahtar Kelime → İnkılap Eşleştirme Haritası',
    visualImage: '/images/history/cumhuriyet-inkilap.jpg',
    mnemonic: 'C-M-H-D-L-İ (Cumhuriyetçilik • Milliyetçilik • Halkçılık • Devletçilik • Laiklik • İnkılapçılık)',
    branches: [
      {
        id: 'ilke-cum',
        title: 'Cumhuriyetçilik & Milliyetçilik',
        tone: 'navy',
        leaves: [
          { symbol: '🏛️', label: 'Cumhuriyetçilik', detail: 'Ulusal egemenlik, TBMM, seçim, çok partili hayat, saltanatın kaldırılması', badge: 'EGEMENLİK' },
          { symbol: '⭐', label: 'Milliyetçilik', detail: 'Ulusal bağımsızlık, TTK, TDK, Kabotaj Kanunu, Misak-ı Millî', badge: 'BAĞIMSIZLIK' },
        ],
      },
      {
        id: 'ilke-halk',
        title: 'Halkçılık & Devletçilik',
        tone: 'gold',
        leaves: [
          { symbol: '⚖️', label: 'Halkçılık', detail: 'Eşitlik, imtiyazsız toplum, Soyadı Kanunu, Aşar vergisinin kaldırılması', badge: 'EŞİTLİK' },
          { symbol: '🌾', label: 'Devletçilik', detail: 'Karma ekonomi, Sümerbank, Etibank, 1. Beş Yıllık Sanayi Planı', badge: 'KARMA EKONOMİ' },
        ],
      },
      {
        id: 'ilke-laik',
        title: 'Laiklik & İnkılapçılık',
        tone: 'emerald',
        leaves: [
          { symbol: '🕊️', label: 'Laiklik', detail: 'Din-devlet ayrımı, akıl/bilim, Halifeliğin kaldırılması, Medeni Kanun', badge: 'AKIL & BİLİM' },
          { symbol: '🔥', label: 'İnkılapçılık', detail: 'Çağdaşlaşma, dinamizm, Harf İnkılabı, ölçü/takvim/saat değişiklikleri', badge: 'ÇAĞDAŞLAŞMA' },
        ],
      },
    ],
    examTrap: 'Aşar vergisinin kaldırılması ve Soyadı Kanunu doğrudan HALKÇILIK; Kabotaj Kanunu ise MİLLİYETÇİLİK ilkesiyle ilgilidir.',
  },
  {
    id: 'map-ink-inkilaplar',
    lessonId: 'konu-ink-04',
    subjectId: 'inkilap-tarihi',
    tabLabel: 'Cumhuriyet İnkılapları Matrisi',
    rootTitle: 'CUMHURİYET İNKILAPLARI MATRİSİ',
    rootSubtitle: 'Siyasi • Hukuk • Eğitim-Kültür • Toplumsal & Ekonomi İnkılapları',
    visualImage: '/images/history/cumhuriyet-inkilap.jpg',
    mnemonic: '3 Mart 1924 (4 Büyük Kanun): Halifelik Kaldırıldı • Tevhid-i Tedrisat • Şeriye-Evkaf → Diyanet/Vakıflar • Erkan-ı Harbiye → Genelkurmay',
    branches: [
      {
        id: 'ink-siyasi',
        title: 'Siyasi Alandaki İnkılaplar',
        subtitle: 'Ulusal Egemenlik & Laik Devlet İnşası',
        tone: 'navy',
        leaves: [
          {
            symbol: '👑',
            label: 'Saltanatın Kaldırılması (1 Kasım 1922)',
            detail: 'Lozan öncesi ikiliği önlemek için: Osmanlı resmen sona erdi, ulusal egemenlik güçlendi, laikliğe geçişin İLK aşaması (I. TBMM’nin tek inkılabı)',
            badge: '1922',
          },
          {
            symbol: '🏛️',
            label: 'Cumhuriyetin İlanı (29 Ekim 1923)',
            detail: 'Devletin adı, rejimi ve devlet başkanı sorunu çözüldü; Meclis Hükûmeti’nden KABİNE SİSTEMİ’ne geçildi (İlk CB: M. Kemal, Başbakan: İ. İnönü, TBMM Bşk.: F. Okyar)',
            badge: '1923',
          },
          {
            symbol: '🕊️',
            label: 'Halifeliğin Kaldırılması (3 Mart 1924)',
            detail: 'Laiklik yolunda en büyük adım; aynı gün Şeriye ve Evkaf Vekâleti (→ Diyanet), Erkan-ı Harbiye (→ Genelkurmay, ordu siyasetten ayrıldı) ve Tevhid-i Tedrisat yasalaştı',
            badge: '3 MART 1924',
          },
        ],
      },
      {
        id: 'ink-hukuk',
        title: 'Hukuk Alanındaki İnkılaplar',
        subtitle: 'Laik ve Modern Hukuk Birliği',
        tone: 'gold',
        leaves: [
          {
            symbol: '📜',
            label: '1924 Anayasası & Laikleşme',
            detail: '1928’de “Devletin dini İslam’dır” hükmü çıkarıldı; 1930 Belediye, 1933 Muhtarlık, 1934 Milletvekili (BMV / 0-3-4) seçme-seçilme hakkı kadınlara verildi; 1937’de 6 ilke Anayasa’ya girdi',
            badge: '0-3-4 BMV',
          },
          {
            symbol: '⚖️',
            label: 'Türk Medeni Kanunu (17 Şubat 1926)',
            detail: 'İsviçre’den alındı (Mecelle kalktı): Tek eşlilik, resmî nikâh, boşanma, miras ve şahitlikte kadın-erkek eşitliği; Patrikhanenin yargı yetkisi bitti. DİKKAT: Siyasi haklar Medeni Kanun’da YOKTUR!',
            badge: '1926',
          },
        ],
      },
      {
        id: 'ink-egitim',
        title: 'Eğitim & Kültür İnkılapları',
        subtitle: 'Millî, Laik ve Çağdaş Eğitim',
        tone: 'indigo',
        leaves: [
          {
            symbol: '🎓',
            label: 'Tevhid-i Tedrisat (3 Mart 1924)',
            detail: 'Tüm okullar (yabancı/azınlık dâhil) MEB’e bağlandı, medreseler kapatıldı — eğitimde birlik, laiklik ve millîleşme sağlandı (1926 Maarif Teşkilatı Kanunu ile pekiştirildi)',
            badge: '1924',
          },
          {
            symbol: '🖋️',
            label: 'Harf İnkılabı (1 Kasım 1928) & Millet Mektepleri',
            detail: 'Yeni Türk alfabesi kabul edildi; 16–45 yaş arası halka okuma-yazma öğretmek için Millet Mektepleri açıldı (24 Kasım 1928: Başöğretmenlik)',
            badge: '1928',
          },
          {
            symbol: '⭐',
            label: 'TTK (1931), TDK (1932) & Üniversite (1933)',
            detail: 'Türk Tarih Kurumu (1931) ve Türk Dil Kurumu (1932) millî kültürü güçlendirdi; 1933’te Albert Malche raporuyla Darülfünun kapatılıp İstanbul Üniversitesi açıldı',
            badge: '1931–1933',
          },
        ],
      },
      {
        id: 'ink-toplum-eko',
        title: 'Toplumsal & Ekonomik İnkılaplar',
        subtitle: 'Çağdaş Toplum & Millî Ekonomi',
        tone: 'emerald',
        leaves: [
          {
            symbol: '⚖️',
            label: 'Şapka, Tekke-Zaviye & Soyadı Kanunu',
            detail: '1925 Şapka Kanunu & Tekke-Zaviye-Türbelerin kapatılması; 1925–1931 Miladi takvim, uluslararası saat/rakam/ölçüler; 1934 Soyadı Kanunu (ayrıcalık unvanları kaldırıldı — Halkçılık)',
            badge: 'TOPLUMSAL',
          },
          {
            symbol: '🌾',
            label: 'İzmir İktisat (1923) & Aşar (1925)',
            detail: 'İzmir İktisat Kongresi’nde Misak-ı İktisadi kararları alındı; 1925’te köylünün sırtındaki ağır Aşar vergisi kaldırıldı (Halkçılık)',
            badge: 'AŞAR 1925',
          },
          {
            symbol: '⚓',
            label: 'Kabotaj (1926), Teşvik-i Sanayi & 1. BYSP',
            detail: '1 Temmuz 1926 Kabotaj Kanunu (Türk karasularında işletme hakkı Türklere — Milliyetçilik); 1927 Teşvik-i Sanayi başarısız olunca 1933’te Devletçilikle I. Beş Yıllık Sanayi Planı (Sümerbank, Etibank) uygulandı',
            badge: 'KABOTAJ 1926',
          },
        ],
      },
    ],
    examTrap: 'Türk Medeni Kanunu (1926) kadınlara toplumsal ve ekonomik eşitlik verdi ancak SİYASİ HAK (seçme-seçilme) VERMEDİ! Siyasi haklar 1930–1933–1934 yıllarında ayrı yasalarla tanındı.',
  },
  {
    id: 'map-ink-dis-politika',
    lessonId: 'konu-ink-05',
    subjectId: 'inkilap-tarihi',
    tabLabel: 'Atatürk Dönemi Dış Politika',
    rootTitle: 'ATATÜRK DÖNEMİ TÜRK DIŞ POLİTİKASI (1923–1938)',
    rootSubtitle: '1923–1930 Lozan’dan Kalan Sorunlar • 1930–1938 Bölgesel & Küresel Barış Hamleleri',
    visualImage: '/images/history/cumhuriyet-inkilap.jpg',
    mnemonic: 'Balkan Antantı (1934) = TaYGa (Türkiye, Yunanistan, Yugoslavya, Romanya) | Sadabat Paktı (1937) = İİAT (İran, Irak, Afganistan, Türkiye)',
    branches: [
      {
        id: 'dp-lozan-kalan',
        title: '1923–1930: Lozan’dan Kalan Sorunlar',
        subtitle: 'Musul • Mübadele • Yabancı Okullar • Dış Borçlar',
        tone: 'rose',
        leaves: [
          {
            symbol: '🗺️',
            label: 'Musul Sorunu & 1926 Ankara Antlaşması',
            detail: 'Haliç Konferansı sonuçsuz kaldı; Şeyh Sait İsyanı nedeniyle askerî harekât yapılamadı; 5 Haziran 1926 Ankara Antlaşması ile Musul İngiliz mandasındaki Irak’a bırakıldı (Misak-ı Millî’den 3. taviz, 25 yıl %10 petrol payı)',
            badge: '1926 ANKARA',
          },
          {
            symbol: '🕊️',
            label: 'Nüfus Mübadelesi (Etabli — 1930)',
            detail: 'Yunanistan ile yerleşik (Etabli) tartışması 10 Haziran 1930 Ahali Antlaşması ile çözüldü: İstanbul Rumları ile Batı Trakya Türkleri yerleşme tarihine bakılmaksızın etabli sayıldı → Türk-Yunan dostluğu başladı',
            badge: '1930 ETABLİ',
          },
          {
            symbol: '🎓',
            label: 'Yabancı Okullar & Dış Borçlar',
            detail: 'Yabancı Okullar (Fransa ile): Türkiye “iç meselemiz” diyerek uluslararası görüşmeyi reddetti, MEB’e bağladı. Osmanlı Borçları (1928–1933): 1929 Dünya Ekonomik Bunalımı sonrası yeniden yapılandırılıp Türk Lirası/Frank ile ödendi',
            badge: 'İÇ MESELE',
          },
        ],
      },
      {
        id: 'dp-baris-1',
        title: '1930–1936: Milletler Cemiyeti & Balkan Antantı',
        subtitle: 'II. Dünya Savaşı Tehlikesine Karşı Batı Sınırı Güvencesi',
        tone: 'navy',
        leaves: [
          {
            symbol: '🕊️',
            label: 'Milletler Cemiyeti’ne Üyelik (18 Temmuz 1932)',
            detail: 'İspanya’nın önerisi, Yunanistan’ın desteğiyle DAVET üzerine üye olundu — Türkiye’nin “Yurtta sulh, cihanda sulh” barışçı politikasının uluslararası tescili',
            badge: '1932 DAVET',
          },
          {
            symbol: '🛡️',
            label: 'Balkan Antantı (9 Şubat 1934)',
            detail: 'Almanya ve İtalya’nın yayılmacı politikalarına karşı BATI SINIRINI güvenceye almak için: Türkiye, Yunanistan, Yugoslavya, Romanya (Bulgaristan revizyonist olduğu için, Arnavutluk İtalya etkisinde olduğu için katılmadı)',
            badge: 'TaYGa • 1934',
          },
        ],
      },
      {
        id: 'dp-montro-sadabat',
        title: 'Montrö (1936) & Sadabat Paktı (1937)',
        subtitle: 'Boğazlarda Tam Egemenlik & Doğu Sınırı Güvencesi',
        tone: 'emerald',
        leaves: [
          {
            symbol: '⚓',
            label: 'Montrö Boğazlar Sözleşmesi (20 Temmuz 1936)',
            detail: 'Lozan’daki Uluslararası Boğazlar Komisyonu kaldırıldı; Boğazların yönetimi ve askerî savunması TAMAMEN Türkiye’ye geçti (Misak-ı Millî’ye uygun büyük diplomatik zafer)',
            badge: 'TAM EGEMENLİK',
          },
          {
            symbol: '🧭',
            label: 'Sadabat Paktı (8 Temmuz 1937)',
            detail: 'İtalya’nın Habeşistan’ı işgali sonrası DOĞU SINIRINI güvenceye almak için Tahran’da imzalandı: Türkiye, İran, Irak, Afganistan (Suriye Hatay sorunu nedeniyle katılmadı)',
            badge: 'İİAT • 1937',
          },
        ],
      },
      {
        id: 'dp-hatay',
        title: 'Hatay’ın Anavatana Katılması (1938–1939)',
        subtitle: '“Kırk Asırlık Türk Yurdu Düşman Elinde Esir Kalamaz”',
        tone: 'gold',
        leaves: [
          {
            symbol: '⭐',
            label: 'Hatay Devleti (2 Eylül 1938)',
            detail: 'Fransa’nın Suriye’den çekilmesi üzerine Sandler Raporu sonrası bağımsız Hatay Cumhuriyeti kuruldu (Cumhurbaşkanı: Tayfur Sökmen, Başbakan: Abdurrahman Melek)',
            badge: '1938 DEVLET',
          },
          {
            symbol: '🔥',
            label: 'Anavatana Katılış (30 Haziran 1939)',
            detail: 'Hatay Meclisi kararıyla Türkiye’ye katıldı (Atatürk’ün vefatından sonra, İsmet İnönü döneminde); Türkiye’nin bugünkü güney sınırı kesinleşti',
            badge: '1939 KATILIŞ',
          },
        ],
      },
    ],
    examTrap: 'Balkan Antantı’na Bulgaristan ve Arnavutluk, Sadabat Paktı’na ise Hatay meselesi nedeniyle SURİYE katılmamıştır! Hatay Devleti Atatürk sağken (1938) kurulmuş, Anavatana katılması ise Atatürk’ün vefatından sonra (1939) gerçekleşmiştir.',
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
