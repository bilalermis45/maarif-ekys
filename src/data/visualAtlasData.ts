export type EraTone = 'gold' | 'emerald' | 'navy' | 'indigo' | 'rose' | 'teal';

export interface HistoryTimelineEvent {
  id: string;
  year: string;
  title: string;
  symbol: string;
  summary: string;
  keyFact: string;
  examTrap?: string;
}

export interface HistoryEra {
  id: string;
  title: string;
  shortTitle: string;
  period: string;
  tone: EraTone;
  image: string;
  subtitle: string;
  events: HistoryTimelineEvent[];
}

export interface CauseEffectStep {
  label: string;
  year?: string;
  note: string;
}

export interface HistoryCauseEffectBridge {
  id: string;
  title: string;
  fromEra: string;
  toEra: string;
  steps: CauseEffectStep[];
  examInsight: string;
}

export interface HistoryTrapPair {
  id: string;
  topic: string;
  confusedTitle: string;
  confusedDetail: string;
  correctTitle: string;
  correctDetail: string;
  tip: string;
}

export type AtlasLayerId =
  | 'daglar'
  | 'ovalar-platolar'
  | 'sular-goller'
  | 'maden-enerji'
  | 'kalkinma-projeleri'
  | 'iklim-ruzgar';

export interface TurkeyAtlasLayer {
  id: AtlasLayerId;
  label: string;
  shortLabel: string;
  accentHex: string;
  description: string;
}

export interface TurkeyAtlasPin {
  id: string;
  layer: AtlasLayerId;
  x: number;
  y: number;
  title: string;
  shortLabel: string;
  badge: string;
  summary: string;
  mnemonic?: string;
  examTrap?: string;
}

export interface WindArrowSpec {
  id: string;
  name: string;
  type: 'cold' | 'warm';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  labelX: number;
  labelY: number;
  effect: string;
}

