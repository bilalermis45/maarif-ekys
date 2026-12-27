# MEB EKYS — Yapay Zekâ Destekli Çalışma ve ÖSYM Soru Portalı

**Türkiye Yüzyılı Maarif Modeli (TYMM)** ve tüm **2026–2027 MEB EKYS** derslerini (Genel Kültür, İnkılap Tarihi, Eğitim Bilimleri, TYMM, Mevzuat) kapsayan, mobil uyumlu (PWA), hata odaklı, etkileşimli konu anlatımlı ve **GitHub Actions ile 7/24 kendi kendini geliştiren** yapay zekâ çalışma portalı.

---

## Öne Çıkan Özellikler

- **5 Ana EKYS Dersi & 2026 Resmî Sınav Ağırlığı:** 80 soruluk gerçek EKYS dağılımı (`16 GK • 12 İnkılap • 12 EB • 24 TYMM • 16 Mevzuat`, 150 dakika).
- **ÖSYM Standartlarında Zengin Soru Bankası (`data/`):** %30 S1 Kavrama / %40 S2 Öncüllü-Çeldiricili / %30 S3 Yönetici Senaryosu, dengeli 5 şık ve kaynak gerekçeli açıklamalar.
- **Etkileşimli Konu Anlatımı & Anlamlı Türkçe Hafıza Şifreleri (`data/konular/`):** Her konuda günlük hayat örneği, konu içine entegre edilmiş akılda kalıcı Türkçe kodlamalar, sınav tuzakları, mini kontrol ve **"Anlamadım — Daha Basit & Görsel (SVG) Anlat"** canlı AI asistanı.
- **Akıllı Hata Defteri & Pekiştirme Motoru:** Yanlış veya "Emin Değilim" işaretlenen sorular otomatik havuza düşer; üst üste **2 kez doğru** yapıldığında havuzdan temizlenir.
- **Canlı AI Analiz & AI Soru Fabrikası:** Günlük / ders bazlı eksik öğrenme analizi ve seçilen kazanımdan anlık ÖSYM testi üretimi (hem yerel/Vercel API hem de **GitHub Pages Doğrudan Tarayıcı Gemini Modu** destekli).
- **7/24 Bulut Otomasyonu (Bilgisayar Kapalıyken Bile!):** GitHub Actions her gün **09:00'da (İstanbul)** `knowledge_base/` bilgi hafızasından en az sorusu olan ders için yeni ÖSYM testleri + karşılaştırmalı kavram kartları üretir, `npm run validate` ve `npm run build` kontrolünden geçirir, depoya commit eder ve **GitHub Pages** sitesini otomatik günceller.
- **Mobil Öncelikli (Mobile-First) & PWA:** Akıllı telefonlarda alt gezinme çubuğu (Bottom Tab Bar), kaydırmalı 3D kavram kartları ve "Ana Ekrana Ekle" uygulama deneyimi.

---

## GitHub'a Yükleme ve 7/24 Otomatik Çalıştırma Rehberi

### 1. GitHub Deposu Oluşturun ve Kodu Gönderin
GitHub'da yeni bir depo açın (ör. `meb-ekys-ai-portal`, **Private** veya **Public** — GitHub Pages ücretsiz hesapta Public depoda çalışır). Ardından proje klasöründe şu komutları çalıştırın:

```powershell
git branch -M main
git remote add origin https://github.com/KULLANICI_ADINIZ/meb-ekys-ai-portal.git
git push -u origin main
```

### 2. 7/24 Günlük AI Geliştirici İçin `GEMINI_API_KEY` Ekleyin
1. Google AI Studio'dan ücretsiz Gemini API anahtarı alın: https://aistudio.google.com/apikey
2. GitHub deponuzda **Settings → Secrets and variables → Actions** yolunu açın.
3. **New repository secret** butonuna tıklayın:
   - **Name:** `GEMINI_API_KEY`
   - **Secret:** `AIza...` (Gemini API anahtarınız)
