import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  Contrast,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  Maximize2,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';

type StudioTab = 'maps' | 'posters' | 'stories';
type MapId = 'kurtulus' | 'goc' | 'ww1';
type PosterId = 'divan' | 'islahat' | 'inkilap';

interface MapNodeDetail {
  id: string;
  title: string;
  date: string;
  category: string;
  commanders: string;
  outcome: string;
  examTrap: string;
}

interface StoryPlate {
  id: string;
  image: string;
  eraBadge: string;
  period: string;
  title: string;
  summary: string;
  anchors: { year: string; label: string }[];
  examTrap: string;
}

interface LightboxState {
  title: string;
  subtitle?: string;
  kind: 'map' | 'poster' | 'story';
  mapId?: MapId;
  posterId?: PosterId;
  story?: StoryPlate;
}

/* ========================================================================== */
/* DATA: MAP 1 — KURTULUŞ SAVAŞI CEPHELERİ & MİLLÎ MÜCADELE ROTASI            */
/* ========================================================================== */
const KURTULUS_NODES: Record<string, MapNodeDetail> = {
  samsun: {
    id: 'samsun',
    title: 'Samsun’a Çıkış & Havza – Amasya Hattı',
    date: '19 Mayıs – 22 Haziran 1919',
    category: 'Millî Mücadele Başlangıç Rotası',
    commanders: 'Mustafa Kemal Paşa (9. Ordu Müfettişi), Rauf Bey, Refet Bey, Ali Fuat Paşa',
    outcome:
      'Samsun’a çıkışla fiilî direniş başladı. Havza Genelgesi’nde ilk kez işgallere karşı mitingler istendi; Amasya Genelgesi ile Kurtuluş Savaşı’nın amaç, gerekçe ve yöntemi ilan edildi ("Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır").',
    examTrap:
      'Mustafa Kemal’in askerlikten istifa ederek "sine-i millete" döndüğü an Amasya Genelgesi’nden SONRA, Erzurum Kongresi’nden ÖNCEDİR (8–9 Temmuz 1919).',
  },
  erzurum: {
    id: 'erzurum',
    title: 'Erzurum Kongresi',
    date: '23 Temmuz – 7 Ağustos 1919',
    category: 'Kongreler Dönemi',
    commanders: 'Mustafa Kemal Paşa (Kongre Başkanı), Kazım Karabekir Paşa',
    outcome:
      'Toplanış bakımından bölgesel (Doğu illeri), aldığı kararlar bakımından ULUSALDIR. İlk kez millî sınırlardan bahsedildi, manda ve himaye ilk kez reddedildi, 9 kişilik Temsil Heyeti kuruldu.',
    examTrap:
      'İlk kez "manda ve himaye" reddi Erzurum’da; KESİN reddi ise Sivas Kongresi’ndedir.',
  },
  sivas: {
    id: 'sivas',
    title: 'Sivas Kongresi',
    date: '4 – 11 Eylül 1919',
    category: 'Kongreler Dönemi',
    commanders: 'Mustafa Kemal Paşa ve Anadolu delegeleri',
    outcome:
      'Hem toplanışı hem kararları bakımından TAMAMEN ULUSALDIR. Tüm cemiyetler "Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti" çatısında birleşti; İrade-i Milliye gazetesi çıkarıldı; Ali Fuat Paşa Batı Cephesi’ne atanarak yürütme yetkisi ilk kez kullanıldı.',
    examTrap:
      'Temsil Heyeti’nin İstanbul Hükümeti’ne karşı ilk siyasi zaferi Sivas sonrası Damat Ferit’in istifası ve Amasya Görüşmeleri’dir.',
  },
  ankara: {
    id: 'ankara',
    title: 'Ankara’nın Merkez Oluşu & I. TBMM’nin Açılışı',
    date: '27 Aralık 1919 / 23 Nisan 1920',
    category: 'Millî Egemenlik Merkezi',
    commanders: 'I. TBMM (Kurucu, Olağanüstü, Güçler Birliği Meclisi)',
    outcome:
      'Ankara’nın güvenli konumu, Batı Cephesi’ne yakınlığı ve demiryolu/telgraf ağı nedeniyle merkez seçildi. 23 Nisan 1920’de açılan I. TBMM, "Hâkimiyet kayıtsız şartsız milletindir" ilkesiyle yeni Türk devletinin temellerini attı.',
    examTrap:
      'I. TBMM’nin yaptığı TEK inkılap 1 Kasım 1922’de Saltanatın Kaldırılmasıdır. Cumhuriyet’in ilanı ve diğer inkılaplar II. TBMM dönemindedir.',
  },
  dogu: {
    id: 'dogu',
    title: 'Doğu Cephesi (Kars – Sarıkamış – Gümrü)',
    date: 'Eylül – 3 Aralık 1920',
    category: 'Doğu Cephesi (Ermenistan)',
    commanders: 'Kazım Karabekir Paşa (Osmanlı’dan kalan 15. Kolordu)',
    outcome:
      'Düzenli 15. Kolordu Ermenileri yenerek Sarıkamış, Kars ve Gümrü’yü kurtardı. 3 Aralık 1920 Gümrü Antlaşması ile TBMM’nin ilk askerî ve siyasi başarısı kazanıldı; Ermenistan Sevr’i geçersiz saydı.',
    examTrap:
      'Doğu sınırımız Gümrü ile açıldı, Moskova ile şekillendi, 13 Ekim 1921 KARS Antlaşması ile KESİNLEŞTİ.',
  },
  guney: {
    id: 'guney',
    title: 'Güney Cephesi (Maraş – Antep – Urfa)',
    date: '1919 – 20 Ekim 1921',
    category: 'Güney Cephesi (Fransa & Ermeniler)',
    commanders: 'Kuvayımilliye: Sütçü İmam (Maraş), Şahin Bey (Antep), Ali Saip Bey (Urfa)',
    outcome:
      'Düzenli ordu kullanılmadan tamamen halk direnişiyle (Kuvayımilliye) savunuldu. Sakarya Zaferi sonrası imzalanan 1921 Ankara Antlaşması ile Fransa Anadolu’dan çekildi; Hatay hariç güney sınırı çizildi.',
    examTrap:
      'Güney Cephesi’nin kapanmasını sağlayan askerî zafer Sakarya Meydan Muharebesi’dir; antlaşma ise 20 Ekim 1921 Ankara Antlaşması’dır (Hatay Misak-ı Millî’den verilen ikinci tavizdir).',
  },
  bati: {
    id: 'bati',
    title: 'Batı Cephesi (İnönü → Sakarya → Büyük Taarruz → İzmir)',
    date: 'Ocak 1921 – 9 Eylül 1922',
    category: 'Batı Cephesi (Yunanistan)',
    commanders: 'İsmet Paşa (İnönü), Başkomutan Mustafa Kemal Paşa & Fevzi Çakmak (Sakarya & Büyük Taarruz)',
    outcome:
      'TBMM’nin kurduğu düzenli ordu I. ve II. İnönü’de durdurdu; Kütahya-Eskişehir sonrası Sakarya’da 1683 Viyana’dan beri süren geri çekilme sona erdi. 26 Ağustos 1922 Büyük Taarruz ve 30 Ağustos Dumlupınar ile Yunan ordusu 9 Eylül’de İzmir’den denize döküldü.',
    examTrap:
      'Mustafa Kemal’e Gazilik ve Mareşallik unvanı Büyük Taarruz’dan değil, SAKARYA Meydan Muharebesi’nden sonra (19 Eylül 1921) verildi.',
  },
  mudanya: {
    id: 'mudanya',
    title: 'Mudanya Ateşkes Antlaşması',
    date: '11 Ekim 1922',
    category: 'Diplomasi & Ateşkes',
    commanders: 'İsmet Paşa (TBMM temsilcisi) — İngiltere, Fransa, İtalya',
    outcome:
      'Kurtuluş Savaşı’nın silahlı safhası resmen bitti. İstanbul, Boğazlar ve Doğu Trakya SAVAŞ YAPILMADAN diplomasiyle kurtarıldı. Osmanlı Devleti hukuken sona erdi.',
    examTrap:
      'Mudanya görüşmelerine Yunanistan doğrudan katılmadı; Yunanistan’ı İngiltere temsil etti.',
  },
  lozan: {
    id: 'lozan',
    title: 'Lozan Barış Antlaşması',
    date: '24 Temmuz 1923',
    category: 'Bağımsızlık Tapusu',
    commanders: 'İsmet İnönü (Başdelege), Dr. Rıza Nur, Hasan Saka',
    outcome:
      'Sevr tamamen tarihe gömüldü; Kapitülasyonlar ve Düyun-ı Umumiye kesin olarak kaldırıldı; yeni Türk devletinin tam bağımsızlığı tüm dünyaca tanındı.',
    examTrap:
      'Lozan’da çözülemeyen TEK konu Irak Sınırı (Musul) oldu; 1926 Ankara Antlaşması ile İngiltere mandasındaki Irak’a bırakıldı. Boğazlar Komisyonu ise 1936 Montrö ile kaldırıldı.',
  },
};