export const HISTORY_ERAS: HistoryEra[] = [
  {
    id: 'islamiyet-oncesi',
    title: 'İslamiyet Öncesi Türk Tarihi',
    shortTitle: 'İslamiyet Öncesi',
    period: 'MÖ 220 – 10. yy',
    tone: 'gold',
    image: '/images/history/turk-tarihi.jpg',
    subtitle: 'Bozkır devlet geleneği, Kut inancı, Onlu Sistem ve yerleşik hayata geçiş',
    events: [
      {
        id: 'io-1',
        year: 'MÖ 220',
        title: 'Asya Hun Devleti & Mete Han',
        symbol: '🏹',
        summary:
          'Tarihte bilinen ilk teşkilatlı Türk devleti kuruldu; Mete Han döneminde tüm Türk boyları ilk kez tek bayrak altında toplandı.',
        keyFact: 'Onlu Sistem (tümen-binbaşı-yüzbaşı-onbaşı) ve İkili Teşkilat ilk kez burada uygulandı.',
        examTrap: 'Çin ile ilk ticari antlaşma (Kuzey Şansi) Teoman değil, Mete Han dönemindedir.',
      },
      {
        id: 'io-2',
        year: '375',
        title: 'Kavimler Göçü ve Avrupa Hunları',
        symbol: '🐎',
        summary:
          'Balamir önderliğindeki Hunların batıya ilerlemesiyle Roma İmparatorluğu ikiye ayrıldı, İlk Çağ kapandı ve Orta Çağ başladı.',
        keyFact: 'Attila döneminde Doğu Roma ile Margos ve Anatolios antlaşmaları imzalandı; Batı Roma vergiye bağlandı.',
      },
      {
        id: 'io-3',
        year: '552',
        title: 'I. Kök Türk Devleti',
        symbol: '🐺',
        summary:
          'Bumin Kağan önderliğinde Avar hâkimiyetine son verilerek kuruldu. Tarihte "Türk" adını devlet adı olarak kullanan ilk devlettir.',
        keyFact: 'İpek Yolu için önce Sasanilerle (Akhunlara karşı), sonra Bizans ile (Sasanilere karşı) ittifak kuruldu.',
        examTrap: 'Orhun Yazıtları I. Kök Türk değil, II. Kök Türk (Kutluk) Devleti dönemine aittir.',
      },
      {
        id: 'io-4',
        year: '720–735',
        title: 'II. Kök Türk & Orhun Yazıtları',
        symbol: '🗿',
        summary:
          'Kutluk (İlteriş) Kağan tarafından kurulan devlette Tonyukuk, Kül Tigin ve Bilge Kağan adına Türk tarihinin ilk yazılı belgeleri dikildi.',
        keyFact: 'Yollug Tigin tarafından yazılan anıtlar sosyal devlet anlayışını ve siyasetname geleneğini yansıtır.',
      },
      {
        id: 'io-5',
        year: '744',
        title: 'Uygur Devleti & Yerleşik Hayat',
        symbol: '🏛️',
        summary:
          'Bögü Kağan döneminde Maniheizm benimsendi; tarım, mimari, matbaa, fresk, minyatür ve kâğıt üretimi gelişti.',
        keyFact: 'Karabalgasun ve Sine-Uşi yazıtları Uygurlara aittir; örgün eğitim ve kütüphanecilik başladı.',
        examTrap: 'Maniheizm savaşçılık özelliğini zayıflattı ancak kültür-sanat ve şehirleşmeyi zirveye taşıdı.',
      },
    ],
  },
  {
    id: 'turk-islam',
    title: 'Türk-İslam ve Türkiye Tarihi',
    shortTitle: 'Türk-İslam',
    period: '751 – 1308',
    tone: 'emerald',
    image: '/images/history/turk-tarihi.jpg',
    subtitle: 'İslamiyet ile sentez, Anadolu’nun fethi, vakıf-medrese ve Ahilik düzeni',
    events: [
      {
        id: 'ti-1',
        year: '751',
        title: 'Talas (Atlık) Savaşı',
        symbol: '📜',
        summary:
          'Abbasiler ile Çin arasındaki savaşta Karluk Türkleri Abbasileri destekledi; Türk-İslam tarihi resmen başladı.',
        keyFact: 'Kâğıt, matbaa ve barut Çin dışına (Semerkant’a) taşındı; Karluklar İslamiyet’i benimseyen ilk Türk boyu oldu.',
      },
      {
        id: 'ti-2',
        year: '840',
        title: 'Karahanlılar & İlk Türk-İslam Eserleri',
        symbol: '📖',
        summary:
          'Orta Asya’da kurulan ilk Müslüman Türk devletidir; resmî dil Türkçe kalmış, Ribat adı verilen kervansaraylar yapılmıştır.',
        keyFact: 'Kutadgu Bilig, Divanü Lûgati’t-Türk, Atabetü’l-Hakayık ve Divan-ı Hikmet bu dönemde yazıldı.',
        examTrap: 'İslamiyet’i kabul eden ilk Türk devleti Karahanlılar değil, İtil (Volga) Bulgarlarıdır; Karahanlılar Orta Asya’da ilktir.',
      },
      {
        id: 'ti-3',
        year: '1040',
        title: 'Dandanakan Savaşı & Büyük Selçuklu',
        symbol: '🦅',
        summary:
          'Tuğrul ve Çağrı Beyler Gaznelileri yenerek Büyük Selçuklu Devleti’ni resmen kurdu; İkta ve Nizamiye Medreseleri gelişti.',
        keyFact: 'Tuğrul Bey Bağdat Seferi sonrası Halife’den "Doğu’nun ve Batı’nın Sultanı" unvanını aldı (din-devlet ayrışması).',
      },
      {
        id: 'ti-4',
        year: '1071',
        title: 'Malazgirt Meydan Muharebesi',
        symbol: '⚔️',
        summary:
          'Sultan Alparslan, Bizans İmparatoru Romen Diyojen’i yenerek Anadolu’nun kapılarını Türklere açtı.',
        keyFact: 'Anadolu’da İlk Türk Beylikleri (DSMAÇ: Danişmentliler, Saltuklular, Mengücekliler, Artuklular, Çaka Beyliği) kuruldu.',
        examTrap: 'Malazgirt Anadolu’nun kapısını açtı; Anadolu’nun kesin Türk yurdu olması 1176 Miryokefalon iledir.',
      },
      {
        id: 'ti-5',
        year: '1176',
        title: 'Miryokefalon (Kumdanlı) Savaşı',
        symbol: '🛡️',
        summary:
          'II. Kılıç Arslan döneminde Bizans’ın Türkleri Anadolu’dan atma ümidi kesin olarak sona erdi.',
        keyFact: 'Anadolu’ya Batı kaynaklarında "Türkiye" denilmeye başlandı; Türkiye Selçuklularında ticareti sigortalama ve kervansaray ağı büyüdü.',
      },
      {
        id: 'ti-6',
        year: '1243',
        title: 'Kösedağ Savaşı & II. Beylikler',
        symbol: '🏰',
        summary:
          'Türkiye Selçuklu Devleti İlhanlı (Moğol) ordusuna yenilerek dağılma sürecine girdi; Anadolu Türk siyasi birliği bozuldu.',
        keyFact: 'Uç bölgelerde Osmanlı, Karamanoğulları, Germiyanoğulları gibi II. Beylikler dönemi başladı.',
      },
    ],
  },
  {
    id: 'osmanli-kultur',
    title: 'Osmanlı Kuruluş, Yükselme ve Medeniyet',
    shortTitle: 'Osmanlı Klasik',
    period: '1299 – 17. yy',
    tone: 'navy',
    image: '/images/history/osmanli-medeniyet.jpg',
    subtitle: 'Merkezî otorite, Divan-ı Hümayun, Tımar sistemi, Enderun ve Millet Sistemi',
    events: [
      {
        id: 'ok-1',
        year: '1326–1363',
        title: 'Orhan Bey & Kurumsallaşma',
        symbol: '⚖️',
        summary:
          'Bursa fethedilip başkent yapıldı; ilk düzenli ordu (Yaya ve Müsellem), ilk medrese (İznik) ve Divan teşkilatı kuruldu.',
        keyFact: 'Çimpe Kalesi alınarak Rumeli’ye geçildi; Karesioğulları alınarak Anadolu siyasi birliğine ilk adım ve ilk donanma kazanıldı.',
      },
      {
        id: 'ok-2',
        year: '1362–1389',
        title: 'I. Murat: Tımar, Kapıkulu & Veraset',
        symbol: '👑',
        summary:
          'Devşirme/Pençik kökenli Kapıkulu Ocağı (Yeniçeri) ve Tımar sistemi kurumsallaştı; Edirne başkent oldu.',
        keyFact: '"Ülke padişah ve oğullarınındır" ilkesiyle merkezî otorite güçlendirildi; Kazaskerlik ve Defterdarlık ihdas edildi.',
      },
      {
        id: 'ok-3',
        year: '1453',
        title: 'İstanbul’un Fethi & Kanunname-i Âl-i Osman',
        symbol: '🕌',
        summary:
          'Fatih Sultan Mehmet Bizans’a son verdi; Orta Çağ kapandı, Yeni Çağ başladı. Sahn-ı Seman Medresesi ve Topkapı Sarayı kuruldu.',
        keyFact: 'Fatih Kanunnamesi ile kardeş katli yasalaştı, cülus bahşişi ve müsadere sistemi yerleşti; Divan başkanlığı sadrazama geçti.',
        examTrap: 'Divan’a sadrazamın başkanlık etmesi padişahın otoritesini azaltmadı; Divan danışma organı niteliğini korudu.',
      },
      {
        id: 'ok-4',
        year: '1517',
        title: 'Mısır Seferi & Halifelik',
        symbol: '🌙',
        summary:
          'Yavuz Sultan Selim Ridaniye zaferiyle Memlûk Devleti’ne son verdi; Kutsal Emanetler İstanbul’a getirildi.',
        keyFact: 'Halifelik Osmanlı’ya geçti (teokratik yapı güçlendi) ve Baharat Yolu Osmanlı denetimine girdi.',
      },
      {
        id: 'ok-5',
        year: '1520–1566',
        title: 'Kanuni Dönemi & Klasik Zirve',
        symbol: '🧭',
        summary:
          'Mohaç (1526) ile Orta Avrupa, Preveze (1538) ile Akdeniz Türk gölü hâline geldi; Süleymaniye Külliyesi ve Mimar Sinan eserleri yükseldi.',
        keyFact: 'Fransa’ya verilen 1535 kapitülasyonları (iki hükümdarın ömrüyle sınırlı) Avrupa Hristiyan birliğini bölmeyi amaçladı.',
      },
      {
        id: 'ok-6',
        year: '1603–1617',
        title: 'I. Ahmet & Ekber ve Erşed Sistemi',
        symbol: '📜',
        summary:
          'Veraset sisteminde kesin kural getirilerek hanedanın en büyük ve olgun üyesinin tahta çıkması benimsendi.',
        keyFact: 'Sancağa çıkma kaldırılıp Kafes usulüne geçildi; taht kavgaları azaldı ancak şehzadelerin yönetim tecrübesi zayıfladı.',
      },
    ],
  },
  {
    id: 'osmanli-islahat',
    title: 'Osmanlı Islahatları ve Demokratikleşme',
    shortTitle: 'Islahat & Meşrutiyet',
    period: '1718 – 1908',
    tone: 'indigo',
    image: '/images/history/osmanli-medeniyet.jpg',
    subtitle: 'Batı’ya açılış, anayasal dönüşüm, modern eğitim ve hukuk devleti adımları',
    events: [
      {
        id: 'oi-1',
        year: '1718–1730',
        title: 'Lale Devri (III. Ahmet)',
        symbol: '🌷',
        summary:
          'Pasarofça sonrası ilk kez Batı’nın üstünlüğü kabul edildi; İbrahim Müteferrika ilk Türk matbaasını kurdu, geçici elçilikler açıldı.',
        keyFact: 'Çiçek aşısı, tulumbacılar (itfaiye) ve tercüme heyeti kuruldu; Patrona Halil İsyanı ile sona erdi.',
        examTrap: 'Lale Devri’nde ASKERÎ ISLAHAT YOKTUR! İlk Batı tarzı askerî ıslahat I. Mahmut (Hendesehane / Humbaracı Ahmet Paşa) dönemindedir.',
      },
      {
        id: 'oi-2',
        year: '1789–1807',
        title: 'III. Selim & Nizam-ı Cedid',
        symbol: '🎺',
        summary:
          'İlk kez radikal ve planlı ıslahat hareketi başlatıldı; daimî elçilikler (ilk Londra) açıldı, İrad-ı Cedid hazinesi kuruldu.',
        keyFact: 'Meşveret Meclisi’nden layihalar (raporlar) istendi; Kabakçı Mustafa İsyanı ile son buldu.',
      },
      {
        id: 'oi-3',
        year: '1808 / 1826',
        title: 'II. Mahmut: Sened-i İttifak & Vaka-i Hayriye',
        symbol: '🏛️',
        summary:
          '1808’de ayanlarla Sened-i İttifak imzalanarak padişahın yetkisi ilk kez sınırlandı; 1826’da Yeniçeri Ocağı kaldırıldı.',
        keyFact: 'Divan kaldırılıp Nazırlıklar (bakanlıklar) kuruldu; Takvim-i Vekayi çıkarıldı, İstanbul’da ilköğretim zorunlu kılındı.',
      },
      {
        id: 'oi-4',
        year: '1839 / 1856',
        title: 'Tanzimat ve Islahat Fermanları',
        symbol: '⚖️',
        summary:
          'Abdülmecit döneminde ilan edilen Tanzimat Fermanı ile Osmanlı’da ilk kez kanun üstünlüğü ve anayasal süreç başladı.',
        keyFact: '1856 Islahat Fermanı gayrimüslimlere geniş haklar vererek Paris Konferansı’nda dış müdahaleyi önlemeyi hedefledi.',
        examTrap: 'Tanzimat Fermanı bir anayasa değildir; ilk Türk anayasası 1876 Kanun-ı Esasi’dir.',
      },
      {
        id: 'oi-5',
        year: '1876 / 1908',
        title: 'I. ve II. Meşrutiyet (Kanun-ı Esasi)',
        symbol: '🗳️',
        summary:
          'Genç Osmanlılar etkisiyle 1876’da ilk anayasa ve Mebusan Meclisi açıldı; 1908’de İttihat ve Terakki ile II. Meşrutiyet ilan edildi.',
        keyFact: '1909 değişiklikleriyle hükûmet padişaha değil meclise karşı sorumlu oldu; çok partili hayat başladı.',
      },
    ],
  },
  {
    id: 'birinci-dunya',
    title: 'I. Dünya Savaşı ve İşgaller',
    shortTitle: 'I. Dünya Savaşı',
    period: '1914 – 1919',
    tone: 'rose',
    image: '/images/history/birinci-dunya.jpg',
    subtitle: 'Cepheler, Çanakkale destanı, gizli paylaşım antlaşmaları ve Mondros',
    events: [
      {
        id: 'bd-1',
        year: '1914',
        title: 'Kafkas & Kanal (Taarruz Cepheleri)',
        symbol: '❄️',
        summary:
          'Osmanlı’nın açtığı iki taarruz cephesidir ("KK" kodlaması). Kafkas Cephesi’nde Sarıkamış faciası yaşandı; Mustafa Kemal Muş ve Bitlis’i geri aldı.',
        keyFact: 'Kafkas Cephesi, Rusya’daki 1917 Bolşevik İhtilali sonrası 1918 Brest-Litovsk Antlaşması ile toprak kazanarak kapandı (Kars-Ardahan-Batum).',
      },
      {
        id: 'bd-2',
        year: '1915',
        title: 'Çanakkale Zaferi',
        symbol: '⚓',
        summary:
          'İtilaf Devletleri’nin İstanbul’u alıp Rusya’ya yardım ulaştırma planı bozuldu; Mustafa Kemal Anafartalar Kahramanı olarak tanındı.',
        keyFact: 'Savaş 2 yıl uzadı, Bulgaristan İttifak bloğuna katıldı ve Çarlık Rusyası’nda Bolşevik İhtilali’ne zemin hazırlandı.',
      },
      {
        id: 'bd-3',
        year: '1915–1918',
        title: 'Irak, Hicaz-Yemen & Suriye-Filistin',
        symbol: '🏜️',
        summary:
          'Savunma cephelerinde Kut’ül-Amare (Halil Kut Paşa) ve Medine Müdafaası (Fahrettin Paşa) gibi direnişler sergilendi.',
        keyFact: 'Mustafa Kemal, Suriye-Filistin Cephesi’nde Yıldırım Orduları Grup Komutanlığı yaparak Halep’in kuzeyinde savunma hattı kurdu.',
      },
      {
        id: 'bd-4',
        year: '8 Ocak 1918',
        title: 'Wilson İlkeleri',
        symbol: '🕊️',
        summary:
          'ABD Başkanı Wilson’un "yenilenlerden toprak ve tazminat alınmayacak, Türklerin çoğunlukta olduğu yerlerde egemenlik verilecek" maddeleri ateşkese hız verdi.',
        keyFact: 'İtilaf Devletleri bu ilkeleri "manda ve himaye" kavramıyla dolaylı sömürgeciliğe çevirdi.',
      },
      {
        id: 'bd-5',
        year: '30 Ekim 1918',
        title: 'Mondros Ateşkes Antlaşması',
        symbol: '⚠️',
        summary:
          'Rauf Orbay’ın imzaladığı ateşkesle Osmanlı orduları terhis edildi; 7. ve 24. maddeler Anadolu’nun işgaline hukuki kılıf oldu.',
        keyFact: 'İlk işgal edilen Osmanlı toprağı Musul (İngiltere); Anadolu’da ilk direniş Hatay/Dörtyol’da başladı.',
        examTrap: '7. madde (güvenlik bahanesiyle her yerin işgali) tüm Anadolu’yu, 24. madde (Vilayet-i Sitte) Doğu Anadolu’da Ermeni devletini hedefler.',
      },
    ],
  },
  {
    id: 'milli-mucadele-cumhuriyet',
    title: 'Millî Mücadele ve Cumhuriyet İnkılapları',
    shortTitle: 'Millî Mücadele',
    period: '1919 – 1938',
    tone: 'teal',
    image: '/images/history/cumhuriyet-inkilap.jpg',
    subtitle: 'Samsun’dan Lozan’a tam bağımsızlık ve çağdaş Cumhuriyet’in inşası',
    events: [
      {
        id: 'mm-1',
        year: '1919',
        title: 'Samsun, Amasya, Erzurum ve Sivas',
        symbol: '🔥',
        summary:
          '19 Mayıs’ta Samsun’a çıkıldı; Amasya Genelgesi ile amaç-gerekçe-yöntem belirlendi, Erzurum ve Sivas’ta millî sınırlar ve tam bağımsızlık kararları alındı.',
        keyFact: 'Sivas Kongresi’nde tüm yararlı cemiyetler "Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti" altında birleştirildi, manda kesin reddedildi.',
      },
      {
        id: 'mm-2',
        year: '23 Nisan 1920',
        title: 'I. TBMM’nin Açılışı',
        symbol: '🏛️',
        summary:
          'İstanbul’un resmen işgali ve Mebusan Meclisi’nin kapatılması üzerine Ankara’da olağanüstü yetkili Kurucu Meclis açıldı.',
        keyFact: 'Güçler birliği ve Meclis Hükûmeti sistemi benimsendi; 1921 Teşkilat-ı Esasiye ile egemenlik kayıtsız şartsız millete verildi.',
        examTrap: 'I. TBMM’nin yaptığı tek inkılap 1 Kasım 1922’de Saltanatın kaldırılmasıdır; diğer tüm inkılapları II. TBMM yapmıştır.',
      },
      {
        id: 'mm-3',
        year: '1921',
        title: 'İnönü Savaşları & Sakarya Zaferi',
        symbol: '🎖️',
        summary:
          'Düzenli ordunun ilk zaferi I. İnönü’yü (MİLATT sonuçları) II. İnönü ve 22 gün süren Sakarya Meydan Muharebesi izledi.',
        keyFact: 'Sakarya ile 1683 II. Viyana’dan beri süren geri çekiliş bitti; Kars ve Ankara Antlaşmaları imzalandı, Mustafa Kemal’e Gazi ve Mareşal unvanı verildi.',
      },
      {
        id: 'mm-4',
        year: '1922–1923',
        title: 'Büyük Taarruz, Mudanya ve Lozan',
        symbol: '🕊️',
        summary:
          '30 Ağustos Başkomutanlık Meydan Muharebesi ile Yunan işgali sona erdi; Mudanya ile Doğu Trakya ve İstanbul savaşsız kurtarıldı.',
        keyFact: '24 Temmuz 1923 Lozan Barış Antlaşması ile kapitülasyonlar kesin kalktı, yeni Türk Devleti’nin bağımsızlığı dünyaca tanındı.',
      },
      {
        id: 'mm-5',
        year: '29 Ekim 1923 / 3 Mart 1924',
        title: 'Cumhuriyetin İlanı & 3 Mart Kanunları',
        symbol: '🇹🇷',
        summary:
          'Cumhuriyet ilan edilerek rejim ve devlet başkanlığı sorunu çözüldü; kabine sistemine geçildi.',
        keyFact: '3 Mart 1924’te Halifelik kaldırıldı, Tevhid-i Tedrisat (eğitim birliği), Şeriye-Evkaf ve Erkân-ı Harbiye vekâletlerinin kaldırılması yasalaştı.',
      },
      {
        id: 'mm-6',
        year: '1926–1937',
        title: 'Hukuk, Eğitim ve Toplumsal İnkılaplar',
        symbol: '✨',
        summary:
          'Medeni Kanun (1926), Harf İnkılabı (1928), TTK (1931), TDK (1932), kadınlara siyasi haklar (1930-33-34) ve 1937’de altı ilkenin anayasaya girişi tamamlandı.',
        keyFact: 'Kadınlara siyasi haklar kronolojisi: 034 BMW (1930 Belediye, 1933 Muhtarlık, 1934 Milletvekilliği).',
      },
    ],
  },
];

