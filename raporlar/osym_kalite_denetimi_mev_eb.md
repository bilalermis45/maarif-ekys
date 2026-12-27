# MEB EKYS — Mevzuat ve Eğitim Bilimleri ÖSYM Soru Kalite Denetimi

**Denetim Kapsamı:** `data/mev_test5.json` .. `data/mev_test14.json` (10 dosya, 150 soru) ve `data/eb_test3.json` .. `data/eb_test9.json` (7 dosya, 105 soru) — Toplam **17 dosya / 255 soru**  
**Referanslar:** `kurallar/osym_kurallari.md`, `knowledge_base/chunks/mevzuat.json`, `knowledge_base/chunks/egitim-bilimleri.json`  
**Önemli Bulgu:** En büyük sistemik kusur — *"doğru cevap en uzun şık olmamalıdır"* kuralının aşırı uygulanması nedeniyle **255 sorunun 175'inde (%68,6)** doğru cevap **tek başına en kısa şık** kalmış (`eb_test4`: 14/15, `eb_test6`: 14/15, `eb_test7`: 13/15).

## Kritik Revizyon Başlıkları
1. **Ters Uzunluk Dengesizliği:** `eb-t8-s03` (`Valens` 6 krk vs ~63 krk), `eb-t9-s02` (`Tehlike` 7 krk vs ~67 krk), `eb-t6-s04` (`Üst biliş` 9 krk vs ~47 krk), `mev-t5-s03` (27 vs ~66 krk), `mev-t7-s03` (29 vs ~74 krk), `mev-t12-s03` (31 vs ~70 krk) başta olmak üzere şık uzunlukları **±%25 bandına** eşitlenmelidir.
2. **Zayıf Çeldiriciler (`eb_test9`):** `eb-t9-s07, s10, s11, s12, s13, s14, s15` soruları gerçekçi, birbirine yakın okul güvenliği ve kriz yönetimi çeldiricileriyle güçlendirilmelidir.
3. **Kavram Çelişkisi:** `eb-t8-s07` II. öncülde *farklılaştırılmış* ile *gelişimsel* denetim birleştirilmiş (`eb-t3-s13` ile çelişiyor).
4. **Kalın Yazılmamış 6 Olumsuz Kök:** `mev-t5-s05` (`sayılmaz`), `mev-t6-s08` (`olamaz`), `mev-t7-s10` (`yoktur`), `mev-t8-s06` (`verilmez`), `mev-t11-s08` (`olamaz`), `eb-t5-s06` (`kapsamaz`).
5. **Güncel Kurum Adı Notları:** `mev-t10-s10` (CB Genel Sekreteri), `mev-t11-s03/s14` (ÇSGB devri), `mev-t8-s08/s12` (Hazine ve Maliye Bakanlığı), `mev-t13-s05` (güncel bakanlık adları), `mev-t6-s07/s15` (yeniden değerleme notu).
6. **Tür Etiketleri:** `eb-t8-s06, s09` ve `eb-t9-s06, s07, s10` soruları öncüllü değilse `tur` alanı güncellenmelidir.
7. **Açıklama Kalitesi:** `mev_test11..13` ve `eb_test5..9` açıklamalarına en güçlü çeldirici analizi eklenmelidir; `mev-t14-s11, s14, s15` 2–3 net cümleye bölünmelidir.
8. **Kural Güncellemesi:** `kurallar/osym_kurallari.md` içine *"Doğru cevap tek başına belirgin biçimde en kısa şık da olmamalıdır; tüm şıklar ±%25 karakter bandında dengelenmelidir"* kuralı eklenecektir.