4. **Settings → Actions → General → Workflow permissions** altında **Read and write permissions** seçeneğinin açık olduğundan emin olun.

> Artık bilgisayarınız tamamen kapalı olsa bile her sabah **09:00'da (TR)** `.github/workflows/daily-ekys-builder.yml` otomatik çalışır, 2 yeni ÖSYM testi (+20 soru) ve 5 kavram kartı ekleyip `raporlar/gunluk_gelistirme_raporu.md` dosyasını günceller!
>
> İstediğiniz zaman **Actions → EKYS 7/24 Günlük AI Geliştirici → Run workflow** diyerek istediğiniz dersten anında yeni test üretebilirsiniz.

### 3. Canlı Web & Mobil Yayını Açın (GitHub Pages)
1. GitHub deponuzda **Settings → Pages** bölümüne gidin.
2. **Build and deployment → Source** seçeneğini **GitHub Actions** yapın.
3. İlk push sonrasında (veya **Actions → GitHub Pages Yayını → Run workflow** ile) portalınız birkaç dakika içinde şu adreste canlı olur:
   `https://KULLANICI_ADINIZ.github.io/meb-ekys-ai-portal/`
4. Telefondan bu adresi açıp **"Ana Ekrana Ekle"** diyerek mobil uygulama gibi kullanabilirsiniz.
5. Canlı AI özelliklerini ("Anlamadım" SVG anlatım, AI Soru Fabrikası, AI Analiz) kullanmak için portalda sağ üstteki **AI & Hafıza** penceresine Gemini API anahtarınızı bir kez girmeniz yeterlidir (yalnızca kendi cihazınızın tarayıcısında saklanır).

---

## Yerel Geliştirme ve Yeni PDF Kaynak Ekleme

```powershell
# 1) Bağımlılıkları kurun
npm.cmd install

# 2) Yeni PDF/DOCX kaynakları `pdf kaynaklar/` veya `kaynaklar/` klasörüne atıp indeksleyin
npm.cmd run index-pdfs

# 3) ÖSYM kural ve JSON banka doğrulaması yapın
npm.cmd run validate

# 4) Yerel portal + API sunucusunu başlatın (http://localhost:5173)
npm.cmd run dev

# 5) Güncellenen `knowledge_base/` hafızasını GitHub'a gönderin (7/24 ajan yeni kaynakları kullanır!)
git add knowledge_base/
git commit -m "chore(kb): yeni EKYS kaynakları indekslendi"
git push
```

---

## Klasör Yapısı

| Klasör / Dosya | Açıklama |
| --- | --- |
| `.github/workflows/` | 7/24 günlük AI geliştirici (`daily-ekys-builder.yml`), otomatik GitHub Pages yayını (`deploy-pages.yml`) ve PR kalite kontrolü (`ci-validate.yml`) |
| `data/` | Modül/ders bazlı ÖSYM test JSON'ları (`m1..m6`, `gk`, `ink`, `eb`, `mev`), karşılaştırmalı kavram kartları ve `data/konular/` etkileşimli dersleri |
| `knowledge_base/` | Ham PDF ve DOCX belgelerinden çıkarılmış 2.25 MB boyutunda RAG bilgi hafızası (GitHub Actions bu klasörden beslenir) |
| `kurallar/` | ÖSYM soru yazım kuralları (`osym_kurallari.md`), JSON şeması (`soru_semasi.json`) ve platform ana talimatları (`platform_talimatlari.md`) |
| `scripts/` | PDF indeksleyici (`index-pdfs.mjs`), ÖSYM banka denetçisi (`validate-bank.mjs`) ve 7/24 AI içerik geliştirici (`daily-ai-builder.mjs`) |
| `raporlar/` | 7/24 geliştirici ajanının her çalıştırmada güncellediği günlük geliştirme raporu (`gunluk_gelistirme_raporu.md`) |
| `src/` | React 19 + TypeScript + Tailwind CSS v4 mobil öncelikli portal arayüzü |
| `server/` & `api/` | Yerel Express API ve opsiyonel Vercel serverless uç noktaları |