export const HISTORY_CAUSE_EFFECT_BRIDGES: HistoryCauseEffectBridge[] = [
  {
    id: 'ce-1',
    title: 'Kut + İkili Teşkilat → Ekber ve Erşed',
    fromEra: 'İslamiyet Öncesi',
    toEra: 'Osmanlı Klasik',
    steps: [
      {
        label: 'Kut & Veraset Belirsizliği',
        year: 'İlk Türkler',
        note: 'Ülke hanedanın ortak malı sayılınca her kağan ölümünde taht kavgaları çıktı.',
      },
      {
        label: 'I. Murat & Fatih Düzenlemesi',
        year: '1362–1478',
        note: 'Önce "padişah ve oğulları", sonra Fatih Kanunnamesi ile kardeş katli yasalaştı.',
      },
      {
        label: 'Ekber ve Erşed Sistemi',
        year: '1603–1617',
        note: 'I. Ahmet verasete ilk kez kesin kural getirerek en büyük ve olgun şehzadeyi varis yaptı.',
      },
    ],
    examInsight:
      'ÖSYM bu zincirde "verasetin kesin kurala bağlandığı ilk nokta" olarak her zaman I. Ahmet / Ekber ve Erşed’i sorar.',
  },
  {
    id: 'ce-2',
    title: 'Selçuklu İkta + Gulam → Osmanlı Tımar + Kapıkulu',
    fromEra: 'Türk-İslam',
    toEra: 'Osmanlı Klasik',
    steps: [
      {
        label: 'Büyük Selçuklu İkta & Gulam',
        year: '11. yy',
        note: 'Nizamülmülk döneminde devlet toprağı gelirine karşılık asker yetiştirme ve devşirme benzeri gulam ordusu yerleşti.',
      },
      {
        label: 'Osmanlı Tımar (Dirlik) Sistemi',
        year: '14. yy',
        note: 'Hazineye yük olmadan Tımarlı Sipahi yetiştirildi; üretimde süreklilik ve taşra güvenliği sağlandı.',
      },
      {
        label: 'Devşirme & Kapıkulu Ocağı',
        year: 'I. Murat',
        note: 'Doğrudan padişaha bağlı merkez ordusu (Yeniçeriler) ve Enderun bürokrasisi kuruldu.',
      },
    ],
    examInsight:
      'Tımar sisteminin bozulmasıyla Celali İsyanları çıktı, tımar yerine nakit vergi için İltizam (peşin satış) yaygınlaştı.',
  },
  {
    id: 'ce-3',
    title: '1826 Vaka-i Hayriye → 1839 Tanzimat Fermanı',
    fromEra: 'Osmanlı Islahat',
    toEra: 'Demokratikleşme',
    steps: [
      {
        label: 'Vaka-i Hayriye',
        year: '1826',
        note: 'II. Mahmut yeniliklerin önündeki en büyük engel olan Yeniçeri Ocağı’nı kaldırdı.',
      },
      {
        label: 'Merkezî Bürokrasi & Nazırlıklar',
        year: '1826–1839',
        note: 'Bakanlıklar, modern okullar ve memur maaşı sistemiyle ıslahatçı bürokrasi doğdu.',
      },
      {
        label: 'Tanzimat (Gülhane) Fermanı',
        year: '1839',
        note: 'Padişahın da kanunlara uyacağı ilan edildi; Osmanlı’da hukuk devleti ve anayasal süreç başladı.',
      },
    ],
    examInsight:
      'Yeniçeri Ocağı kaldırılmadan önceki ıslahatlar (III. Selim dâhil) ayaklanmalarla kesintiye uğrarken 1826 sonrası kurumsal süreklilik sağlandı.',
  },
  {
    id: 'ce-4',
    title: '1915 Çanakkale → Bolşevik İhtilali & Brest-Litovsk',
    fromEra: 'I. Dünya Savaşı',
    toEra: 'Doğu Cephesi',
    steps: [
      {
        label: 'Çanakkale Boğazı Geçilemedi',
        year: '1915',
        note: 'İtilaf Devletleri müttefikleri Çarlık Rusyası’na silah ve erzak yardımı götüremedi.',
      },
      {
        label: 'Bolşevik (Ekim) İhtilali',
        year: '1917',
        note: 'Ekonomik krizdeki Çarlık Rusyası yıkıldı; Sovyet yönetimi savaştan çekilme kararı aldı.',
      },
      {
        label: 'Brest-Litovsk Antlaşması',
        year: '3 Mart 1918',
        note: 'Rusya savaştan çekildi; Osmanlı Kafkas Cephesi’nde yenilmesine rağmen Kars, Ardahan ve Batum’u geri aldı.',
      },
    ],
    examInsight:
      'Çanakkale Zaferi’nin uluslararası en büyük sonucu Rusya’daki rejim değişikliği ve Doğu sınırının rahatlamasıdır.',
  },
  {
    id: 'ce-5',
    title: 'Mondros m.7/24 → Amasya – Erzurum – Sivas',
    fromEra: 'İşgaller',
    toEra: 'Millî Mücadele',
    steps: [
      {
        label: 'Mondros m.7 & m.24 + İzmir İşgali',
        year: '1918–1919',
        note: 'İtilaf işgalleri başlayınca halk önce Redd-i İlhak cemiyetlerini ve Kuvâ-yı Millîye’yi kurdu.',
      },
      {
        label: 'Amasya Genelgesi',
        year: '22 Haziran 1919',
        note: '"Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır" diyerek ihtilal bildirisini yayınladı.',
      },
      {
        label: 'Erzurum & Sivas Kongreleri',
        year: 'Temmuz–Eylül 1919',
        note: 'Millî sınırlar çizildi, tüm cemiyetler birleşti ve Temsil Heyeti bütün yurdu temsil eder hâle geldi.',
      },
    ],
    examInsight:
      'İzmir’in işgali (15 Mayıs 1919) işgallerin kalıcı olduğunu gösterdi ve millî bilinci ateşleyen dönüm noktası oldu.',
  },
  {
    id: 'ce-6',
    title: 'Sakarya & Büyük Taarruz → Mudanya & Lozan',
    fromEra: 'Kurtuluş Cepheleri',
    toEra: 'Cumhuriyet',
    steps: [
      {
        label: 'Sakarya & Büyük Taarruz',
        year: '1921–1922',
        note: 'Önce savunma kırıldı, ardından 30 Ağustos 1922’de düşman Batı Anadolu’dan tamamen atıldı.',
      },
      {
        label: 'Mudanya Ateşkesi',
        year: '11 Ekim 1922',
        note: 'Doğu Trakya, İstanbul ve Boğazlar savaş yapılmadan TBMM’ye devredildi; Osmanlı hukuken sona erdi.',
      },
      {
        label: 'Lozan Barış Antlaşması',
        year: '24 Temmuz 1923',
        note: 'Sevr tarihe gömüldü; kapitülasyonlar kaldırılarak yeni Türkiye’nin tam bağımsızlığı tescillendi.',
      },
    ],
    examInsight:
      'Lozan’a İstanbul Hükûmeti’nin de davet edilmesi üzerine 1 Kasım 1922’de Saltanat kaldırılarak çift başlılık önlendi.',
  },
];

