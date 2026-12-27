# MEB EKYS Platformu — Günlük Geliştirme Raporu

Bu dosya, **EKYS Günlük Platform Geliştirici** ajanı tarafından her çalıştırmada tarih sırasıyla güncellenen kalıcı geliştirme kaydıdır.

---

## 2026-12-20 — İlk Deneme Çalıştırması (Doğrulama & Mevzuat Genişletmesi)

### 1. Kaynak İndeksleme (`knowledge_base/`)
- `node scripts/index-pdfs.mjs` çalıştırıldı.
- **Toplam İndekslenen Kaynak:** 11 EKYS kaynağı (`.pdf` + `.docx`), **35 ünite**, **602 kaynak parçası** (~2,03 milyon karakter).
- **Hariç Tutulan:** `Professional_Scalping_Techniques.pdf` (EKYS dışı).
- **2026 Resmî Sınav Ağırlığı:** 16 Genel Kültür • 12 İnkılap • 12 Eğitim Bilimleri • 24 TYMM • 16 Mevzuat (80 soru / 150 dk).

### 2. Eklenen Yeni ÖSYM Testleri (+20 Soru) ve Kavram Kartları (+5 Kart)
- **`data/mev_test3.json`:** 1982 T.C. Anayasası ve Temel Yurttaşlık (10 soru — 3×S1, 4×S2, 3×S3).
- **`data/mev_test4.json`:** 657 DMK Kapsam/Çekilme/Askerlik ve 222 Sayılı İlköğretim Kanunu (10 soru — 3×S1, 4×S2, 3×S3).
- **`data/kartlar_mevzuat.json`:** 5 yeni karşılaştırmalı kavram kartı (`kk-mev-11` .. `kk-mev-15`) eklendi.

### 3. Doğrulama ve Derleme Sonucu
- `node scripts/validate-bank.mjs` → **70 test | 700 soru | 32 etkileşimli konu | 135 kavram kartı | 0 hata**.
- `npm.cmd run build` (`tsc && vite build`) → **Başarılı (0 hata)**.


---

## 2026-12-20 — 15'şerli Konu Testi Standardı ve 26/26 Ünite Kapsamı (+300 Soru → 1.000 Soru)

### 1. Standart Güncellemesi (15'şerli Konu Testi)
- `kurallar/osym_kurallari.md`, `scripts/validate-bank.mjs`, `scripts/daily-ai-builder.mjs` ve `.github/workflows/daily-ekys-builder.yml` **15 soruluk konu testi standardına** (`4×S1 Kavrama + 6×S2 Öncüllü/Analiz + 5×S3 Yönetici Senaryosu`, dengeli `3A/3B/3C/3D/3E`) yükseltildi.

### 2. Eklenen 20 Yeni 15 Soruluk Konu Testi (+300 Özgün ÖSYM Sorusu)
- **Genel Kültür (+45 soru):** `gk_test3.json` (`gk-tarih`), `gk_test4.json` (`gk-cografya`), `gk_test5.json` (`gk-guncel`).
- **İnkılap Tarihi (+30 soru):** `ink_test3.json` (`ink-milli-mucadele`), `ink_test4.json` (`ink-inkilaplar-ilkeler`).
- **Eğitim Bilimleri (+75 soru):** `eb_test3.json` (`eb-yonetim-denetim`), `eb_test4.json` (`eb-insan-kaynaklari`), `eb_test5.json` (`eb-yeterlilik`), `eb_test6.json` (`eb-uygulamalar`), `eb_test7.json` (`eb-okul-guvenligi`).
- **Mevzuat (+150 soru — 10 Kanunun Tamamı):** `mev_test5.json` (`mev-anayasa`), `mev_test6.json` (`mev-222`), `mev_test7.json` (`mev-657`), `mev_test8.json` (`mev-1739`), `mev_test9.json` (`mev-3071`), `mev_test10.json` (`mev-4483`), `mev_test11.json` (`mev-4688`), `mev_test12.json` (`mev-5018`), `mev_test13.json` (`mev-5442`), `mev_test14.json` (`mev-cbk1`).

### 3. Doğrulama ve Derleme Sonucu
- `npm.cmd run validate` → **90 test | 1.000 soru | 32 etkileşimli konu | 135 kavram kartı | 26/26 ünite dolu | 0 hata**.
- `npm.cmd run build` (`tsc && vite build`) → **Başarılı (0 hata)**.


---

## 2026-12-20 — Seri 2 Konu Testleri (+90 Soru → 1.090 Soru) ve AI Kalite Kontrol Ajanı

- **İnkılap Tarihi (+30 soru):** `ink_test5.json` (`ink-milli-mucadele`), `ink_test6.json` (`ink-inkilaplar-ilkeler`) — toplam 80 soru.
- **Genel Kültür (+30 soru):** `gk_test6.json` (`gk-tarih`), `gk_test7.json` (`gk-cografya`) — toplam 95 soru.
- **Eğitim Bilimleri (+30 soru):** `eb_test8.json` (`eb-yonetim-denetim`), `eb_test9.json` (`eb-okul-guvenligi`) — toplam 125 soru.
- **AI Soru Kalite Kontrol Ajanı:** `server/core.mjs` (`runQualityAudit`, `runDeterministicQuestionChecks`), `POST /api/ai/audit-questions` (`server/index.mjs`, `api/ai/audit-questions.mjs`) ve `src/api/aiClient.ts` (`requestQuestionAudit`) eklendi.
- **Banka Doğrulama:** `Tests: 96 | Questions: 1090 | Lessons: 32 | Flashcards: 135 | Issues: 0`.


