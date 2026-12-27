# ÖSYM / EKYS Soru Yazım ve Kalite Kuralları

Bu belge, **Türkiye Yüzyılı Maarif Modeli (TYMM) Ortak Metni** çalışma portalı için üretilecek tüm soruların uyması gereken kesin ölçme-değerlendirme kurallarını tanımlar.

---

## 1. Kaynak Sadakati ve Kavram Doğruluğu
- Tüm sorular **yalnızca** `kaynaklar/` ve `pdf kaynaklar/` klasörlerindeki resmî MEB belgeleri (TYMM Ortak Metni, Anayasa, 222, 657, 1739, 3071, 4483, 4688, 5018, 5442, 1 Sayılı CBK ve eklenen EKYS ders kaynakları) ile `knowledge_base/` indeksine dayanmalıdır.
- Kaynak metin dışında kavram, tanım, alt başlık veya sınıflandırma **kesinlikle uydurulmamalıdır**.
- Kavram adları, bileşen isimleri ve çerçeve başlıkları Ortak Metin'deki resmî yazımıyla birebir kullanılmalıdır.

## 2. Şık Yapısı ve Çeldirici Tasarımı
- Her soru **5 şıklı (`A`, `B`, `C`, `D`, `E`)** olmalıdır.
- Çeldiriciler mutlaka **Ortak Metin'de geçen diğer gerçek kavramlardan** seçilmelidir (ör. okuryazarlık becerisi sorulurken çeldiricilerde sosyal-duygusal öğrenme becerileri, eğilimler veya kavramsal becerilerden gerçek öğeler kullanılmalıdır).
- Şık uzunlukları birbirine dengeli olmalı; **doğru cevap ne tek başına en uzun ne de belirgin biçimde en kısa şık olmamalıdır** (tüm şıklar ±%25 karakter bandında dengelenmelidir).
- **"Hepsi"**, **"Hiçbiri"**, **"Yukarıdakilerin tamamı"**, **"A ve B"** gibi birleştirici/toptancı şıklar kesinlikle kullanılmamalıdır.
- Doğru cevaplar test genelinde `A`, `B`, `C`, `D`, `E` seçeneklerine dengeli dağıtılmalıdır.

## 3. Soru Kökü ve Dil Kuralları
- Olumsuz soru kökleri mutlaka **kalın** (`**...**`) yazılmalıdır:
  - Örnekler: **değildir**, **söylenemez**, **yer almaz**, **ulaşılamaz**, **beklenmez**, **yanlıştır**.
- Soru kökleri açık, tek anlamlı ve akademik Türkçeye uygun olmalıdır.
- Öncüllü sorularda (I, II, III) öncüller net biçimde maddelenmeli, şıklar düzenli kombinasyonlar sunmalıdır.

## 4. Test İçi Zorluk Dağılımı
Her standart testte soru zorluk dağılımı şu oranlara sadık kalmalıdır:
- **%30 — Seviye 1 (Temel / Kavrama):** Doğrudan kaynak metindeki kavram, ilke, bileşen, süre ve tanımları ölçen sorular (`zorluk: 1`).
- **%40 — Seviye 2 (Öncüllü / Çeldiricili Analiz):** Kavramlar arası farkları, sınıflandırmaları ve öncüllü çıkarımları ölçen yüksek ayırt edicilikte sorular (`zorluk: 2`).
- **%30 — Seviye 3 (Senaryo ve Uygulama):** Okul yöneticisi veya öğretmen gözüyle sınıf içi / okul temelli vaka ve uygulama durumlarını analiz ettiren EKYS tipi senaryo soruları (`zorluk: 3`).
- **Standart Konu Testi Büyüklüğü (15 Soru — Yeni Standart):** `4 × Seviye 1` + `6 × Seviye 2` + `5 × Seviye 3` = **15 soru** (7/24 GitHub Actions botu ve tüm yeni konu testleri bu standartta üretilir; mevcut 10 soruluk TYMM modül testleri ise `3 × S1 + 4 × S2 + 3 × S3` biçiminde korunur).
- *(İsteğe bağlı olarak özel pekiştirme/üst düzey sentez setlerinde `zorluk: 4` kullanılabilir.)*

## 5. Açıklamalı Çözüm (`aciklama`) Standardı
Her sorunun `aciklama` alanı **2-3 net cümleden** oluşmalı ve şu sırayı izlemelidir:
1. **Doğru Cevap Gerekçesi:** Doğru seçeneğin Ortak Metin'deki ilgili başlık/kavrama dayalı net gerekçesi.
2. **Güçlü Çeldirici Analizi:** Öğrencinin en çok düşebileceği en güçlü çeldiricinin (veya çeldiricilerin) Ortak Metin'de aslında hangi kategoriye/anlama ait olduğu ve bu nedenle neden yanlış olduğu.

## 6. Şema ve Teknik Uyum
- Tüm test dosyaları `kurallar/soru_semasi.json` dosyasında tanımlanan JSON şemasına eksiksiz uymalıdır.
- Soru `id` değerleri tüm portal genelinde benzersiz olmalıdır (ör. `m1-t1-s01`).
- `ilgili_kavramlar` alanı, hata defteri ve kazanım ısı haritası analizleri için Ortak Metin kavramlarını kısa ve tutarlı etiketlerle içermelidir.

---

## 7. 2026–2027 EKYS Kaynak & Örnek Soru Üslubu Standartları
`pdf kaynaklar/` klasörüne eklenen 2026–2027 EKYS denemeleri ve konu bazlı soru kaynaklarının analizine göre tüm yeni üretimlerde aşağıdaki standartlar gözetilir:
- **Resmî 80 Soruluk Sınav Ağırlığı (150 dk):**
  - Genel Kültür: **16 soru (%20)**
  - Atatürk İlkeleri ve İnkılap Tarihi: **12 soru (%15)**
  - Eğitim Bilimleri: **12 soru (%15)**
  - MEB Türkiye Yüzyılı Maarif Modeli: **24 soru (%30)**
  - Mevzuat: **16 soru (%20)**
- **Soru Kalıbı Dengesi:**
  - Mevzuat ve Anayasa sorularında (657, 222, Anayasa, Yurttaşlık vb.) kanun kapsamı, istisnalar, kesin süreler (gün/ay/yıl) ve yetkili merciler yüksek ayırt edicilikte sorulur.
  - Senaryolu sorularda 1–2 cümlelik somut okul/sınıf/müdür/saha gözlemi bağlamı kurulup ardından net bir bilgi veya uygulama sorusu yöneltilir.
  - **Özgünlük Kuralı:** Üçüncü taraf yayın/video PDF'lerindeki sorular kesinlikle birebir kopyalanmaz; yalnızca konu ağırlığı, soru kalıbı ve çeldirici örüntüsü referans alınarak resmî mevzuat ve kaynaklara dayalı **%100 özgün** sorular üretilir.