export const HISTORY_TRAP_PAIRS: HistoryTrapPair[] = [
  {
    id: 'tp-1',
    topic: 'İslamiyet Öncesi Kültür',
    confusedTitle: 'Yuğ = Mezar, Kurgan = Cenaze Töreni',
    confusedDetail: 'İki kavram sınav heyecanıyla sıkça birbirinin yerine işaretlenir.',
    correctTitle: 'Yuğ = Cenaze Töreni, Kurgan = Mezar',
    correctDetail: 'Kurgan oda biçimli mezardır; başına dikilen heykellere Balbal, törene Yuğ denir.',
    tip: 'Kurgan içinde "G"ömü var; Yuğ ise yas/ağıt (Sagu) okunan törendir.',
  },
  {
    id: 'tp-2',
    topic: 'Anadolu’nun Türkleşmesi',
    confusedTitle: 'Malazgirt ile Anadolu kesin Türk yurdu oldu',
    confusedDetail: '1071 zaferi sıkça 1176’nın sonucuyla karıştırılır.',
    correctTitle: '1071 Kapıyı Açtı, 1176 Miryokefalon Kesinleştirdi',
    correctDetail: 'Malazgirt (Büyük Selçuklu) yurt açan, Miryokefalon (Türkiye Selçuklu) yurt tutan savaştır.',
    tip: 'Pasinler (1048) keşif → Malazgirt (1071) kapı açıldı → Miryokefalon (1176) tapu alındı.',
  },
  {
    id: 'tp-3',
    topic: '18. Yüzyıl Islahatları',
    confusedTitle: 'Lale Devri’nde Batı tarzı askerî ıslahat yapıldı',
    confusedDetail: 'İlk Batılılaşma dönemi olduğu için ordunun da yenilendiği sanılır.',
    correctTitle: 'Lale Devri’nde Askerî Islahat YOKTUR',
    correctDetail: 'Lale Devri sadece kültür-sanat, matbaa, elçilik ve sağlık (çiçek aşısı) odaklıdır; ilk askerî ıslahat I. Mahmut’tadır.',
    tip: 'Lale = Barış ve Kültür; Askerî Hendesehane = I. Mahmut.',
  },
  {
    id: 'tp-4',
    topic: 'Osmanlı Demokratikleşme',
    confusedTitle: 'Tanzimat Fermanı padişahın yetkisini ilk kez sınırladı',
    confusedDetail: 'Sened-i İttifak ile Tanzimat’ın hukuki farkı karıştırılır.',
    correctTitle: 'İlk Sınırlama Sened-i İttifak (1808), İlk Kanun Üstünlüğü Tanzimat (1839)',
    correctDetail: 'Sened-i İttifak ayanlarla yapılan bir sözleşmedir; Tanzimat ise hukuk üstünlüğünü ilan eden ilk ferman/anayasal adımdır.',
    tip: '1808 Ayanla sözleşme (Magna Carta benzeri) → 1839 Kanun üstünlüğü → 1876 İlk Anayasa.',
  },
  {
    id: 'tp-5',
    topic: 'Millî Mücadele Hazırlık',
    confusedTitle: 'Amasya Genelgesi’nde İstanbul Temsil Heyeti’ni tanıdı',
    confusedDetail: 'Amasya Genelgesi ile Amasya Görüşmeleri isim benzerliği yüzünden karışır.',
    correctTitle: 'Genelge (Haziran 1919) Amaç-Yöntem; Görüşmeler (Ekim 1919) Hukuken Tanıma',
    correctDetail: 'Amasya Görüşmeleri’nde Salih Paşa’nın Mustafa Kemal ile masaya oturmasıyla İstanbul Hükûmeti Temsil Heyeti’ni hukuken tanıdı.',
    tip: 'Genelge = Bildiri (tek taraflı); Görüşme = Masa (iki taraflı, hukuki tanıma).',
  },
  {
    id: 'tp-6',
    topic: 'Kongreler Dönemi',
    confusedTitle: 'Erzurum Kongresi her bakımdan ulusaldır',
    confusedDetail: 'Ulusal kararlar aldığı için toplanış biçimi de ulusal zannedilir.',
    correctTitle: 'Erzurum: Toplanış Bölgesel / Karar Ulusal — Sivas: Her Bakımdan Ulusal',
    correctDetail: 'Erzurum Doğu illeri delegeleriyle toplandı; Sivas tüm yurttan gelen delegelerle toplandı ve tüm cemiyetleri birleştirdi.',
    tip: 'Erzurum = Bölgesel toplanış + Ulusal karar; Sivas = Tam ulusal + Tek çatı cemiyet.',
  },
  {
    id: 'tp-7',
    topic: 'Batı Cephesi Sonuçları',
    confusedTitle: 'Ankara ve Kars Antlaşmaları I. İnönü’den sonra imzalandı',
    confusedDetail: 'I. İnönü ile Sakarya’nın diplomatik sonuçları çok sık karıştırılır.',
    correctTitle: 'I. İnönü = MİLATT; Sakarya = Kars & Ankara Antlaşmaları',
    correctDetail: 'I. İnönü sonrası Moskova, İstiklal Marşı, Londra, Afganistan, Teşkilat-ı Esasiye geldi; Sakarya sonrası Kars (Doğu sınırı kesin) ve Ankara (Fransa) imzalandı.',
    tip: 'I. İnönü = MİLATT; Sakarya = KAF (Kars, Ankara, Fransız çekilmesi).',
  },
  {
    id: 'tp-8',
    topic: 'Siyasi İnkılaplar',
    confusedTitle: 'Saltanat ve Halifelik aynı gün kaldırıldı',
    confusedDetail: 'İkisinin de Cumhuriyet öncesi veya aynı meclisce kaldırıldığı düşünülür.',
    correctTitle: 'Saltanat 1 Kasım 1922 (I. TBMM), Halifelik 3 Mart 1924 (II. TBMM)',
    correctDetail: 'Saltanat Lozan öncesi çift başlılığı bitirmek için, Halifelik ise Cumhuriyet sonrası laiklik ve inkılapların önünü açmak için kaldırıldı.',
    tip: 'Aralarında 16 ay ve Cumhuriyet’in ilanı var! Halifelik, Tevhid-i Tedrisat ile aynı gün kalktı.',
  },
];

