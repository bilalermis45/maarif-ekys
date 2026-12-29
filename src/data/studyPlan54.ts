export interface DailyPlanItem {
  day: number; // 1..54
  date: string; // 'YYYY-MM-DD'
  phase: string; // 'Faz 1: Temel Oturtma' vb.
  focus: string; // kısa başlık
  targetQuestions: number;
  tasks: string[]; // 3 somut, kısa günlük görev
  reminder?: string; // ÖSYM Başvuru, Geç Başvuru, Sınav Giriş Belgesi vb.
}

export const STUDY_PLAN_54: DailyPlanItem[] = [
  // ===================== FAZ 1: TEMEL OTURTMA (GÜN 1–21) =====================
  {
    day: 1,
    date: '2026-12-29',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 1 — Temel Yaklaşım & Profil',
    targetQuestions: 40,
    tasks: [
      'TYMM Modül 1 (Köklerden Geleceğe, 4 Bütünlük, Öğrenci Profili) oku',
      'Modül 1 Kavram Haritası incele ve 10 kavram kartı çalış',
      '3 adet TYMM Modül 1 testi (40 soru) çöz, Hata Defteri aç',
    ],
    reminder: '54 Günlük 2027 MEB-EKYS Kamp Başlangıcı',
  },
  {
    day: 2,
    date: '2026-12-30',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 2 — Erdem-Değer-Eylem',
    targetQuestions: 45,
    tasks: [
      '3 Çatı Değer (Saygı-Sorumluluk-Adalet) ve 20 Değer yapısını çalış',
      'Modül 2 Kavram Haritası + 10 kavram kartı ile değer-eylem kodla',
      '3 adet TYMM Modül 2 testi (45 soru) çöz ve yanlışları kaydet',
    ],
  },
  {
    day: 3,
    date: '2026-12-31',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 3 (1) — Kavramsal Beceriler & Eğilimler',
    targetQuestions: 40,
    tasks: [
      'KB1, KB2, KB3 Kavramsal Beceriler ve 21 Eğilim (E1–E3) özetini oku',
      'Modül 3 (1. Kısım) Kavram Haritası + 10 kavram kartı tekrar et',
      '3 adet TYMM Modül 3 testi (40 soru) çöz',
    ],
  },
  {
    day: 4,
    date: '2027-01-01',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 3 (2) — SDB & 9 Okuryazarlık',
    targetQuestions: 55,
    tasks: [
      'Sosyal-Duygusal Öğrenme Becerileri (SDB) ve 9 Sistem Okuryazarlığını çalış',
      'Modül 1–3 ortak kavram haritalarını karşılaştır + 10 kart tekrar et',
      '4 adet TYMM Modül 3 testi (55 soru) çöz',
    ],
  },
  {
    day: 5,
    date: '2027-01-02',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 4 — Öğrenme-Öğretme Yaşantıları',
    targetQuestions: 70,
    tasks: [
      'Temel Kabuller, Ön Değerlendirme, Köprü Kurma ve KGRP sürecini çalış',
      'Modül 4 Kavram Haritası + 10 kavram kartı tekrar et',
      '5 adet TYMM Modül 4 testi (70 soru) çöz + M1–M4 Hata Defteri bak',
    ],
  },
  {
    day: 6,
    date: '2027-01-03',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Modül 5 & 6 — Farklılaştırma & Ölçme',
    targetQuestions: 80,
    tasks: [
      'Farklılaştırma (Zenginleştirme/Destekleme), OTP ve Öğrenme Kanıtlarını oku',
      'Modül 5 & 6 Kavram Haritaları + 10 kavram kartı tamamla',
      '6 adet TYMM M5–M6 testi (80 soru) çöz — 6 modül tamam!',
    ],
  },
  {
    day: 7,
    date: '2027-01-04',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'TYMM Genel Tekrar & Branş Deneme #1',
    targetQuestions: 50,
    tasks: [
      '6 TYMM Modül Kavram Haritasını hızlı tur ile gözden geçir',
      'TYMM Branş Denemesi #1 (24 soru) + 26 karma TYMM sorusu çöz',
      'Hafta 1 Hata Defteri sorularını erit (Hafta 1: 380 soru)',
    ],
  },
  {
    day: 8,
    date: '2027-01-05',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 1982 T.C. Anayasası',
    targetQuestions: 50,
    tasks: [
      'Temel Haklar, Yasama-Yürütme-Yargı ve Eğitim Hakkı (Md. 42) çalış',
      'Anayasa Kavram Haritası + 10 kavram kartı (TBMM/AYM/HSK sayıları)',
      '4 adet Anayasa testi (50 soru) çöz ve yanlışları kaydet',
    ],
  },
  {
    day: 9,
    date: '2027-01-06',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 1739 Millî Eğitim Temel Kanunu',
    targetQuestions: 50,
    tasks: [
      '1739 Genel/Özel Amaçlar, 14 Temel İlke ve Örgün/Yaygın Eğitim çalış',
      '1739 Kavram Haritası + 10 kavram kartı aktif tekrar yap',
      '4 adet 1739 testi (50 soru) çöz',
    ],
    reminder: 'ÖSYM 2027 MEB-EKYS Başvuruları Başladı (6–13 Ocak)',
  },
  {
    day: 10,
    date: '2027-01-07',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 222 İlköğretim ve Eğitim Kanunu',
    targetQuestions: 50,
    tasks: [
      'Zorunlu çağ, okul arsası, gelir oranları ve para cezalarını çalış',
      '222 Kavram Haritası + 10 kavram kartı (40 öğrenci, 100 m, 180 gün)',
      '4 adet 222 testi (50 soru) çöz',
    ],
    reminder: 'ÖSYM Başvurunu AİS üzerinden tamamla ve ücret dekontunu kontrol et',
  },
  {
    day: 11,
    date: '2027-01-08',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 657 DMK (1. Kısım)',
    targetQuestions: 55,
    tasks: [
      'İstihdam şekilleri, haklar, ödevler, yasaklar, adaylık ve izinleri oku',
      '657 İzin ve Adaylık süre tablosu çıkar + 10 kavram kartı çalış',
      '4 adet 657 DMK testi (55 soru) çöz',
    ],
  },
  {
    day: 12,
    date: '2027-01-09',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 657 DMK (2. Kısım: Disiplin)',
    targetQuestions: 85,
    tasks: [
      'Disiplin cezaları, zamanaşımı, itiraz (7 gün) ve görevden uzaklaştırmayı çalış',
      '657 Disiplin Kavram Haritası + 10 kavram kartı ile kodlama yap',
      '6 adet 657 DMK testi (85 soru) çöz ve Hata Defterine işle',
    ],
  },
  {
    day: 13,
    date: '2027-01-10',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 1 Sayılı CBK (MEB Teşkilatı)',
    targetQuestions: 95,
    tasks: [
      'MEB merkez/taşra teşkilatı, genel müdürlükler ve TTKB görevlerini çalış',
      '1 Sayılı CBK Kavram Haritası + 10 kavram kartı tekrar et',
      '5 adet 1 CBK testi + 2 TYMM tekrar testi (95 soru) çöz',
    ],
  },
  {
    day: 14,
    date: '2027-01-11',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat 1. Bölüm Ara Tekrar',
    targetQuestions: 55,
    tasks: [
      'Anayasa, 1739, 222, 657 ve 1 CBK Hızlı Referans tablosunu tara',
      'Hafta 2 Hata Defteri sorularını temizle',
      '4 adet karma Mevzuat testi (55 soru) çöz (Hafta 2: 440 soru)',
    ],
  },
  {
    day: 15,
    date: '2027-01-12',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 3071 Dilekçe & 4483 Yargılama',
    targetQuestions: 55,
    tasks: [
      '3071 (30/60 gün) ve 4483 (izin mercileri, 30+15 gün, 10 gün itiraz) çalış',
      '3071 & 4483 Kavram Haritaları + 10 kavram kartı tekrar et',
      '4 adet 3071–4483 testi (55 soru) çöz',
    ],
    reminder: 'ÖSYM Başvuru bitimine 1 gün kaldı (Son gün: 13 Ocak)',
  },
  {
    day: 16,
    date: '2027-01-13',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 4688 Sendikalar Kanunu',
    targetQuestions: 55,
    tasks: [
      'Üye olamayacaklar, sendikal izinler, toplu sözleşme ve Hakem Kurulunu çalış',
      '4688 Kavram Haritası + 10 kavram kartı tekrar et',
      '4 adet 4688 testi (55 soru) çöz',
    ],
    reminder: 'KRİTİK: ÖSYM 2027 MEB-EKYS Başvuru SON GÜNÜ (13 Ocak)',
  },
  {
    day: 17,
    date: '2027-01-14',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 5018 Kamu Malî Yönetimi',
    targetQuestions: 55,
    tasks: [
      'Bütçe cetvelleri (I–IV), harcama yetkilisi, gerçekleştirme görevlisini çalış',
      '5018 Mali Sorumluluk Kavram Haritası + 10 kavram kartı tekrar et',
      '4 adet 5018 testi (55 soru) çöz',
    ],
  },
  {
    day: 18,
    date: '2027-01-15',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Mevzuat — 5442 İl İdaresi Kanunu',
    targetQuestions: 55,
    tasks: [
      'Vali ve Kaymakam yetkileri, disiplin sınırları ve il/ilçe idare kurullarını oku',
      '5442 Kavram Haritası + 10 kavram kartı tamamla (10 Mevzuat bitti!)',
      '4 adet 5442 testi (55 soru) çöz',
    ],
  },
  {
    day: 19,
    date: '2027-01-16',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Faz 1 Büyük Tekrar (TYMM + Mevzuat)',
    targetQuestions: 90,
    tasks: [
      'Tüm TYMM ve Mevzuat Kavram Haritalarını hızlı taramadan geçir',
      'TYMM Branş #2 (24) + MEV Branş #1 (16) süreli çöz (75 dk)',
      '50 karma TYMM+Mevzuat sorusu + 10 kavram kartı tamamla',
    ],
  },
  {
    day: 20,
    date: '2027-01-17',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Faz 1 Yarı Deneme (40 Soru) & Analiz',
    targetQuestions: 90,
    tasks: [
      '40 soruluk TYMM+Mevzuat Yarı Denemesi çöz (hedef ≥ %80 doğru)',
      'Deneme analizi yap ve Hata Defterini toplu erit',
      'En zayıf 2 üniteden 50 telafi sorusu çöz',
    ],
  },
  {
    day: 21,
    date: '2027-01-18',
    phase: 'Faz 1: Temel Oturtma',
    focus: 'Faz 1 Kapanış — Süre/Oran & Kart Turu',
    targetQuestions: 60,
    tasks: [
      'Mevzuat süre/oran/ceza Hızlı Refleks turu yap',
      'TYMM 6 modül kritik kavram kartlarını hızlı tekrar et',
      '4 karma TYMM+MEV testi (60 soru) çöz — Faz 1 tamam!',
    ],
  },

  // ===================== FAZ 2: DERS TAMAMLAMA & BRANŞ DENEMELERİ (GÜN 22–38) =====================
  {
    day: 22,
    date: '2027-01-19',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap (1) — 20. yy Başları & Mondros',
    targetQuestions: 55,
    tasks: [
      'Trablusgarp, Balkan, I. Dünya Savaşı, Mondros ve Cemiyetleri çalış',
      'Kronoloji şeridi + İnkılap (1) Kavram Haritası & 10 kart',
      '4 adet İnkılap testi (55 soru) çöz',
    ],
  },
  {
    day: 23,
    date: '2027-01-20',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap (2) — Millî Mücadele Hazırlık & I. TBMM',
    targetQuestions: 55,
    tasks: [
      'Samsun, Havza, Amasya, Erzurum-Sivas Kongreleri, Misak-ı Millî ve I. TBMM oku',
      'Millî Mücadele Hazırlık Kavram Haritası + 10 kavram kartı çalış',
      '4 adet İnkılap testi (55 soru) çöz',
    ],
    reminder: 'ÖSYM Geç Başvuru Günü (20 Ocak 23.59 — tek gün)',
  },
  {
    day: 24,
    date: '2027-01-21',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap (3) — Cepheler, Mudanya & Lozan',
    targetQuestions: 60,
    tasks: [
      'Doğu, Güney, Batı Cepheleri, Mudanya ve Lozan maddelerini karşılaştır',
      'Cepheler & Antlaşmalar Kavram Haritası + 10 kavram kartı çalış',
      '4 adet İnkılap testi (60 soru) çöz',
    ],
  },
  {
    day: 25,
    date: '2027-01-22',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap (4) — İlkeler, İnkılaplar & Dış Politika',
    targetQuestions: 65,
    tasks: [
      '6 Atatürk İlkesi, bütünleyici ilkeler, inkılaplar ve dış politikayı çalış',
      'İlke-İnkılap eşleştirme haritası + 10 kavram kartı tamamla',
      '5 adet İnkılap testi (65 soru) çöz — İnkılap tamam!',
    ],
  },
  {
    day: 26,
    date: '2027-01-23',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap Branş #1 + EB (1) Yönetim & Denetim',
    targetQuestions: 95,
    tasks: [
      'İnkılap Branş Denemesi #1 (12 soru) çöz ve analiz et',
      'Eğitim Yönetimi, liderlik kuramları, örgüt kültürü ve denetimi çalış',
      '5 EB testi + 2 TYMM tekrar testi (83 soru) + 10 kart',
    ],
  },
  {
    day: 27,
    date: '2027-01-24',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'EB (2) — İnsan Kaynakları + MEV Branş #2',
    targetQuestions: 95,
    tasks: [
      'Motivasyon kuramları, performans, çatışma ve iletişim yönetimini çalış',
      'MEV Branş Denemesi #2 (16 soru) + 6 EB testi (79 soru) çöz',
      '8 kavram kartı + Hafta 4 Hata Defteri eritme yap',
    ],
  },
  {
    day: 28,
    date: '2027-01-25',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'İnkılap + EB (1–2) Ara Tekrar',
    targetQuestions: 65,
    tasks: [
      'İnkılap ve EB (1–2) Kavram Kartlarını hızlı tekrar et',
      'Hata Defterindeki İnkılap ve EB sorularını çöz',
      '4 adet karma İnkılap+EB testi (65 soru) çöz (Hafta 4: 490 soru)',
    ],
  },
  {
    day: 29,
    date: '2027-01-26',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'EB (3) — Yönetici Yeterlilik Alanları',
    targetQuestions: 60,
    tasks: [
      'Etik, vizyoner/öğretimsel liderlik ve stratejik planlama konularını çalış',
      'EB (3) Kavram Haritası + 15 kavram kartı (2. tur) tekrar et',
      '4 adet EB senaryo ağırlıklı testi (60 soru) çöz',
    ],
  },
  {
    day: 30,
    date: '2027-01-27',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'EB (4) — Eğitim ve Öğretim Uygulamaları',
    targetQuestions: 60,
    tasks: [
      'Öğretim ilke/yöntemleri, okul-aile birliği, zümre ve rehberliği çalış',
      'TYMM ortak noktalarını bağla + 15 kavram kartı tekrar et',
      '4 adet EB (4) testi (60 soru) çöz',
    ],
  },
  {
    day: 31,
    date: '2027-01-28',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'EB (5) — Okul Güvenliği, Kriz & EB Branş #1',
    targetQuestions: 65,
    tasks: [
      'İSG, afet/acil durum, akran zorbalığı ve kriz aşamalarını çalış',
      'EB Branş Denemesi #1 (12 soru) + 4 EB testi (53 soru) çöz',
      '15 kavram kartı tekrar et — Eğitim Bilimleri tamam!',
    ],
  },
  {
    day: 32,
    date: '2027-01-29',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'GK Tarih (1) — İslamiyet Öncesi & Türk-İslam',
    targetQuestions: 65,
    tasks: [
      'İslamiyet öncesi Türk tarihi ve Türk-İslam kültür-medeniyetini çalış',
      'Devlet teşkilatı Kavram Haritası + 15 kavram kartı tekrar et',
      '4 adet GK Tarih testi (65 soru) çöz',
    ],
  },
  {
    day: 33,
    date: '2027-01-30',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'GK Tarih (2) — Osmanlı Kültür & TYMM Branş #3',
    targetQuestions: 100,
    tasks: [
      'Osmanlı Divan, taşra, tımar, ilmiye, sanat ve ıslahatları çalış',
      'TYMM Branş Denemesi #3 (24 soru) çözerek TYMM sıcak tut',
      '6 adet GK Tarih testi (76 soru) + 20 kavram kartı tamamla',
    ],
  },
  {
    day: 34,
    date: '2027-01-31',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'GK Coğrafya (1) — Yer Şekilleri & MEV Branş #3',
    targetQuestions: 100,
    tasks: [
      'Türkiye coğrafi konum, dağlar, ovalar, akarsular, göller ve iklim çalış',
      'MEV Branş Denemesi #3 (16 soru) + 6 GK Coğrafya testi (84 soru) çöz',
      'Dilsiz harita tekrarı + 20 kavram kartı tamamla',
    ],
  },
  {
    day: 35,
    date: '2027-02-01',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'GK Coğrafya (2) — Beşeri & Ekonomik Coğrafya',
    targetQuestions: 70,
    tasks: [
      'Nüfus-yerleşme, tarım-hayvancılık, maden-enerji, sanayi-turizm çalış',
      'GK Coğrafya Kavram Haritası özetini gözden geçir',
      '5 adet GK Coğrafya testi (70 soru) çöz (Hafta 5: 520 soru)',
    ],
  },
  {
    day: 36,
    date: '2027-02-02',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'GK Güncel Olaylar & GK Branş #1',
    targetQuestions: 65,
    tasks: [
      'Uluslararası kuruluşlar (BM, UNESCO, NATO, TDT, OECD) ve 2025–2027 güncel oku',
      'GK Branş Denemesi #1 (16 soru) + 4 GK Güncel testi (49 soru) çöz',
      '20 kavram kartı tekrar et — 35 konunun TAMAMI bitti!',
    ],
  },
  {
    day: 37,
    date: '2027-02-03',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'Faz 2 Branş Denemeleri & Hata Analizi',
    targetQuestions: 64,
    tasks: [
      'İnkılap Branş #2 (12 soru) + EB Branş #2 (12 soru) süreli çöz',
      'Hata Defterinden 40 birikmiş yanlış soruyu tekrar çöz',
      'Yanlış sebeplerini (bilgi/dikkat/süre) sınıflandır',
    ],
  },
  {
    day: 38,
    date: '2027-02-04',
    phase: 'Faz 2: Ders Tamamlama & Branş',
    focus: 'Faz 2 Kapanış & Büyük Hata Defteri Temizliği',
    targetQuestions: 65,
    tasks: [
      'Birikmiş Hata Defteri sorularının en az %70 ini tekrar çöz',
      '30 karma Kavram Kartı hızlı tekrar turu yap',
      '5 zayıf ünite telafi testi (65 soru) çöz — Faz 2 tamam!',
    ],
  },

  // ===================== FAZ 3: TAM DENEME MARATONU (GÜN 39–49) =====================
  {
    day: 39,
    date: '2027-02-05',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #1 (80 Soru / 150 dk)',
    targetQuestions: 80,
    tasks: [
      'Tam Deneme #1 (24 TYMM, 16 GK, 16 MEV, 12 İnk, 12 EB) kesintisiz çöz',
      'Yanlış doğruyu götürmez kuralıyla boş soru bırakma',
      'Ders bazlı netleri kaydet ve zorlanan soruları işaretle',
    ],
  },
  {
    day: 40,
    date: '2027-02-06',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'Deneme #1 Derin Analiz & Nokta Atışı',
    targetQuestions: 95,
    tasks: [
      'Deneme #1 yanlış ve tereddütlü sorularını Hata Defterine işle',
      'En düşük netli 2 ünitenin Kavram Haritalarını oku',
      'Zayıf ünitelerden 95 soruluk nokta atışı telafi çöz',
    ],
  },
  {
    day: 41,
    date: '2027-02-07',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #2 (80 Soru • Saat 10.15)',
    targetQuestions: 95,
    tasks: [
      'Saat 10.15–12.45 biyolojik saat provasıyla Tam Deneme #2 çöz',
      'Öğleden sonra hızlı yanlış analizi ve 15 telafi sorusu çöz',
      '30 Kavram Kartı aktif tekrar yap',
    ],
  },
  {
    day: 42,
    date: '2027-02-08',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'Deneme #2 Nokta Atışı (TYMM + Mevzuat)',
    targetQuestions: 76,
    tasks: [
      'Deneme #2 TYMM ve Mevzuat yanlışlarının madde/modül karşılığını oku',
      '30 kavram kartı + Hızlı Refleks (2 dk) turu yap',
      '76 soruluk hedefli telafi testi çöz (Hafta 6: 540 soru)',
    ],
  },
  {
    day: 43,
    date: '2027-02-09',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #3 (80 Soru / 150 dk)',
    targetQuestions: 80,
    tasks: [
      'Tam Deneme #3 ü turlama tekniğiyle (zor soruda maks. 90 sn) çöz',
      'Zaman kontrol noktalarını (40. soru ~65 dk) ölç',
      'Yanlışları anında Hata Defterine ekle',
    ],
  },
  {
    day: 44,
    date: '2027-02-10',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'Deneme #3 Analiz & Mevzuat Refleks',
    targetQuestions: 65,
    tasks: [
      'Mevzuat süre, ceza ve yetkili merci tablosunu hızlı tekrar et',
      'Deneme #3 zayıf ünitelerinden 4 telafi testi (65 soru) çöz',
      '25 kavram kartı ile aynı hatayı 2 kez yapma kuralını uygula',
    ],
  },
  {
    day: 45,
    date: '2027-02-11',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #4 (80 Soru / 150 dk)',
    targetQuestions: 80,
    tasks: [
      'Tam Deneme #4 çöz (hedef: 64+ doğru / 80+ puan)',
      'Sınav Giriş Belgesini ÖSYM AİS üzerinden kontrol et',
      'Deneme sonrası yanlış ders dağılımını not al',
    ],
    reminder: 'ÖSYM AİS Sınav Giriş Belgesi kontrolü ve sınav binasını görme planı',
  },
  {
    day: 46,
    date: '2027-02-12',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'Deneme #4 Analiz & TYMM Kavram Ayrımları',
    targetQuestions: 65,
    tasks: [
      'TYMM 6 modül karıştırılan ayrımları (Eğilim/Beceri, Zenginleştirme/Destekleme) oku',
      '25 kavram kartı + Hızlı Refleks turu yap',
      '65 soruluk nokta atışı TYMM & zayıf ünite testi çöz',
    ],
  },
  {
    day: 47,
    date: '2027-02-13',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #5 (80 Soru • Saat 10.15)',
    targetQuestions: 100,
    tasks: [
      'Tam sınav günü provasıyla (masa düzenli, telefon kapalı) Tam Deneme #5 çöz',
      'Öğleden sonra Deneme #5 derin analizi yap',
      'Hata Defterinden 20 kritik soruyu erit',
    ],
  },
  {
    day: 48,
    date: '2027-02-14',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'Deneme #5 Nokta Atışı & Genel Tarama',
    targetQuestions: 90,
    tasks: [
      'İlk 5 denemenin ortak zayıf konularını listele ve kapat',
      'GK (Coğrafya/Güncel) + İnkılap + EB hızlı tekrar + 50 kart',
      '90 soruluk karma tarama testi çöz',
    ],
  },
  {
    day: 49,
    date: '2027-02-15',
    phase: 'Faz 3: Tam Deneme Maratonu',
    focus: 'TAM DENEME #6 — FİNAL PROVASI (80 Soru)',
    targetQuestions: 80,
    tasks: [
      'Tam Deneme #6 Final Provasını 150 dk tam kurallarla çöz',
      '6 denemenin net grafiğini karşılaştır ve son eksikleri belirle',
      'Faz 3 ü tamamla (Hafta 7: 560 soru)',
    ],
  },

  // ===================== FAZ 4: SON 5 GÜN FİNAL CİLASI (GÜN 50–54) =====================
  {
    day: 50,
    date: '2027-02-16',
    phase: 'Faz 4: Son 5 Gün Final Cilası',
    focus: 'TYMM Cep Özeti & Kodlamalar',
    targetQuestions: 60,
    tasks: [
      'Deneme #6 kalan analizini tamamla',
      '6 TYMM Modül Kavram Haritası (3 Çatı Değer, 21 Eğilim, 9 Okuryazarlık, OTP) tara',
      'Sadece Hata Defteri TYMM sorularından 60 soru çöz',
    ],
  },
  {
    day: 51,
    date: '2027-02-17',
    phase: 'Faz 4: Son 5 Gün Final Cilası',
    focus: 'Mevzuat Cep Özeti & Süre/Oran Kodlamaları',
    targetQuestions: 60,
    tasks: [
      '10 Kanun/CBK Hızlı Referans ve 2 dk Hızlı Refleks turu yap',
      'Mevzuat kavram kartlarından son tur geçir',
      'Sadece Hata Defteri Mevzuat sorularından 60 soru çöz',
    ],
  },
  {
    day: 52,
    date: '2027-02-18',
    phase: 'Faz 4: Son 5 Gün Final Cilası',
    focus: 'İnkılap + Eğitim Bilimleri Cep Özeti',
    targetQuestions: 55,
    tasks: [
      'İnkılap kronoloji şeridi, antlaşmalar ve Atatürk ilkelerini gözden geçir',
      'EB yönetim, liderlik ve kriz yönetimi kavram haritalarını tara',
      'Hata Defteri İnkılap + EB sorularından 55 soru çöz',
    ],
  },
  {
    day: 53,
    date: '2027-02-19',
    phase: 'Faz 4: Son 5 Gün Final Cilası',
    focus: 'GK Cep Özeti & Hata Defteri Sıfırlama',
    targetQuestions: 45,
    tasks: [
      'Coğrafya harita kodlamaları, Osmanlı Kültür-Medeniyet ve 2026–2027 güncel tara',
      'Kalan tüm Hata Defteri sorularını (45 soru) çözerek 0 a indir',
      'Uyku düzenini 23.00 e çek ve kafeini azalt',
    ],
  },
  {
    day: 54,
    date: '2027-02-20',
    phase: 'Faz 4: Son 5 Gün Final Cilası',
    focus: 'Hafif Aktif Tekrar & Zihinsel Dinlenme',
    targetQuestions: 0,
    tasks: [
      'Sadece en kritik 15 Kavram Haritası ve 30 kodlama kartına hafifçe göz at (test çözme!)',
      'T.C. Kimlik Kartı + Sınav Giriş Belgesi + şeffaf su şişesini hazırla',
      'Açık havada yürüyüş yap ve en geç 22.30 da dinlenmeye geç',
    ],
    reminder: 'Yarın 2027 MEB-EKYS Sınav Günü (10.15 başlangıç • 10.00 kapı kapanışı)!',
  },
];

export function getPlanDayForDate(dateKey: string): DailyPlanItem {
  const exact = STUDY_PLAN_54.find((item) => item.date === dateKey);
  if (exact) return exact;
  if (dateKey < STUDY_PLAN_54[0].date) return STUDY_PLAN_54[0];
  if (dateKey > STUDY_PLAN_54[STUDY_PLAN_54.length - 1].date) {
    return STUDY_PLAN_54[STUDY_PLAN_54.length - 1];
  }
  return STUDY_PLAN_54[0];
}
