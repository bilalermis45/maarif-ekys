export interface MevzuatRefRow {
  kanun: string;
  konu: string;
  deger: string;
  merci: string;
  kategori: 'sure' | 'yetki' | 'oran';
  tuzak: string;
}

export const MEVZUAT_QUICK_REF: MevzuatRefRow[] = [
  { kanun: '3071', konu: 'İdari makamlara yapılan dilekçe cevap süresi', deger: 'En geç 30 gün', merci: 'Yetkili idari makam', kategori: 'sure', tuzak: 'TBMM’ye 60 gün, kurumun TBMM’ye cevabı yine 30 gün.' },
  { kanun: '3071', konu: 'TBMM Dilekçe Komisyonu karar süresi', deger: '60 gün', merci: 'TBMM Dilekçe Komisyonu', kategori: 'sure', tuzak: 'Yabancılar karşılıklılık + Türkçe şartıyla başvurabilir.' },
  { kanun: '4483', konu: 'Ön inceleme ve soruşturma izni kararı', deger: '30 gün (+15 gün ek)', merci: 'Yetkili izin mercii', kategori: 'sure', tuzak: 'Zorunlu hâllerde en fazla 15 gün ek süre verilebilir.' },
  { kanun: '4483', konu: 'Soruşturma izni kararına itiraz süresi', deger: '10 gün', merci: 'Bölge İdare / Danıştay 2. Daire', kategori: 'sure', tuzak: '7 veya 15 gün değil, kesin 10 gündür.' },
  { kanun: '657', konu: 'Disiplin cezası savunma süresi', deger: 'En az 7 gün', merci: 'Disiplin amiri / kurulu', kategori: 'sure', tuzak: 'Savunma alınmadan kesinlikle disiplin cezası verilemez.' },
  { kanun: '657', konu: 'Görevden uzaklaştırma sonrası soruşturma', deger: '10 iş günü', merci: 'Atamaya yetkili amir / müfettiş', kategori: 'sure', tuzak: 'Takvim günü değil İŞ GÜNÜdür; maaşın 2/3’ü ödenir.' },
  { kanun: '657', konu: 'Görevden uzaklaştırma azami süresi (disiplin)', deger: 'En çok 3 ay', merci: 'Yetkili amir', kategori: 'sure', tuzak: 'Ceza kovuşturmasında her 2 ayda bir yeniden incelenir.' },
  { kanun: '657', konu: 'Disiplin cezalarına itiraz süresi', deger: '7 gün', merci: 'Bir üst disiplin amiri / kurul', kategori: 'sure', tuzak: 'Uyarma, kınama, aylıktan kesme ve kademe cezaları 30 günde karara bağlanır.' },
  { kanun: '657', konu: 'Adaylık süresi', deger: '1 yıldan az, 2 yıldan çok olamaz', merci: 'Kurum / Bakanlık', kategori: 'sure', tuzak: 'Aday memur başka kuruma nakledilemez.' },
  { kanun: '657', konu: 'Yıllık izin (1–10 yıl / 10 yıl üstü)', deger: '20 gün / 30 gün', merci: 'İzin amiri', kategori: 'sure', tuzak: 'Zorunlu hâllerde gidiş-dönüş için en çok 2+2 gün eklenir.' },
  { kanun: '657', konu: 'Aylıktan kesme ceza oranı', deger: '1/30 ile 1/8 arası', merci: 'Disiplin amiri', kategori: 'oran', tuzak: 'Brüt aylıktan kesilir; 5 yıl sonra silinmesi istenebilir (kınama/uyarma 5, diğerleri 10 yıl).' },
  { kanun: '657', konu: 'İzinsiz ve özürsüz görevi terk (çekilmiş sayılma)', deger: 'Kesintisiz 10 gün', merci: 'Atamaya yetkili amir', kategori: 'sure', tuzak: 'Özel işlerde kesintisiz 10 gün; ceza davasındaki 20 günle karıştırılmamalı.' },
  { kanun: '222', konu: 'Mecburi ilköğretim çağı', deger: '6–14 yaş', merci: 'Millî Eğitim Bakanlığı', kategori: 'oran', tuzak: '6 yaşını bitirme yılı esas alınır; 14 yaş sonunda bitiremeyenlere 2 yıl daha tanınır.' },
  { kanun: '222', konu: 'Özürsüz devamsızlıkta muhtar/mülki amire bildirim', deger: 'Okul idaresince 1 hafta (izleyen günlerde)', merci: 'Muhtar / Mülki amir', kategori: 'yetki', tuzak: 'İlköğretim gelirlerinde genel bütçeden en az %3, il özel idarelerinden %20 pay.' },
  { kanun: '1739', konu: 'Millî eğitimin temel ilkeleri sayısı', deger: '14 temel ilke', merci: 'MEB', kategori: 'oran', tuzak: 'Genellik ve eşitlik ≠ Fırsat ve imkân eşitliği (burs/yatılılık telafisi).' },
  { kanun: '4688', konu: 'Sendika kurucusu asgari üye şartı', deger: 'En az 2 yıl kamu hizmeti', merci: 'Valilik (tüzük teslimi)', kategori: 'yetki', tuzak: 'Genel merkez hangi ildeyse o ilin valiliğine başvurulur; izin gerekmez.' },
  { kanun: '4688', konu: 'Toplu sözleşme görüşme ayı ve yılı', deger: 'Tek yılların Ağustos ayı', merci: 'Kamu İşveren Heyeti & Yetkili Konfederasyon', kategori: 'sure', tuzak: 'Uzlaşılamazsa Kamu Görevlileri Hakem Kurulu kararı kesindir.' },
  { kanun: '5018', konu: 'Harcama yetkilisi vs. Gerçekleştirme görevlisi', deger: 'Ayrı kişiler olmalıdır', merci: 'Bütçeyle ödenek tahsis edilen birim amiri', kategori: 'yetki', tuzak: 'İkisi tek kişide birleşemez; muhasebe yetkilisi ile harcama yetkilisi de birleşemez.' },
  { kanun: '5442', konu: 'İlde genel emir çıkarma yetkisi', deger: 'Vali (Kaymakam çıkaramaz)', merci: 'Vali', kategori: 'yetki', tuzak: 'Vali Devlet ve Cumhurbaşkanını, Kaymakam yalnızca Cumhurbaşkanını temsil eder.' },
  { kanun: 'Anayasa', konu: 'TBMM milletvekili sayısı ve seçim süresi', deger: '600 vekil / 5 yılda bir', merci: 'TBMM', kategori: 'oran', tuzak: 'Cumhurbaşkanı ve TBMM seçimleri aynı gün birlikte yapılır.' },
  { kanun: 'Anayasa', konu: 'Cumhurbaşkanı veto sonrası tekrar kabul yeter sayısı', deger: 'Üye tamsayısının salt çoğunluğu (301)', merci: 'TBMM Genel Kurulu', kategori: 'oran', tuzak: 'TBMM üye tamsayısının 1/5’i (120) Anayasa değişikliği teklif edebilir.' },
  { kanun: 'CBK-1', konu: 'Talim ve Terbiye Kurulu’nun temel görevi', deger: 'Eğitim programlarını ve ders kitaplarını incelemek', merci: 'MEB Talim ve Terbiye Kurulu', kategori: 'yetki', tuzak: 'Bakanlığın bilimsel danışma ve inceleme organıdır; teftiş değil müfredat/program odaklıdır.' },
  { kanun: 'CBK-1', konu: 'MEB Teşkilatında Rehberlik ve Teftiş / Ölçme birimleri', deger: 'Bakan’a doğrudan bağlı hizmet birimleri', merci: 'Teftiş Kurulu / Bakan', kategori: 'yetki', tuzak: 'CBK-1 kapsamında MEB merkez teşkilatı genel müdürlükler ve başkanlıklardan oluşur.' },
];