export const TURKEY_ATLAS_LAYERS: TurkeyAtlasLayer[] = [
  {
    id: 'daglar',
    label: 'Dağlar (Kırık • Kıvrım • Volkan)',
    shortLabel: 'Dağlar',
    accentHex: '#9E7B2F',
    description: 'Kuzey Anadolu ve Toros kıvrımları, Ege kırık (horst) dağları ve İç/Doğu Anadolu volkan konileri.',
  },
  {
    id: 'ovalar-platolar',
    label: 'Ovalar & Platolar',
    shortLabel: 'Ovalar & Platolar',
    accentHex: '#2E7D5B',
    description: 'Kıyı delta ovaları, iç karstik/tektonik ovalar ve Türkiye’nin başlıca aşınım, karstik, lav ve tabaka platoları.',
  },
  {
    id: 'sular-goller',
    label: 'Akarsular & Göller',
    shortLabel: 'Sular & Göller',
    accentHex: '#1E5B88',
    description: 'Türkiye’nin en uzun akarsuları, sınır aşan nehirler ve tektonik, karstik, volkanik set gölleri.',
  },
  {
    id: 'maden-enerji',
    label: 'Madenler & Enerji',
    shortLabel: 'Maden & Enerji',
    accentHex: '#B45309',
    description: 'Bor, demir, bakır, krom, taş kömürü ve jeotermal/nükleer/hidroelektrik enerji odakları.',
  },
  {
    id: 'kalkinma-projeleri',
    label: 'Kalkınma Projeleri',
    shortLabel: 'Kalkınma',
    accentHex: '#4F46E5',
    description: 'GAP, KOP, DOKAP, DAP, ZBK ve YHGP bölgesel kalkınma havzaları.',
  },
  {
    id: 'iklim-ruzgar',
    label: 'İklim & KAYIP SAKAL',
    shortLabel: 'İklim & Rüzgâr',
    accentHex: '#BE123C',
    description: 'Türkiye’yi etkileyen yerel rüzgârlar (KAYIP SAKAL), yağış uçları ve iklim bölgeleri.',
  },
];

export const WIND_ARROWS: WindArrowSpec[] = [
  {
    id: 'w-karayel',
    name: 'Karayel',
    type: 'cold',
    x1: 68,
    y1: 58,
    x2: 145,
    y2: 112,
    labelX: 58,
    labelY: 46,
    effect: 'Kuzeybatıdan eser; Marmara ve Batı Karadeniz’de sıcaklığı düşürür, kışın kar getirir.',
  },
  {
    id: 'w-yildiz',
    name: 'Yıldız',
    type: 'cold',
    x1: 455,
    y1: 30,
    x2: 455,
    y2: 92,
    labelX: 455,
    labelY: 22,
    effect: 'Kuzeyden Karadeniz üzerinden gelir; kuzey kıyılarda serin ve yağışlı hava oluşturur.',
  },
  {
    id: 'w-poyraz',
    name: 'Poyraz',
    type: 'cold',
    x1: 882,
    y1: 42,
    x2: 808,
    y2: 102,
    labelX: 885,
    labelY: 32,
    effect: 'Kuzeydoğudan (Sibirya yönünden) eser; kışın kuru ayaz ve soğuk hava taşır.',
  },
  {
    id: 'w-samyeli',
    name: 'Samyeli (Keşişleme)',
    type: 'warm',
    x1: 838,
    y1: 405,
    x2: 758,
    y2: 342,
    labelX: 842,
    labelY: 422,
    effect: 'Güneydoğu çöllerinden gelir; Güneydoğu Anadolu’da buharlaşmayı ve kuraklığı şiddetlendirir.',
  },
  {
    id: 'w-kible',
    name: 'Kıble',
    type: 'warm',
    x1: 455,
    y1: 416,
    x2: 455,
    y2: 356,
    labelX: 455,
    labelY: 432,
    effect: 'Güneyden Akdeniz üzerinden eser; sıcak ve nemli hava getirir.',
  },
  {
    id: 'w-lodos',
    name: 'Lodos',
    type: 'warm',
    x1: 112,
    y1: 404,
    x2: 185,
    y2: 340,
    labelX: 104,
    labelY: 420,
    effect: 'Güneybatıdan eser; sıcaklığı hızla artırır, ani kar erimelerine ve soba zehirlenmelerine yol açabilir.',
  },
];

