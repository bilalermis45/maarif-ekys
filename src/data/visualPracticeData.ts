export interface ChronologyItem {
  id: string;
  label: string;
  year: string;
  symbol: string;
  order: 1 | 2 | 3;
}

export interface ChronologyRound {
  id: string;
  title: string;
  era: string;
  items: [ChronologyItem, ChronologyItem, ChronologyItem];
  explanation: string;
}

export interface EraMatchItem {
  id: string;
  symbol: string;
  concept: string;
  clue: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  year: string;
  explanation: string;
}

export const CHRONOLOGY_ROUNDS: ChronologyRound[] = [
  {
    id: 'chr-1',
    title: 'İslamiyet Öncesi Dönüm Noktaları',
    era: 'İslamiyet Öncesi',
    items: [
      { id: 'chr-1-a', label: 'Kavimler Göçü', year: '375', symbol: '🐎', order: 1 },
      { id: 'chr-1-b', label: "I. Köktürk Devleti'nin Kurulması", year: '552', symbol: '🐺', order: 2 },
      { id: 'chr-1-c', label: 'Talas Savaşı', year: '751', symbol: '⚔️', order: 3 },
    ],
    explanation:
      "375 Kavimler Göçü ile Avrupa'nın etnik yapısı değişmiş; 552'de Bumin Kağan Türk adıyla ilk devlet olan I. Köktürk Devleti'ni kurmuş; 751 Talas Savaşı ile Karluklar Abbasileri destekleyerek Türklerin İslamiyet'e geçişini hızlandırmıştır.",
  },
  {
    id: 'chr-2',
    title: "Anadolu'nun Türkleşme Süreci",
    era: 'Türk-İslam Tarihi',
    items: [
      { id: 'chr-2-a', label: 'Dandanakan Savaşı', year: '1040', symbol: '🚩', order: 1 },
      { id: 'chr-2-b', label: 'Malazgirt Savaşı', year: '1071', symbol: '🛡️', order: 2 },
      { id: 'chr-2-c', label: 'Miryokefalon Savaşı', year: '1176', symbol: '🏔️', order: 3 },
    ],
    explanation:
      "1040 Dandanakan ile Büyük Selçuklu resmen kurulmuş; 1071 Malazgirt ile Anadolu'nun kapıları Türklere açılmış; 1176 Miryokefalon ile Anadolu'nun kesin Türk yurdu olduğu kanıtlanmıştır.",
  },
  {
    id: 'chr-3',
    title: "Osmanlı'da Anayasal ve Hukuki Adımlar",
    era: 'Osmanlı Islahatları',
    items: [
      { id: 'chr-3-a', label: 'Sened-i İttifak', year: '1808', symbol: '📜', order: 1 },
      { id: 'chr-3-b', label: 'Tanzimat Fermanı', year: '1839', symbol: '⚖️', order: 2 },
      { id: 'chr-3-c', label: "Kanun-i Esasi'nin İlanı", year: '1876', symbol: '🏛️', order: 3 },
    ],
    explanation:
      "1808 Sened-i İttifak ile padişahın yetkileri ilk kez ayanlar karşısında sınırlandı; 1839 Tanzimat Fermanı ile kanun üstünlüğü benimsendi; 1876 Kanun-i Esasi ile Türk tarihinin ilk anayasası yürürlüğe girdi.",
  },
  {
    id: 'chr-4',
    title: "Osmanlı'nın Son Dönem Bunalımları",
    era: 'Osmanlı Islahatları',
    items: [
      { id: 'chr-4-a', label: "II. Meşrutiyet'in İlanı", year: '1908', symbol: '🗳️', order: 1 },
      { id: 'chr-4-b', label: 'Trablusgarp Savaşı', year: '1911', symbol: '🏜️', order: 2 },
      { id: 'chr-4-c', label: 'I. Balkan Savaşı', year: '1912', symbol: '🗺️', order: 3 },
    ],
    explanation:
      "1908'de II. Meşrutiyet ilan edildi; 1911'de İtalya'nın saldırısıyla Trablusgarp Savaşı başladı (1912 Uşi Antlaşması); hemen ardından 1912'de I. Balkan Savaşı patlak verdi.",
  },
  {
    id: 'chr-5',
    title: 'I. Dünya Savaşı ve Ateşkes Süreci',
    era: 'I. Dünya Savaşı',
    items: [
      { id: 'chr-5-a', label: 'Çanakkale Deniz Zaferi', year: '18 Mart 1915', symbol: '⚓', order: 1 },
      { id: 'chr-5-b', label: 'Brest-Litovsk Antlaşması', year: '3 Mart 1918', symbol: '✍️', order: 2 },
      { id: 'chr-5-c', label: 'Mondros Ateşkes Antlaşması', year: '30 Ekim 1918', symbol: '🏳️', order: 3 },
    ],
    explanation:
      "1915 Çanakkale Zaferi savaşın süresini uzattı; Mart 1918 Brest-Litovsk ile Rusya savaştan çekilerek Kars, Ardahan ve Batum'u geri verdi; 30 Ekim 1918 Mondros ile Osmanlı fiilen sona erdi.",
  },
  {
    id: 'chr-6',
    title: 'Millî Mücadele: Genelge ve Kongreler',
    era: 'Millî Mücadele Hazırlık',
    items: [
      { id: 'chr-6-a', label: 'Amasya Genelgesi', year: '22 Haziran 1919', symbol: '📢', order: 1 },
      { id: 'chr-6-b', label: 'Erzurum Kongresi', year: '23 Temmuz 1919', symbol: '🏔️', order: 2 },
      { id: 'chr-6-c', label: 'Sivas Kongresi', year: '4 Eylül 1919', symbol: '🇹🇷', order: 3 },
    ],
    explanation:
      "Millî Mücadele'nin amaç, gerekçe ve yöntemi Amasya Genelgesi ile belirlendi; Erzurum Kongresi bölgesel toplanıp ulusal kararlar aldı; Sivas Kongresi tüm cemiyetleri tek çatı altında birleştirdi.",
  },
  {
    id: 'chr-7',
    title: "Ulusal Egemenlik ve TBMM'nin Açılışı",
    era: 'Millî Mücadele Hazırlık',
    items: [
      { id: 'chr-7-a', label: 'Amasya Görüşmeleri', year: '20-22 Ekim 1919', symbol: '🤝', order: 1 },
      { id: 'chr-7-b', label: 'Misak-ı Millî Kararları', year: '28 Ocak 1920', symbol: '🗺️', order: 2 },
      { id: 'chr-7-c', label: "I. TBMM'nin Açılması", year: '23 Nisan 1920', symbol: '🏛️', order: 3 },
    ],
    explanation:
      "Amasya Görüşmeleri ile İstanbul Hükümeti Temsil Heyeti'ni hukuken tanıdı; Ocak 1920'de Son Osmanlı Mebusan Meclisi Misak-ı Millî'yi kabul etti; İstanbul'un resmen işgali üzerine 23 Nisan 1920'de TBMM açıldı.",
  },
  {
    id: 'chr-8',
    title: 'Kurtuluş Savaşı: İlk Askerî ve Siyasi Başarılar',
    era: 'Kurtuluş Savaşı Cepheleri',
    items: [
      { id: 'chr-8-a', label: 'Gümrü Antlaşması', year: '3 Aralık 1920', symbol: '🖋️', order: 1 },
      { id: 'chr-8-b', label: 'I. İnönü Muharebesi', year: '6-10 Ocak 1921', symbol: '⚔️', order: 2 },
      { id: 'chr-8-c', label: 'Londra Konferansı', year: '21 Şubat 1921', symbol: '🌍', order: 3 },
    ],
    explanation:
      "Aralık 1920 Gümrü Antlaşması TBMM'nin ilk siyasi ve askerî başarısıdır; Ocak 1921'de düzenli ordu I. İnönü'de ilk zaferini kazandı; ardından İtilaf Devletleri TBMM'yi Şubat 1921 Londra Konferansı'na davet etti.",
  },
  {
    id: 'chr-9',
    title: 'Batı Cephesi: Savunmadan Kesin Zafere',
    era: 'Kurtuluş Savaşı Cepheleri',
    items: [
      { id: 'chr-9-a', label: 'Sakarya Meydan Muharebesi', year: 'Ağustos-Eylül 1921', symbol: '🔥', order: 1 },
      { id: 'chr-9-b', label: 'Büyük Taarruz ve Başkomutanlık', year: '26-30 Ağustos 1922', symbol: '🌅', order: 2 },
      { id: 'chr-9-c', label: 'Mudanya Ateşkes Antlaşması', year: '11 Ekim 1922', symbol: '🕊️', order: 3 },
    ],
    explanation:
      "1921 Sakarya Zaferi ile Türk ordusunun 1683'ten beri süren geri çekilişi son buldu; Ağustos 1922 Büyük Taarruz ile düşman yurttan atıldı; Ekim 1922 Mudanya Ateşkesi ile Doğu Trakya ve İstanbul savaşsız kurtarıldı.",
  },
  {
    id: 'chr-10',
    title: 'Siyasi İnkılapların Sıralaması',
    era: 'Cumhuriyet İnkılapları',
    items: [
      { id: 'chr-10-a', label: 'Saltanatın Kaldırılması', year: '1 Kasım 1922', symbol: '👑', order: 1 },
      { id: 'chr-10-b', label: 'Cumhuriyetin İlanı', year: '29 Ekim 1923', symbol: '🇹🇷', order: 2 },
      { id: 'chr-10-c', label: 'Halifeliğin Kaldırılması', year: '3 Mart 1924', symbol: '⚖️', order: 3 },
    ],
    explanation:
      'Lozan öncesi ikiliği önlemek için 1 Kasım 1922’de Saltanat kaldırıldı; 29 Ekim 1923’te Cumhuriyet ilan edilerek rejim ve hükümet bunalımı çözüldü; 3 Mart 1924’te Halifelik kaldırılarak laiklik yolunda en büyük adım atıldı.',
  },
  {
    id: 'chr-11',
    title: 'Eğitim, Hukuk ve Kültür İnkılapları',
    era: 'Cumhuriyet İnkılapları',
    items: [
      { id: 'chr-11-a', label: 'Tevhid-i Tedrisat Kanunu', year: '3 Mart 1924', symbol: '📚', order: 1 },
      { id: 'chr-11-b', label: 'Türk Medeni Kanunu', year: '17 Şubat 1926', symbol: '⚖️', order: 2 },
      { id: 'chr-11-c', label: 'Yeni Türk Harflerinin Kabulü', year: '1 Kasım 1928', symbol: '🔤', order: 3 },
    ],
    explanation:
      '3 Mart 1924 Tevhid-i Tedrisat ile eğitim birleştirildi; 1926 Türk Medeni Kanunu ile kadın-erkek toplumsal eşitliği sağlandı; 1928 Harf İnkılabı ile okuryazarlık seferberliği (Millet Mektepleri) başlatıldı.',
  },
  {
    id: 'chr-12',
    title: 'Atatürk Dönemi ve Sonrası Dış Politika',
    era: 'Dış Politika',
    items: [
      { id: 'chr-12-a', label: "Milletler Cemiyeti'ne Giriş", year: '1932', symbol: '🌐', order: 1 },
      { id: 'chr-12-b', label: 'Montrö Boğazlar Sözleşmesi', year: '1936', symbol: '🚢', order: 2 },
      { id: 'chr-12-c', label: "Hatay'ın Anavatana Katılması", year: '1939', symbol: '🇹🇷', order: 3 },
    ],
    explanation:
      "Türkiye 1932'de barışçıl dış politikası sayesinde Milletler Cemiyeti'ne davetle üye oldu; 1936 Montrö ile Boğazlarda tam egemenlik sağlandı; 1939'da Hatay Meclisi kararıyla Hatay anavatana katıldı.",
  },
];

