import type { SubjectId } from '../types';

export interface TrueFalseItem {
  id: string;
  ders_id: SubjectId;
  tag: string; // ör. '657 DMK', 'TYMM', '4483', '1982 Anayasası', 'İnkılap', 'Eğitim Bilimleri', 'Genel Kültür'
  statement: string; // net, tek cümlelik EKYS yargısı
  isTrue: boolean;
  explanation: string; // 1 cümlelik keskin "Neden?" açıklaması
}

export interface ClozeItem {
  id: string;
  ders_id: SubjectId;
  tag: string;
  before: string; // boşluktan önceki kısım
  after: string; // boşluktan sonraki kısım
  answer: string; // doğru cevap (kısa çip)
  distractors: [string, string, string]; // 3 yakın ÖSYM çeldiricisi
  explanation: string; // 1 cümlelik net gerekçe
}

export const TRUE_FALSE_ITEMS: TrueFalseItem[] = [
  // =========================================================================
  // MEVZUAT (24 madde: 12 Doğru, 12 Yanlış)
  // =========================================================================
  {
    id: 'tf-mev-01',
    ders_id: 'mevzuat',
    tag: '1982 Anayasası',
    statement:
      'TBMM’de karar yeter sayısı toplantıya katılanların salt çoğunluğudur; ancak bu sayı hiçbir şekilde üye tamsayısının dörtte birinin bir fazlasından az olamaz.',
    isTrue: true,
    explanation:
      '1982 Anayasası m.96’ya göre toplantı yeter sayısı 1/3 (200), karar yeter sayısı ise en az 1/4+1 (151) milletvekilidir.',
  },
  {
    id: 'tf-mev-02',
    ders_id: 'mevzuat',
    tag: '1982 Anayasası',
    statement:
      'Anayasa Mahkemesi 15 üyeden oluşur; üyelerin 10’u Cumhurbaşkanı, 5’i TBMM tarafından 12 yıl süreyle seçilir.',
    isTrue: false,
    explanation:
      'Anayasa Mahkemesinin 15 üyesinden 12’sini Cumhurbaşkanı, 3’ünü ise TBMM seçer.',
  },
  {
    id: 'tf-mev-03',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    statement:
      'Devlet memurlarına verilecek disiplin cezalarında savunma hakkı tanınmadan ceza verilemez ve memura verilen savunma süresi 7 günden az olamaz.',
    isTrue: true,
    explanation:
      '657 sayılı Kanun m.130 gereğince memura en az 7 günlük savunma süresi verilmesi zorunludur.',
  },
  {
    id: 'tf-mev-04',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    statement:
      'Başka yerdeki bir göreve atanan devlet memuru, atama emrinin kendisine tebliğ gününü izleyen iş günü içinde yeni görevine başlamak zorundadır.',
    isTrue: false,
    explanation:
      'Aynı yerdeki görevlere atananlar tebliği izleyen iş günü, başka yerdeki görevlere atananlar ise tebliğden itibaren 15 gün içinde göreve başlar.',
  },
  {
    id: 'tf-mev-05',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    statement:
      'Disiplin kovuşturması gereği uygulanan görevden uzaklaştırma tedbiri en çok 3 ay devam edebilir; bu süre sonunda karar verilmezse memur görevine başlatılır.',
    isTrue: true,
    explanation:
      '657 sayılı Kanun m.145’e göre disiplin kovuşturması kaynaklı görevden uzaklaştırma en fazla 3 aydır; ceza kovuşturmasında ise her 2 ayda bir incelenir.',
  },
  {
    id: 'tf-mev-06',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    statement:
      'Aday memurların adaylık süresi en az 6 ay, en çok 2 yıl olup bu süre içinde başka kurumlara nakilleri yapılabilir.',
    isTrue: false,
    explanation:
      '657 m.54 uyarınca adaylık süresi 1 yıldan az, 2 yıldan çok olamaz ve adaylık süresince başka kurumlara nakil yapılamaz.',
  },
  {
    id: 'tf-mev-07',
    ders_id: 'mevzuat',
    tag: '222 İlköğretim',
    statement:
      '222 sayılı Kanunun 7180 sayılı Kanunla değişik 3. maddesine göre ilkokula başlama çağı, kayıtların yapıldığı yılın 31 Aralık tarihi itibarıyla 72 ayını dolduran çocukları kapsar.',
    isTrue: true,
    explanation:
      '222 sayılı Kanun m.3’te 31 Aralık itibarıyla 72 ay esas alınırken; MEB Yönetmeliği m.11’de Eylül sonu itibarıyla 69 ay sınırı uygulanır.',
  },
  {
    id: 'tf-mev-08',
    ders_id: 'mevzuat',
    tag: '222 İlköğretim',
    statement:
      'MEB Okul Öncesi Eğitim ve İlköğretim Kurumları Yönetmeliği m.11’e göre ilkokulların birinci sınıfına, kayıtların yapıldığı yılın 31 Aralık tarihi itibarıyla 69 ayını dolduran çocukların kaydı yapılır.',
    isTrue: false,
    explanation:
      'Yönetmelik m.11’deki 69 ay ölçütü 31 Aralık değil, kayıtların yapıldığı yılın Eylül ayı sonu itibarıyladır.',
  },
  {
    id: 'tf-mev-09',
    ders_id: 'mevzuat',
    tag: '1739 METK',
    statement:
      '1739 sayılı Millî Eğitim Temel Kanununa göre örgün eğitim; okul öncesi eğitim, ilköğretim, ortaöğretim ve yükseköğretim kurumlarını kapsar.',
    isTrue: true,
    explanation:
      '1739 sayılı Kanun m.19 uyarınca Türk Millî Eğitim Sisteminde örgün eğitim bu dört kademeden oluşur.',
  },
  {
    id: 'tf-mev-10',
    ders_id: 'mevzuat',
    tag: '1739 METK',
    statement:
      '1739 sayılı Kanunda yer alan "Eğitim Hakkı" ilkesi, maddi imkânlardan yoksun başarılı öğrencilere burs, kredi ve yatılılık yoluyla destek sağlanmasını düzenler.',
    isTrue: false,
    explanation:
      'Maddi imkânlardan yoksun başarılı öğrencilerin burs, kredi ve yatılılıkla desteklenmesi "Fırsat ve İmkân Eşitliği" ilkesinin kapsamındadır.',
  },
  {
    id: 'tf-mev-11',
    ders_id: 'mevzuat',
    tag: '3071 Dilekçe',
    statement:
      '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanunun 11. maddesine göre bu Kanun hükümlerini TBMM Başkanı ve Cumhurbaşkanı yürütür.',
    isTrue: true,
    explanation:
      '700 sayılı KHK değişikliğiyle 3071 m.11’deki Bakanlar Kurulu ibaresi kaldırılmış, yürütme yetkisi TBMM Başkanı ve Cumhurbaşkanına verilmiştir.',
  },
  {
    id: 'tf-mev-12',
    ders_id: 'mevzuat',
    tag: '3071 Dilekçe',
    statement:
      '3071 sayılı Kanuna göre idari makamlara verilen dilekçelere en geç 60 gün, TBMM Dilekçe Komisyonuna verilen dilekçelere ise en geç 30 gün içinde cevap verilir.',
    isTrue: false,
    explanation:
      'Süreler tam tersidir: Yetkili idari makamlar en geç 30 gün içinde cevap verir; TBMM Dilekçe Komisyonu incelemeyi 60 günde sonuçlandırır.',
  },
  {
    id: 'tf-mev-13',
    ders_id: 'mevzuat',
    tag: '4483 Yargılama',
    statement:
      '4483 sayılı Kanuna göre yetkili merci, soruşturma izni verilmesi veya verilmemesi kararını zorunlu hâllerdeki 15 günlük ek süre dâhil en geç 45 gün içinde verir.',
    isTrue: true,
    explanation:
      '4483 m.7 uyarınca 30 günlük temel süre, zorunlu hâllerde 15 günü geçmemek üzere bir defa uzatılabilir (toplam en fazla 45 gün).',
  },
  {
    id: 'tf-mev-14',
    ders_id: 'mevzuat',
    tag: '4483 Yargılama',
    statement:
      '4483 sayılı Kanun kapsamında verilen soruşturma izni verilmesine veya verilmemesine ilişkin kararlara karşı tebliğ tarihinden itibaren 15 gün içinde itiraz edilebilir.',
    isTrue: false,
    explanation:
      '4483 m.9 gereğince itiraz süresi kararın tebliğinden itibaren 15 gün değil, 10 gündür.',
  },
  {
    id: 'tf-mev-15',
    ders_id: 'mevzuat',
    tag: '4688 Sendikalar',
    statement:
      '4688 sayılı Kanuna göre Kamu Görevlileri Hakem Kurulu 11 üyeden oluşur, kararlarını 5 gün içinde verir ve bu kararlar kesin olup toplu sözleşme hükmündedir.',
    isTrue: true,
    explanation:
      '4688 m.34 uyarınca 11 üyeli Hakem Kurulunun 5 gün içinde verdiği kararlar kesindir ve yargı yoluna başvurulamaz.',
  },
  {
    id: 'tf-mev-16',
    ders_id: 'mevzuat',
    tag: '4688 Sendikalar',
    statement:
      '4688 sayılı Kanuna göre kamu görevlileri sendikasından çekilme bildirimi, kamu işverenine ulaştığı gün derhâl geçerlilik kazanır.',
    isTrue: false,
    explanation:
      '4688 m.16’ya göre üyelikten çekilme, kamu işverenine başvurma tarihinden itibaren 30 gün sonra geçerlilik kazanır.',
  },
  {
    id: 'tf-mev-17',
    ders_id: 'mevzuat',
    tag: '5018 Malî Yönetim',
    statement:
      '5018 sayılı Kanunun 11. maddesinde yapılan değişiklikle Millî Savunma Bakanlığına özgü üst yönetici istisnası kaldırılmış olup tüm bakanlıklarda üst yönetici bakandır.',
    isTrue: true,
    explanation:
      '703 sayılı KHK ile müsteşarlık kaldırıldığı için 5018 m.11’deki MSB istisnası sona ermiş, her bakanlıkta bakan üst yönetici olmuştur.',
  },
  {
    id: 'tf-mev-18',
    ders_id: 'mevzuat',
    tag: '5018 Malî Yönetim',
    statement:
      '5018 sayılı Kanuna göre merkezî yönetim bütçe kanunu teklifi, malî yılbaşından en az 60 gün önce Cumhurbaşkanı tarafından TBMM’ye sunulur.',
    isTrue: false,
    explanation:
      'Merkezî yönetim bütçe kanunu teklifi malî yılbaşından en az 75 gün önce TBMM’ye sunulur.',
  },
  {
    id: 'tf-mev-19',
    ders_id: 'mevzuat',
    tag: '5442 İl İdaresi',
    statement:
      '5442 sayılı İl İdaresi Kanununa göre vali ilde Devletin, Cumhurbaşkanının ve ayrı ayrı her bakanın temsilcisi iken kaymakam yalnızca Cumhurbaşkanının idari yürütme vasıtasıdır.',
    isTrue: true,
    explanation:
      '5442 m.9 ve m.27 ayrımına göre vali Devletin temsilcisidir ve genel emir çıkarabilir; kaymakam Devletin temsilcisi değildir ve genel emir çıkaramaz.',
  },
  {
    id: 'tf-mev-20',
    ders_id: 'mevzuat',
    tag: '5442 İl İdaresi',
    statement:
      '5442 sayılı Kanuna göre yeni il ve ilçe kurulması, kaldırılması ve adlarının değiştirilmesi Cumhurbaşkanı kararı ile gerçekleştirilir.',
    isTrue: false,
    explanation:
      '5442 m.2 uyarınca il ve ilçe kurulması, kaldırılması, merkezlerinin belirtilmesi ve adlarının değiştirilmesi ancak Kanun ile yapılır.',
  },
  {
    id: 'tf-mev-21',
    ders_id: 'mevzuat',
    tag: '1 Sayılı CBK',
    statement:
      '1 Sayılı CBK’ya göre Talim ve Terbiye Kurulu Başkanlığı, Millî Eğitim Bakanlığının bilimsel danışma ve karar organıdır.',
    isTrue: true,
    explanation:
      '1 Sayılı CBK m.322’ye göre Talim ve Terbiye Kurulu bilimsel danışma ve karar organı, Millî Eğitim Şûrası ise en yüksek danışma kuruludur.',
  },
  {
    id: 'tf-mev-22',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    statement:
      '7528 sayılı Öğretmenlik Mesleği Kanunu m.24’e göre uzman öğretmen unvanı alabilmek için en az 10 yıl hizmetin yanında yazılı kariyer sınavından en az 70 puan alma şartı aranır.',
    isTrue: false,
    explanation:
      '7528 sayılı Kanun m.24 ile uzman öğretmenlik ve başöğretmenlikte yazılı sınav şartı kaldırılmış; hizmet süresi, disiplin şartı ve Millî Eğitim Akademisi eğitimi esas alınmıştır.',
  },
  {
    id: 'tf-mev-23',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    statement:
      '7528 sayılı Öğretmenlik Mesleği Kanunu m.33’e göre eğitim çalışanlarına görevleri sebebiyle işlenen kasten yaralama, tehdit ve hakaret suçlarında cezalar yarı oranında artırılır ve hapis cezasının ertelenmesi uygulanmaz.',
    isTrue: true,
    explanation:
      '7528 m.33 eğitim kurumlarındaki yönetici, öğretmen ve ilgili eğitim çalışanlarına yönelik bu suçlarda 1/2 ceza artırımı ve erteleme yasağı getirmiştir.',
  },
  {
    id: 'tf-mev-24',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    statement:
      '7528 sayılı Kanun m.25’e göre eğitim kurumu yöneticileri 4 ders yılı için görevlendirilir ve aynı eğitim kurumunda aynı unvanla en fazla 12 ders yılı görev yapabilirler.',
    isTrue: false,
    explanation:
      '7528 m.25 uyarınca yöneticiler 4 ders yılı için görevlendirilir ve aynı eğitim kurumunda aynı unvanla en fazla 8 ders yılı (iki dönem) görev yapabilir.',
  },

  // =========================================================================
  // TYMM (18 madde: 9 Doğru, 9 Yanlış)
  // =========================================================================
  {
    id: 'tf-tymm-01',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'Türkiye Yüzyılı Maarif Modelinde Erdem-Değer-Eylem çerçevesinin merkezinde yer alan üç çatı değer adalet, saygı ve sorumluluktur.',
    isTrue: true,
    explanation:
      'TYMM’de toplam 20 değer bulunur ve bu yapının tepesinde adalet, saygı ve sorumluluk olmak üzere 3 çatı değer yer alır.',
  },
  {
    id: 'tf-tymm-02',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'Türkiye Yüzyılı Maarif Modeli Erdem-Değer-Eylem çerçevesinde 10 kök değer belirlenmiş olup bu değerler doğrudan müfredatın tamamını oluşturur.',
    isTrue: false,
    explanation:
      '10 kök değer 2018 programlarına aittir; TYMM’de 3 çatı değer altında yapılandırılmış toplam 20 değer yer alır.',
  },
  {
    id: 'tf-tymm-03',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de tanımlanan 10 öğrenci profili özelliğinden biri olan "cesaretli" profili, öğrencinin hak ve hakikati savunurken sorumluluk ve kararlılık göstermesini ifade eder.',
    isTrue: true,
    explanation:
      'TYMM’nin 10 öğrenci profili ahlaklı, bilge, cesaretli, estetik, iradeli, merhametli, sağlıklı, sorgulayıcı, üretken ve vatanseverdir.',
  },
  {
    id: 'tf-tymm-04',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’nin öğrenci profili yalnızca bilişsel başarıyı önceleyen 8 temel nitelikten oluşur; estetik ve merhamet bu profilde yer almaz.',
    isTrue: false,
    explanation:
      'TYMM bütüncül gelişimi esas alır ve estetik ile merhametli özelliklerini de içeren 10 öğrenci profili tanımlar.',
  },
  {
    id: 'tf-tymm-05',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de kavramsal beceriler; KB1 Temel Beceriler, KB2 Bütünleşik Beceriler ve KB3 Üst Düzey Düşünme Becerileri olmak üzere üç düzeyde yapılandırılmıştır.',
    isTrue: true,
    explanation:
      'TYMM Beceriler Çerçevesinde kavramsal beceriler KB1, KB2 ve KB3 hiyerarşisiyle tanımlanır.',
  },
  {
    id: 'tf-tymm-06',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de problem çözme, karar verme ve eleştirel düşünme gibi beceriler KB1 Temel Beceriler kategorisinde sınıflandırılmıştır.',
    isTrue: false,
    explanation:
      'Problem çözme, karar verme ve eleştirel düşünme KB1 değil, KB3 Üst Düzey Düşünme Becerileri kapsamında yer alır.',
  },
  {
    id: 'tf-tymm-07',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'Sosyal-Duygusal Öğrenme Becerileri (SDB) çerçevesi; SDB1 Benlik Becerileri, SDB2 Sosyal Yaşam Becerileri ve SDB3 Ortak/Birleşik Beceriler olmak üzere üç ana bileşenden oluşur.',
    isTrue: true,
    explanation:
      'TYMM’de SDB1 benlik, SDB2 sosyal yaşam, SDB3 ise uyum, esneklik ve sorumlu karar verme gibi ortak/birleşik becerileri kapsar.',
  },
  {
    id: 'tf-tymm-08',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de iletişim, iş birliği ve sosyal farkındalık becerileri SDB1 Benlik Becerileri altında toplanmıştır.',
    isTrue: false,
    explanation:
      'İletişim, iş birliği ve sosyal farkındalık SDB2 Sosyal Yaşam Becerileridir; SDB1 kendini tanıma, düzenleme ve uyarlamayı içerir.',
  },
  {
    id: 'tf-tymm-09',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de OB1’den OB9’a kadar kodlanan 9 sistem okuryazarlığı arasında finansal okuryazarlık, veri okuryazarlığı ve sürdürülebilirlik okuryazarlığı da bulunur.',
    isTrue: true,
    explanation:
      'TYMM’deki 9 okuryazarlık: Bilgi, Dijital, Finansal, Görsel, Kültür, Vatandaşlık, Veri, Sürdürülebilirlik ve Sanat okuryazarlığıdır.',
  },
  {
    id: 'tf-tymm-10',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM okuryazarlık becerileri (OB1–OB9) yalnızca Türkçe ve Sosyal Bilgiler derslerinin öğretim programlarına entegre edilmiştir.',
    isTrue: false,
    explanation:
      'Okuryazarlık becerileri disiplinler arası nitelik taşır ve tüm derslerin öğretim programlarına bütüncül biçimde entegre edilir.',
  },
  {
    id: 'tf-tymm-11',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM farklılaştırma yaklaşımında "zenginleştirme", akranlarına göre daha ileri düzeyde öğrenme gösteren öğrencilere yönelik genişletme ve derinleştirme uygulamalarını içerir.',
    isTrue: true,
    explanation:
      'Zenginleştirme ileri düzey potansiyelli öğrenciler için içerik, süreç ve ürün boyutlarında derinleştirme sunar.',
  },
  {
    id: 'tf-tymm-12',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de "destekleme" uygulamaları yalnızca özel eğitim tanısı almış ve BEP hazırlanan öğrenciler için kullanılmak üzere sınırlandırılmıştır.',
    isTrue: false,
    explanation:
      'Destekleme, öğrenme sürecinde daha fazla zamana, tekrara veya rehberliğe ihtiyaç duyan tüm öğrenciler için uygulanır.',
  },
  {
    id: 'tf-tymm-13',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM ölçme ve değerlendirme anlayışı, yalnızca dönem sonu sınav puanlarına odaklanan sonuç odaklı yaklaşım yerine süreç odaklı ve geri bildirim temelli değerlendirmeyi esas alır.',
    isTrue: true,
    explanation:
      'TYMM, öğrencinin gelişimini süreç içinde izleyen, biçimlendirici ve performans temelli ölçme araçlarını merkeze alır.',
  },
  {
    id: 'tf-tymm-14',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de öz değerlendirme ve akran değerlendirme uygulamaları nesnelliği zedelediği gerekçesiyle ölçme süreçlerinin dışında bırakılmıştır.',
    isTrue: false,
    explanation:
      'Öz ve akran değerlendirme, öğrencinin üstbilişsel farkındalığını ve sorumluluk bilincini geliştirmek için TYMM’de aktif olarak teşvik edilir.',
  },
  {
    id: 'tf-tymm-15',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de "eğilimler", öğrencinin sahip olduğu becerileri gerçek yaşam durumlarında harekete geçirmesini sağlayan benlik, sosyal ve entelektüel yönelimlerdir.',
    isTrue: true,
    explanation:
      'Eğilimler, becerilerin yalnızca bilinmesini değil, tutum ve davranışa dönüşerek eyleme geçmesini destekleyen itici güçtür.',
  },
  {
    id: 'tf-tymm-16',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de köprü kurma (ön öğrenmelerle ve günlük yaşamla ilişkilendirme) aşaması sadece dersin sonunda yapılan değerlendirme etkinliğidir.',
    isTrue: false,
    explanation:
      'Köprü kurma, öğrenme-öğretme yaşantılarının başında ön öğrenmeleri harekete geçirmek ve konuyu yaşamla ilişkilendirmek için kullanılır.',
  },
  {
    id: 'tf-tymm-17',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’nin temel felsefesi, "yetkin ve erdemli insan" yetiştirmek amacıyla zihinsel, sosyal, duygusal, fiziksel ve ahlaki gelişimi bütüncül olarak ele alır.',
    isTrue: true,
    explanation:
      'Modelin nihai hedefi, ontolojik bütünlük içinde yetkin ve erdemli bireyler yetiştirmektir.',
  },
  {
    id: 'tf-tymm-18',
    ders_id: 'tymm',
    tag: 'TYMM',
    statement:
      'TYMM’de sadeleştirme yaklaşımı, konu sayısını azaltırken öğrencilerin ulaşması beklenen derin kavramsal anlama düzeyini de düşürmeyi amaçlar.',
    isTrue: false,
    explanation:
      'Sadeleştirme, gereksiz bilgi yığınını azaltıp öğrencilerin temel kavramlarda derinlemesine ve anlamlı öğrenme gerçekleştirmesini hedefler.',
  },

  // =========================================================================
  // EĞİTİM BİLİMLERİ (14 madde: 7 Doğru, 7 Yanlış)
  // =========================================================================
  {
    id: 'tf-eb-01',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Klasik yönetim kuramları (Taylor, Fayol, Weber) örgütü kapalı bir sistem olarak görür, verimliliği önceler ve informal (biçimsel olmayan) örgüt ilişkilerini dikkate almaz.',
    isTrue: true,
    explanation:
      'Klasik kuramlar insanı ekonomik varlık kabul eder; informal grupların önemi ilk kez Neo-Klasik (Hawthorne) araştırmalarıyla keşfedilmiştir.',
  },
  {
    id: 'tf-eb-02',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Durumsallık yaklaşımına göre bütün okullarda her koşulda geçerli olan tek ve evrensel bir en iyi yönetim biçimi vardır.',
    isTrue: false,
    explanation:
      'Durumsallık yaklaşımı tek bir en iyi yönetim biçimini reddeder; en uygun yönetim tarzının örgütün koşullarına göre değiştiğini savunur.',
  },
  {
    id: 'tf-eb-03',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Herzberg’in Çift Faktör Kuramına göre ücret, çalışma koşulları ve iş güvenliği hijyen faktörleridir; bunların eksikliği doyumsuzluk yaratır ancak varlığı tek başına yüksek motivasyon sağlamaz.',
    isTrue: true,
    explanation:
      'Herzberg’e göre hijyen faktörleri yalnızca doyumsuzluğu önler; gerçek motivasyonu başarı, takdir, sorumluluk ve gelişme gibi güdüleyiciler sağlar.',
  },
  {
    id: 'tf-eb-04',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Vroom’un Beklenti Kuramında motivasyon; değerlik, beklenti ve araçsallık değişkenlerinin toplamına eşittir, dolayısıyla birinin sıfır olması motivasyonu sıfırlamaz.',
    isTrue: false,
    explanation:
      'Vroom’un formülü çarpımsaldır (Motivasyon = Değerlik × Beklenti × Araçsallık); üç bileşenden herhangi biri sıfırsa motivasyon sıfır olur.',
  },
  {
    id: 'tf-eb-05',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Adams’ın Eşitlik Kuramına göre çalışanlar kendi çaba-ödül oranlarını benzer konumdaki başkalarının oranlarıyla karşılaştırır ve eşitsizlik algıladıklarında gerilim yaşar.',
    isTrue: true,
    explanation:
      'Adams’ın kuramı örgütsel adalet algısının ve girdi/çıktı karşılaştırmasının iş motivasyonu üzerindeki etkisini açıklar.',
  },
  {
    id: 'tf-eb-06',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Çatışma yönetiminde "uzlaşma" stili, her iki tarafın da kendi çıkarlarından hiç taviz vermeden tam kazanım elde ettiği kazan-kazan yaklaşımıdır.',
    isTrue: false,
    explanation:
      'Tam kazan-kazan yaklaşımı "bütünleştirme (iş birliği)" stilidir; "uzlaşma" stilinde her iki taraf da karşılıklı olarak kısmi taviz verir.',
  },
  {
    id: 'tf-eb-07',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Dönüşümcü liderlik, çalışanlara ortak bir vizyon sunarak onları entelektüel açıdan uyarır ve mevcut durumun ötesine geçmeleri için ilham verir.',
    isTrue: true,
    explanation:
      'Dönüşümcü liderlik idealize etki, ilham verici motivasyon, entelektüel uyarım ve bireysel ilgi boyutlarıyla değişimi yönetir.',
  },
  {
    id: 'tf-eb-08',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Etkileşimci (işlemci) liderlik, koşullu ödül ve istisnalarla yönetim ilkeleri yerine köklü kültürel dönüşüm ve karizmatik vizyon yaratmaya odaklanır.',
    isTrue: false,
    explanation:
      'Koşullu ödül ve istisnalarla yönetim doğrudan etkileşimci liderliğin temel araçlarıdır; köklü dönüşüm dönüşümcü liderliğe aittir.',
  },
  {
    id: 'tf-eb-09',
    ders_id: 'egitim-bilimleri',
    tag: '5176 Etik Kurulu',
    statement:
      '5176 sayılı Kanuna göre Kamu Görevlileri Etik Kurulu 11 üyeden oluşur, üyelerin görev süresi 4 yıldır ve kamu görevlileri göreve başladıktan sonra 1 ay içinde etik sözleşmesi imzalar.',
    isTrue: true,
    explanation:
      '5176 sayılı Kanun ve Etik Yönetmeliği uyarınca Kurul 11 üyeli/4 yıl sürelidir ve etik sözleşmesi 1 ay içinde imzalanarak özlük dosyasına konur.',
  },
  {
    id: 'tf-eb-10',
    ders_id: 'egitim-bilimleri',
    tag: '5176 Etik Kurulu',
    statement:
      '5176 sayılı Kanun uyarınca üniversiteler, yargı mensupları ve Türk Silahlı Kuvvetleri mensupları da Kamu Görevlileri Etik Kurulunun denetim kapsamındadır.',
    isTrue: false,
    explanation:
      '5176 m.1 gereğince Cumhurbaşkanı, TBMM üyeleri, TSK mensupları, yargı mensupları ve üniversiteler bu Kanun kapsamı dışındadır.',
  },
  {
    id: 'tf-eb-11',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Klinik denetim modeli, denetmenin öğretmenle iş birliği içinde sınıf içi gözlem ve dönüt süreçlerini yürüterek öğretimi geliştirmeyi amaçlayan döngüsel bir yaklaşımdır.',
    isTrue: true,
    explanation:
      'Klinik denetim; ön görüşme, gözlem, analiz, değerlendirme görüşmesi ve son analiz aşamalarıyla öğretmenin mesleki gelişimini hedefler.',
  },
  {
    id: 'tf-eb-12',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Gelişimsel denetim modelinde (Glickman) tüm öğretmenlere kıdem ve gelişim düzeylerine bakılmaksızın aynı yönlendirici denetim yaklaşımı uygulanır.',
    isTrue: false,
    explanation:
      'Gelişimsel denetim, öğretmenin soyut düşünme ve bağlılık düzeyine göre yönlendirici, iş birlikçi veya yönlendirici olmayan yaklaşımlar arasında seçim yapar.',
  },
  {
    id: 'tf-eb-13',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'Açık sistem kuramında "negatif entropi", okul örgütünün çevresinden sürekli yeni bilgi, kaynak ve enerji alarak dağılma ve yok olma eğilimini durdurabilmesidir.',
    isTrue: true,
    explanation:
      'Entropi sistemin düzensizliğe ve yok olmaya yönelmesidir; açık sistemler çevreden girdi alarak negatif entropi ile varlığını sürdürür.',
  },
  {
    id: 'tf-eb-14',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    statement:
      'McGregor’un X Kuramı, çalışanların işten doğal olarak zevk aldığını, sorumluluk üstlenmek istediğini ve öz denetim yapabildiğini savunur.',
    isTrue: false,
    explanation:
      'Bu varsayımlar Y Kuramına aittir; X Kuramı insanın tembel olduğunu, sorumluluktan kaçtığını ve sıkı denetimle çalışacağını ileri sürer.',
  },

  // =========================================================================
  // İNKILAP TARİHİ (12 madde: 6 Doğru, 6 Yanlış)
  // =========================================================================
  {
    id: 'tf-ink-01',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '1912 yılında imzalanan Uşi Antlaşması ile Osmanlı Devleti Kuzey Afrika’daki son toprak parçası olan Trablusgarp ve Bingazi’yi kaybetmiştir.',
    isTrue: true,
    explanation:
      'Trablusgarp Savaşı sonunda imzalanan Uşi Antlaşması ile Osmanlı’nın Kuzey Afrika’daki siyasi varlığı sona ermiştir.',
  },
  {
    id: 'tf-ink-02',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      'I. Dünya Savaşında Osmanlı Devleti’nin taarruz cepheleri Çanakkale ve Kafkas cepheleridir.',
    isTrue: false,
    explanation:
      'Osmanlı’nın taarruz cepheleri Kafkas ve Kanal cepheleridir; Çanakkale bir savunma cephesidir.',
  },
  {
    id: 'tf-ink-03',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      'Erzurum Kongresi toplanış amacı bakımından bölgesel olmakla birlikte aldığı kararlar bakımından ulusal nitelik taşımaktadır.',
    isTrue: true,
    explanation:
      'Doğu vilayetleri delegeleriyle toplanan Erzurum Kongresinde ilk kez millî sınırlardan ve manda-himayenin reddinden söz edilmiştir.',
  },
  {
    id: 'tf-ink-04',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      'Misak-ı Millî kararları 28 Ocak 1920’de Ankara’da açılan Birinci Türkiye Büyük Millet Meclisi tarafından kabul edilmiştir.',
    isTrue: false,
    explanation:
      'Misak-ı Millî, TBMM açılmadan önce İstanbul’da toplanan Son Osmanlı Mebusan Meclisi tarafından kabul edilmiştir.',
  },
  {
    id: 'tf-ink-05',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '16 Mart 1921 tarihli Moskova Antlaşması, TBMM Hükûmeti ile Sovyet Rusya arasında imzalanmış ve Batum’un Gürcistan’a bırakılmasıyla Misak-ı Millî’den ilk taviz verilmiştir.',
    isTrue: true,
    explanation:
      'Antlaşmanın tarafı SSCB değil Sovyet Rusya’dır (SSCB 1922 sonunda kurulmuştur) ve Batum Misak-ı Millî’den ilk tavizdir.',
  },
  {
    id: 'tf-ink-06',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '3 Mart 1924 tarihinde kabul edilen kanunlarla Halifelik kaldırılmış, Tevhid-i Tedrisat Kanunu çıkarılmış ve Türk Medeni Kanunu yürürlüğe konmuştur.',
    isTrue: false,
    explanation:
      '3 Mart 1924’te Halifelik, Tevhid-i Tedrisat ile Şer’iye-Evkaf ve Erkân-ı Harbiye vekâletleri kaldırılmıştır; Türk Medeni Kanunu 17 Şubat 1926’da kabul edilmiştir.',
  },
  {
    id: 'tf-ink-07',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '1 Temmuz 1926’da yürürlüğe giren Kabotaj Kanunu ile Türk karasularında yolcu ve yük taşıma hakkı yalnızca Türk vatandaşlarına verilerek Milliyetçilik ilkesi doğrultusunda ekonomik bağımsızlık pekiştirilmiştir.',
    isTrue: true,
    explanation:
      'Kabotaj Kanunu, deniz ticareti ve liman işletmeciliğinde yabancı tekeline son vererek Milliyetçilik ilkesini somutlaştırmıştır.',
  },
  {
    id: 'tf-ink-08',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '1926 yılında kabul edilen Türk Medeni Kanunu ile Türk kadınlarına miras, boşanma ve tanıklık eşitliğinin yanında milletvekili seçme ve seçilme hakkı da tanınmıştır.',
    isTrue: false,
    explanation:
      '1926 Medeni Kanunu yalnızca toplumsal ve hukuki eşitlik sağlamıştır; siyasi haklar 1930 (belediye), 1933 (muhtarlık) ve 1934’te (milletvekilliği) verilmiştir.',
  },
  {
    id: 'tf-ink-09',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '1933 yılında hazırlanıp 1934’te uygulamaya konulan I. Beş Yıllık Sanayi Planı, Devletçilik ilkesi doğrultusunda planlı sanayileşmenin ilk başarılı örneğidir.',
    isTrue: true,
    explanation:
      'I. Beş Yıllık Sanayi Planı kapsamında Sümerbank öncülüğünde dokuma, cam, kâğıt ve demir-çelik gibi temel sanayi tesisleri kurulmuştur.',
  },
  {
    id: 'tf-ink-10',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      '1936 Montrö Boğazlar Sözleşmesi ile Boğazların yönetimi Milletler Cemiyetine bağlı uluslararası Boğazlar Komisyonuna devredilmiştir.',
    isTrue: false,
    explanation:
      'Tam tersine, Montrö Sözleşmesi ile Lozan’da kurulan uluslararası Boğazlar Komisyonu kaldırılmış ve Boğazlarda tam Türk egemenliği sağlanmıştır.',
  },
  {
    id: 'tf-ink-11',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      'Sivas Kongresi’nde yurdun çeşitli bölgelerinde kurulan tüm millî cemiyetler "Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti" adı altında tek çatı altında birleştirilmiştir.',
    isTrue: true,
    explanation:
      'Sivas Kongresi hem toplanış hem karar açısından ulusal olmuş ve Millî Mücadele’yi tek merkezden yönetme iradesini kurumsallaştırmıştır.',
  },
  {
    id: 'tf-ink-12',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    statement:
      'Hatay Cumhuriyeti Meclisinin Türkiye’ye katılma kararı alarak Hatay’ın anavatana katılması 1938 yılında Atatürk’ün sağlığında gerçekleşmiştir.',
    isTrue: false,
    explanation:
      '1938’de bağımsız Hatay Devleti kurulmuş, Hatay’ın Türkiye’ye katılması ise Atatürk’ün vefatından sonra 1939 yılında gerçekleşmiştir.',
  },

  // =========================================================================
  // GENEL KÜLTÜR (12 madde: 6 Doğru, 6 Yanlış)
  // =========================================================================
  {
    id: 'tf-gk-01',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'GAP (Güneydoğu Anadolu Projesi) kapsamındaki sulama yatırımlarıyla birlikte bölge, Türkiye’de pamuk ve kırmızı mercimek üretiminde ilk sırada yer almaktadır.',
    isTrue: true,
    explanation:
      'Atatürk Barajı ve GAP sulama kanalları sayesinde Şanlıurfa başta olmak üzere Güneydoğu Anadolu pamuk ve kırmızı mercimekte liderdir.',
  },
  {
    id: 'tf-gk-02',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’de mısır üretiminde iklim koşulları nedeniyle Karadeniz Bölgesi hâlen ilk sırada yer almaktadır.',
    isTrue: false,
    explanation:
      'KOP (Konya Ovası Projesi) ve sulama yatırımlarıyla birlikte Türkiye’de mısır üretiminde ilk sırada Konya (İç Anadolu) yer almaktadır.',
  },
  {
    id: 'tf-gk-03',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’de aktif olarak petrol işleyen beş rafineriden dördü TÜPRAŞ’a (İzmit, İzmir, Kırıkkale, Batman), biri ise SOCAR’a ait STAR Rafinerisidir; Mersin’deki ATAŞ artık depolama terminali olarak kullanılmaktadır.',
    isTrue: true,
    explanation:
      'ATAŞ 2004 yılında rafinaj faaliyetini durdurarak depolama ve dolum terminaline dönüştürülmüştür.',
  },
  {
    id: 'tf-gk-04',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’nin UNESCO Dünya Mirası Listesinde 2025 yılında eklenen Sardis ve Bin Tepe Lidya Tümülüsleri ile birlikte toplam 20 varlığı bulunmaktadır.',
    isTrue: false,
    explanation:
      '2025 yılında Sardis ve Bin Tepe Lidya Tümülüslerinin eklenmesiyle Türkiye’nin UNESCO Dünya Mirası Listesindeki varlık sayısı 22’ye yükselmiştir.',
  },
  {
    id: 'tf-gk-05',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’nin UNESCO Dünya Mirası Listesindeki hem doğal hem kültürel (karma) miras alanları Göreme Millî Parkı-Kapadokya ile Hierapolis-Pamukkale’dir.',
    isTrue: true,
    explanation:
      'Türkiye’nin 22 UNESCO mirasından 20’si kültürel, yalnızca 2’si (Kapadokya ve Pamukkale) karma miras niteliğindedir.',
  },
  {
    id: 'tf-gk-06',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’nin en büyük tatlı su gölü, sodalı sularıyla bilinen ve aynı zamanda Türkiye’nin en büyük gölü olan Van Gölüdür.',
    isTrue: false,
    explanation:
      'Van Gölü Türkiye’nin en büyük gölüdür ancak suları sodalı/tuzludur; en büyük tatlı su gölümüz Beyşehir Gölüdür.',
  },
  {
    id: 'tf-gk-07',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Ege Bölgesi’ndeki Kaz, Madra, Yunt, Bozdağlar, Aydın ve Menteşe dağları ile Akdeniz’deki Nur (Amanos) Dağları kırılma sonucu oluşmuş horst yapılı dağlardır.',
    isTrue: true,
    explanation:
      'Sert tabakaların fay hatları boyunca kırılmasıyla oluşan horst dağları Ege’de ve Hatay çevresindeki Nur Dağlarında görülür.',
  },
  {
    id: 'tf-gk-08',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’nin ilk yerli ve millî haberleşme uydusu İMECE, ilk yerli yüksek çözünürlüklü gözlem uydusu ise TÜRKSAT 6A’dır.',
    isTrue: false,
    explanation:
      'İki uydu karıştırılmıştır: İMECE yerli yüksek çözünürlüklü gözlem uydusu, TÜRKSAT 6A ise ilk yerli ve millî haberleşme uydusudur.',
  },
  {
    id: 'tf-gk-09',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'TUSAŞ tarafından geliştirilen ve 2024 yılında ilk uçuşunu gerçekleştiren KAAN, Türkiye’nin 5. nesil Millî Muharip Uçağıdır.',
    isTrue: true,
    explanation:
      'KAAN, 21 Şubat 2024’te ilk uçuşunu gerçekleştiren 5. nesil yerli ve millî savaş uçağı projesidir.',
  },
  {
    id: 'tf-gk-10',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye dünya rezervlerinde birinci sırada yer aldığı bor madenini ağırlıklı olarak Doğu Anadolu Bölgesi’ndeki Divriği ve Hekimhan yataklarından çıkarmaktadır.',
    isTrue: false,
    explanation:
      'Divriği ve Hekimhan demir yataklarıdır; bor madenleri Eskişehir (Kırka), Balıkesir (Bigadiç), Kütahya (Emet) ve Bursa (Kestelek) çevresindedir.',
  },
  {
    id: 'tf-gk-11',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Türkiye’nin yerli elektrikli otomobili TOGG’un teknoloji kampüsü ve üretim tesisi Bursa’nın Gemlik ilçesinde bulunmaktadır.',
    isTrue: true,
    explanation:
      'TOGG Teknoloji Kampüsü 29 Ekim 2022’de Bursa Gemlik’te açılarak seri üretime geçmiştir.',
  },
  {
    id: 'tf-gk-12',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    statement:
      'Konya Ovası’nın sulama ihtiyacını karşılamak amacıyla Göksu Nehri sularını ovaya aktaran Mavi Tünel, Doğu Anadolu Projesi (DAP) kapsamında inşa edilmiştir.',
    isTrue: false,
    explanation:
      'Mavi Tünel, DAP değil KOP (Konya Ovası Projesi) kapsamında hayata geçirilmiş kritik bir sulama yatırımıdır.',
  },
];