export const TURKEY_ATLAS_PINS: TurkeyAtlasPin[] = [
  // ======================== 1. DAĞLAR (6 pins) ========================
  {
    id: 'pin-ege-kirik',
    layer: 'daglar',
    x: 138,
    y: 235,
    title: 'Ege Kırık (Horst) Dağları',
    shortLabel: 'Kaz–Madra–Boz–Aydın',
    badge: 'Kırık (Horst)',
    summary:
      'Kaz, Madra, Yunt, Bozdağlar ve Aydın Dağları kıyıya dik uzanır; aralarında Bakırçay, Gediz, Küçük ve Büyük Menderes grabenleri bulunur.',
    mnemonic: 'KaZMaYuT BoZ AyI Menteşe (Menteşe kıyıya paraleldir!)',
    examTrap: 'Ege’de Menteşe Dağları kıyıya dik değil, paralel uzanır; bu yüzden Muğla çevresi bol yağış alır.',
  },
  {
    id: 'pin-kure-ilgaz',
    layer: 'daglar',
    x: 410,
    y: 96,
    title: 'Küre & Ilgaz Dağları (Batı Karadeniz)',
    shortLabel: 'Küre – Ilgaz',
    badge: 'Kıvrım',
    summary:
      'Kuzey Anadolu kıvrım kuşağının batı bölümünde kıyıya paralel uzanır; denizel etkinin iç kesimlere sokulmasını engeller.',
    mnemonic: 'Küre Dağları = Kastamonu Küre bakır yatakları ile birlikte hatırla.',
  },
  {
    id: 'pin-kackar',
    layer: 'daglar',
    x: 745,
    y: 112,
    title: 'Kaçkar Dağları (Doğu Karadeniz)',
    shortLabel: 'Kaçkar',
    badge: 'Kıvrım • Buzul',
    summary:
      'Doğu Karadeniz’in en yüksek kıvrım sırasıdır (3932 m). Yüksek kesimlerinde güncel buzullar ve buzul gölleri yer alır.',
    examTrap: 'Karadeniz’de falezlerin en yaygın olduğu ve kıta sahanlığının en dar olduğu kesimlerden biridir.',
  },
  {
    id: 'pin-toroslar',
    layer: 'daglar',
    x: 445,
    y: 318,
    title: 'Orta Toroslar (Bolkar & Aladağlar)',
    shortLabel: 'Bolkar – Aladağ',
    badge: 'Kıvrım • Karstik',
    summary:
      'Akdeniz’e paralel uzanan Alp-Himalaya kıvrım sistemidir. Kalkerli (karstik) yapı çok yaygındır; Gülek Geçidi İç Anadolu’yu Çukurova’ya bağlar.',
    mnemonic: 'Akdeniz geçitleri (batıdan doğuya): ÇuBuK – SeRtaVuL – GüLeK – BeLeN (ÇoK SaĞLam).',
  },
  {
    id: 'pin-erciyes-hasan',
    layer: 'daglar',
    x: 472,
    y: 238,
    title: 'İç Anadolu Volkan Hattı (Erciyes – Hasan – Melendiz)',
    shortLabel: 'Erciyes – Hasan',
    badge: 'Volkanik',
    summary:
      'Karadağ, Karacadağ, Hasan, Melendiz ve Erciyes (3917 m) bir fay hattı boyunca sıralanan sönmüş volkan konileridir.',
    mnemonic: 'İç Anadolu volkanları: KaKaHaMeE (Karadağ, Karacadağ, Hasan, Melendiz, Erciyes).',
  },
  {
    id: 'pin-agri-nemrut',
    layer: 'daglar',
    x: 882,
    y: 186,
    title: 'Ağrı, Tendürek, Süphan ve Nemrut',
    shortLabel: 'Ağrı – Nemrut',
    badge: 'Volkanik • Zirve',
    summary:
      'Büyük Ağrı (5137 m) Türkiye’nin en yüksek dağıdır. Nemrut Dağı’nın zirvesinde Türkiye’nin en büyük kaldera gölü yer alır.',
    examTrap: 'Adıyaman’daki Kommagene heykellerinin bulunduğu Nemrut ile Bitlis’teki volkanik Nemrut Kalderası karıştırılmamalıdır.',
  },

  // ======================== 2. OVALAR & PLATOLAR (6 pins) ========================
  {
    id: 'pin-catalca-kocaeli',
    layer: 'ovalar-platolar',
    x: 214,
    y: 118,
    title: 'Çatalca – Kocaeli Platosu',
    shortLabel: 'Çatalca-Kocaeli',
    badge: 'Aşınım Platosu',
    summary:
      'Türkiye’nin yükseltisi en az, nüfus ve sanayi yoğunluğu en fazla olan aşınım (peneplen) platosudur.',
    examTrap: 'Türkiye’de sanayi ve hizmet sektörünün en baskın olduğu plato olup tarım/hayvancılık ikinci plandadır.',
  },
  {
    id: 'pin-bafra-carsamba',
    layer: 'ovalar-platolar',
    x: 540,
    y: 108,
    title: 'Bafra ve Çarşamba Deltaları',
    shortLabel: 'Bafra – Çarşamba',
    badge: 'Delta Ovası',
    summary:
      'Kızılırmak Bafra’yı, Yeşilırmak Çarşamba’yı oluşturur. Orta Karadeniz’de dağlar geride ve alçak olduğu için delta oluşumu kolaydır.',
    mnemonic: 'Kızılırmak → Bafra, Yeşilırmak → Çarşamba (KB – YÇ).',
  },
  {
    id: 'pin-teke-taseli',
    layer: 'ovalar-platolar',
    x: 318,
    y: 344,
    title: 'Teke ve Taşeli Platoları',
    shortLabel: 'Teke – Taşeli',
    badge: 'Karstik Plato',
    summary:
      'Kalkerli karstik yapı nedeniyle yüzey suları yer altına sızar; engebeli arazi ve geçirimli toprak yüzünden nüfus seyrektir, kıl keçisi yaygındır.',
    mnemonic: 'Karstik ovalar (Polyeler): TAKKEM (Tefenni, Acıpayam, Korkuteli, Kestel, Elmalı, Muğla).',
  },
  {
    id: 'pin-cukurova',
    layer: 'ovalar-platolar',
    x: 492,
    y: 325,
    title: 'Çukurova (Seyhan – Ceyhan Deltası)',
    shortLabel: 'Çukurova',
    badge: 'En Büyük Delta',
    summary:
      'Seyhan ve Ceyhan nehirlerinin biriktirdiği Türkiye’nin en büyük delta ovasıdır; yılda birden fazla ürün alınır (mısır, soya, narenciye, pamuk).',
    examTrap: 'Antalya Ovası kıyı ovası olmasına rağmen delta değil, karstik (traverten) kökenli ovadır.',
  },
  {
    id: 'pin-konya-cihanbeyli',
    layer: 'ovalar-platolar',
    x: 382,
    y: 266,
    title: 'Konya Ovası & Haymana – Cihanbeyli – Obruk',
    shortLabel: 'Konya – Obruk',
    badge: 'Tabaka Platosu',
    summary:
      'İç Anadolu’nun geniş yatay duruşlu (tabaka) platoları tahıl tarımı ve küçükbaş (koyun) hayvancılığın merkezidir.',
    examTrap: 'Aşırı yer altı suyu çekimi nedeniyle Konya-Karapınar çevresinde obruk oluşumları hızla artmaktadır.',
  },
  {
    id: 'pin-erzurum-kars',
    layer: 'ovalar-platolar',
    x: 825,
    y: 146,
    title: 'Erzurum – Kars – Ardahan Platosu',
    shortLabel: 'Erzurum – Kars',
    badge: 'Volkanik (Lav)',
    summary:
      'Türkiye’nin en yüksek platosudur. Yaz yağışları, çernezyom (kara toprak) ve gür çayırlar sayesinde büyükbaş mera hayvancılığı gelişmiştir.',
    examTrap: 'Çernezyom çok verimli olmasına rağmen iklimin sert ve soğuk olması nedeniyle tarım yerine hayvancılık öne çıkar.',
  },

  // ======================== 3. AKARSULAR & GÖLLER (6 pins) ========================
  {
    id: 'pin-kizilirmak',
    layer: 'sular-goller',
    x: 472,
    y: 162,
    title: 'Kızılırmak (Sivas → Bafra)',
    shortLabel: 'Kızılırmak',
    badge: 'En Uzun (İç)',
    summary:
      'Sivas Kızıldağ’dan doğup Bafra’dan Karadeniz’e dökülen (1355 km), tamamen Türkiye sınırları içinde akan en uzun akarsudur.',
    examTrap: 'Türkiye sınırları içindeki en uzun nehir Kızılırmak’tır; doğup yurt dışına çıkan toplam uzunlukta Fırat öndedir.',
  },
  {
    id: 'pin-tuz-golu',
    layer: 'sular-goller',
    x: 404,
    y: 238,
    title: 'Tuz Gölü (Kapalı Havza)',
    shortLabel: 'Tuz Gölü',
    badge: 'Tektonik • Sığ',
    summary:
      'Türkiye’nin yüzölçümü bakımından 2. büyük gölüdür. Yazın buharlaşmayla alanı en fazla değişen sığ göldür; ülke tuz ihtiyacının büyük kısmını karşılar.',
  },
  {
    id: 'pin-goller-yoresi',
    layer: 'sular-goller',
    x: 288,
    y: 282,
    title: 'Göller Yöresi (Beyşehir – Eğirdir – Salda)',
    shortLabel: 'Beyşehir – Eğirdir',
    badge: 'Tektonik-Karstik',
    summary:
      'Beyşehir Türkiye’nin en büyük tatlı su gölüdür. Eğirdir, Burdur ve Salda (magnezyum zengini) bu yörededir.',
    examTrap: 'Acıgöl ve Burdur kapalı havza olduğu için suları acı/tuzludur; Beyşehir ve Eğirdir dışa akışlı (gideğenli) olduğu için tatlıdır.',
  },
  {
    id: 'pin-firat-dicle',
    layer: 'sular-goller',
    x: 668,
    y: 286,
    title: 'Fırat ve Dicle Havzası',
    shortLabel: 'Fırat – Dicle',
    badge: 'Basra Körfezi',
    summary:
      'Doğu Anadolu’dan doğup Irak üzerinden Basra Körfezi’ne dökülürler. Keban, Karakaya ve Atatürk Barajları Fırat üzerindedir.',
    mnemonic: 'Fırat üzerindeki dev barajlar (kuzeyden güneye): KeKaAt (Keban, Karakaya, Atatürk).',
  },
  {
    id: 'pin-van-golu',
    layer: 'sular-goller',
    x: 846,
    y: 234,
    title: 'Van Gölü (Volkanik Set + Tektonik)',
    shortLabel: 'Van Gölü',
    badge: 'En Büyük Göl',
    summary:
      'Nemrut lavlarının tektonik çukuru kapatmasıyla oluşmuş Türkiye’nin en büyük gölüdür. Suyu sodalıdır; endemik İnci Kefali yaşar.',
    examTrap: 'Gideğeni olmadığı için kapalı havzadır; suları içme ve tarımsal sulamada kullanılmaz.',
  },
  {
    id: 'pin-coruh-aras',
    layer: 'sular-goller',
    x: 785,
    y: 122,
    title: 'Çoruh & Aras – Kura Nehirleri',
    shortLabel: 'Çoruh – Aras',
    badge: 'Hidroelektrik',
    summary:
      'Çoruh Türkiye’nin en hızlı akan nehridir (Deriner ve Yusufeli Barajları). Aras ve Kura Hazar Gölü’ne (kapalı havza) dökülür.',
    examTrap: 'Türkiye’den doğup dışarı çıkanlar: Fırat, Dicle, Çoruh, Aras, Kura. Dışarıdan gelip bizde dökülenler: Meriç ve Asi.',
  },

  // ======================== 4. MADENLER & ENERJİ (6 pins) ========================
  {
    id: 'pin-bor',
    layer: 'maden-enerji',
    x: 222,
    y: 184,
    title: 'Bor Mineralleri (Güney Marmara – İç Batı)',
    shortLabel: 'Bor (Susurluk–Emet)',
    badge: 'Dünya #1',
    summary:
      'Dünya bor rezervinin yaklaşık %73’ü Türkiye’dedir. Balıkesir (Bigadiç-Susurluk), Bursa (Kestelek), Kütahya (Emet) ve Eskişehir (Kırka) merkezleridir.',
    mnemonic: 'Bor yatakları: BeBeKe (Balıkesir, Bursa, Kütahya, Eskişehir).',
  },
  {
    id: 'pin-taskomuru',
    layer: 'maden-enerji',
    x: 332,
    y: 102,
    title: 'Zonguldak Taş Kömürü & Demir-Çelik',
    shortLabel: 'Zonguldak Kömür',
    badge: 'I. Jeolojik Zaman',
    summary:
      'Paleozoyik (I. Zaman) oluşumlu taş kömürü yüksek kalorisi nedeniyle Ereğli ve Karabük demir-çelik fabrikalarının enerji kaynağıdır.',
    examTrap: 'Karabük ve Ereğli’de demir çıkmaz; fabrikaların buraya kurulma nedeni HAMMADDE değil, ENERJİ KAYNAĞI (taş kömürü) yakınlığıdır!',
  },
  {
    id: 'pin-jeotermal',
    layer: 'maden-enerji',
    x: 182,
    y: 266,
    title: 'Ege Jeotermal Kuşağı (Denizli – Aydın)',
    shortLabel: 'Jeotermal (Sarayköy)',
    badge: 'Yenilenebilir',
    summary:
      'Kırıklı fay yapısı nedeniyle sıcak su kaynakları zengindir. Denizli (Sarayköy) ve Aydın (Germencik) elektrik üretiminde liderdir.',
  },
  {
    id: 'pin-akkuyu',
    layer: 'maden-enerji',
    x: 405,
    y: 356,
    title: 'Akkuyu Nükleer Güç Santrali (Mersin)',
    shortLabel: 'Akkuyu NGS',
    badge: 'Nükleer Enerji',
    summary:
      'Deprem riskinin görece düşük olması ve soğutma suyu (Akdeniz) imkânı nedeniyle Türkiye’nin ilk nükleer santrali Mersin-Gülnar’da kurulmuştur.',
  },
  {
    id: 'pin-divrigi-hekimhan',
    layer: 'maden-enerji',
    x: 618,
    y: 202,
    title: 'Sivas (Divriği) & Malatya (Hekimhan) Demir',
    shortLabel: 'Divriği – Hekimhan',
    badge: 'Demir Merkezi',
    summary:
      'Türkiye’nin en zengin demir cevheri havzasıdır; çıkarılan demir demiryolu ile Karabük, Ereğli ve İskenderun’a taşınır.',
    mnemonic: 'Demir: DiHe (Divriği – Hekimhan – Hasançelebi).',
  },
  {
    id: 'pin-elazig-batman',
    layer: 'maden-enerji',
    x: 716,
    y: 244,
    title: 'Elazığ (Guleman – Maden) & Batman Petrol',
    shortLabel: 'Elazığ – Batman',
    badge: 'Maden Çeşitliliği',
    summary:
      'Elazığ (Yukarı Fırat) maden çeşitliliğinde liderdir (Guleman krom, Maden bakır, Keban kurşun-çinko). Batman Türkiye’nin ilk petrol üretim ve rafineri merkezidir.',
    mnemonic: 'Bakır: KaDEr (Kastamonu-Küre, Artvin-Murgul, Diyarbakır-Ergani, Elazığ-Maden, Rize-Çayeli).',
  },

  // ======================== 5. KALKINMA PROJELERİ (6 pins) ========================
  {
    id: 'pin-zbk',
    layer: 'kalkinma-projeleri',
    x: 342,
    y: 112,
    title: 'ZBK (Zonguldak – Bartın – Karabük)',
    shortLabel: 'ZBK',
    badge: 'Taş Kömürü & Liman',
    summary:
      'Madencilik ve demir-çelik sanayisine bağımlılığı çeşitlendirmek, Filyos Limanı ve yeni yatırım alanları oluşturmak için geliştirilmiştir.',
  },
  {
    id: 'pin-yhgp',
    layer: 'kalkinma-projeleri',
    x: 562,
    y: 146,
    title: 'YHGP (Yeşilırmak Havzası Gelişim Projesi)',
    shortLabel: 'YHGP',
    badge: 'Taşkın & Erozyon',
    summary:
      'Amasya, Çorum, Samsun ve Tokat’ı kapsar. Yeşilırmak’ın akım düzensizliğini, taşkınları, çevre kirliliğini ve erozyonu önlemeyi amaçlar.',
    mnemonic: 'YHGP illeri: S A Ç T (Samsun, Amasya, Çorum, Tokat).',
  },
  {
    id: 'pin-dokap',
    layer: 'kalkinma-projeleri',
    x: 690,
    y: 120,
    title: 'DOKAP (Doğu Karadeniz Projesi)',
    shortLabel: 'DOKAP',
    badge: 'Yayla Turizmi & Ulaşım',
    summary:
      'Artvin’den Samsun-Amasya-Çorum-Tokat’a uzanan geniş havzada yayla turizmi (Yeşil Yol), ulaşım tünelleri ve çay-fındık dışı ürün çeşitliliği hedeflenir.',
    examTrap: 'Samsun, Amasya, Çorum ve Tokat hem YHGP hem de DOKAP kapsamındadır!',
  },
  {
    id: 'pin-kop',
    layer: 'kalkinma-projeleri',
    x: 392,
    y: 282,
    title: 'KOP (Konya Ovası Projesi)',
    shortLabel: 'KOP',
    badge: 'Mavi Tünel Sulama',
    summary:
      'Konya, Karaman, Aksaray, Niğde, Nevşehir, Kırşehir, Yozgat ve Kırıkkale’yi kapsar. Göksu Nehri’nin suları Mavi Tünel ile Konya Ovası’na aktarılır.',
    examTrap: 'GAP’tan sonra sulamaya dayalı en büyük ikinci bölgesel kalkınma projesidir.',
  },
  {
    id: 'pin-gap',
    layer: 'kalkinma-projeleri',
    x: 676,
    y: 312,
    title: 'GAP (Güneydoğu Anadolu Projesi)',
    shortLabel: 'GAP',
    badge: 'İlk Uygulanan',
    summary:
      'Fırat ve Dicle üzerinde 22 baraj ve 19 HES ile sulama, enerji ve kırsal kalkınmayı amaçlar. Pamuk, mısır ve kırmızı mercimek üretimi sıçrama yapmıştır.',
    examTrap: 'Uygulamaya konulan ilk bölgesel kalkınma projesidir; bölge dışına göçü azaltmada en somut etkiyi yaratmıştır.',
  },
  {
    id: 'pin-dap',
    layer: 'kalkinma-projeleri',
    x: 800,
    y: 205,
    title: 'DAP (Doğu Anadolu Projesi)',
    shortLabel: 'DAP',
    badge: 'Hayvancılık & Göç',
    summary:
      '15 ili (Sivas dâhil) kapsayan en geniş projedir. Mera ıslahı, modern besicilik, tarıma dayalı sanayi ve bölge dışına göçün azaltılması hedeflenir.',
  },

  // ======================== 6. İKLİM & RÜZGÂRLAR (6 pins) ========================
  {
    id: 'pin-rize-yagis',
    layer: 'iklim-ruzgar',
    x: 726,
    y: 112,
    title: 'Rize – Doğu Karadeniz (En Fazla Yağış)',
    shortLabel: 'Rize (2300+ mm)',
    badge: 'Orografik Yağış',
    summary:
      'Türkiye’nin en çok yağış alan yeridir (yıllık ~2300 mm). Dağların kıyıya paralel ve çok yüksek olması nemli hava kütlelerini yükseltip yamaç yağışı oluşturur.',
    examTrap: 'Karadeniz ikliminde en fazla yağış SONBAHAR’da, en az yağış İLKBAHAR’da düşer; kurak mevsim yoktur.',
  },
  {
    id: 'pin-tuz-igdir-kurak',
    layer: 'iklim-ruzgar',
    x: 416,
    y: 256,
    title: 'Tuz Gölü Çevresi & Konya – Karapınar',
    shortLabel: 'Tuz Gölü (En Kurak)',
    badge: 'En Az Yağış',
    summary:
      'Etrafının yüksek dağlarla çevrili olması nedeniyle yıllık yağış 300 mm civarındadır; konveksiyonel (Kırkikindi) ilkbahar yağışları görülür.',
    mnemonic: 'Yağış mevsimleri (E-harfi çiz): İç Anadolu İlkbahar → Doğu Anadolu Yaz → Karadeniz Sonbahar → Akdeniz/Ege Kış.',
  },
  {
    id: 'pin-igdir-mikroklima',
    layer: 'iklim-ruzgar',
    x: 892,
    y: 162,
    title: 'Iğdır Ovası (Mikroklima Pamuk)',
    shortLabel: 'Iğdır (Mikroklima)',
    badge: 'Föhn & Çukur',
    summary:
      'Doğu Anadolu’da çevresine göre çukurda kalması ve föhn rüzgârı etkisiyle kışları ılımandır; pamuk ve kayısı yetişebilir.',
    examTrap: 'Türkiye’nin başlıca mikroklima örnekleri: Rize (turunçgil/çay), Iğdır (pamuk), Anamur-Alanya (muz), Artvin-Yusufeli (zeytin).',
  },
  {
    id: 'pin-akdeniz-iklim',
    layer: 'iklim-ruzgar',
    x: 282,
    y: 334,
    title: 'Akdeniz İklimi & Cephe Yağışları',
    shortLabel: 'Akdeniz İklimi',
    badge: 'Kış Yağışı • Maki',
    summary:
      'Yazlar sıcak ve kurak, kışlar ılık ve cephesel yağışlıdır. Kızılçam ormanlarının tahribiyle Maki bitki örtüsü oluşur; Terra Rossa (kırmızı) toprak yaygındır.',
  },
  {
    id: 'pin-erzurum-sert-karasal',
    layer: 'iklim-ruzgar',
    x: 780,
    y: 160,
    title: 'Erzurum – Kars Sert Karasal İklimi',
    shortLabel: 'Sert Karasal',
    badge: 'Yaz Yağışı',
    summary:
      'Yükselti ve karasallık nedeniyle Türkiye’de yıllık sıcaklık farkının en fazla, kışların en soğuk olduğu bölgedir; en çok yağış yazın düşer.',
  },
  {
    id: 'pin-kayip-sakal',
    layer: 'iklim-ruzgar',
    x: 540,
    y: 232,
    title: 'KAYIP SAKAL Yerel Rüzgâr Kuralı',
    shortLabel: 'KAYIP SAKAL',
    badge: 'Kuzey Soğuk • Güney Sıcak',
    summary:
      'Kuzey sektörlü Karayel, Yıldız, Poyraz sıcaklığı düşürür (enlem etkisi); Güney sektörlü Samyeli, Kıble, Lodos sıcaklığı artırır.',
    mnemonic: 'K-A-Y-I-P (Karayel, Yıldız, Poyraz = Soğuk) | S-A-K-A-L (Samyeli, Kıble, Lodos = Sıcak).',
    examTrap: 'Ege kıyılarında yazın serinleten meltem rüzgârına İmbat denir; fön rüzgârı ise dağ yamacından inerken her 100 m’de 1 °C ısınır.',
  },
];