/* ========================================================================== */
/* DATA: MAP 2 — ORTA ASYA TÜRK GÖÇ YOLLARI & İLK DEVLETLER                  */
/* ========================================================================== */
const GOC_NODES: Record<string, MapNodeDetail> = {
  otuken: {
    id: 'otuken',
    title: 'Ötüken / Orhun Havzası (Türklerin Ana Yurdu)',
    date: 'MÖ 220 – MS 840',
    category: 'Kutsal Başkent & Merkez',
    commanders: 'Asya Hunları, I. ve II. Göktürkler, Uygurlar',
    outcome:
      'Orta Asya’nın kalbi Ötüken; Asya Hunları, Göktürkler ve Uygurlara başkentlik yaptı. İklim değişikliği, kuraklık, otlak darlığı, nüfus artışı, Çin baskısı ve boylar arası mücadeleler büyük Türk göçlerini tetikledi.',
    examTrap:
      'Orhun Yazıtları (Bilge Kağan, Kültigin, Tonyukuk) I. Göktürk değil, II. Göktürk (Kutluk) Devleti dönemine aittir!',
  },
  avrupa_hun: {
    id: 'avrupa_hun',
    title: 'Kuzey-Batı Rotası: Kavimler Göçü & Avrupa Hunları',
    date: '375 – 469',
    category: 'Avrupa Göç Kolu',
    commanders: 'Balamir (Kurucu), Attila ("Tanrının Kırbacı")',
    outcome:
      '375 Kavimler Göçü ile Avrupa’nın etnik haritası değişti, Roma İmparatorluğu ikiye ayrıldı, İlk Çağ kapanıp Orta Çağ açıldı ve derebeylik (feodalite) doğdu. Attila, Doğu Roma’yı Margos ve Anatolios antlaşmalarıyla vergiye bağladı.',
    examTrap:
      'Kavimler Göçü’nün Avrupa’daki siyasi sonucu: Merkezi krallıklar zayıfladı, Feodalite (Derebeylik) güçlendi ve Skolastik Düşünce egemen oldu.',
  },
  karadeniz: {
    id: 'karadeniz',
    title: 'Karadeniz Kuzeyi: Hazarlar, Peçenekler, Kıpçaklar, Bulgarlar',
    date: 'VII. – XIII. Yüzyıl',
    category: 'Bozkır & Ticaret Kolu',
    commanders: 'Hazar Hakanlığı (Musevi tek Türk devleti), İtil & Tuna Bulgarları',
    outcome:
      'Hazarlar "Hazar Barış Çağı"nı kurdu ve Müslüman Arap ordularının Kafkasya’dan kuzeye ilerleyişini durdurdu. Peçenekler ve Uzlar, 1071 Malazgirt’te Bizans ordusundan Selçuklu safına geçerek zaferde kilit rol oynadı.',
    examTrap:
      'Peçenekler devlet kuramayan boydur; Kıpçaklar (Kumanlar) ise Dede Korkut hikâyelerine ve Codex Cumanicus sözlüğüne konu olmuştur.',
  },
  talas_selcuklu: {
    id: 'talas_selcuklu',
    title: 'Güney-Batı (Türk-İslam) Hattı: 751 Talas → Karahanlı → Gazneli → Selçuklu',
    date: '751 – 1157',
    category: 'Türk-İslam Sentezi',
    commanders: 'Karluklar (751 Talas), Satuk Buğra Han, Gazneli Mahmut, Tuğrul-Çağrı Beyler',
    outcome:
      '751 Talas Savaşı’nda Karlukların Abbasileri desteklemesiyle Türklerin İslamiyet’e kitleler hâlinde geçişi başladı. Karahanlılar Orta Asya’da ilk Müslüman Türk devleti oldu; Gazneli Mahmut "Sultan" unvanını kullanan ilk Türk hükümdarı oldu.',
    examTrap:
      'İslamiyet’i kabul eden İLK Türk boyu Karluklar, İLK Türk devleti İtil Bulgarları, Orta Asya’daki ilk Müslüman Türk devleti ise Karahanlılardır.',
  },
  malazgirt: {
    id: 'malazgirt',
    title: '1071 Malazgirt & 1176 Miryokefalon (Anadolu’nun Türkleşmesi)',
    date: '1071 → 1176',
    category: 'Anadolu’nun Fethi & Yurt Tutuşu',
    commanders: 'Sultan Alparslan (1071) & II. Kılıç Arslan (1176)',
    outcome:
      '1071 Malazgirt ile Anadolu’nun kapıları Türklere açıldı ve I. Beylikler (Saltuklu, Mengücek, Danişment, Artuklu, Çaka) kuruldu. 1176 Miryokefalon ile Anadolu’nun KESİN olarak Türk yurdu olduğu Bizans’a kabul ettirildi.',
    examTrap:
      '1048 Pasinler (ilk Büyük Selçuklu-Bizans savaşı) — 1071 Malazgirt (yurt açan) — 1176 Miryokefalon (yurt tutan) üçlüsünü karıştırma!',
  },
  asya_uygur: {
    id: 'asya_uygur',
    title: 'Doğu / Güney Kolu: Asya Hunları & Uygurlar',
    date: 'MÖ 209 (Mete Han) / 744 (Uygurlar)',
    category: 'Teşkilat & Yerleşik Medeniyet',
    commanders: 'Mete Han (Onlu Sistem), Kutluk Bilge Kül Kağan, Bögü Kağan',
    outcome:
      'Mete Han MÖ 209’da düzenli ordu ve Onlu Sistem’i kurdu (Türk Kara Kuvvetleri’nin kuruluşu). Uygurlar ise Manihaizm’i kabul ederek yerleşik hayata geçen, şehir kuran, matbaa ve kâğıt kullanan İLK Türk devleti oldu.',
    examTrap:
      'Yerleşik hayata geçmenin göstergeleri: Tarım aletleri, sulama kanalları, freskler, kütüphane ve şehir surlarıdır. Hayvancılık ve taşınabilir çadır/halı göçebe göstergesidir.',
  },
};

/* ========================================================================== */
/* DATA: MAP 3 — I. DÜNYA SAVAŞI OSMANLI CEPHELERİ (1914–1918)                */
/* ========================================================================== */
const WW1_NODES: Record<string, MapNodeDetail> = {
  kafkas: {
    id: 'kafkas',
    title: 'Kafkas Cephesi (Taarruz — Şifre: KK)',
    date: '1914 – 3 Mart 1918',
    category: 'Taarruz Cephesi',
    commanders: 'Enver Paşa (Sarıkamış), Mustafa Kemal Paşa (Muş ve Bitlis’i geri aldı)',
    outcome:
      'Osmanlı’nın açtığı İLK cephedir. Sarıkamış Harekâtı ağır kış şartlarıyla sonuçsuz kaldı; ancak 1917 Bolşevik İhtilali sonrası Rusya 3 Mart 1918 Brest-Litovsk Antlaşması ile Kars, Ardahan ve Batum’u (Elviye-i Selase) Osmanlı’ya geri verdi.',
    examTrap:
      'Osmanlı’nın yenildiği hâlde TOPRAK KAZANDIĞI tek cephe Kafkas Cephesi’dir! Ayrıca 1915 Tehcir (Sevk ve İskân) Kanunu bu cephedeki güvenlik gerekçesiyle çıkarıldı.',
  },
  kanal: {
    id: 'kanal',
    title: 'Kanal (Süveyş) Cephesi (Taarruz — Şifre: KK)',
    date: '1915 – 1916',
    category: 'Taarruz Cephesi',
    commanders: 'Cemal Paşa (4. Ordu Komutanı)',
    outcome:
      'Almanya’nın isteğiyle İngiltere’nin Hindistan sömürge yolunu kesmek ve Mısır’ı geri almak amacıyla açıldı. Çöl şartları ve ikmal yetersizliği nedeniyle başarısız olundu; İngilizler Sina’ya ilerledi.',
    examTrap:
      'Taarruz cephelerinin şifresi "KK"dir: Kafkas ve Kanal. Diğer tüm ana cepheler savunmadır.',
  },
  canakkale: {
    id: 'canakkale',
    title: 'Çanakkale Cephesi (Tek Başarılı Savunma!)',
    date: '18 Mart 1915 – Ocak 1916',
    category: 'Savunma Cephesi (Zafer)',
    commanders: 'Cevat Paşa (18 Mart Kahramanı), Albay Mustafa Kemal (Anafartalar, Conkbayırı, Arıburnu)',
    outcome:
      'İtilaf Devletleri’nin İstanbul’u alıp Rusya’ya yardım götürme planı bozuldu. I. Dünya Savaşı en az 2 yıl uzadı, Bulgaristan İttifak grubuna katıldı, Çarlık Rusya yıkılışa sürüklendi ve Mustafa Kemal tüm yurtta tanındı.',
    examTrap:
      'Mustafa Kemal’in "Ben size taarruzu değil, ölmeyi emrediyorum!" sözü Sakarya’da değil, ÇANAKKALE (Arıburnu/Conkbayırı) cephesinde söylenmiştir.',
  },
  irak: {
    id: 'irak',
    title: 'Irak Cephesi (Kut’ül Amare Zaferi)',
    date: '1914 – 1918',
    category: 'Savunma Cephesi',
    commanders: 'Halil Kut Paşa (Kut’ül Amare Kahramanı)',
    outcome:
      'İngilizler Musul-Abadan petrollerini ele geçirmek için Basra’dan saldırdı. 29 Nisan 1916’da Halil Kut Paşa, Kut’ül Amare’de İngiliz General Townshend ve 13 bin askerini esir aldı; ancak İngiliz takviyeleriyle Bağdat kaybedildi.',
    examTrap:
      'Kut’ül Amare zaferi Irak Cephesi’ndedir; Hicaz-Yemen’deki Medine Müdafaası (Fahrettin Paşa) ile karıştırılmamalıdır.',
  },
  hicaz: {
    id: 'hicaz',
    title: 'Hicaz – Yemen Cephesi (Medine Müdafaası)',
    date: '1914 – 1919',
    category: 'Savunma Cephesi',
    commanders: 'Fahrettin Paşa ("Çöl Kaplanı" / "Medine Müdafii")',
    outcome:
      'Kutsal toprakları (Mekke-Medine) İngilizler ve onlarla iş birliği yapan Şerif Hüseyin’e karşı savunmak için açıldı. Fahrettin Paşa, Mondros’tan sonra bile 72 gün Medine’yi teslim etmedi.',
    examTrap:
      'Şerif Hüseyin’in İngilizlerle yaptığı McMahon Antlaşması ve Arap isyanları, "Ümmetçilik (İslamcılık)" fikir akımının geçerliliğini yitirdiğini kanıtladı.',
  },
  suriye: {
    id: 'suriye',
    title: 'Suriye – Filistin Cephesi',
    date: '1917 – 1918',
    category: 'Savunma Cephesi',
    commanders: 'Mustafa Kemal Paşa (7. Ordu ve Yıldırım Orduları Grup Komutanı)',
    outcome:
      'Kanal yenilgisi sonrası kuzeye ilerleyen İngiliz ordusuna karşı savunma yapıldı. Mustafa Kemal, Halep’in kuzeyinde İngiliz ilerleyişini durdurarak Anadolu’nun güney sınırını korudu.',
    examTrap:
      'Mustafa Kemal’in I. Dünya Savaşı’nda sırasıyla görev yaptığı 3 cephe: Çanakkale → Kafkas → Suriye-Filistin (Şifre: ÇKS).',
  },
  yardim: {
    id: 'yardim',
    title: 'Müttefiklere Yardım Cepheleri (Galiçya · Romanya · Makedonya)',
    date: '1915 – 1918',
    category: 'Sınır Dışı Yardım',
    commanders: 'Osmanlı 15. ve 20. Kolorduları',
    outcome:
      'Osmanlı sınırları dışında, müttefikler Almanya, Avusturya-Macaristan ve Bulgaristan’a destek amacıyla asker gönderildi.',
    examTrap:
      'Yardım cephelerinin şifresi sonu "-YA" ile bitenlerdir: GaliçYA, RomanYA, MakedonYA!',
  },
  mondros: {
    id: 'mondros',
    title: 'Mondros Ateşkes Antlaşması (Limni Adası)',
    date: '30 Ekim 1918',
    category: 'Osmanlı’nın Fiilen Sona Ermesi',
    commanders: 'Rauf Orbay (Osmanlı) — Amiral Calthorpe (İngiltere)',
    outcome:
      'Osmanlı orduları terhis edildi, haberleşme ve ulaşım İtilaf denetimine geçti. 7. Madde ("Güvenlik tehdidi olan her yer işgal edilebilir") tüm Anadolu’yu, 24. Madde ("Vilayet-i Sitte") ise Doğu’da Ermeni devletini hedef aldı.',
    examTrap:
      'Mondros sonrası İLK işgal edilen yer 3 Kasım 1918’de MUSUL (İngiltere), Anadolu’da ilk işgal edilen yer ise Hatay-Dörtyol (Fransa) oldu.',
  },
};

