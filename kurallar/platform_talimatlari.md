# MEB EKYS — Yapay Zekâ Destekli Tam Kapsamlı Çalışma, Analiz ve Soru Platformu Talimat Dosyası

Bu belge, mevcut **TYMM EKYS Portalı**nın tüm **MEB EKYS (Eğitim Kurumlarına Yönetici Seçme Sınavı)** derslerini kapsayan, **canlı yapay zekâ (AI) entegrasyonlu**, **kişisel öğrenme analizli** ve **etkileşimli konu anlatımlı** tam kapsamlı bir eğitim platformuna dönüştürülmesi için kesin ürün, pedagoji ve yazılım mimarisi talimatlarını içerir.

---

## 1. Platform Vizyonu ve Kapsam (Tüm EKYS Dersleri)

Platform yalnızca Türkiye Yüzyılı Maarif Modeli'ni değil, resmî **MEB EKYS** sınavının tüm ders ve konu alanlarını kapsar. Tüm bilgi, konu anlatımı, şifre/kodlama ve sorular yalnızca proje içindeki yetkili kaynak klasörlerine (`pdf kaynaklar/` ve `kaynaklar/`) dayandırılır.

### 1.1. Kaynak Havuzu ve Bilgi Hafızası (PDF → Yapılandırılmış Hafıza)
- **Kaynak Klasörleri:**
  - `pdf kaynaklar/` (Yüklenen tüm ders PDF'leri — örn. `Ekys sendika kaynağı.pdf`, 292 sayfa, 2026 MEB EKYS Hazırlık Kitabı)
  - `kaynaklar/` (Resmî MEB belgeleri — örn. `ortak_metin.pdf`, genelgeler, mevzuat metinleri, örnek sorular)
- **Hafızaya Kaydetme (İndeksleme) Kuralı:**
  - Yüklenen her PDF önce **Ders → Ünite → Konu → Alt Konu / Kazanım** hiyerarşisinde parçalanarak yapılandırılmış bilgi tabanına (`knowledge_base/` JSON indeksleri) dönüştürülür.
  - Yapay zekâ motoru (soru üretimi, konu anlatımı, "Anlamadım" basitleştirme ve analiz) **yalnızca bu indekslenmiş kaynak hafızasından (RAG / kaynak bağlamı)** beslenir; kaynak dışı veya uydurma mevzuat/kavram üretmez.
  - Yeni bir PDF eklendiğinde tek komutla hafızaya eklenebilecek dinamik veri işleme hattı kurulur.

### 1.2. Ana Ders ve Konu Çerçevesi (Mevcut Kaynaklara Göre)
1. **Genel Kültür:** Tarih, Coğrafya, Güncel Olaylar
2. **Atatürk İlkeleri ve İnkılap Tarihi:** Millî Mücadele, İnkılaplar, Atatürk İlkeleri, Dış Politika
3. **Eğitim Bilimleri:**
   - Eğitim Yönetimi ve Denetiminin Kuramsal Temelleri ve Süreçleri
   - Eğitimde İnsan Kaynakları Yönetimi
   - Eğitim Yöneticilerinin Yeterlilik Alanları
   - Eğitim ve Öğretim Uygulamaları
   - Okul Güvenliği, Sağlığı ve Kriz Yönetimi
4. **MEB Türkiye Yüzyılı Maarif Modeli (TYMM):** Ortak Metin (6 Modül — mevcut 600 soru + 90 kavram kartı korunur ve genişletilir)
5. **Mevzuat:**
   - T.C. Anayasası
   - 222 Sayılı İlköğretim ve Eğitim Kanunu
   - 657 Sayılı Devlet Memurları Kanunu
   - 1739 Sayılı Millî Eğitim Temel Kanunu
   - 3071 Sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun
   - 4483 Sayılı Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun
   - 4688 Sayılı Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu
   - 5018 Sayılı Kamu Malî Yönetimi ve Kontrol Kanunu
   - 5442 Sayılı İl İdaresi Kanunu
   - 1 Sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Cumhurbaşkanlığı Kararnamesi
   - *(Sonradan eklenecek diğer kanun/yönetmelik PDF'leri otomatik dâhil edilir.)*

---

## 2. Yapay Zekâ Entegreli ÖSYM Soru ve Test Motoru

- **ÖSYM Standartlarına %100 Uyum:** Tüm hazır ve AI tarafından üretilen sorular `kurallar/osym_kurallari.md` ve `kurallar/soru_semasi.json` kurallarına tam uymalıdır (5 dengeli şık, kaynak içi gerçek çeldiriciler, kalın olumsuz kökler, doğru cevabın en uzun şık olmaması, "Hepsi/Hiçbiri" yasağı, 2–3 cümlelik kaynak gerekçeli çözüm + güçlü çeldirici analizi).
- **İstendiği Kadar Dinamik Test Üretimi (AI Test Fabrikası):**
  - Kullanıcı istediği **Ders**, **Ünite**, **Konu**, **Kazanım**, **Soru Sayısı** ve **Zorluk Dağılımını** (Seviye 1 Kavrama, Seviye 2 Öncüllü/Çeldiricili Analiz, Seviye 3 Okul Yöneticisi Senaryosu, Karışık) seçerek yapay zekâdan anında yeni ve özgün test üretebilir.
  - Üretilen testler istenirse yerel soru bankasına kaydedilerek tekrar çözülebilir ve Hata Defteri / İstatistik motoruna doğrudan entegre olur.
- **Çoklu Soru Türleri, Test Serileri ve Genel Denemeler:**
  - Her ders, ünite, konu ve kazanım için farklı soru tiplerinde (**Kavram, Öncüllü, Senaryo/Vaka, Mevzuat Uygulama, Karşılaştırma, Pekiştirme**) hazırlanmış test serileri bulunur.
  - Gerçek EKYS sınav formatında, süreli ve tüm derslerin ağırlıklarına göre karmalanmış **Genel Deneme Sınavları** (hem hazır denemeler hem AI ile yeni genel deneme oluşturma) sunulur.

---

## 3. Etkileşimli Konu Anlatımları, Hafıza Kodlamaları ve "Anlamadım" Motoru

Sistem statik bir PDF okuyucu değil, **canlı ve etkileşimli** bir öğrenme ortamı olarak çalışır:

1. **Etkileşimli Konu Anlatımı:**
   - Her ders ve konu; özet yapı, kilit maddeler, sınavda çıkma olasılığı yüksek kritik uyarılar ve mini kontrol soruları ile yapılandırılır.
2. **Günlük Hayattan Örnek (Zorunlu Bileşen):**
   - Her konunun içinde soyut bilgiyi somutlaştıran, tercihen **okul yönetimi, öğretmenlik veya günlük yaşamdan** somut bir örnek yer alır.
3. **Sembol, Kelime ve Akrostiş Kodlamaları (Hafıza Şifreleri — Ders & Konu Entegreli):**
   - Kodlamalar hem **ders ders, konu konu** filtrelenebilir ayrı bir rehber görünümünde toplanır hem de her **konu anlatımının içinde ilgili alt başlığın (`kilit_maddeler`) tam içine entegre** olarak gösterilir.
   - **Türkçede Anlamlılık Şartı (Kesin Kural):** Tüm şifreler ve kodlamalar Türkçede **gerçekten anlamlı kelimeler, isimler, deyimler veya ritmik kısa cümleler** (ör. `KAYIP SAKAL`, `CAMİDE HALK`, `DEMET`, `KEP`, `FİLE`, `30 İdare – 60 Meclis`) olmalıdır; anlamsız rastgele sessiz harf dizileri (`SÖK-GF`, `YİE-GTK`, `YaBaPSoİ` vb.) kesinlikle kullanılmaz.
4. **"Anlamadım" Butonu (Dinamik AI Basitleştirme ve Görselleştirme):**
   - Her konunun ve alt başlığın yanında belirgin bir **"Anlamadım — Daha Basit & Görsel Anlat"** seçeneği bulunur.
   - Bu seçeneğe tıklandığında yapay zekâ o konuyu anlık olarak:
     - Çok daha sade ve günlük bir dille ("sıfırdan anlatır gibi") yeniden açıklar,
     - Yeni ve akılda kalıcı bir **günlük hayat analojisi** verir,
     - Konunun yapısını zihinde netleştiren **dinamik görsel şema / diyagram (SVG / akış şeması / karşılaştırma tablosu)** üretir,
     - İstenirse *"Hâlâ netleşmedi, farklı bir örnekle anlat"* veya *"Bu konudan 3 kolay pekiştirme sorusu sor"* şeklinde etkileşimli devam eder.

---

## 4. Canlı Yapay Zekâ Öğrenme Analizi ve Raporlama Sistemi

Platformun en kritik çekirdek yeteneği **kişiselleştirilmiş canlı AI koçluğu ve teşhis analizidir**:

- **Veri Toplama:** Kullanıcının çözdüğü her soru; ders, ünite, konu, kazanım, soru türü, zorluk seviyesi, harcanan süre, yanlış şık seçimi ve "Emin Değilim" işaretiyle birlikte kalıcı olarak kaydedilir.
- **Eksik Öğrenme Tespiti:** Sistem sadece toplam doğru/yanlış sayısını göstermekle kalmaz; hangi dersin hangi kazanımında, hangi soru türünde (ör. öncüllü sorularda mı, mevzuat sürelerinde mi, yönetici senaryolarında mı) ve hangi kavram çiftlerinde hata yapıldığını tespit eder.
- **Günlük AI Raporu:**
  - O gün çözülen sorular, başarı trendi (%85 hedefe uzaklık), güçlü/zayıf yönler ve **ertesi gün için 3 somut çalışma aksiyonu** (ör. *"Bugün 657 DMK disiplin cezalarında %40 kaldın; yarın önce şifreli konu kartına bakıp 10 soruluk pekiştirme çöz"*).
- **Konu & Ders Bazlı AI Teşhis Raporu:**
  - Seçilen ders veya konu özelinde kapsamlı başarı haritası, tekrarlayan çeldirici tuzakları ve tek tıkla **"Eksiklerime Özel AI Testi Oluştur"** aksiyonu.
- **Akıllı Hata Defteri ve Pekiştirme Havuzu (Korunur ve Genişletilir):**
  - Tüm EKYS dersleri genelinde yanlış veya "Emin Değilim" işaretlenen sorular havuza düşer; üst üste 2 kez doğru yanıtlanınca temizlenir.

---

## 5. Teknik Mimari ve Tasarım İlkeleri

- **Arayüz ve Tasarım Dili:** Uzun çalışma seanslarına uygun, saf beyaz zeminli, yüksek kontrastlı, akademik lacivert (`#1E3A5F`) ve altın (`#C9A227`) vurgulu ferah arayüz korunur.
- **Güvenli AI Mimarisi (Frontend + Yerel API Sunucusu):**
  - React + Vite + Tailwind CSS arayüzü ile güvenli bir yerel Node.js API katmanı (`server/`) üzerinden canlı yapay zekâ entegrasyonu sağlanır.
  - API anahtarı kesinlikle istemci koduna gömülmez; yerel `.env` dosyasında güvenle saklanır.
- **Kalıcılık ve Yedekleme:**
  - Kullanıcı ilerlemesi, AI tarafından üretilen testler, geçmiş AI raporları ve "Anlamadım" açıklamaları kalıcı olarak saklanır; JSON yedekleme/geri yükleme desteklenir.

---

## 6. Uygulama Yol Haritası (Fazlar)

- **Faz 1 — Bilgi Hafızası ve Çekirdek Altyapı:** `pdf kaynaklar/` ve `kaynaklar/` PDF'lerinin Ders/Ünite/Konu indeksine dönüştürülmesi (`knowledge_base/`), yerel AI API sunucusunun kurulması ve portalın 5 Ana EKYS Dersi yapısına yükseltilmesi.
- **Faz 2 — Etkileşimli Konu Anlatımı, Şifre/Kodlama ve "Anlamadım" AI Motoru:** Tüm dersler için konu anlatım modülü, günlük hayat örnekleri, hafıza kodlamaları ve canlı görsel/şema üreten "Anlamadım" asistanı.
- **Faz 3 — AI ÖSYM Soru Fabrikası, Test Serileri ve Genel Denemeler:** İstenen konu/kazanımdan anlık ÖSYM testi üretme, tüm derslere hazır test serileri ve gerçek ağırlıklı EKYS Genel Denemeleri.
- **Faz 4 — Canlı AI Analiz ve Raporlama Merkezi:** Günlük AI Raporu, Konu/Ders Teşhis Raporu, eksik öğrenme radar haritası ve kişiselleştirilmiş çalışma planı.

---

## 7. Ek Kaynak Ekleme ve Sürekli Veritabanı Güncelleme Protokolü

Kullanıcı `pdf kaynaklar/` veya `kaynaklar/` klasörüne yeni bir kaynak (PDF, genelge, yeni kanun/yönetmelik, çıkmış/örnek soru, ders notu `.pdf` / `.txt` / `.md`) yükleyip bildirdiğinde aşağıdaki 4 adımlı güncelleme protokolü eksiksiz uygulanır:

1. **Kaynak Taraması ve Bilgi Veritabanı Güncellemesi (`knowledge_base/`):**
   - Yeni eklenen dosyalar tespit edilir, metinleri temizlenerek çıkarılır ve ilgili EKYS dersine (`genel-kultur`, `inkilap-tarihi`, `egitim-bilimleri`, `tymm`, `mevzuat` veya `ek-kaynaklar`) sınıflandırılarak `knowledge_base/index.json` ile `knowledge_base/chunks/*.json` hafızasına eklenir (`npm.cmd run index-pdfs`).
2. **Etkileşimli Konu ve Hafıza Şifresi Güncellemesi (`data/konular/`):**
   - Yeni kaynakta yer alan güncel bilgiler, yeni kanun maddeleri veya ek konular ilgili dersin `data/konular/*.json` dosyasına günlük hayat örneği, hafıza şifresi, sınav tuzağı ve mini kontrol sorusuyla eklenir.
3. **Soru ve Kavram Kartı Veritabanı Güncellemesi (`data/`):**
   - Yeni kaynaktan beslenen, mevcut sorularla tekrar etmeyen (benzersiz `id` ve soru kökü), `kurallar/osym_kurallari.md` (%30 S1 / %40 S2 / %30 S3, 5 dengeli şık, kalın olumsuz kök, gerekçeli çözüm + çeldirici analizi) ve `kurallar/soru_semasi.json` kurallarına %100 uyumlu yeni test JSON dosyaları ve karşılaştırmalı kavram kartları üretilir.
4. **Otomatik Kalite Denetimi ve Canlı Portal Doğrulaması:**
   - Tüm JSON dosyaları geçerlilik, şema uyumu ve ÖSYM kural denetiminden **0 hata** ile geçirilir; `npm.cmd run build` ile derleme doğrulanır ve güncellenen içerik portalda otomatik olarak listelenir.

---

## 8. Mobil Uyumluluk, Vercel Yayını ve Mobil Uygulamaya Dönüşüm Mimarisi

- **Mobil Öncelikli (Mobile-First) Arayüz & PWA:**
  - Tüm ekranlar 360px–430px akıllı telefon ekranlarına tam uyumlu, yatay taşmasız, iOS/Android çentik ve alt çubuk güvenli alanlarıyla (`viewport-fit=cover`, `pb-safe`) tasarlanır.
  - Telefon ve tabletlerde sabit **alt gezinme çubuğu (Bottom Tab Bar)**, açılır-kapanır mobil konu seçici, kaydırmalı (swipe) kavram kartları ve en az 48–54px dokunma hedefli şık butonları kullanılır.
  - `public/manifest.webmanifest` ve `public/icon.svg` ile telefonlarda **"Ana Ekrana Ekle"** (PWA) desteği aktiftir.
- **Geçici Bulut Yayını (Vercel):**
  - `api/*.mjs` serverless fonksiyonları ve `vercel.json` (`knowledge_base/**` gömülü, 2.25 MB) ile tüm canlı Gemini AI ve 602 parçalık PDF bilgi hafızası Vercel üzerinde harici veritabanı gerektirmeden çalışır.
  - `.vercelignore` ile ham 90+ MB PDF dosyaları dağıtım dışı bırakılarak hızlı ve hafif deploy sağlanır.
  - `GEMINI_API_KEY` ister Vercel Environment Variables içine tanımlanır ister cihaz tarayıcısından `AI & Hafıza` ekranından güvenli `X-Gemini-Api-Key` başlığıyla kullanılır.
- **Nihai Aşama (Native Mobil Uygulama — Android / iOS):**
  - Mevcut React + Vite + PWA + Bottom Tab Bar mimarisi doğrudan **Capacitor** (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`) ile paketlenip Google Play / App Store uygulamasına dönüştürülebilecek biçimde yapılandırılmıştır; `api/` uç noktaları canlı sunucu adresiyle bağlanır.

---

## 9. GitHub Uyumluluğu, 7/24 Bulut Otomasyonu ve GitHub Pages Yayını

Kullanıcının bilgisayarı kapalıyken bile platformun kesintisiz gelişmesi ve doğrudan GitHub üzerinden yayınlanması için sistem tam GitHub uyumlu mimariye yükseltilmiştir:

1. **Hafif ve Güvenli Depo Düzeni (`.gitignore`):**
   - `.env`, `node_modules/`, `dist/` ve 90+ MB ham PDF/DOCX dosyaları (`.gitignore`) depo dışında tutulur; buna karşılık tüm işlenmiş **602 RAG parçalık `knowledge_base/` (~2.25 MB)**, `data/`, `kurallar/`, `scripts/` ve `raporlar/` klasörleri GitHub'da saklanır.
2. **7/24 Günlük AI Geliştirici (`.github/workflows/daily-ekys-builder.yml` + `scripts/daily-ai-builder.mjs`):**
   - Her gün **06:00 UTC (09:00 Europe/Istanbul)** zamanında (veya Actions sekmesinden tek tıkla manuel `workflow_dispatch` ile) GitHub bulut sunucularında otomatik çalışır.
   - `secrets.GEMINI_API_KEY` kullanarak en az testi olan EKYS dersini ve ünitelerini tespit eder; `knowledge_base/` RAG hafızasından yeni **10 soruluk ÖSYM testleri** ve **karşılaştırmalı kavram kartları** üretir.
   - Her üretilen testte otomatik ÖSYM kural denetimi (tam 10 soru, 3×S1 / 4×S2 / 3×S3, tek başına en uzun olmayan doğru şık, yasaklı ifade kontrolü, kalın olumsuz kök) yapar; ardından `npm run validate` ve `npm run build` doğrulamasından geçirip `raporlar/gunluk_gelistirme_raporu.md` dosyasını güncelleyerek depoya otomatik `git commit & push` atar.
3. **Otomatik GitHub Pages Yayını ve Doğrudan Tarayıcı AI Modu (`.github/workflows/deploy-pages.yml`):**
   - `main` dalına her push sonrası ve 7/24 günlük geliştirici başarıyla tamamlandığında (`workflow_run`) `VITE_BASE_PATH="/<repo-adi>/"` ile derlenip GitHub Pages'e otomatik yayınlanır.
   - `src/api/aiClient.ts`, statik GitHub Pages ortamında `/api/*` sunucusunun bulunmadığını otomatik algılar ve kullanıcının tarayıcısında sakladığı Gemini API anahtarıyla doğrudan Google Gemini REST API'ye bağlanarak **"Anlamadım" (SVG), AI Soru Fabrikası ve AI Analiz** özelliklerinin tamamını sunucusuz olarak canlı çalıştırır.