---

## 2026-12-21 — Dalga 1 & Dalga 2 (Yazar → Üst Merci Onay Hattı) (+360 Soru → 1.480 Soru)

- **Dalga 1 (+12 test / +180 soru):** `mev_yasama_t1`, `mev_yurutme_t1`, `mev_yargi_t1`, `mev_657_t1`, `mev_222_t1`, `mev_1739_t1`, `ink_test8..10`, `gk_test9..10`, `eb_test10`.
- **Dalga 2 (+12 test / +180 soru):** `mev_yasama_t2`, `mev_yurutme_t2`, `mev_yargi_t2`, `mev_4483_t1`, `mev_4688_t1`, `mev_5018_t1`, `mev_5442_t1`, `mev_cbk1_t1`, `mev_3071_t1`, `eb_test11..13`.
- **Üst Merci ÖSYM Kalite Onayı:** `mev-yurutme-t1-s03` (2017 m. 101 çift doğru cevap), `gk-t9-s15` (Defterdar/Nişancı), `mev-5442-t1-s14` (meta ifade), `mev-cbk1-t1-s01/s15`, `mev-4483-t1-s01/s04` ve unvan güncellemeleri tamamen düzeltildi.
- **Son Banka Durumu:** `Tests: 122 | Questions: 1480 | Lessons: 32 | Flashcards: 165 | Issues: 0`.


---

## 2026-12-21 — Dalga 3 (Yazar → Üst Merci Onay Hattı) (+180 Soru → 1.660 Soru)

- **Dalga 3 (+12 test / +180 soru):** `mev_yasama_t3`, `mev_yurutme_t3`, `mev_yargi_t3`, `gk_test11..13`, `ink_test11..13`, `mev_657_t2`, `mev_222_t2`, `mev_1739_t2`.
- **Üst Merci ÖSYM Kalite Onayı:** `gk-t11-s13` (`neccar` → ahşap oymacısı), `gk-t13-s03` (`Tuz Gölü` → tektonik), `ink-t13-s07` (dil düzeltmesi), `ink-t13-s08` (çift Romen rakamı düzeltmesi), `mev-yasama-t3-s15` (`tamamı` → `üçte ikisi`) ve `mev-yurutme-t3-s10` (`tehlikeli salgın hastalık`) tamamen düzeltildi.
- **Son Banka Durumu:** `Tests: 134 | Questions: 1660 | Lessons: 32 | Flashcards: 165 | Issues: 0`.


---

## 2026-12-21 — Dalga 4 (Yazar → Üst Merci Onay Hattı) (+180 Soru → 1.840 Soru)

- **Dalga 4 (+12 test / +180 soru):** `mev_4483_t2`, `mev_4688_t2`, `mev_5018_t2`, `mev_5442_t2`, `mev_cbk1_t2`, `mev_3071_t2`, `eb_test14..17`, `gk_test14..15`.
- **Üst Merci Onayı:** **10 doğrudan ONAY / 2 ŞARTLI ONAY / 0 REVİZYON GEREKLİ**. `mev-4483-t2-s04` (C/E çakışması), `mev-5442-t2-s02` (yasaklı ifade) ve `eb-t15-s09` (imla) düzeltildi.
- **Son Banka Durumu:** `Tests: 146 | Questions: 1840 | Lessons: 32 | Flashcards: 165 | Issues: 0`.


---

## 2026-12-21 — Dalga 5 (2.020 Soru Barajı Aşıldı!)

- **Dalga 5 (+12 test / +180 soru):** `gk_test16..18`, `ink_test14..16`, `eb_test18..20`, `mev_657_t3`, `mev_222_t3`, `mev_1739_t3`.
- **Üst Merci Onayı:** **7 doğrudan ONAY / 5 ŞARTLI ONAY / 0 REVİZYON GEREKLİ**. `gk_test16` (Mecelle 1876), `gk_test17` (orman %29,4), `gk_test18` (meta temizliği & yazım), `eb_test19` (imla) ve `mev_1739_t3-s04` (7528 sayılı ÖMK güncel atfı) düzeltildi.
- **Son Banka Durumu:** `Tests: 158 | Questions: 2020 | Lessons: 32 | Flashcards: 165 | Issues: 0`.


---

## 2026-12-21 — Dalga 6 (Yazar → Üst Merci Onay Hattı) (+180 Soru → 2.200 Soru)
- **Dalga 6 (+12 test / +180 soru):** `gk_test19..21`, `ink_test17..19`, `eb_test21..23`, `mev_yasama/yurutme/yargi_t4`.
- **Üst Merci Onayı:** **11 doğrudan ONAY / 1 REVİZYON (`gk_test21` Darülelhan `1913` → `1917`, düzeltildi)**.
- **Son Banka Durumu:** `Tests: 170 | Questions: 2200 | Lessons: 32 | Flashcards: 165 | Issues: 0`.