export const CLOZE_ITEMS: ClozeItem[] = [
  // =========================================================================
  // MEVZUAT (20 madde)
  // =========================================================================
  {
    id: 'clz-mev-01',
    ders_id: 'mevzuat',
    tag: '1982 Anayasası',
    before: '1982 Anayasasına göre TBMM’nin toplanabilmesi için üye tamsayısının en az',
    after: 'çoğunluğu (200 milletvekili) gereklidir.',
    answer: 'üçte bir',
    distractors: ['dörtte bir', 'salt', 'beşte üç'],
    explanation:
      'Anayasa m.96’ya göre TBMM toplantı yeter sayısı üye tamsayısının 1/3’ü (200) olup karar yeter sayısı 1/4+1’den (151) az olamaz.',
  },
  {
    id: 'clz-mev-02',
    ders_id: 'mevzuat',
    tag: '1982 Anayasası',
    before: 'Anayasa değişikliğinin TBMM’de kabul edilebilmesi için gizli oyla üye tamsayısının en az',
    after: 'çoğunluğu (360 oy) şarttır.',
    answer: 'beşte üç',
    distractors: ['üçte iki', 'salt', 'dörtte üç'],
    explanation:
      'Anayasa m.175’e göre 3/5 (360–399) ile kabul zorunlu halkoylamasına, 2/3 (400+) ile kabul ihtiyari halkoylamasına tabidir.',
  },
  {
    id: 'clz-mev-03',
    ders_id: 'mevzuat',
    tag: '1982 Anayasası',
    before: 'Hâkimler ve Savcılar Kurulu (HSK)',
    after: 'üyeden oluşur ve iki daire hâlinde çalışır.',
    answer: '13',
    distractors: ['11', '15', '22'],
    explanation:
      '2017 Anayasa değişikliğiyle HSK 13 üye ve 2 daireden oluşacak şekilde yeniden yapılandırılmıştır.',
  },
  {
    id: 'clz-mev-04',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    before: '657 sayılı Kanuna göre hizmeti 10 yıldan fazla olan devlet memurlarının yıllık izin süresi',
    after: 'gündür.',
    answer: '30',
    distractors: ['20', '25', '35'],
    explanation:
      '657 m.102 uyarınca 1–10 yıl (10 yıl dâhil) hizmeti olanlara 20 gün, 10 yıldan fazla hizmeti olanlara 30 gün yıllık izin verilir.',
  },
  {
    id: 'clz-mev-05',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    before: '657 sayılı Kanuna göre aylıktan kesme cezası, memurun brüt aylığından',
    after: 'oranında kesinti yapılmasıdır.',
    answer: '1/30 - 1/8',
    distractors: ['1/20 - 1/4', '1/30 - 1/4', '1/15 - 1/8'],
    explanation:
      '657 m.125/C’ye göre aylıktan kesme cezası brüt aylıktan 1/30 ile 1/8 arasında kesinti yapılmasıdır.',
  },
  {
    id: 'clz-mev-06',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    before: 'Devlet memurluğundan çıkarma cezası gerektiren fiillerde, öğrenildiği tarihten itibaren',
    after: 'içinde disiplin kovuşturmasına başlanmazsa ceza verme yetkisi zamanaşımına uğrar.',
    answer: '6 ay',
    distractors: ['1 ay', '3 ay', '2 yıl'],
    explanation:
      '657 m.127’ye göre uyarma/kınama/aylıktan kesme/kademe durdurmada 1 ay, memurluktan çıkarmada 6 ay içinde soruşturmaya başlanmalıdır.',
  },
  {
    id: 'clz-mev-07',
    ders_id: 'mevzuat',
    tag: '657 DMK',
    before: 'Disiplin amirleri ve kurulları tarafından verilen disiplin cezalarına karşı tebliğden itibaren',
    after: 'içinde itiraz edilebilir.',
    answer: '7 gün',
    distractors: ['10 gün', '15 gün', '30 gün'],
    explanation:
      '657 m.135 gereğince disiplin cezalarına itiraz süresi kararın ilgiliye tebliğinden itibaren 7 gündür.',
  },
  {
    id: 'clz-mev-08',
    ders_id: 'mevzuat',
    tag: '222 İlköğretim',
    before: '222 sayılı Kanunun 3. maddesine (7180 sk. ile değişik) göre mecburi ilköğretim çağı',
    after: 'yaş grubundaki çocukları kapsar.',
    answer: '6-14',
    distractors: ['5-13', '6-13', '7-14'],
    explanation:
      '7180 sayılı Kanunla 222 m.3’teki 6-13 yaş aralığı 6-14 yaş olarak güncellenmiştir.',
  },
  {
    id: 'clz-mev-09',
    ders_id: 'mevzuat',
    tag: '222 İlköğretim',
    before: 'MEB Okul Öncesi Eğitim ve İlköğretim Kurumları Yönetmeliği m.11’e göre ilkokula kayıt, kayıt yılının Eylül sonu itibarıyla',
    after: 'ayını dolduran çocukları kapsar.',
    answer: '69',
    distractors: ['66', '72', '68'],
    explanation:
      'Yönetmelik m.11’de Eylül sonu 69 ay sınırı esas alınır; 66-68 aylıklar veli talebiyle kaydedilebilir.',
  },
  {
    id: 'clz-mev-10',
    ders_id: 'mevzuat',
    tag: '1739 METK',
    before: '1739 sayılı Millî Eğitim Temel Kanununa göre kız ve erkeklerin birlikte eğitim görmesini esas alan temel ilke',
    after: 'ilkesidir.',
    answer: 'Karma Eğitim',
    distractors: ['Genellik ve Eşitlik', 'Eğitim Hakkı', 'Demokrasi Eğitimi'],
    explanation:
      '1739 m.15’e göre okullarda kız ve erkek karma eğitim yapılması esastır; ancak eğitimin türüne göre yalnız kız veya erkek okulları da açılabilir.',
  },
  {
    id: 'clz-mev-11',
    ders_id: 'mevzuat',
    tag: '3071 Dilekçe',
    before: '3071 sayılı Kanuna göre yetkili makamlara verilen dilekçelerin sonucu, en geç',
    after: 'içinde dilekçe sahiplerine gerekçeli olarak bildirilir.',
    answer: '30 gün',
    distractors: ['15 gün', '45 gün', '60 gün'],
    explanation:
      '3071 m.7 uyarınca idareler 30 gün içinde gerekçeli cevap vermekle yükümlüdür; TBMM Dilekçe Komisyonu için süre 60 gündür.',
  },
  {
    id: 'clz-mev-12',
    ders_id: 'mevzuat',
    tag: '4483 Yargılama',
    before: '4483 sayılı Kanuna göre ilçede görevli memurlar hakkında soruşturma izni vermeye yetkili merci',
    after: 'makamıdır.',
    answer: 'Kaymakam',
    distractors: ['Vali', 'Cumhuriyet Başsavcısı', 'İlçe Millî Eğitim Müdürü'],
    explanation:
      '4483 m.3’e göre ilçede görevli memurlar için kaymakam, ilde ve merkez ilçede görevli memurlar için vali yetkilidir.',
  },
  {
    id: 'clz-mev-13',
    ders_id: 'mevzuat',
    tag: '4483 Yargılama',
    before: '4483 sayılı Kanunda soruşturma izni kararına karşı yapılan itirazlar, ilgili yargı merciince en geç',
    after: 'içinde karara bağlanır.',
    answer: '3 ay',
    distractors: ['1 ay', '45 gün', '6 ay'],
    explanation:
      '4483 m.9’a göre itirazlar öncelikle incelenir, en geç 3 ay içinde karara bağlanır ve verilen karar kesindir.',
  },
  {
    id: 'clz-mev-14',
    ders_id: 'mevzuat',
    tag: '4688 Sendikalar',
    before: '4688 sayılı Kanuna göre kamu görevlileri toplu sözleşme görüşmeleri son rakamı tek olan yıllarda',
    after: 'ayının ilk iş günü başlar.',
    answer: 'Ağustos',
    distractors: ['Temmuz', 'Eylül', 'Ekim'],
    explanation:
      '4688 m.31 uyarınca toplu sözleşme görüşmeleri iki yılda bir Ağustos ayının ilk iş günü başlar ve en geç son iş günü tamamlanır.',
  },
  {
    id: 'clz-mev-15',
    ders_id: 'mevzuat',
    tag: '5018 Malî Yönetim',
    before: '5018 sayılı Kanuna göre Sayıştay, genel uygunluk bildirimini kesin hesap kanunu teklifinin verilmesinden başlayarak en geç',
    after: 'içinde TBMM’ye sunar.',
    answer: '75 gün',
    distractors: ['30 gün', '60 gün', '90 gün'],
    explanation:
      '5018 m.43’e göre kesin hesap teklifi 6 ay içinde sunulur, Sayıştay genel uygunluk bildirimini en geç 75 gün içinde TBMM’ye verir.',
  },
  {
    id: 'clz-mev-16',
    ders_id: 'mevzuat',
    tag: '5442 İl İdaresi',
    before: '5442 sayılı İl İdaresi Kanununa göre il sınırları içinde genel emir çıkarma yetkisi yalnızca',
    after: 'makamına aittir.',
    answer: 'Vali',
    distractors: ['Kaymakam', 'Belediye Başkanı', 'İl Genel Meclisi'],
    explanation:
      '5442 m.9/Ç uyarınca vali genel emir çıkarabilir; kaymakamın böyle bir yetkisi yoktur.',
  },
  {
    id: 'clz-mev-17',
    ders_id: 'mevzuat',
    tag: '1 Sayılı CBK',
    before: '1 Sayılı CBK’ya göre Millî Eğitim Bakanlığının en yüksek danışma kurulu',
    after: 'olarak tanımlanmıştır.',
    answer: 'Millî Eğitim Şûrası',
    distractors: ['Talim ve Terbiye Kurulu', 'Teftiş Kurulu', 'Millî Eğitim Akademisi'],
    explanation:
      'Millî Eğitim Şûrası en yüksek danışma kurulu olup kararları tavsiye niteliğindedir; Talim ve Terbiye Kurulu bilimsel danışma ve karar organıdır.',
  },
  {
    id: 'clz-mev-18',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    before: '7528 sayılı Öğretmenlik Mesleği Kanunu m.24’e göre uzman öğretmenlik için öğretmenlikte en az',
    after: 'hizmet süresi bulunması gerekir.',
    answer: '10 yıl',
    distractors: ['5 yıl', '8 yıl', '12 yıl'],
    explanation:
      '7528 m.24 uyarınca uzman öğretmenlikte en az 10 yıl öğretmenlik hizmeti ve Millî Eğitim Akademisi eğitimi aranır.',
  },
  {
    id: 'clz-mev-19',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    before: '7528 sayılı Kanun m.25’e göre ilk defa eğitim kurumu yöneticisi olarak görevlendirilecekler,',
    after: 'tarafından düzenlenen yönetici yetiştirme programına alınır.',
    answer: 'Millî Eğitim Akademisi',
    distractors: ['ÖSYM', 'Talim ve Terbiye Kurulu', 'Yükseköğretim Kurulu'],
    explanation:
      '7528 m.25 ile yönetici yetiştirme programı Millî Eğitim Akademisi bünyesinde yapılandırılmıştır.',
  },
  {
    id: 'clz-mev-20',
    ders_id: 'mevzuat',
    tag: '7528 ÖMK',
    before: '7528 sayılı Kanun m.33’e göre eğitim çalışanlarına görevleri nedeniyle işlenen kasten yaralama, tehdit ve hakaret suçlarında cezalar',
    after: 'oranında artırılır.',
    answer: 'yarı (1/2)',
    distractors: ['üçte bir (1/3)', 'bir kat', 'dörtte bir (1/4)'],
    explanation:
      '7528 m.33 gereğince söz konusu suçlarda ceza yarı oranında artırılır ve hapis cezasının ertelenmesi uygulanmaz.',
  },

  // =========================================================================
  // TYMM (14 madde)
  // =========================================================================
  {
    id: 'clz-tymm-01',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'Türkiye Yüzyılı Maarif Modeli Erdem-Değer-Eylem çerçevesinde üç çatı değer; adalet, saygı ve',
    after: 'olarak belirlenmiştir.',
    answer: 'sorumluluk',
    distractors: ['dürüstlük', 'vatanseverlik', 'merhamet'],
    explanation:
      'TYMM’nin 3 çatı değeri Adalet, Saygı ve Sorumluluk olup diğer 17 değer bu üç çatı değerle ilişkilendirilir.',
  },
  {
    id: 'clz-tymm-02',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM Erdem-Değer-Eylem çerçevesinde toplam',
    after: 'değer yer almaktadır.',
    answer: '20',
    distractors: ['10', '12', '16'],
    explanation:
      '2018 programlarındaki 10 kök değer yerine TYMM’de 3 çatı değer merkezli toplam 20 değer tanımlanmıştır.',
  },
  {
    id: 'clz-tymm-03',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’de yetkin ve erdemli insan hedefi doğrultusunda toplam',
    after: 'öğrenci profili özelliği tanımlanmıştır.',
    answer: '10',
    distractors: ['8', '9', '12'],
    explanation:
      'TYMM’de ahlaklı, bilge, cesaretli, estetik, iradeli, merhametli, sağlıklı, sorgulayıcı, üretken ve vatansever olmak üzere 10 öğrenci profili vardır.',
  },
  {
    id: 'clz-tymm-04',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM kavramsal beceriler sınıflandırmasında',
    after: 'kodu, karar verme, problem çözme ve eleştirel düşünme gibi üst düzey düşünme becerilerini ifade eder.',
    answer: 'KB3',
    distractors: ['KB1', 'KB2', 'SDB3'],
    explanation:
      'KB1 Temel Beceriler, KB2 Bütünleşik Beceriler, KB3 ise Üst Düzey Düşünme Becerileridir.',
  },
  {
    id: 'clz-tymm-05',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’de kendini tanıma, kendini düzenleme ve kendine uyarlama becerileri',
    after: 'ana bileşeni altında toplanmıştır.',
    answer: 'SDB1 (Benlik Becerileri)',
    distractors: ['SDB2 (Sosyal Yaşam)', 'SDB3 (Ortak/Birleşik)', 'KB1 (Temel Beceriler)'],
    explanation:
      'SDB1 benlik becerilerini, SDB2 sosyal yaşam becerilerini, SDB3 ise uyum, esneklik ve sorumlu karar verme becerilerini kapsar.',
  },
  {
    id: 'clz-tymm-06',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’de uyum, esneklik ve sorumlu karar verme becerileri',
    after: 'koduyla sınıflandırılan sosyal-duygusal öğrenme bileşenidir.',
    answer: 'SDB3',
    distractors: ['SDB1', 'SDB2', 'OB6'],
    explanation:
      'SDB3 (Ortak/Birleşik Beceriler) hem benlik hem sosyal yaşam becerilerini birleştiren uyum, esneklik ve sorumlu karar vermeyi içerir.',
  },
  {
    id: 'clz-tymm-07',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM okuryazarlık becerileri çerçevesi OB1’den',
    after: 'koduna kadar 9 temel okuryazarlık alanından oluşur.',
    answer: 'OB9',
    distractors: ['OB7', 'OB8', 'OB10'],
    explanation:
      'OB1 Bilgi, OB2 Dijital, OB3 Finansal, OB4 Görsel, OB5 Kültür, OB6 Vatandaşlık, OB7 Veri, OB8 Sürdürülebilirlik ve OB9 Sanat okuryazarlığıdır.',
  },
  {
    id: 'clz-tymm-08',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM farklılaştırma yaklaşımında öğrenme hızı ve düzeyi akranlarının üzerinde olan öğrenciler için yapılan derinleştirme ve genişletme çalışmalarına',
    after: 'denir.',
    answer: 'zenginleştirme',
    distractors: ['destekleme', 'uyarlama', 'telafi'],
    explanation:
      'Zenginleştirme ileri düzey potansiyelli öğrencilere, destekleme ise ek zamana veya rehberliğe ihtiyaç duyan öğrencilere yöneliktir.',
  },
  {
    id: 'clz-tymm-09',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM farklılaştırma yaklaşımında öğrenme sürecinde ek zamana, somutlaştırmaya veya rehberliğe ihtiyaç duyan öğrencilere sunulan uygulamalara',
    after: 'denir.',
    answer: 'destekleme',
    distractors: ['zenginleştirme', 'hızlandırma', 'sadeleştirme'],
    explanation:
      'Destekleme, öğrencilerin öğrenme eksiklerini gidermek ve sürece katılımlarını güçlendirmek için yapılan uyarlamalardır.',
  },
  {
    id: 'clz-tymm-10',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM ölçme ve değerlendirme yaklaşımı, salt sınav sonucuna bakan özetleyici anlayış yerine',
    after: 'odaklı ve geri bildirim temelli değerlendirmeyi benimser.',
    answer: 'süreç',
    distractors: ['sıralama', 'eleme', 'ezber'],
    explanation:
      'TYMM’de ölçme-değerlendirme, öğrencinin öğrenme yolculuğunu sürekli izleyen süreç odaklı ve biçimlendirici bir yapıdadır.',
  },
  {
    id: 'clz-tymm-11',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’de öğrencilerin yeni bilgileri ön öğrenmeleri ve günlük yaşam deneyimleriyle ilişkilendirdiği öğretim aşamasına',
    after: 'denir.',
    answer: 'köprü kurma',
    distractors: ['yansıtma', 'genelleme', 'öz düzenleme'],
    explanation:
      'Köprü kurma, öğrenmenin anlamlı ve kalıcı olması için mevcut şemalar ile yeni konu arasında bağ kurar.',
  },
  {
    id: 'clz-tymm-12',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’de okuryazarlık becerileri arasında yer alan OB8 kodu',
    after: 'okuryazarlığını temsil eder.',
    answer: 'Sürdürülebilirlik',
    distractors: ['Finansal', 'Veri', 'Sanat'],
    explanation:
      'OB7 Veri, OB8 Sürdürülebilirlik ve OB9 Sanat okuryazarlığını ifade eder.',
  },
  {
    id: 'clz-tymm-13',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’nin Erdem-Değer-Eylem çerçevesinin nihai amacı, değerlerin yalnızca bilgi düzeyinde kalmayıp',
    after: 'dönüşmesini sağlamaktır.',
    answer: 'eyleme (davranışa)',
    distractors: ['nota', 'ezbere', 'rekabete'],
    explanation:
      'Erdem-Değer-Eylem modeli, içselleştirilen değerlerin somut ve tutarlı davranışlara dönüşmesini hedefler.',
  },
  {
    id: 'clz-tymm-14',
    ders_id: 'tymm',
    tag: 'TYMM',
    before: 'TYMM’nin 10 öğrenci profili arasında yer alan ve hakikati savunma kararlılığını vurgulayan nitelik',
    after: 'profilidir.',
    answer: 'cesaretli',
    distractors: ['rekabetçi', 'itaatkâr', 'gelenekçi'],
    explanation:
      'Cesaretli profili, TYMM’nin 10 öğrenci profili içinde özgüvenli, kararlı ve hakkaniyetli duruşu temsil eder.',
  },

  // =========================================================================
  // EĞİTİM BİLİMLERİ (10 madde)
  // =========================================================================
  {
    id: 'clz-eb-01',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Neo-Klasik (İnsan İlişkileri) yönetim yaklaşımının doğuşuna zemin hazırlayan ve informal grupların verimlilik üzerindeki etkisini ortaya koyan çalışma',
    after: 'araştırmalarıdır.',
    answer: 'Hawthorne',
    distractors: ['Bürokrasi', 'Bilimsel Yönetim', 'Yönetim Süreçleri'],
    explanation:
      'Elton Mayo liderliğindeki Hawthorne araştırmaları, sosyal ilişkilerin fiziksel koşullardan daha belirleyici olduğunu göstermiştir.',
  },
  {
    id: 'clz-eb-02',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Herzberg’in Çift Faktör Kuramına göre başarı, takdir edilme, işin kendisi ve sorumluluk',
    after: 'faktörleri grubunda yer alır.',
    answer: 'güdüleyici (motive edici)',
    distractors: ['hijyen (koruyucu)', 'fizyolojik', 'dışsal baskı'],
    explanation:
      'Güdüleyici faktörler doğrudan iş doyumu ve içsel motivasyon üretir; hijyen faktörleri ise yalnızca doyumsuzluğu engeller.',
  },
  {
    id: 'clz-eb-03',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Çalışanın bir ödülü arzulama derecesini "değerlik (valence)" kavramıyla açıklayan süreç motivasyon kuramı',
    after: 'tarafından geliştirilmiştir.',
    answer: 'Victor Vroom',
    distractors: ['Abraham Maslow', 'Frederick Herzberg', 'Stacy Adams'],
    explanation:
      'Vroom’un Beklenti Kuramı; değerlik, beklenti ve araçsallık bileşenlerinin çarpımına dayanır.',
  },
  {
    id: 'clz-eb-04',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Çatışma yönetiminde hem kendi hedeflerine hem karşı tarafın hedeflerine yüksek önem vererek kazan-kazan çözümü arayan stil',
    after: 'stilidir.',
    answer: 'bütünleştirme (iş birliği)',
    distractors: ['uzlaşma', 'hükmetme', 'uyma'],
    explanation:
      'Bütünleştirme stili açık iletişim ve ortak problem çözme yoluyla her iki tarafın da tam tatminini hedefler.',
  },
  {
    id: 'clz-eb-05',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Okul müdürünün doğrudan eğitim-öğretim programına, öğretmen gelişimine ve öğrenci öğrenme çıktılarına odaklandığı liderlik türü',
    after: 'liderliğidir.',
    answer: 'öğretimsel',
    distractors: ['etkileşimci', 'otokratik', 'tam serbesti tanıyan'],
    explanation:
      'Öğretimsel liderlik, okulun temel varlık nedeni olan öğretme-öğrenme süreçlerinin kalitesini yükseltmeyi merkeze alır.',
  },
  {
    id: 'clz-eb-06',
    ders_id: 'egitim-bilimleri',
    tag: '5176 Etik Kurulu',
    before: '5176 sayılı Kanuna göre Kamu Görevlileri Etik Kurulu üyelerinin görev süresi',
    after: 'olarak belirlenmiştir.',
    answer: '4 yıl',
    distractors: ['2 yıl', '3 yıl', '5 yıl'],
    explanation:
      '5176 m.2’ye göre Kurul 11 üyeden oluşur ve üyelerin görev süresi 4 yıldır; süresi bitenler yeniden atanabilir.',
  },
  {
    id: 'clz-eb-07',
    ders_id: 'egitim-bilimleri',
    tag: '5176 Etik Kurulu',
    before: 'Kamu görevlileri, göreve başlama tarihinden itibaren en geç',
    after: 'içinde "Kamu Görevlileri Etik Sözleşmesi"ni imzalayarak özlük dosyasına konulmasını sağlar.',
    answer: '1 ay',
    distractors: ['7 gün', '15 gün', '3 ay'],
    explanation:
      'Kamu Görevlileri Etik Davranış İlkeleri Yönetmeliği gereğince etik sözleşmesi göreve başlamadan itibaren 1 ay içinde imzalanır.',
  },
  {
    id: 'clz-eb-08',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Örgüt içi yetki devri, iş bölümü, hiyerarşi ve yazılı kurallara dayalı "Bürokrasi Yaklaşımı"',
    after: 'tarafından sistemleştirilmiştir.',
    answer: 'Max Weber',
    distractors: ['Frederick Taylor', 'Henri Fayol', 'Douglas McGregor'],
    explanation:
      'Klasik yönetim kuramcılarından Max Weber, rasyonel-yasal otoriteye dayalı ideal bürokrasi modelini geliştirmiştir.',
  },
  {
    id: 'clz-eb-09',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Liderlik yetki ve sorumluluklarının yalnızca okul müdüründe toplanmayıp öğretmenlere ve paydaşlara yayıldığı yaklaşım',
    after: 'liderliktir.',
    answer: 'dağıtımcı (paylaşımcı)',
    distractors: ['karizmatik', 'etkileşimci', 'bürokratik'],
    explanation:
      'Dağıtımcı liderlik, okul içi uzmanlık ve karar süreçlerini tüm paydaşlarla paylaşarak kolektif kapasiteyi artırır.',
  },
  {
    id: 'clz-eb-10',
    ders_id: 'egitim-bilimleri',
    tag: 'Eğitim Bilimleri',
    before: 'Denetmenin sınıf gözlemini sanat eleştirmeni duyarlılığıyla yaparak öğretimin inceliklerini betimlediği denetim modeli',
    after: 'denetimdir.',
    answer: 'sanatsal',
    distractors: ['bilimsel', 'klinik', 'gelişimsel'],
    explanation:
      'Eisner’in öncülük ettiği sanatsal denetim, nicel kontrol listelerinden çok nitel gözlem ve duyarlı yorumlamaya dayanır.',
  },

  // =========================================================================
  // İNKILAP TARİHİ (8 madde)
  // =========================================================================
  {
    id: 'clz-ink-01',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: '16 Mart 1921 tarihinde imzalanan Moskova Antlaşması, TBMM Hükûmeti ile',
    after: 'arasında gerçekleştirilmiştir.',
    answer: 'Sovyet Rusya',
    distractors: ['SSCB', 'Çarlık Rusyası', 'Ermenistan'],
    explanation:
      'SSCB 30 Aralık 1922’de kurulduğu için 1921 Moskova Antlaşması’nın tarafı Sovyet Rusya’dır.',
  },
  {
    id: 'clz-ink-02',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Eğitim ve öğretimi tek merkezde birleştirerek tüm okulları Millî Eğitim Bakanlığına bağlayan',
    after: '3 Mart 1924 tarihinde kabul edilmiştir.',
    answer: 'Tevhid-i Tedrisat Kanunu',
    distractors: ['Maarif Teşkilatı Kanunu', 'Harf İnkılabı', 'Türk Medeni Kanunu'],
    explanation:
      '3 Mart 1924’te kabul edilen Tevhid-i Tedrisat Kanunu ile eğitimde ikilik sona ermiş ve laik eğitim temeli atılmıştır.',
  },
  {
    id: 'clz-ink-03',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Devletçilik ilkesi doğrultusunda 1933’te hazırlanıp 1934’te uygulamaya konulan ilk planlı kalkınma belgesi',
    after: 'olarak adlandırılır.',
    answer: 'I. Beş Yıllık Sanayi Planı',
    distractors: ['İzmir İktisat Kongresi', 'Teşvik-i Sanayi Kanunu', 'I. Beş Yıllık Kalkınma Planı'],
    explanation:
      '1934–1938 döneminde uygulanan I. Beş Yıllık Sanayi Planı, devlet eliyle temel sanayi tesislerinin kurulmasını sağlamıştır.',
  },
  {
    id: 'clz-ink-04',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Boğazlar Komisyonunun kaldırılarak Boğazlar üzerindeki tam Türk egemenliğinin sağlandığı antlaşma',
    after: 'yılında imzalanan Montrö Boğazlar Sözleşmesidir.',
    answer: '1936',
    distractors: ['1934', '1937', '1939'],
    explanation:
      '20 Temmuz 1936’da imzalanan Montrö Boğazlar Sözleşmesi ile Türkiye Boğazlarda asker bulundurma ve tam egemenlik hakkını elde etmiştir.',
  },
  {
    id: 'clz-ink-05',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: '17 Şubat 1926 tarihinde kabul edilen Türk Medeni Kanunu,',
    after: 'Medeni Kanunu örnek alınarak hazırlanmıştır.',
    answer: 'İsviçre',
    distractors: ['Fransa', 'Almanya', 'İtalya'],
    explanation:
      'Avrupa’daki en yeni, demokratik ve pratik metin olması nedeniyle İsviçre Medeni Kanunu esas alınmıştır.',
  },
  {
    id: 'clz-ink-06',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Hatay Cumhuriyeti Meclisinin aldığı kararla Hatay’ın Türkiye Cumhuriyeti’ne katılması',
    after: 'yılında gerçekleşmiştir.',
    answer: '1939',
    distractors: ['1936', '1937', '1938'],
    explanation:
      'Hatay 1938’de bağımsız devlet olmuş, 29 Haziran 1939’da Meclis kararıyla anavatana katılmıştır.',
  },
  {
    id: 'clz-ink-07',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Manda ve himayenin kesin olarak reddedildiği ve tüm millî cemiyetlerin birleştirildiği kongre',
    after: 'Kongresidir.',
    answer: 'Sivas',
    distractors: ['Erzurum', 'Amasya', 'Balıkesir'],
    explanation:
      'Manda ve himaye ilk kez Erzurum’da, kesin olarak ise ulusal nitelikli Sivas Kongresi’nde reddedilmiştir.',
  },
  {
    id: 'clz-ink-08',
    ders_id: 'inkilap-tarihi',
    tag: 'İnkılap Tarihi',
    before: 'Türk kadınlarına milletvekili seçme ve seçilme hakkı',
    after: 'yılında yapılan Anayasa değişikliği ile tanınmıştır.',
    answer: '1934',
    distractors: ['1926', '1930', '1933'],
    explanation:
      'Kadınlar 1930’da belediye, 1933’te muhtarlık, 5 Aralık 1934’te ise milletvekili seçme ve seçilme hakkını kazanmıştır (BMV: 0-3-4).',
  },

  // =========================================================================
  // GENEL KÜLTÜR (8 madde)
  // =========================================================================
  {
    id: 'clz-gk-01',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: '2025 yılında Manisa’daki Sardis ve Bin Tepe Lidya Tümülüslerinin eklenmesiyle Türkiye’nin UNESCO Dünya Mirası Listesindeki varlık sayısı',
    after: 'olmuştur.',
    answer: '22',
    distractors: ['20', '21', '23'],
    explanation:
      '2023’te 21’e çıkan UNESCO Dünya Mirası sayısı, 2025’te Sardis ve Bin Tepe Lidya Tümülüsleriyle 22’ye ulaşmıştır.',
  },
  {
    id: 'clz-gk-02',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'Türkiye’nin ilk yerli ve millî haberleşme uydusu olarak Temmuz 2024’te uzaya fırlatılan uydu',
    after: 'uydusudur.',
    answer: 'TÜRKSAT 6A',
    distractors: ['İMECE', 'GÖKTÜRK-2', 'RASAT'],
    explanation:
      'TÜRKSAT 6A Türkiye’nin ilk yerli haberleşme uydusu iken İMECE yüksek çözünürlüklü yerli gözlem uydusudur.',
  },
  {
    id: 'clz-gk-03',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'Türkiye’de aktif olarak çalışan beş petrol rafinerisinden özel sektöre (SOCAR) ait olan ve İzmir Aliağa’da bulunan rafineri',
    after: 'Rafinerisidir.',
    answer: 'STAR',
    distractors: ['ATAŞ', 'Batman', 'Orta Anadolu'],
    explanation:
      'İzmit, İzmir, Kırıkkale ve Batman rafinerileri TÜPRAŞ’a, STAR Rafinerisi SOCAR’a aittir; ATAŞ ise depolama terminalidir.',
  },
  {
    id: 'clz-gk-04',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'Türkiye’de sulama projeleri (KOP) sayesinde üretiminde Konya’nın ilk sırada yer aldığı temel tahıl ürünü',
    after: 'olarak öne çıkmaktadır.',
    answer: 'mısır',
    distractors: ['pamuk', 'pirinç', 'kırmızı mercimek'],
    explanation:
      'Konya Ovası’nda sulamanın yaygınlaşmasıyla mısır üretiminde Türkiye liderliği İç Anadolu’ya geçmiştir.',
  },
  {
    id: 'clz-gk-05',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'GAP kapsamında sulamanın yaygınlaşmasıyla birlikte Güneydoğu Anadolu Bölgesi, Türkiye’de kırmızı mercimek ve',
    after: 'üretiminde lider konumdadır.',
    answer: 'pamuk',
    distractors: ['çay', 'fındık', 'ayçiçeği'],
    explanation:
      'GAP sulama yatırımlarıyla Şanlıurfa başta olmak üzere bölge pamuk üretiminde açık ara birinci sıradadır.',
  },
  {
    id: 'clz-gk-06',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'Türkiye’nin dünya rezervlerinin yaklaşık %73’üne sahip olarak dünya birincisi olduğu stratejik maden',
    after: 'madenidir.',
    answer: 'bor',
    distractors: ['krom', 'bakır', 'boksit'],
    explanation:
      'Türkiye dünya bor rezervlerinde lider olup başlıca yataklar Eskişehir, Balıkesir, Kütahya ve Bursa’dadır.',
  },
  {
    id: 'clz-gk-07',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'TUSAŞ tarafından geliştirilen Türkiye’nin 5. nesil Millî Muharip Uçağının adı',
    after: 'olarak belirlenmiştir.',
    answer: 'KAAN',
    distractors: ['HÜRJET', 'KIZILELMA', 'ATAK'],
    explanation:
      'KAAN 5. nesil Millî Muharip Uçaktır; HÜRJET jet eğitim uçağı, KIZILELMA ise insansız savaş uçağıdır.',
  },
  {
    id: 'clz-gk-08',
    ders_id: 'genel-kultur',
    tag: 'Genel Kültür',
    before: 'Türkiye’nin en büyük tatlı su gölü olan ve tektonik-karstik özellik gösteren göl',
    after: 'Gölüdür.',
    answer: 'Beyşehir',
    distractors: ['Van', 'Tuz', 'Eğirdir'],
    explanation:
      'Van Gölü sodalı, Tuz Gölü tuzludur; Türkiye’nin yüzölçümü bakımından en büyük tatlı su gölü Beyşehir Gölüdür.',
  },
];