/* ========================================================================== */
/* DATA: SECTION C — 6 RESİMLİ HİKÂYE KARTI                                   */
/* ========================================================================== */
const STORY_PLATES: StoryPlate[] = [
  {
    id: 'turk-tarihi',
    image: '/images/history/turk-tarihi.jpg',
    eraBadge: '1. Dönem',
    period: 'MÖ 220 – 1308',
    title: 'İslamiyet Öncesi & Türk-İslam: Ötüken’den Anadolu’ya',
    summary:
      'Orta Asya bozkırlarında Mete Han’ın Onlu Sistemi ile teşkilatlanan Türkler; Göktürklerle milli alfabeye, Uygurlarla yerleşik hayata geçti. 751 Talas ile başlayan Türk-İslam sentezi, 1071 Malazgirt ve 1176 Miryokefalon ile Anadolu’yu ebedî yurt yaptı.',
    anchors: [
      { year: 'MÖ 209', label: 'Mete Han & Onlu Sistem' },
      { year: '751', label: 'Talas Savaşı (Türk-İslam)' },
      { year: '1071', label: 'Malazgirt (Kapı Açıldı)' },
      { year: '1176', label: 'Miryokefalon (Kesin Yurt)' },
    ],
    examTrap:
      'Orhun Yazıtları II. Göktürk dönemindedir; "Kut" anlayışı ise taht kavgalarına yol açarak devletlerin kısa ömürlü olmasına neden olmuştur.',
  },
  {
    id: 'osmanli-medeniyet',
    image: '/images/history/osmanli-medeniyet.jpg',
    eraBadge: '2. Dönem',
    period: '1299 – 1908',
    title: 'Osmanlı Kültür, Medeniyet & Islahatlar',
    summary:
      'Divan-ı Hümayun’un Seyfiye-İlmiye-Kalemiye dengesi ve Tımar sistemiyle üç kıtaya hükmeden Osmanlı; 1718 Lale Devri ile Batı’ya açıldı, 1839 Tanzimat ve 1876 Kanun-ı Esasi ile anayasal sürece adım attı.',
    anchors: [
      { year: '1453', label: 'İstanbul’un Fethi' },
      { year: '1718', label: 'Lale Devri (İlk Batılılaşma)' },
      { year: '1839', label: 'Tanzimat (Hukuk Üstünlüğü)' },
      { year: '1876', label: 'I. Meşrutiyet & İlk Anayasa' },
    ],
    examTrap:
      'Lale Devri’nde ASKERÎ ıslahat yoktur; padişahın yetkilerini kısıtlayan İLK belge ise Tanzimat değil, 1808 Sened-i İttifak’tır.',
  },
  {
    id: 'birinci-dunya',
    image: '/images/history/birinci-dunya.jpg',
    eraBadge: '3. Dönem',
    period: '1914 – 1918',
    title: 'I. Dünya Savaşı & 1915 Çanakkale Destanı',
    summary:
      'Kafkas ve Kanal taarruzlarıyla başlayan cepheler zincirinde 1915 Çanakkale Zaferi savaşın seyrini değiştirdi ve Mustafa Kemal’i tarih sahnesine çıkardı. 30 Ekim 1918 Mondros ile Osmanlı fiilen sona erdi.',
    anchors: [
      { year: '18 Mart 1915', label: 'Çanakkale Deniz Zaferi' },
      { year: '1916', label: 'Kut’ül Amare (Irak)' },
      { year: '3 Mart 1918', label: 'Brest-Litovsk (Kars-Ardahan)' },
      { year: '30 Ekim 1918', label: 'Mondros (Md. 7 & 24)' },
    ],
    examTrap:
      'Mustafa Kemal’in I. Dünya Savaşı’ndaki görev sırası: Çanakkale → Kafkas → Suriye-Filistin (Şifre: ÇKS).',
  },
  {
    id: 'milli-mucadele',
    image: '/images/history/milli-mucadele.jpg',
    eraBadge: '4. Dönem',
    period: '1919 – 1920',
    title: 'Millî Mücadele Hazırlık & 23 Nisan 1920 I. TBMM',
    summary:
      '19 Mayıs 1919’da Samsun’a çıkışla başlayan bağımsızlık yürüyüşü; Amasya’da programı çizdi, Erzurum ve Sivas’ta millet iradesini birleştirdi ve 23 Nisan 1920’de Ankara’da I. TBMM’nin açılışıyla yeni devleti kurdu.',
    anchors: [
      { year: '19 Mayıs 1919', label: 'Samsun’a Çıkış' },
      { year: '22 Haz 1919', label: 'Amasya Genelgesi' },
      { year: '4 Eyl 1919', label: 'Sivas Kongresi' },
      { year: '23 Nis 1920', label: 'I. TBMM’nin Açılışı' },
    ],
    examTrap:
      'Erzurum Kongresi toplanış bakımından bölgesel, kararları bakımından ULUSALDIR. I. TBMM’nin yaptığı tek inkılap Saltanatın kaldırılmasıdır.',
  },
  {
    id: 'kurtulus-cepheler',
    image: '/images/history/kurtulus-cepheler.jpg',
    eraBadge: '5. Dönem',
    period: '1920 – 1923',
    title: 'Kurtuluş Savaşı Cepheleri & Lozan Barışı',
    summary:
      'Doğu’da 15. Kolordu (Gümrü), Güney’de Kuvayımilliye (1921 Ankara), Batı’da ise İnönü, Sakarya ve Büyük Taarruz zaferleriyle vatan kurtarıldı. Mudanya ile silahlar sustu, 24 Temmuz 1923 Lozan ile tam bağımsızlık tescillendi.',
    anchors: [
      { year: '3 Ara 1920', label: 'Gümrü (İlk Siyasi Zafer)' },
      { year: '13 Eyl 1921', label: 'Sakarya (Geri Çekiliş Bitti)' },
      { year: '30 Ağu 1922', label: 'Büyük Taarruz / Dumlupınar' },
      { year: '24 Tem 1923', label: 'Lozan Barış Antlaşması' },
    ],
    examTrap:
      'Lozan’da çözülemeyip sonraya bırakılan TEK mesele Irak Sınırı (Musul) oldu; 1926 Ankara Antlaşması ile sonuçlandı.',
  },
  {
    id: 'cumhuriyet-inkilap',
    image: '/images/history/cumhuriyet-inkilap.jpg',
    eraBadge: '6. Dönem',
    period: '1923 – 1938',
    title: 'Cumhuriyet İnkılapları & 1923–1938 Dış Politika',
    summary:
      '29 Ekim 1923’te Cumhuriyet’in ilanı ve 3 Mart 1924 devrimleriyle laik-çağdaş hukuk devleti inşa edildi. 1926 Medeni Kanun, 1928 Harf İnkılabı ve 1936 Montrö ile Türkiye hem içeride hem dışarıda tam egemenliğini pekiştirdi.',
    anchors: [
      { year: '29 Ekim 1923', label: 'Cumhuriyet’in İlanı' },
      { year: '3 Mart 1924', label: 'Halifelik & Tevhid-i Tedrisat' },
      { year: '1926 / 1928', label: 'Medeni Kanun & Yeni Harfler' },
      { year: '1936 / 1939', label: 'Montrö & Hatay’ın Katılımı' },
    ],
    examTrap:
      'Türk Medeni Kanunu (1926) kadınlara siyasi haklar DEĞİL, sosyal-ekonomik haklar verdi. Siyasi haklar 1930-33-34’te (Şifre: 034 BMV) tanındı.',
  },
];

