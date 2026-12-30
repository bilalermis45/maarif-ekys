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