export const ERA_MATCH_ITEMS: EraMatchItem[] = [
  {
    id: 'era-1',
    symbol: '🗿',
    concept: 'Orhun Yazıtları',
    clue: 'Türk tarihinin ve edebiyatının bilinen ilk yazılı belgeleri; Bilge Kağan, Kültigin ve Vezir Tonyukuk adına dikilmiştir.',
    options: [
      'I. Köktürk Devleti',
      'II. Köktürk (Kutluk) Devleti',
      'Uygur Devleti',
      'Karahanlı Devleti',
    ],
    correctIndex: 1,
    year: '725–735',
    explanation:
      'ÖSYM’nin en sık kurduğu tuzaktır: Orhun Yazıtları I. Köktürk değil, II. Köktürk (Kutluk) Devleti döneminde dikilmiştir.',
  },
  {
    id: 'era-2',
    symbol: '📖',
    concept: 'Kutadgu Bilig',
    clue: 'Yusuf Has Hacib tarafından kaleme alınan, "Mutluluk Veren Bilgi" anlamındaki ilk Türk-İslam siyasetnamesidir.',
    options: ['Karahanlılar', 'Gazneliler', 'Büyük Selçuklu', 'Anadolu Selçuklu'],
    correctIndex: 0,
    year: '1069–1070',
    explanation:
      'Kutadgu Bilig, Karahanlı hükümdarı Uluğ Kara Buğra Han’a sunulmuştur. Divan-ı Lügati’t-Türk ve Atabetü’l Hakayık da Karahanlı dönemi eserleridir.',
  },
  {
    id: 'era-3',
    symbol: '🏔️',
    concept: 'Miryokefalon Savaşı',
    clue: 'II. Kılıç Arslan döneminde Bizans’a karşı kazanılan ve Anadolu’nun kesin Türk yurdu olduğunu kanıtlayan savaştır.',
    options: [
      'Büyük Selçuklu Devleti',
      'Anadolu (Türkiye) Selçuklu Devleti',
      'Danişmentliler',
      'Osmanlı Devleti',
    ],
    correctIndex: 1,
    year: '1176',
    explanation:
      'Karıştırılan ikili: Malazgirt (1071) Büyük Selçuklu Devleti dönemindeyken, Miryokefalon (1176) Anadolu (Türkiye) Selçuklu Devleti dönemindedir.',
  },
  {
    id: 'era-4',
    symbol: '📜',
    concept: 'Sened-i İttifak',
    clue: 'Padişahın yetkilerinin ayanlar karşısında ilk kez sınırlandırıldığı belge; Alemdar Mustafa Paşa aracılığıyla imzalanmıştır.',
    options: ['III. Selim Dönemi', 'II. Mahmut Dönemi', 'Abdülmecit Dönemi', 'II. Abdülhamit Dönemi'],
    correctIndex: 1,
    year: '1808',
    explanation:
      '1808 Sened-i İttifak II. Mahmut döneminde imzalanmıştır. Anayasal belge değil, padişah ile ayanlar arasında yapılan bir sözleşmedir.',
  },
  {
    id: 'era-5',
    symbol: '⚖️',
    concept: 'Tanzimat Fermanı',
    clue: 'Gülhane Hatt-ı Hümayunu adıyla bilinen, padişahın kendi isteğiyle kanun gücünün üstünlüğünü kabul ettiği fermandır.',
    options: ['II. Mahmut Dönemi', 'Abdülmecit Dönemi', 'Abdülaziz Dönemi', 'II. Abdülhamit Dönemi'],
    correctIndex: 1,
    year: '1839',
    explanation:
      '3 Kasım 1839’da Sultan Abdülmecit döneminde Mustafa Reşit Paşa tarafından okunmuş, anayasacılık ve hukuk devleti yolunda ilk büyük adım olmuştur.',
  },
  {
    id: 'era-6',
    symbol: '🖋️',
    concept: 'Islahat Fermanı',
    clue: 'Paris Barış Konferansı öncesinde gayrimüslimlere geniş haklar tanıyan, cizye vergisini kaldıran fermandır.',
    options: ['II. Mahmut Dönemi', 'Abdülmecit Dönemi', 'Abdülaziz Dönemi', 'V. Mehmet Reşat Dönemi'],
    correctIndex: 1,
    year: '1856',
    explanation:
      'Hem Tanzimat (1839) hem Islahat Fermanı (1856) Sultan Abdülmecit döneminde ilan edilmiştir. Islahat Fermanı özellikle gayrimüslim haklarına odaklanır.',
  },
  {
    id: 'era-7',
    symbol: '🏛️',
    concept: 'Kanun-i Esasi',
    clue: 'Türk tarihinin ilk anayasasıdır; Meclis-i Mebusan ve Ayan Meclisi ile parlamenter sisteme geçişi sağlamıştır.',
    options: [
      'Tanzimat Dönemi (Abdülmecit)',
      'I. Meşrutiyet (II. Abdülhamit)',
      'II. Meşrutiyet (V. Mehmet Reşat)',
      'Lale Devri (III. Ahmet)',
    ],
    correctIndex: 1,
    year: '1876',
    explanation:
      '23 Aralık 1876’da II. Abdülhamit döneminde ilan edilmiştir. Mithat Paşa başkanlığındaki komisyon tarafından hazırlanmıştır.',
  },
  {
    id: 'era-8',
    symbol: '🏳️',
    concept: 'Mondros Ateşkes Antlaşması',
    clue: '7. ve 24. maddeleriyle Anadolu’nun işgaline hukuki zemin hazırlayan, Osmanlı Devleti’ni fiilen sona erdiren ateşkestir.',
    options: [
      'I. Dünya Savaşı Sonu',
      'Balkan Savaşları Sonu',
      'Kurtuluş Savaşı Sonu',
      'Trablusgarp Savaşı Sonu',
    ],
    correctIndex: 0,
    year: '30 Ekim 1918',
    explanation:
      'I. Dünya Savaşı sonunda Osmanlı adına Bahriye Nazırı Rauf Orbay tarafından Limni Adası’nın Mondros Limanı’nda imzalanmıştır.',
  },
  {
    id: 'era-9',
    symbol: '📢',
    concept: 'Amasya Genelgesi',
    clue: '“Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır” maddesiyle Millî Mücadele’nin amaç, gerekçe ve yöntemini ilan etmiştir.',
    options: [
      'Millî Mücadele Hazırlık Dönemi',
      'I. TBMM Dönemi',
      'Batı Cephesi Muharebeleri',
      'Cumhuriyet Dönemi',
    ],
    correctIndex: 0,
    year: '22 Haziran 1919',
    explanation:
      'Millî Mücadele’nin ihtilal bildirgesi sayılır; ulusal egemenliğe ilk kez açıkça vurgu yapılmış ve Sivas’ta ulusal bir kongre toplanması çağrısı yapılmıştır.',
  },
  {
    id: 'era-10',
    symbol: '📜',
    concept: 'Teşkilat-ı Esasiye Kanunu',
    clue: '“Egemenlik kayıtsız şartsız milletindir” ilkesini getiren, güçler birliği ve meclis hükümeti sistemine dayanan ilk anayasadır.',
    options: [
      'I. İnönü Zaferi Sonrası (I. TBMM)',
      'Sakarya Zaferi Sonrası (I. TBMM)',
      'Cumhuriyetin İlanı Sonrası (II. TBMM)',
      'Sivas Kongresi Dönemi',
    ],
    correctIndex: 0,
    year: '20 Ocak 1921',
    explanation:
      '1921 Anayasası (Teşkilat-ı Esasiye), I. İnönü Zaferi’nin hemen ardından I. TBMM tarafından kabul edilen yumuşak ve çerçeve bir savaş dönemi anayasasıdır.',
  },
  {
    id: 'era-11',
    symbol: '⚔️',
    concept: 'Gümrü Antlaşması',
    clue: 'Ermenistan ile imzalanan, TBMM’nin uluslararası alanda kazandığı ilk askerî ve siyasi başarı olan antlaşmadır.',
    options: [
      'Doğu Cephesi (Kazım Karabekir)',
      'Güney Cephesi (Kuvayımilliye)',
      'Batı Cephesi (İsmet İnönü)',
      'Lozan Görüşmeleri',
    ],
    correctIndex: 0,
    year: '3 Aralık 1920',
    explanation:
      'Doğu Cephesi komutanı Kazım Karabekir’in zaferi sonrası imzalanmıştır. Sevr’in geçersizliğini kabul eden ilk devlet Ermenistan olmuştur.',
  },
  {
    id: 'era-12',
    symbol: '🎵',
    concept: 'İstiklal Marşı’nın Kabulü',
    clue: 'Mehmet Akif Ersoy’un yazdığı ve Hamdullah Suphi Tanrıöver’in Meclis’te okuduğu ulusal marşımız hangi gelişmenin ardından kabul edilmiştir?',
    options: [
      'I. İnönü Muharebesi Sonrası',
      'II. İnönü Muharebesi Sonrası',
      'Sakarya Meydan Muharebesi Sonrası',
      'Büyük Taarruz Sonrası',
    ],
    correctIndex: 0,
    year: '12 Mart 1921',
    explanation:
      'I. İnönü Zaferi’nin sonuçları ÖSYM’de sıkça “TALİM” (Teşkilat-ı Esasiye, Afgan Dostluk, Londra Konferansı, İstiklal Marşı, Moskova Antlaşması) olarak sorulur.',
  },
  {
    id: 'era-13',
    symbol: '🕊️',
    concept: 'Mudanya Ateşkes Antlaşması',
    clue: 'Doğu Trakya, İstanbul ve Boğazların savaş yapılmadan TBMM’ye devredilmesini sağlayan, Osmanlı’yı hukuken sona erdiren ateşkestir.',
    options: [
      'Sakarya Savaşı Sonrası',
      'Büyük Taarruz Sonrası',
      'Lozan Antlaşması Sonrası',
      'I. Dünya Savaşı Sonrası',
    ],
    correctIndex: 1,
    year: '11 Ekim 1922',
    explanation:
      'Büyük Taarruz zaferi sonrasında TBMM’yi İsmet İnönü temsil etmiştir. İstanbul’un TBMM yönetimine bırakılmasıyla Osmanlı hukuken sona ermiştir.',
  },
  {
    id: 'era-14',
    symbol: '✍️',
    concept: 'Lozan Barış Antlaşması',
    clue: 'Kapitülasyonların tamamen kaldırıldığı, yeni Türk devletinin bağımsızlığının tüm dünyaca tanındığı barış antlaşmasıdır.',
    options: [
      'I. TBMM Onayı (1922)',
      'II. TBMM Onayı · Cumhuriyet Öncesi',
      'Cumhuriyetin İlanı Sonrası (1924)',
      'Atatürk Sonrası Dönem (1939)',
    ],
    correctIndex: 1,
    year: '24 Temmuz 1923',
    explanation:
      'Lozan Antlaşması 24 Temmuz 1923’te imzalanmış, 23 Ağustos 1923’te II. TBMM tarafından (Cumhuriyet ilanından yaklaşık iki ay önce) onaylanmıştır.',
  },
  {
    id: 'era-15',
    symbol: '📚',
    concept: 'Tevhid-i Tedrisat Kanunu',
    clue: 'Tüm eğitim-öğretim kurumlarını Millî Eğitim Bakanlığı’na bağlayarak eğitimde birliği ve laikleşmeyi sağlayan yasadır.',
    options: [
      'Eğitim ve Kültür İnkılapları (1924)',
      'Hukuk İnkılapları (1926)',
      'Ekonomi İnkılapları (1923)',
      'Siyasi İnkılaplar (1922)',
    ],
    correctIndex: 0,
    year: '3 Mart 1924',
    explanation:
      '3 Mart 1924’te Halifeliğin kaldırıldığı gün kabul edilmiştir. Medreseler kapatılmış, yabancı okullar MEB denetimine alınmıştır.',
  },
  {
    id: 'era-16',
    symbol: '⚖️',
    concept: 'Türk Medeni Kanunu',
    clue: 'İsviçre’den örnek alınarak kabul edilen; tek eşli evlilik, resmî nikâh, miras ve tanıklıkta kadın-erkek eşitliğini getiren yasadır.',
    options: [
      '1924 Anayasası ile Birlikte',
      'Hukuk ve Toplumsal Alan İnkılapları (1926)',
      'Kadınlara Siyasi Haklar (1930–1934)',
      'I. TBMM Dönemi (1921)',
    ],
    correctIndex: 1,
    year: '17 Şubat 1926',
    explanation:
      'ÖSYM’nin en sevdiği tuzak: 1926 Türk Medeni Kanunu’nda kadınlara siyasi haklar (seçme-seçilme) YOKTUR; siyasi haklar 1930–1934 yıllarında verilmiştir.',
  },
  {
    id: 'era-17',
    symbol: '🤝',
    concept: 'Balkan Antantı',
    clue: 'İtalya ve Almanya’nın yayılmacı politikalarına karşı batı sınırını güvenceye almak için Türkiye, Yunanistan, Yugoslavya ve Romanya’nın kurduğu pakttır.',
    options: [
      'Batı Sınırı Güvenliği (1934)',
      'Doğu Sınırı Güvenliği (1937)',
      'Boğazlar Egemenliği (1936)',
      'II. Dünya Savaşı Sonrası (1945)',
    ],
    correctIndex: 0,
    year: '9 Şubat 1934',
    explanation:
      'Kodlama: “TaYYaR” (Türkiye, Yunanistan, Yugoslavya, Romanya). Bulgaristan yayılmacı emelleri, Arnavutluk ise İtalya’nın baskısı nedeniyle katılmamıştır.',
  },
  {
    id: 'era-18',
    symbol: '🚢',
    concept: 'Montrö Boğazlar Sözleşmesi',
    clue: 'Lozan’daki Uluslararası Boğazlar Komisyonu’nu kaldırarak Boğazların tam egemenliğini ve savunma hakkını Türkiye’ye veren sözleşmedir.',
    options: [
      'Atatürk Dönemi Dış Politika (1936)',
      'Lozan Konferansı (1923)',
      'İsmet İnönü Dönemi (1939)',
      'II. Dünya Savaşı Sonu (1945)',
    ],
    correctIndex: 0,
    year: '20 Temmuz 1936',
    explanation:
      'Lozan’da Türkiye aleyhine kalan Boğazlar Komisyonu ve askersiz bölge kısıtlaması, 1936 Montrö Sözleşmesi ile tamamen ortadan kaldırılmıştır.',
  },
  {
    id: 'era-19',
    symbol: '🏜️',
    concept: 'Sadabat Paktı',
    clue: 'İtalya’nın Habeşistan’ı işgali üzerine doğu sınırını korumak için Türkiye, İran, Irak ve Afganistan arasında Tahran’da imzalanan pakttır.',
    options: [
      'Batı Sınırı Güvenliği (1934)',
      'Doğu Sınırı Güvenliği (1937)',
      'Milletler Cemiyeti Girişi (1932)',
      'Soğuk Savaş Dönemi (1955)',
    ],
    correctIndex: 1,
    year: '8 Temmuz 1937',
    explanation:
      'Kodlama: “ATİİ” (Afganistan, Türkiye, İran, Irak). Suriye, Türkiye ile yaşadığı Hatay sorunu nedeniyle Sadabat Paktı’na katılmamıştır.',
  },
  {
    id: 'era-20',
    symbol: '🇹🇷',
    concept: 'Hatay’ın Anavatana Katılması',
    clue: '“Kırk asırlık Türk yurdu düşman elinde esir kalamaz” sözüyle Atatürk’ün şahsi meselesi olan Hatay, hangi dönemde anavatana katılmıştır?',
    options: [
      'Atatürk Dönemi (1938)',
      'İsmet İnönü Dönemi (1939)',
      'Lozan Antlaşması ile (1923)',
      'Ankara Antlaşması ile (1921)',
    ],
    correctIndex: 1,
    year: '29 Haziran 1939',
    explanation:
      'ÖSYM klasiği: Bağımsız Hatay Cumhuriyeti 1938’de (Atatürk hayattayken) kurulmuş, ancak Hatay’ın Türkiye’ye katılması 1939’da İsmet İnönü’nün cumhurbaşkanlığı döneminde gerçekleşmiştir.',
  },
];