/* ========================================================================== */
/* COMPONENT: MAP 1 — KURTULUŞ SAVAŞI RELIEF MAP + SVG OVERLAY                */
/* ========================================================================== */
const KurtulusReliefMap: React.FC<{
  selectedId: string;
  onSelect: (id: string) => void;
  highContrast: boolean;
}> = ({ selectedId, onSelect, highContrast }) => {
  const pill = (
    id: string,
    x: number,
    y: number,
    label: string,
    sub: string,
    tone: 'gold' | 'navy' | 'emerald' | 'rose' | 'indigo'
  ) => {
    const active = selectedId === id;
    const fills: Record<typeof tone, { bg: string; border: string; text: string }> = {
      gold: {
        bg: active ? '#9E7B2F' : '#FFFFFF',
        border: '#9E7B2F',
        text: active ? '#FFFFFF' : '#1E3A5F',
      },
      navy: {
        bg: active ? '#1E3A5F' : '#FFFFFF',
        border: '#1E3A5F',
        text: active ? '#FFFFFF' : '#1E3A5F',
      },
      emerald: {
        bg: active ? '#059669' : '#FFFFFF',
        border: '#059669',
        text: active ? '#FFFFFF' : '#065F46',
      },
      rose: {
        bg: active ? '#BE123C' : '#FFFFFF',
        border: '#BE123C',
        text: active ? '#FFFFFF' : '#881337',
      },
      indigo: {
        bg: active ? '#4338CA' : '#FFFFFF',
        border: '#4338CA',
        text: active ? '#FFFFFF' : '#312E81',
      },
    };
    const palette = fills[tone];
    const width = Math.max(label.length * 7.2 + 22, sub.length * 5.8 + 20, 96);

    return (
      <g
        key={id}
        transform={`translate(${x}, ${y})`}
        onClick={() => onSelect(id)}
        className="cursor-pointer transition-transform"
        role="button"
        tabIndex={0}
        aria-label={`${label} (${sub})`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        {active && (
          <circle cx="0" cy="0" r="14" fill={palette.border} fillOpacity="0.28" />
        )}
        <circle
          cx="0"
          cy="0"
          r={active ? 7 : 5.5}
          fill={palette.border}
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <g transform="translate(0, -34)">
          <rect
            x={-width / 2}
            y="0"
            width={width}
            height="27"
            rx="7"
            fill={palette.bg}
            fillOpacity={active ? 0.98 : 0.95}
            stroke={palette.border}
            strokeWidth={active ? 2.2 : 1.4}
          />
          <text
            x="0"
            y="12"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={palette.text}
          >
            {label}
          </text>
          <text
            x="0"
            y="22.5"
            textAnchor="middle"
            fontSize="8.3"
            fontWeight="600"
            fill={active ? '#F8FAFC' : '#475569'}
          >
            {sub}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E6E2DA] dark:border-slate-700 bg-[#1E3A5F]">
      <img
        src="/images/history/anadolu-kabartma-harita.jpg"
        alt="Anadolu Kabartma Haritası — Kurtuluş Savaşı Cepheleri ve Millî Mücadele Rotası"
        className="absolute inset-0 h-full w-full object-cover select-none"
      />
      {/* Optional Contrast Scrim */}
      <div
        className={`absolute inset-0 transition-opacity pointer-events-none ${
          highContrast ? 'bg-slate-950/38' : 'bg-slate-950/14'
        }`}
      />

      <svg
        viewBox="0 0 1000 562"
        className="relative z-10 h-full w-full select-none"
        role="img"
        aria-label="Kurtuluş Savaşı Cepheleri ve Millî Mücadele Rotası Haritası"
      >
        <defs>
          <marker
            id="k-arrow-gold"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
          <marker
            id="k-arrow-rose"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#E11D48" />
          </marker>
          <marker
            id="k-arrow-emerald"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
          </marker>
        </defs>

        {/* Legend Card (Top-Right) */}
        <g transform="translate(744, 16)">
          <rect
            width="240"
            height="72"
            rx="10"
            fill="#0F172A"
            fillOpacity="0.82"
            stroke="#F3DE9A"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <text x="12" y="18" fontSize="9.5" fontWeight="800" fill="#F3DE9A" letterSpacing="0.8">
            HARİTA LEJANDI (1919–1923)
          </text>
          <line x1="12" y1="32" x2="36" y2="32" stroke="#F59E0B" strokeWidth="3" strokeDasharray="5 3" />
          <text x="44" y="35.5" fontSize="9.5" fontWeight="600" fill="#FFFFFF">
            Millî Mücadele Rotası (Samsun→Ankara)
          </text>
          <line x1="12" y1="48" x2="36" y2="48" stroke="#E11D48" strokeWidth="3.2" />
          <text x="44" y="51.5" fontSize="9.5" fontWeight="600" fill="#FFFFFF">
            Batı Cephesi &amp; Büyük Taarruz
          </text>
          <circle cx="24" cy="62" r="4.5" fill="#059669" />
          <text x="44" y="65" fontSize="9.5" fontWeight="600" fill="#FFFFFF">
            Doğu &amp; Güney Cepheleri / Diplomasi
          </text>
        </g>

        {/* Shaded Front Zone Ellipses */}
        {/* Batı Cephesi Zone */}
        <ellipse
          cx="306"
          cy="312"
          rx="116"
          ry="58"
          fill="#E11D48"
          fillOpacity="0.16"
          stroke="#E11D48"
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />
        {/* Doğu Cephesi Zone */}
        <ellipse
          cx="836"
          cy="218"
          rx="72"
          ry="44"
          fill="#059669"
          fillOpacity="0.18"
          stroke="#059669"
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />
        {/* Güney Cephesi Zone */}
        <ellipse
          cx="652"
          cy="396"
          rx="74"
          ry="36"
          fill="#4338CA"
          fillOpacity="0.18"
          stroke="#4338CA"
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />

        {/* GOLD DASHED ROUTE: Samsun -> Havza -> Amasya -> Erzurum -> Sivas -> Ankara */}
        <path
          d="M 576 176 L 560 202 L 574 224 Q 685 215 772 240"
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.55"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 576 176 L 560 202 L 574 224 Q 685 215 772 240"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="3.2"
          strokeDasharray="8 5"
          markerEnd="url(#k-arrow-gold)"
        />

        {/* Erzurum -> Sivas -> Ankara */}
        <path
          d="M 768 244 Q 690 278 624 266 L 464 266"
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.55"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 768 244 Q 690 278 624 266 L 464 266"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="3.2"
          strokeDasharray="8 5"
          markerEnd="url(#k-arrow-gold)"
        />

        {/* BATI CEPHESİ TAARRUZ OKU: Sakarya -> Dumlupınar -> İzmir (9 Eylül) */}
        <path
          d="M 412 282 Q 368 308 332 326 Q 274 342 214 338"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.7"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 412 282 Q 368 308 332 326 Q 274 342 214 338"
          fill="none"
          stroke="#E11D48"
          strokeWidth="3.6"
          markerEnd="url(#k-arrow-rose)"
        />

        {/* DOĞU CEPHESİ OKU: Erzurum -> Kars / Gümrü */}
        <path
          d="M 786 236 L 852 204"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M 786 236 L 852 204"
          fill="none"
          stroke="#059669"
          strokeWidth="3"
          markerEnd="url(#k-arrow-emerald)"
        />

        {/* Lozan Diplomatic Arrow (towards Switzerland, top-left) */}
        <path
          d="M 272 224 Q 185 160 112 96"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.6"
          strokeWidth="2.5"
          strokeDasharray="5 5"
        />

        {/* Minor waypoint dots: Havza & Amasya */}
        <circle cx="560" cy="202" r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="574" cy="224" r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
        <text
          x="546"
          y="214"
          textAnchor="end"
          fontSize="9"
          fontWeight="800"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.5"
          paintOrder="stroke"
        >
          Havza · Amasya
        </text>

        {/* CLICKABLE NODES */}
        {pill('samsun', 576, 174, 'Samsun', '19 Mayıs 1919', 'gold')}
        {pill('erzurum', 772, 242, 'Erzurum', '23 Tem 1919', 'gold')}
        {pill('sivas', 620, 266, 'Sivas', '4 Eylül 1919', 'gold')}
        {pill('ankara', 454, 266, 'Ankara · I. TBMM', '23 Nisan 1920', 'navy')}
        {pill('dogu', 862, 200, 'Doğu Cephesi', 'Kars · Gümrü 1920', 'emerald')}
        {pill('guney', 652, 396, 'Güney Cephesi', 'Maraş-Antep-Urfa · 1921', 'indigo')}
        {pill('bati', 316, 336, 'Batı Cephesi', 'İnönü → Sakarya → 9 Eyl İzmir', 'rose')}
        {pill('mudanya', 274, 226, 'Mudanya', '11 Ekim 1922', 'navy')}
        {pill('lozan', 112, 92, '← Lozan Barışı', '24 Temmuz 1923', 'navy')}
      </svg>
    </div>
  );
};

/* ========================================================================== */
/* COMPONENT: MAP 2 — ORTA ASYA TÜRK GÖÇ YOLLARI & İLK DEVLETLER              */
/* ========================================================================== */
const OrtaAsyaGocMap: React.FC<{
  selectedId: string;
  onSelect: (id: string) => void;
}> = ({ selectedId, onSelect }) => {
  const nodeBadge = (
    id: string,
    x: number,
    y: number,
    title: string,
    sub: string,
    accent: string
  ) => {
    const active = selectedId === id;
    const w = Math.max(title.length * 7 + 22, sub.length * 5.8 + 18, 114);
    return (
      <g
        key={id}
        transform={`translate(${x}, ${y})`}
        onClick={() => onSelect(id)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`${title} ${sub}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        {active && <circle cx="0" cy="0" r="15" fill={accent} fillOpacity="0.26" />}
        <circle
          cx="0"
          cy="0"
          r={active ? 7.5 : 5.5}
          fill={accent}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <g transform="translate(0, -35)">
          <rect
            x={-w / 2}
            y="0"
            width={w}
            height="28"
            rx="7"
            fill={active ? accent : '#FFFFFF'}
            stroke={accent}
            strokeWidth={active ? 2.2 : 1.4}
          />
          <text
            x="0"
            y="12.5"
            textAnchor="middle"
            fontSize="10.2"
            fontWeight="800"
            fill={active ? '#FFFFFF' : '#1E3A5F'}
          >
            {title}
          </text>
          <text
            x="0"
            y="23"
            textAnchor="middle"
            fontSize="8.3"
            fontWeight="600"
            fill={active ? '#F8FAFC' : '#475569'}
          >
            {sub}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#E6E2DA] dark:border-slate-700 bg-[#DCE7F0]">
      <svg
        viewBox="0 0 1000 520"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Orta Asya Türk Göç Yolları ve İlk Devletler Haritası"
      >
        <defs>
          <linearGradient id="goc-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D7E5F0" />
            <stop offset="100%" stopColor="#C3D8E8" />
          </linearGradient>
          <radialGradient id="otuken-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </radialGradient>
          <marker id="g-arrow-navy" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E3A5F" />
          </marker>
          <marker id="g-arrow-teal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
          </marker>
          <marker id="g-arrow-gold" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
          </marker>
          <marker id="g-arrow-rose" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#BE123C" />
          </marker>
        </defs>

        {/* Ocean / Sea Base */}
        <rect width="1000" height="520" fill="url(#goc-sea)" />

        {/* Subtle Graticule */}
        <g stroke="#94A3B8" strokeOpacity="0.28" strokeWidth="0.8" strokeDasharray="4 4">
          <line x1="0" y1="130" x2="1000" y2="130" />
          <line x1="0" y1="260" x2="1000" y2="260" />
          <line x1="0" y1="390" x2="1000" y2="390" />
          <line x1="250" y1="0" x2="250" y2="520" />
          <line x1="500" y1="0" x2="500" y2="520" />
          <line x1="750" y1="0" x2="750" y2="520" />
        </g>

        {/* Stylized Eurasia Parchment Landmass */}
        <path
          d="M 28 85 L 180 65 L 390 48 L 690 44 L 962 66 L 976 280 L 920 388 L 835 450 L 735 446 L 665 390 L 570 432 L 462 418 L 392 436 L 315 395 L 250 382 L 195 366 L 146 312 L 108 320 L 54 282 L 24 210 Z"
          fill="#F4EFE3"
          stroke="#C8BFA8"
          strokeWidth="1.6"
        />

        {/* Inland Seas: Black Sea, Caspian Sea, Aral, Mediterranean */}
        {/* Karadeniz */}
        <ellipse cx="290" cy="272" rx="64" ry="28" fill="#B9D3E6" stroke="#85A9C4" strokeWidth="1.2" />
        <text x="290" y="275" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3B617F" letterSpacing="1.2">
          KARADENİZ
        </text>
        {/* Hazar Denizi */}
        <path
          d="M 442 232 Q 466 244 462 290 Q 456 326 436 330 Q 422 308 426 266 Q 428 240 442 232 Z"
          fill="#B9D3E6"
          stroke="#85A9C4"
          strokeWidth="1.2"
        />
        <text x="444" y="286" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3B617F" transform="rotate(-82 444 286)">
          HAZAR
        </text>
        {/* Akdeniz */}
        <path
          d="M 40 370 Q 175 368 270 392 Q 332 414 344 446 L 40 446 Z"
          fill="#B9D3E6"
          stroke="#85A9C4"
          strokeWidth="1.2"
        />
        <text x="172" y="420" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3B617F" letterSpacing="2">
          AKDENİZ
        </text>

        {/* Mountain Hatchings (Altay / Tanrı / Kafkas / Toros) */}
        <g fill="none" stroke="#B7A98B" strokeWidth="1.4" strokeLinecap="round">
          {/* Altay & Tanrı Dağları */}
          <path d="M 650 225 l 8 -12 l 8 12 m 6 0 l 8 -14 l 8 14 m 6 0 l 8 -11 l 8 11" />
          <path d="M 595 275 l 8 -12 l 8 12 m 6 0 l 8 -12 l 8 12" />
          {/* Kafkaslar */}
          <path d="M 358 292 l 6 -9 l 6 9 m 5 0 l 6 -10 l 6 10" />
        </g>

        {/* Region Geography Labels */}
        <g fill="#7C7058" fontSize="10" fontWeight="700" letterSpacing="1.6" opacity="0.72">
          <text x="122" y="180">AVRUPA</text>
          <text x="275" y="348">ANADOLU</text>
          <text x="540" y="355">İRAN / HORASAN</text>
          <text x="862" y="330">ÇİN</text>
          <text x="720" y="140">SİBİRYA BOZKIRLARI</text>
        </g>

        {/* Ötüken Glowing Hub */}
        <circle cx="745" cy="212" r="56" fill="url(#otuken-glow)" />

        {/* DIRECTIONAL MIGRATION ARROWS */}
        {/* 1. Kuzey-Batı: Kavimler Göçü 375 -> Avrupa Hun */}
        <path
          d="M 730 198 Q 470 96 164 166"
          fill="none"
          stroke="#1E3A5F"
          strokeWidth="3.4"
          markerEnd="url(#g-arrow-navy)"
        />
        <text x="442" y="118" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E3A5F">
          Kuzey-Batı Kolu · 375 Kavimler Göçü
        </text>

        {/* 2. Batı / Karadeniz Kuzeyi: Hazarlar, Peçenekler, Kıpçaklar */}
        <path
          d="M 728 212 Q 550 184 342 222"
          fill="none"
          stroke="#0F766E"
          strokeWidth="3"
          strokeDasharray="7 4"
          markerEnd="url(#g-arrow-teal)"
        />

        {/* 3. Güney-Batı (Türk-İslam Hattı): Ötüken -> 751 Talas -> Selçuklu -> 1071 Malazgirt */}
        <path
          d="M 735 224 Q 655 292 558 312 Q 450 342 320 330"
          fill="none"
          stroke="#B45309"
          strokeWidth="3.8"
          markerEnd="url(#g-arrow-gold)"
        />
        <text x="530" y="344" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#92400E">
          Türk-İslam Hattı: 751 Talas → Karahanlı → Büyük Selçuklu → 1071 Malazgirt
        </text>

        {/* 4. Doğu / Güney: Asya Hun & Uygurlar */}
        <path
          d="M 756 222 Q 815 245 858 274"
          fill="none"
          stroke="#BE123C"
          strokeWidth="3"
          markerEnd="url(#g-arrow-rose)"
        />

        {/* Compass Rose (Bottom Right) */}
        <g transform="translate(932, 466)" stroke="#1E3A5F" strokeOpacity="0.65">
          <circle r="24" fill="#FFFFFF" fillOpacity="0.7" strokeWidth="1.2" />
          <path d="M 0 -19 L 4 0 L 0 19 L -4 0 Z" fill="#1E3A5F" />
          <path d="M -19 0 L 0 -4 L 19 0 L 0 4 Z" fill="#9E7B2F" />
          <text x="0" y="-27" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1E3A5F" stroke="none">
            K
          </text>
        </g>

        {/* CLICKABLE NODES */}
        {nodeBadge('otuken', 745, 212, 'Ötüken / Orhun', 'Ana Yurt (MÖ 220–840)', '#9E7B2F')}
        {nodeBadge('avrupa_hun', 156, 172, 'Avrupa Hun Devleti', '375 Kavimler Göçü · Attila', '#1E3A5F')}
        {nodeBadge('karadeniz', 330, 224, 'Karadeniz Kuzeyi', 'Hazar · Peçenek · Kıpçak', '#0F766E')}
        {nodeBadge('talas_selcuklu', 562, 308, '751 Talas & Türk-İslam', 'Karahanlı · Gazneli · Selçuklu', '#B45309')}
        {nodeBadge('malazgirt', 312, 330, 'Anadolu: 1071 & 1176', 'Malazgirt → Miryokefalon', '#B45309')}
        {nodeBadge('asya_uygur', 866, 282, 'Asya Hun & Uygurlar', 'MÖ 209 Mete Han · 744 Yerleşik', '#BE123C')}
      </svg>
    </div>
  );
};

/* ========================================================================== */
/* COMPONENT: MAP 3 — I. DÜNYA SAVAŞI OSMANLI CEPHELERİ (1914–1918)           */
/* ========================================================================== */
const WorldWarOneMap: React.FC<{
  selectedId: string;
  onSelect: (id: string) => void;
}> = ({ selectedId, onSelect }) => {
  const pin = (
    id: string,
    x: number,
    y: number,
    label: string,
    sub: string,
    kind: 'taarruz' | 'savunma' | 'yardim' | 'mondros'
  ) => {
    const active = selectedId === id;
    const colors = {
      taarruz: '#DC2626',
      savunma: '#1E3A5F',
      yardim: '#9E7B2F',
      mondros: '#7C3AED',
    };
    const accent = colors[kind];
    const w = Math.max(label.length * 7.1 + 22, sub.length * 5.7 + 18, 108);

    return (
      <g
        key={id}
        transform={`translate(${x}, ${y})`}
        onClick={() => onSelect(id)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`${label} ${sub}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        {active && <circle cx="0" cy="0" r="15" fill={accent} fillOpacity="0.26" />}
        <circle
          cx="0"
          cy="0"
          r={active ? 7.5 : 5.5}
          fill={accent}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <g transform="translate(0, -34)">
          <rect
            x={-w / 2}
            y="0"
            width={w}
            height="27"
            rx="7"
            fill={active ? accent : '#FFFFFF'}
            stroke={accent}
            strokeWidth={active ? 2.2 : 1.5}
          />
          <text
            x="0"
            y="12"
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill={active ? '#FFFFFF' : '#0F172A'}
          >
            {label}
          </text>
          <text
            x="0"
            y="22.5"
            textAnchor="middle"
            fontSize="8.2"
            fontWeight="600"
            fill={active ? '#F8FAFC' : '#475569'}
          >
            {sub}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#E6E2DA] dark:border-slate-700 bg-[#DCE7F0]">
      <svg
        viewBox="0 0 1000 520"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="I. Dünya Savaşı Osmanlı Cepheleri Haritası (1914-1918)"
      >
        <defs>
          <marker id="w-arrow-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
          </marker>
          <marker id="w-arrow-navy" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E3A5F" />
          </marker>
        </defs>

        {/* Sea Base */}
        <rect width="1000" height="520" fill="#D2E2EE" />

        {/* Surrounding Lands (Balkans, Caucasus, Egypt, Iran) */}
        <path
          d="M 20 20 L 360 20 L 335 160 L 245 215 L 185 245 L 100 220 L 20 180 Z"
          fill="#EDE9DF"
          stroke="#C5BDA9"
          strokeWidth="1.2"
        />
        <path
          d="M 650 20 L 980 20 L 980 480 L 790 480 L 760 290 L 660 190 Z"
          fill="#EDE9DF"
          stroke="#C5BDA9"
          strokeWidth="1.2"
        />
        {/* Egypt / Sinai */}
        <path
          d="M 150 375 L 430 375 L 452 505 L 150 505 Z"
          fill="#EDE9DF"
          stroke="#C5BDA9"
          strokeWidth="1.2"
        />

        {/* Ottoman Empire 1914 Territory Highlight */}
        <path
          d="M 268 188 L 360 175 L 555 162 L 705 178 L 762 238 L 788 338 L 725 385 L 670 492 L 548 492 L 496 392 L 452 384 L 468 318 L 380 298 L 280 292 L 256 232 Z"
          fill="#F6EED9"
          stroke="#9E7B2F"
          strokeWidth="2.2"
        />

        {/* Sea Labels */}
        <g fill="#456B8A" fontSize="10" fontWeight="700" letterSpacing="2" opacity="0.72">
          <text x="485" y="128" textAnchor="middle">KARADENİZ</text>
          <text x="278" y="346" textAnchor="middle">AKDENİZ</text>
          <text x="478" y="468" textAnchor="middle" transform="rotate(64 478 468)">KIZILDENİZ</text>
        </g>

        {/* Legend Box (Top-Right) */}
        <g transform="translate(724, 16)">
          <rect
            width="258"
            height="92"
            rx="10"
            fill="#FFFFFF"
            fillOpacity="0.94"
            stroke="#E6E2DA"
            strokeWidth="1.2"
          />
          <text x="12" y="18" fontSize="9.5" fontWeight="800" fill="#1E3A5F" letterSpacing="0.8">
            CEPHE TÜRLERİ (1914–1918)
          </text>
          <circle cx="20" cy="34" r="5" fill="#DC2626" />
          <text x="32" y="37.5" fontSize="9.5" fontWeight="700" fill="#991B1B">
            Taarruz (Şifre: KK — Kafkas, Kanal)
          </text>
          <circle cx="20" cy="52" r="5" fill="#1E3A5F" />
          <text x="32" y="55.5" fontSize="9.5" fontWeight="700" fill="#1E3A5F">
            Savunma (Çanakkale, Irak, Suriye, Hicaz)
          </text>
          <circle cx="20" cy="70" r="5" fill="#9E7B2F" />
          <text x="32" y="73.5" fontSize="9.5" fontWeight="700" fill="#7A5C1B">
            Yardım (Galiçya, Romanya, Makedonya)
          </text>
          <circle cx="20" cy="84" r="4" fill="#7C3AED" />
          <text x="32" y="87" fontSize="8.8" fontWeight="700" fill="#5B21B6">
            30 Ekim 1918 Mondros (Limni)
          </text>
        </g>

        {/* TAARRUZ ARROWS (Red) */}
        {/* Kafkas Taarruz */}
        <path
          d="M 655 215 L 748 164"
          fill="none"
          stroke="#DC2626"
          strokeWidth="3.6"
          markerEnd="url(#w-arrow-red)"
        />
        {/* Kanal Taarruz */}
        <path
          d="M 495 366 L 424 398"
          fill="none"
          stroke="#DC2626"
          strokeWidth="3.6"
          markerEnd="url(#w-arrow-red)"
        />

        {/* SAVUNMA LINES (Navy) */}
        <path
          d="M 218 258 L 266 226"
          fill="none"
          stroke="#1E3A5F"
          strokeWidth="2.8"
          strokeDasharray="5 4"
          markerEnd="url(#w-arrow-navy)"
        />
        <path
          d="M 790 398 L 732 342"
          fill="none"
          stroke="#1E3A5F"
          strokeWidth="2.8"
          strokeDasharray="5 4"
          markerEnd="url(#w-arrow-navy)"
        />

        {/* CLICKABLE BATTLE NODES */}
        {pin('yardim', 175, 108, 'Yardım Cepheleri', 'Galiçya · Romanya · Makedonya', 'yardim')}
        {pin('canakkale', 284, 214, 'Çanakkale (1915)', 'Tek Başarılı Savunma!', 'savunma')}
        {pin('mondros', 200, 290, 'Mondros (Limni)', '30 Ekim 1918 · Md. 7 & 24', 'mondros')}
        {pin('kafkas', 756, 166, 'Kafkas Cephesi', 'Taarruz · Brest-Litovsk', 'taarruz')}
        {pin('suriye', 536, 336, 'Suriye – Filistin', 'Yıldırım Orduları · Savunma', 'savunma')}
        {pin('kanal', 416, 404, 'Kanal (Süveyş)', 'Taarruz · 4. Ordu', 'taarruz')}
        {pin('irak', 736, 336, 'Irak Cephesi', 'Kut’ül Amare 1916', 'savunma')}
        {pin('hicaz', 612, 462, 'Hicaz – Yemen', 'Fahrettin Paşa · Medine', 'savunma')}
      </svg>
    </div>
  );
};

/* ========================================================================== */
/* COMPONENT: POSTER 1 — OSMANLI DEVLET AĞACI (DİVAN-I HÜMAYUN & 3 SINIF)    */
/* ========================================================================== */
const DivanPoster: React.FC = () => (
  <div className="rounded-2xl border border-[#E6E2DA] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 p-4 sm:p-6 space-y-5">
    <div className="text-center space-y-1 border-b border-[#E6E2DA] dark:border-slate-800 pb-4">
      <span className="inline-block rounded-full border border-[#E2D5B5] bg-[#F6F1E3] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#7A5C1B]">
        İnfografik Poster 1 · Osmanlı Devlet Teşkilatı
      </span>
      <h3 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F] dark:text-slate-100">
        Osmanlı Devlet Ağacı: Divan-ı Hümayun &amp; 3 Yönetici Sınıf
      </h3>
      <p className="text-xs text-[#686C74] dark:text-slate-400">
        Orhan Bey kurdu · Fatih’ten itibaren Sadrazam başkanlık etti · II. Mahmut kaldırıp Nazırlıkları kurdu
      </p>
    </div>

    {/* Visual Org-Chart Connector Tree */}
    <div className="flex flex-col items-center">
      {/* Level 1: Padişah */}
      <div className="w-full max-w-md rounded-xl border-2 border-[#9E7B2F] bg-[#1E3A5F] px-5 py-3 text-center text-white shadow-xs">
        <div className="text-[10px] font-bold uppercase tracking-widest text-[#F3DE9A]">
          Mutlak Otorite &amp; Son Karar Merciî
        </div>
        <div className="font-academic text-lg font-bold">PADİŞAH</div>
        <div className="text-[11px] text-slate-200">
          Yasama (Ferman/Kanunname) · Yürütme · Yargı (Kulluk Hakkı / Müsadere)
        </div>
      </div>

      {/* Vertical connector */}
      <div className="h-5 w-0.5 bg-[#9E7B2F]" />

      {/* Level 2: Divan-ı Hümayun Hub */}
      <div className="w-full max-w-xl rounded-xl border border-[#1E3A5F]/40 bg-[#EDF1F6] dark:bg-slate-800 px-5 py-3 text-center">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A5F] dark:text-slate-100">
          DİVAN-I HÜMAYUN (KUBBEALTI)
        </div>
        <div className="text-xs text-[#475569] dark:text-slate-300 mt-0.5">
          Devlet işlerinin görüşüldüğü <strong>Danışma Meclisi</strong> · Son söz Padişah’a aittir
        </div>
      </div>

      {/* Branching lines (desktop) */}
      <div className="hidden md:flex flex-col items-center w-full max-w-4xl">
        <div className="h-5 w-0.5 bg-[#9E7B2F]" />
        <div className="w-[68%] h-0.5 bg-[#9E7B2F]" />
        <div className="w-[68%] flex justify-between">
          <div className="h-4 w-0.5 bg-rose-600" />
          <div className="h-4 w-0.5 bg-emerald-600" />
          <div className="h-4 w-0.5 bg-indigo-600" />
        </div>
      </div>
      <div className="md:hidden h-4 w-0.5 bg-[#9E7B2F]" />

      {/* Level 3: 3 Classes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        {/* Seyfiye */}
        <div className="rounded-xl border-2 border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-950 overflow-hidden">
          <div className="bg-rose-700 px-4 py-2.5 text-white flex items-center justify-between">
            <span className="font-academic text-base font-bold">⚔️ SEYFİYE</span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Yönetim &amp; Askerî
            </span>
          </div>
          <ul className="p-4 space-y-2 text-xs text-[#1A1D21] dark:text-slate-200">
            <li>
              <strong className="text-rose-800 dark:text-rose-300">Sadrazam (Vezir-i Azam):</strong> Padişahın mutlak vekili, mührünü taşır, <em>Serdar-ı Ekrem</em> olarak orduyu yönetir.
            </li>
            <li>
              <strong className="text-rose-800 dark:text-rose-300">Kubbealtı Vezirleri:</strong> Sadrazamın yardımcıları.
            </li>
            <li>
              <strong className="text-rose-800 dark:text-rose-300">Kaptan-ı Derya &amp; Yeniçeri Ağası:</strong> Donanma ve merkez ordusu komutanları.
            </li>
            <li>
              <strong className="text-rose-800 dark:text-rose-300">Taşra:</strong> Beylerbeyi (Eyalet), Sancakbeyi (Sancak).
            </li>
          </ul>
        </div>

        {/* İlmiye */}
        <div className="rounded-xl border-2 border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-950 overflow-hidden">
          <div className="bg-emerald-700 px-4 py-2.5 text-white flex items-center justify-between">
            <span className="font-academic text-base font-bold">⚖️ İLMİYE</span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Din · Eğitim · Yargı
            </span>
          </div>
          <ul className="p-4 space-y-2 text-xs text-[#1A1D21] dark:text-slate-200">
            <li>
              <strong className="text-emerald-800 dark:text-emerald-300">Şeyhülislam (Müftü):</strong> Divan kararlarının dine uygunluğuna <em>Fetva</em> verir.
            </li>
            <li>
              <strong className="text-emerald-800 dark:text-emerald-300">Kazasker (Rumeli &amp; Anadolu):</strong> Kadı ve müderrisleri atar, büyük davalara bakar.
            </li>
            <li>
              <strong className="text-emerald-800 dark:text-emerald-300">Kadı &amp; Müderris:</strong> Adalet, noter, belediye ve medrese eğitimi.
            </li>
            <li className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
              ÖSYM Notu: İlmiye sınıfı yalnızca Müslüman-Türk kökenlilerden oluşur (Devşirme alınmaz!).
            </li>
          </ul>
        </div>

        {/* Kalemiye */}
        <div className="rounded-xl border-2 border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-slate-950 overflow-hidden">
          <div className="bg-indigo-700 px-4 py-2.5 text-white flex items-center justify-between">
            <span className="font-academic text-base font-bold">🖋️ KALEMİYE</span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Bürokrasi &amp; Maliye
            </span>
          </div>
          <ul className="p-4 space-y-2 text-xs text-[#1A1D21] dark:text-slate-200">
            <li>
              <strong className="text-indigo-800 dark:text-indigo-300">Defterdar:</strong> Devletin gelir-gider bütçesinden ve hazineden sorumludur.
            </li>
            <li>
              <strong className="text-indigo-800 dark:text-indigo-300">Nişancı:</strong> Fermanlara <em>Tuğra</em> çeker, fethedilen toprakları <em>Tahrir Defteri</em>’ne kaydeder, örfi hukuku bilir.
            </li>
            <li>
              <strong className="text-indigo-800 dark:text-indigo-300">Reisülküttab:</strong> 17. yy’dan sonra Nişancı’dan ayrılarak <em>Dışişleri Bakanı</em> oldu.
            </li>
          </ul>
        </div>
      </div>
    </div>

    {/* Bottom Bar: Toprak (Dirlik) Sistemi */}
    <div className="rounded-xl border border-[#E2D5B5] bg-[#F6F1E3]/80 dark:bg-amber-950/30 dark:border-amber-800/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#7A5C1B] dark:text-amber-300">
          Ekonomik &amp; Askerî Temel: Mîrî Arazi · Dirlik Sistemi (Has · Zeamet · Tımar)
        </span>
        <span className="text-[11px] font-semibold text-[#686C74] dark:text-amber-200/80">
          Hazineye yük olmadan ordu (Cebelü) + üretim sürekliliği
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-[#E6E2DA] dark:border-slate-700 p-2.5">
          <div className="font-bold text-[#1E3A5F] dark:text-slate-100 tabular-nums">HAS (100.000+ akçe)</div>
          <p className="text-[11px] text-[#52555A] dark:text-slate-400">Padişah, şehzade, sadrazam ve vezirlere ayrılır.</p>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-[#E6E2DA] dark:border-slate-700 p-2.5">
          <div className="font-bold text-[#1E3A5F] dark:text-slate-100 tabular-nums">ZEAMET (20.000–100.000)</div>
          <p className="text-[11px] text-[#52555A] dark:text-slate-400">Orta dereceli memurlara (Subaşı, Kadı, Alaybeyi).</p>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-[#E6E2DA] dark:border-slate-700 p-2.5">
          <div className="font-bold text-[#1E3A5F] dark:text-slate-100 tabular-nums">TIMAR (3.000–20.000)</div>
          <p className="text-[11px] text-[#52555A] dark:text-slate-400">Savaşta yararlık gösteren sipahilere; 3.000 akçede 1 atlı asker (Cebelü).</p>
        </div>
      </div>
    </div>
  </div>
);

/* ========================================================================== */
/* COMPONENT: POSTER 2 — OSMANLI ISLAHAT MERDİVENİ (1718 → 1908)              */
/* ========================================================================== */
const ISLAHAT_STEPS = [
  {
    step: 1,
    year: '1718–1730',
    title: 'Lale Devri (III. Ahmet)',
    change: 'İlk kez Batı’nın üstünlüğü kabul edildi: İlk Türk matbaası (İbrahim Müteferrika), geçici elçilikler, çiçek aşısı, Tulumbacılar.',
    trap: 'Lale Devri’nde ASKERÎ ıslahat YOKTUR!',
  },
  {
    step: 2,
    year: '1789–1807',
    title: 'III. Selim (Nizam-ı Cedit)',
    change: 'İlk radikal ve planlı ıslahatlar: Nizam-ı Cedit ordusu, İrad-ı Cedit hazinesi, Londra’da ilk DAİMİ elçilik, ilk devlet matbaası.',
    trap: 'Kabakçı Mustafa İsyanı ile son buldu.',
  },
  {
    step: 3,
    year: '1808',
    title: 'Sened-i İttifak (II. Mahmut)',
    change: 'Padişah ile taşradaki Ayanlar arasında imzalandı. Osmanlı tarihinde demokratikleşmenin İLK adımıdır.',
    trap: 'Padişahın yetkilerini İLK KEZ kısıtlayan belgedir (Tanzimat değil!).',
  },
  {
    step: 4,
    year: '1826',
    title: 'Vaka-i Hayriye (II. Mahmut)',
    change: 'Yeniçeri Ocağı kaldırıldı; Asakir-i Mansure-i Muhammediye kuruldu. Divan kaldırılıp Nazırlıklar (Bakanlıklar) açıldı; Takvim-i Vekayi çıkarıldı.',
    trap: 'Islahatların önündeki en büyük engel kalktı; merkezî otorite güçlendi.',
  },
  {
    step: 5,
    year: '1839',
    title: 'Tanzimat Fermanı (Abdülmecit)',
    change: 'Müslüman-gayrimüslim herkes can, mal, namus güvenliğinde eşit sayıldı; vergi gelire göre, askerlik vatan görevi oldu.',
    trap: 'İlk kez KANUN ÜSTÜNLÜĞÜ (Anayasalcılık başlangıcı) kabul edildi.',
  },
  {
    step: 6,
    year: '1856',
    title: 'Islahat Fermanı (Abdülmecit)',
    change: 'Paris Barış Konferansı’nda Avrupalıların iç işlere karışmasını önlemek için gayrimüslimlere geniş haklar (memuriyet, banka, okul, bedelli askerlik) verildi.',
    trap: 'Yalnızca gayrimüslimlere yeni ayrıcalıklar getirerek eşitliği genişletti.',
  },
  {
    step: 7,
    year: '1876 & 1908',
    title: 'I. ve II. Meşrutiyet (II. Abdülhamit)',
    change: '1876 Kanun-ı Esasi ile Türk tarihinin İLK ANAYASASI ve Mebusan Meclisi açıldı. 1908’de İttihat ve Terakki ile II. Meşrutiyet ilan edildi; 1909’da padişahın yetkileri iyice kısıtlandı.',
    trap: 'Halk İLK KEZ 1876’da yönetime katıldı; çok partili hayat ise 1908 II. Meşrutiyet’te başladı.',
  },
];

const IslahatPoster: React.FC = () => (
  <div className="rounded-2xl border border-[#E6E2DA] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 p-4 sm:p-6 space-y-5">
    <div className="text-center space-y-1 border-b border-[#E6E2DA] dark:border-slate-800 pb-4">
      <span className="inline-block rounded-full border border-[#E2D5B5] bg-[#F6F1E3] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#7A5C1B]">
        İnfografik Poster 2 · Demokratikleşme &amp; Modernleşme Yükselişi
      </span>
      <h3 className="font-academic text-xl sm:text-2xl font-bold text-[#1E3A5F] dark:text-slate-100">
        Osmanlı Islahat Merdiveni (1718 → 1908)
      </h3>
      <p className="text-xs text-[#686C74] dark:text-slate-400">
        Kültürel Batılılaşmadan Mutlakiyetin Sınırlandırılmasına ve İlk Anayasaya 7 Basamak
      </p>
    </div>

    {/* Ascending Staircase */}
    <div className="space-y-2.5">
      {ISLAHAT_STEPS.map((item, idx) => {
        const indentDesktop = `${idx * 3.5}%`;
        return (
          <div
            key={item.step}
            style={{ marginLeft: indentDesktop }}
            className="transition-all rounded-xl border border-[#E6E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 sm:p-4 shadow-2xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F] text-xs font-extrabold text-[#F3DE9A] tabular-nums">
                  {item.step}
                </span>
                <span className="rounded-md bg-[#F6F1E3] dark:bg-amber-950/60 border border-[#E2D5B5] dark:border-amber-800 px-2 py-0.5 text-xs font-extrabold text-[#7A5C1B] dark:text-amber-200 tabular-nums">
                  {item.year}
                </span>
                <h4 className="font-academic text-sm sm:text-base font-bold text-[#1E3A5F] dark:text-slate-100">
                  {item.title}
                </h4>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-200 self-start sm:self-center">
                <AlertTriangle className="h-3 w-3 shrink-0" />
                {item.trap}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
              {item.change}
            </p>
          </div>
        );
      })}
    </div>
  </div>
);

/* ========================================================================== */
/* COMPONENT: POSTER 3 — CUMHURİYET İNKILAPLARI & 6 İLKE BÜYÜK ŞEMASI         */
/* ========================================================================== */
const PRINCIPLE_COLORS: Record<string, string> = {
  Cumhuriyetçilik: 'bg-[#EDF1F6] text-[#1E3A5F] border-[#CBD5E1]',
  Laiklik: 'bg-purple-50 text-purple-800 border-purple-200',
  Halkçılık: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Milliyetçilik: 'bg-rose-50 text-rose-800 border-rose-200',
  Devletçilik: 'bg-amber-50 text-amber-900 border-amber-200',
  İnkılapçılık: 'bg-sky-50 text-sky-800 border-sky-200',
};

const INKILAP_PILLARS = [
  {
    pillar: '1. Siyasi Alan',
    headerBg: 'bg-[#1E3A5F]',
    items: [
      { year: '1922', name: 'Saltanatın Kaldırılması', tag: 'Cumhuriyetçilik' },
      { year: '1923', name: 'Cumhuriyet’in İlanı', tag: 'Cumhuriyetçilik' },
      { year: '1924', name: 'Halifeliğin Kaldırılması', tag: 'Laiklik' },
      { year: '1930–34', name: 'Kadınlara Siyasi Haklar (BMV)', tag: 'Halkçılık' },
    ],
  },
  {
    pillar: '2. Hukuk Alanı',
    headerBg: 'bg-purple-800',
    items: [
      { year: '1924', name: '1924 Anayasası (1928/1937)', tag: 'Laiklik' },
      { year: '1926', name: 'Türk Medeni Kanunu (İsviçre)', tag: 'Halkçılık' },
      { year: '1926', name: 'Ceza (İtalya) & Ticaret (Almanya)', tag: 'Laiklik' },
      { year: '1937', name: '6 İlkenin Anayasaya Girmesi', tag: 'Cumhuriyetçilik' },
    ],
  },
  {
    pillar: '3. Eğitim & Kültür',
    headerBg: 'bg-rose-800',
    items: [
      { year: '1924', name: 'Tevhid-i Tedrisat Kanunu', tag: 'Laiklik' },
      { year: '1928', name: 'Yeni Türk Harfleri & Millet Mektepleri', tag: 'İnkılapçılık' },
      { year: '1931', name: 'Türk Tarih Kurumu (TTK)', tag: 'Milliyetçilik' },
      { year: '1932', name: 'Türk Dil Kurumu (TDK) & Halkevleri', tag: 'Milliyetçilik' },
    ],
  },
  {
    pillar: '4. Toplumsal Alan',
    headerBg: 'bg-emerald-800',
    items: [
      { year: '1925', name: 'Tekke, Zaviye ve Türbelerin Kapatılması', tag: 'Laiklik' },
      { year: '1925', name: 'Şapka Kanunu & Miladi Takvim', tag: 'İnkılapçılık' },
      { year: '1931', name: 'Ölçü ve Tartı Birimleri Değişikliği', tag: 'İnkılapçılık' },
      { year: '1934', name: 'Soyadı Kanunu (Ağa/Paşa kalktı)', tag: 'Halkçılık' },
    ],
  },
  {
    pillar: '5. Ekonomi Alanı',
    headerBg: 'bg-amber-800',
    items: [
      { year: '1923', name: 'İzmir İktisat Kongresi (Misak-ı İktisadi)', tag: 'Milliyetçilik' },
      { year: '1925', name: 'Aşar Vergisinin Kaldırılması', tag: 'Halkçılık' },
      { year: '1926', name: 'Kabotaj Kanunu (Türk Denizleri)', tag: 'Milliyetçilik' },
      { year: '1933', name: 'I. Beş Yıllık Sanayi Planı & Sümerbank', tag: 'Devletçilik' },
    ],
  },
];

const InkilapPoster: React.FC = () => (
  <div className="rounded-2xl border border-[#E6E2DA] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 p-4 sm:p-6 space-y-5">
    {/* Pediment Header */}
    <div className="rounded-xl bg-[#1E3A5F] text-white px-5 py-4 text-center border-b-4 border-[#9E7B2F]">
      <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#F3DE9A]">
        İnfografik Poster 3 · 1922–1937 Büyük İnkılap Matrisi
      </span>
      <h3 className="font-academic text-xl sm:text-2xl font-bold mt-0.5">
        Cumhuriyet İnkılapları &amp; 6 Atatürk İlkesi Büyük Şeması
      </h3>
      {/* 6 Principle Badges */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        {Object.entries(PRINCIPLE_COLORS).map(([name, cls]) => (
          <span
            key={name}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cls}`}
          >
            {name}
          </span>
        ))}
      </div>
    </div>

    {/* 5 Pillars Grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {INKILAP_PILLARS.map((col) => (
        <div
          key={col.pillar}
          className="rounded-xl border border-[#E6E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 overflow-hidden flex flex-col"
        >
          <div className={`${col.headerBg} px-3 py-2.5 text-center text-xs font-extrabold text-white`}>
            {col.pillar}
          </div>
          <div className="p-2.5 space-y-2 flex-1">
            {col.items.map((it) => (
              <div
                key={it.name}
                className="rounded-lg border border-[#E6E2DA] dark:border-slate-800 bg-[#F8F7F4] dark:bg-slate-900 p-2 space-y-1"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-extrabold text-[#9E7B2F] tabular-nums">
                    {it.year}
                  </span>
                  <span
                    className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${
                      PRINCIPLE_COLORS[it.tag]
                    }`}
                  >
                    {it.tag}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-[#1A1D21] dark:text-slate-100 leading-snug">
                  {it.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ========================================================================== */
/* MAIN COMPONENT: HISTORY VISUAL STUDIO                                      */
/* ========================================================================== */
export const HistoryVisualStudio: React.FC = () => {
  const [studioTab, setStudioTab] = useState<StudioTab>('maps');

  // Map sub-state
  const [activeMap, setActiveMap] = useState<MapId>('kurtulus');
  const [highContrastMap, setHighContrastMap] = useState<boolean>(false);
  const [selectedKurtulusId, setSelectedKurtulusId] = useState<string>('bati');
  const [selectedGocId, setSelectedGocId] = useState<string>('otuken');
  const [selectedWw1Id, setSelectedWw1Id] = useState<string>('canakkale');

  // Poster sub-state
  const [activePoster, setActivePoster] = useState<PosterId>('divan');

  // Fullscreen Lightbox state
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const activeMapDetail: MapNodeDetail =
    activeMap === 'kurtulus'
      ? KURTULUS_NODES[selectedKurtulusId] ?? KURTULUS_NODES.bati
      : activeMap === 'goc'
      ? GOC_NODES[selectedGocId] ?? GOC_NODES.otuken
      : WW1_NODES[selectedWw1Id] ?? WW1_NODES.canakkale;

  const currentMapTitle =
    activeMap === 'kurtulus'
      ? 'Kurtuluş Savaşı Cepheleri & Millî Mücadele Rotası (1919–1923)'
      : activeMap === 'goc'
      ? 'Orta Asya Türk Göç Yolları & İlk Devletler'
      : 'I. Dünya Savaşı Osmanlı Cepheleri (1914–1918)';

  const currentPosterTitle =
    activePoster === 'divan'
      ? 'Osmanlı Devlet Ağacı: Divan-ı Hümayun & 3 Sınıf'
      : activePoster === 'islahat'
      ? 'Osmanlı Islahat Merdiveni (1718 → 1908)'
      : 'Cumhuriyet İnkılapları & 6 İlke Büyük Şeması';

  return (
    <div className="space-y-5">
      {/* Top 3-Format Studio Segmented Switcher */}
      <div className="rounded-2xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6F1E3] dark:bg-amber-950/50 border border-[#E2D5B5] dark:border-amber-800 text-[#9E7B2F]">
            <Compass className="h-4.5 w-4.5" />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E7B2F]">
              Tarih Görsel Stüdyosu
            </div>
            <p className="text-xs text-[#686C74] dark:text-slate-400">
              Haritalara tıkla, posterleri büyüt, görsel hafızayla kalıcı öğren
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Tarih Görsel Formatları"
          className="inline-flex w-full sm:w-auto rounded-xl border border-[#E6E2DA] dark:border-slate-700 bg-[#F8F7F4] dark:bg-slate-950 p-1 text-xs font-semibold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'maps'}
            onClick={() => setStudioTab('maps')}
            className={`flex-1 sm:flex-initial inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
              studioTab === 'maps'
                ? 'bg-[#1E3A5F] text-white shadow-2xs'
                : 'text-[#52555A] dark:text-slate-300 hover:text-[#1A1D21]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Tarihî Haritalar (3)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'posters'}
            onClick={() => setStudioTab('posters')}
            className={`flex-1 sm:flex-initial inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
              studioTab === 'posters'
                ? 'bg-[#1E3A5F] text-white shadow-2xs'
                : 'text-[#52555A] dark:text-slate-300 hover:text-[#1A1D21]'
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" />
            <span>İnfografik Posterler (3)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'stories'}
            onClick={() => setStudioTab('stories')}
            className={`flex-1 sm:flex-initial inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
              studioTab === 'stories'
                ? 'bg-[#1E3A5F] text-white shadow-2xs'
                : 'text-[#52555A] dark:text-slate-300 hover:text-[#1A1D21]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Hikâye Kartları (6)</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SECTION A: 3 INTERACTIVE HISTORICAL MAPS                          */}
      {/* ================================================================= */}
      {studioTab === 'maps' && (
        <div className="space-y-4">
          {/* Map Selector Bar + Zoom Button */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'kurtulus', label: '1. Kurtuluş Savaşı & Millî Mücadele (Kabartma)' },
                  { id: 'goc', label: '2. Orta Asya Türk Göç Yolları' },
                  { id: 'ww1', label: '3. I. Dünya Savaşı Osmanlı Cepheleri' },
                ] as { id: MapId; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMap(m.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeMap === m.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'border border-[#E6E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#52555A] dark:text-slate-300 hover:bg-[#F8F7F4]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {activeMap === 'kurtulus' && (
                <button
                  type="button"
                  onClick={() => setHighContrastMap((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    highContrastMap
                      ? 'border-[#9E7B2F] bg-[#F6F1E3] text-[#7A5C1B]'
                      : 'border-[#E6E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#52555A] dark:text-slate-300 hover:bg-[#F8F7F4]'
                  }`}
                >
                  <Contrast className="h-3.5 w-3.5" />
                  <span>{highContrastMap ? 'Normal Ton' : 'Yüksek Kontrast'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setLightbox({
                    kind: 'map',
                    mapId: activeMap,
                    title: currentMapTitle,
                    subtitle: 'Harita üzerindeki etiketlere tıklayarak detayları inceleyebilirsiniz.',
                  })
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1E3A5F] bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Tam Ekran Büyüt</span>
              </button>
            </div>
          </div>

          {/* Active Interactive Map Canvas */}
          {activeMap === 'kurtulus' && (
            <KurtulusReliefMap
              selectedId={selectedKurtulusId}
              onSelect={setSelectedKurtulusId}
              highContrast={highContrastMap}
            />
          )}
          {activeMap === 'goc' && (
            <OrtaAsyaGocMap
              selectedId={selectedGocId}
              onSelect={setSelectedGocId}
            />
          )}
          {activeMap === 'ww1' && (
            <WorldWarOneMap
              selectedId={selectedWw1Id}
              onSelect={setSelectedWw1Id}
            />
          )}

          {/* Interactive Detail Panel Below Map */}
          <div className="rounded-2xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E6E2DA] dark:border-slate-800 pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EDF1F6] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F] dark:text-slate-200">
                    {activeMapDetail.category}
                  </span>
                  <span className="rounded-full bg-[#F6F1E3] dark:bg-amber-950/50 border border-[#E2D5B5] dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-bold text-[#7A5C1B] dark:text-amber-200 tabular-nums">
                    {activeMapDetail.date}
                  </span>
                </div>
                <h3 className="font-academic text-lg font-bold text-[#1E3A5F] dark:text-slate-100">
                  {activeMapDetail.title}
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-[#686C74] dark:text-slate-400">
                Haritadaki diğer noktalara tıklayarak değiştirin
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-7 space-y-2.5">
                <div className="flex items-start gap-2 text-xs sm:text-[13px] text-[#1A1D21] dark:text-slate-200">
                  <Shield className="h-4 w-4 shrink-0 text-[#1E3A5F] dark:text-sky-400 mt-0.5" />
                  <div>
                    <strong className="text-[#1E3A5F] dark:text-slate-100">Öne Çıkanlar / Komutanlar: </strong>
                    {activeMapDetail.commanders}
                  </div>
                </div>
                <div className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-slate-300">
                  <Swords className="h-4 w-4 shrink-0 text-[#9E7B2F] mt-0.5" />
                  <div>
                    <strong className="text-[#1A1D21] dark:text-slate-100">Tarihî Sonuç: </strong>
                    {activeMapDetail.outcome}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 p-3.5 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <div className="text-xs leading-relaxed text-rose-950 dark:text-rose-200">
                  <div className="font-bold text-rose-700 dark:text-rose-300 mb-0.5">
                    ÖSYM Sınav Tuzağı
                  </div>
                  {activeMapDetail.examTrap}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION B: 3 LARGE VISUAL INFOGRAPHIC POSTERS                     */}
      {/* ================================================================= */}
      {studioTab === 'posters' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'divan', label: '1. Osmanlı Devlet Ağacı (Divan & 3 Sınıf)' },
                  { id: 'islahat', label: '2. Osmanlı Islahat Merdiveni (1718→1908)' },
                  { id: 'inkilap', label: '3. Cumhuriyet İnkılapları & 6 İlke' },
                ] as { id: PosterId; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePoster(p.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activePoster === p.id
                      ? 'bg-[#1E3A5F] text-white'
                      : 'border border-[#E6E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#52555A] dark:text-slate-300 hover:bg-[#F8F7F4]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setLightbox({
                  kind: 'poster',
                  posterId: activePoster,
                  title: currentPosterTitle,
                  subtitle: 'Tam ekran inceleme modu — kapatmak için ESC veya sağ üst çarpıya basın.',
                })
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1E3A5F] bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#162C49] transition cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Tam Ekran Büyüt</span>
            </button>
          </div>

          {activePoster === 'divan' && <DivanPoster />}
          {activePoster === 'islahat' && <IslahatPoster />}
          {activePoster === 'inkilap' && <InkilapPoster />}
        </div>
      )}

      {/* ================================================================= */}
      {/* SECTION C: 6 LARGE ILLUSTRATED STORY PLATES                       */}
      {/* ================================================================= */}
      {studioTab === 'stories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {STORY_PLATES.map((plate) => (
            <article
              key={plate.id}
              className="rounded-2xl border border-[#E6E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Large 4:3 Illustrated Plate with Click-to-Zoom */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 group">
                  <img
                    src={plate.image}
                    alt={plate.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-[#1E3A5F]/90 backdrop-blur-xs border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {plate.eraBadge}
                    </span>
                    <span className="rounded-full bg-slate-950/75 backdrop-blur-xs border border-[#F3DE9A]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#F3DE9A] tabular-nums">
                      {plate.period}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        kind: 'story',
                        story: plate,
                        title: plate.title,
                        subtitle: plate.period,
                      })
                    }
                    className="absolute bottom-3 right-3 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-slate-950/80 hover:bg-[#1E3A5F] border border-white/25 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs transition cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Tam Ekran Büyüt</span>
                  </button>
                </div>

                {/* Story Content */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  <h3 className="font-academic text-lg font-bold text-[#1E3A5F] dark:text-slate-100 leading-snug">
                    {plate.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-slate-300">
                    {plate.summary}
                  </p>

                  {/* 4 Key Anchor Dates */}
                  <div className="grid grid-cols-2 gap-2">
                    {plate.anchors.map((a) => (
                      <div
                        key={a.year + a.label}
                        className="rounded-lg border border-[#E6E2DA] dark:border-slate-800 bg-[#F8F7F4] dark:bg-slate-950 px-2.5 py-2"
                      >
                        <div className="text-[11px] font-extrabold text-[#9E7B2F] tabular-nums">
                          {a.year}
                        </div>
                        <div className="text-[11px] font-semibold text-[#1A1D21] dark:text-slate-200 leading-snug">
                          {a.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ÖSYM Trap Footer */}
              <div className="mx-4 sm:mx-5 mb-4 sm:mb-5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 px-3.5 py-2.5 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <p className="text-xs leading-relaxed text-rose-950 dark:text-rose-200">
                  <strong className="text-rose-700 dark:text-rose-300">ÖSYM Tuzağı: </strong>
                  {plate.examTrap}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* SHARED FULLSCREEN LIGHTBOX / ZOOM MODAL                           */}
      {/* ================================================================= */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-700 bg-white dark:bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#E6E2DA] dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-4 sm:px-6 py-3.5">
              <div className="min-w-0">
                <h3 className="font-academic text-base sm:text-lg font-bold text-[#1E3A5F] dark:text-slate-100 truncate">
                  {lightbox.title}
                </h3>
                {lightbox.subtitle && (
                  <p className="text-xs text-[#686C74] dark:text-slate-400 truncate">
                    {lightbox.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Tam ekran görünümü kapat"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6E2DA] dark:border-slate-700 bg-[#F8F7F4] dark:bg-slate-800 text-[#1A1D21] dark:text-slate-200 hover:bg-[#1E3A5F] hover:text-white transition cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 space-y-4">
              {lightbox.kind === 'map' && lightbox.mapId === 'kurtulus' && (
                <KurtulusReliefMap
                  selectedId={selectedKurtulusId}
                  onSelect={setSelectedKurtulusId}
                  highContrast={highContrastMap}
                />
              )}
              {lightbox.kind === 'map' && lightbox.mapId === 'goc' && (
                <OrtaAsyaGocMap
                  selectedId={selectedGocId}
                  onSelect={setSelectedGocId}
                />
              )}
              {lightbox.kind === 'map' && lightbox.mapId === 'ww1' && (
                <WorldWarOneMap
                  selectedId={selectedWw1Id}
                  onSelect={setSelectedWw1Id}
                />
              )}

              {lightbox.kind === 'map' && (
                <div className="rounded-xl border border-[#E6E2DA] dark:border-slate-800 bg-[#F8F7F4] dark:bg-slate-950 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1E3A5F] dark:text-slate-100">
                        {activeMapDetail.title}
                      </span>
                      <span className="text-xs font-bold text-[#9E7B2F] tabular-nums">
                        ({activeMapDetail.date})
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                      {activeMapDetail.outcome}
                    </p>
                  </div>
                  <div className="sm:max-w-sm rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-900 dark:text-rose-200 shrink-0">
                    <strong>ÖSYM Tuzağı: </strong>
                    {activeMapDetail.examTrap}
                  </div>
                </div>
              )}

              {lightbox.kind === 'poster' && lightbox.posterId === 'divan' && <DivanPoster />}
              {lightbox.kind === 'poster' && lightbox.posterId === 'islahat' && <IslahatPoster />}
              {lightbox.kind === 'poster' && lightbox.posterId === 'inkilap' && <InkilapPoster />}

              {lightbox.kind === 'story' && lightbox.story && (
                <div className="space-y-4">
                  <img
                    src={lightbox.story.image}
                    alt={lightbox.story.title}
                    className="w-full max-h-[65vh] object-contain rounded-xl bg-slate-950"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 space-y-2">
                      <p className="text-sm leading-relaxed text-[#1A1D21] dark:text-slate-200">
                        {lightbox.story.summary}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {lightbox.story.anchors.map((a) => (
                          <span
                            key={a.year}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E2DA] dark:border-slate-700 bg-[#F8F7F4] dark:bg-slate-800 px-2.5 py-1 text-xs"
                          >
                            <Sparkles className="h-3 w-3 text-[#9E7B2F]" />
                            <strong className="text-[#9E7B2F] tabular-nums">{a.year}:</strong>
                            <span className="text-[#1A1D21] dark:text-slate-200">{a.label}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="md:col-span-5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs leading-relaxed text-rose-950 dark:text-rose-200">
                      <div className="font-bold text-rose-700 dark:text-rose-300 mb-1 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        ÖSYM Sınav Tuzağı
                      </div>
                      {lightbox.story.examTrap}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
