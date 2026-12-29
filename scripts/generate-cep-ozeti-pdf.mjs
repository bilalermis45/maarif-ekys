import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PDFDocument } from 'pdf-lib';

const ROOT = process.cwd();
const PUBLIC_PDF = path.join(ROOT, 'public', 'pdf', 'ekys-2027-cep-ozeti.pdf');
const RAPOR_PDF = path.join(ROOT, 'raporlar', 'EKYS_2027_Son_Hafta_Cep_Ozeti.pdf');
const TMP_HTML = path.join(os.tmpdir(), `ekys_2027_cep_ozeti_${Date.now()}.html`);

const TOTAL_PAGES = 12;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function pageWrap({ num, badge, title, subtitle, footerTip, body }) {
  return `
  <section class="page">
    <header class="p-head">
      <div class="p-head-left">
        <span class="p-badge">${esc(badge)}</span>
        <div>
          <h2>${esc(title)}</h2>
          <p class="p-sub">${esc(subtitle)}</p>
        </div>
      </div>
      <div class="p-num">
        <span class="p-num-big">${num}</span><span class="p-num-tot"> / ${TOTAL_PAGES}</span>
      </div>
    </header>
    <main class="p-body">${body}</main>
    <footer class="p-foot">
      <span class="p-tip"><strong>★ SINAV NOTU:</strong> ${footerTip}</span>
      <span class="p-brand">2027 MEB-EKYS • Cep Özeti</span>
    </footer>
  </section>`;
}

function tableHtml(headers, rows, colWidths = []) {
  const ths = headers
    .map((h, i) => `<th${colWidths[i] ? ` style="width:${colWidths[i]};"` : ''}>${h}</th>`)
    .join('');
  const trs = rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('');
  return `<table class="tbl"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
}

// =====================================================================
// SAYFA 1: KAPAK + 2027 SINAV TAKVİMİ & KONU DAĞILIMI
// =====================================================================
const PAGE_1 = `
<section class="page cover-page">
  <div class="cover-banner">
    <div class="cover-kicker">2027 MEB-EKYS • EĞİTİM KURUMLARINA YÖNETİCİ SEÇME SINAVI</div>
    <h1>Son Hafta <span>Cep Özeti</span><br/>&amp; Altın Sayfalar</h1>
    <p class="cover-lead">
      21 Şubat 2027 Pazar sınavı için %100 güncel mevzuat (7528 ÖMK dâhil), Türkiye Yüzyılı Maarif Modeli,
      Eğitim Bilimleri, İnkılap Tarihi ve Genel Kültür (2025 UNESCO dâhil) tek bakışta tekrar kitapçığı.
    </p>
    <div class="cover-meta-row">
      <div class="cm-box"><span>SINAV TARİHİ</span><strong>21 Şubat 2027 Pazar</strong></div>
      <div class="cm-box"><span>SORU / SÜRE</span><strong>80 Soru • 150 Dk</strong></div>
      <div class="cm-box"><span>DEĞERLENDİRME</span><strong>Yanlış Doğruyu Götürmez</strong></div>
      <div class="cm-box"><span>KİTAPÇIK</span><strong>12 Altın Sayfa • A4</strong></div>
    </div>
  </div>

  <div class="cover-body">
    <div class="cov-block">
      <div class="sec-title"><span>01</span> 2027 MEB-EKYS Konu Dağılımı &amp; Ağırlık Tablosu</div>
      ${tableHtml(
        ['Sınav Alanı', 'Soru', 'Oran', 'Görsel Ağırlık', 'Son Hafta Öncelik Odağı'],
        [
          ['<strong>Türkiye Yüzyılı Maarif Modeli (TYMM)</strong>', '<strong>24</strong>', '<strong>%30</strong>', '<div class="bar"><span style="width:100%;"></span></div>', '10 Profil, 3+17 Değer, KB1–3, SDB1–3, 9 Okuryazarlık'],
          ['<strong>Genel Kültür</strong>', '<strong>16</strong>', '<strong>%20</strong>', '<div class="bar"><span style="width:67%;"></span></div>', 'Coğrafya, 22 UNESCO (2025 Sardis), Millî Teknoloji'],
          ['<strong>Mevzuat</strong>', '<strong>16</strong>', '<strong>%20</strong>', '<div class="bar"><span style="width:67%;"></span></div>', 'Süreler, oranlar, 222/4483/4688/5018/5442, 7528 ÖMK'],
          ['<strong>Atatürk İlkeleri ve İnkılap Tarihi</strong>', '<strong>12</strong>', '<strong>%15</strong>', '<div class="bar"><span style="width:50%;"></span></div>', 'Kronoloji, Cephe-Antlaşmalar, 3 Mart 1924, 6 İlke'],
          ['<strong>Eğitim Bilimleri</strong>', '<strong>12</strong>', '<strong>%15</strong>', '<div class="bar"><span style="width:50%;"></span></div>', 'Yönetim, Liderlik, Motivasyon, Çatışma, 5176 Etik'],
        ],
        ['28%', '7%', '8%', '17%', '40%']
      )}
    </div>

    <div class="cov-block">
      <div class="sec-title"><span>02</span> Altın Sayfalar İçindekiler (Sayfa 2 – 12)</div>
      <div class="toc-grid">
        <div class="toc-item"><b>S.02</b><span><strong>Mevzuat 1:</strong> 1982 Anayasası &amp; 657 DMK İzin, Disiplin, Zamanaşımı</span></div>
        <div class="toc-item"><b>S.03</b><span><strong>Mevzuat 2:</strong> 222, 1739, 3071, 4483 ve 4688 Altın Süreler</span></div>
        <div class="toc-item"><b>S.04</b><span><strong>Mevzuat 3:</strong> 5018, 5442, 1 S. CBK, 7528 ÖMK &amp; Süre Merdiveni</span></div>
        <div class="toc-item"><b>S.05</b><span><strong>TYMM 1:</strong> 10 Öğrenci Profili, 3 Çatı + 17 Değer &amp; SDB1–3</span></div>
        <div class="toc-item"><b>S.06</b><span><strong>TYMM 2:</strong> KB1–3, Eğilimler, 9 Okuryazarlık, Farklılaştırma</span></div>
        <div class="toc-item"><b>S.07</b><span><strong>Eğitim Bil. 1:</strong> Yönetim Kuramları, Süreçler &amp; Liderlik Stilleri</span></div>
        <div class="toc-item"><b>S.08</b><span><strong>Eğitim Bil. 2:</strong> Motivasyon, Çatışma Stilleri &amp; 5176 Etik</span></div>
        <div class="toc-item"><b>S.09</b><span><strong>İnkılap 1:</strong> Millî Mücadele Kronolojisi, Cepheler &amp; Antlaşmalar</span></div>
        <div class="toc-item"><b>S.10</b><span><strong>İnkılap 2:</strong> 3 Mart 1924, İnkılaplar, 6 İlke &amp; Dış Politika</span></div>
        <div class="toc-item"><b>S.11</b><span><strong>Genel Kültür 1:</strong> Türkiye Coğrafyası (Dağ, Göl, Maden, Projeler)</span></div>
        <div class="toc-item"><b>S.12</b><span><strong>Genel Kültür 2:</strong> 22 UNESCO (2025), Millî Teknoloji, Kültür-Sanat</span></div>
        <div class="toc-item toc-gold"><b>★</b><span><strong>Sınav Stratejisi:</strong> 80 soruda boş bırakma; her doğru +1,25 puan!</span></div>
      </div>
    </div>

    <div class="strategy-box">
      <div class="st-head">SON HAFTA ALTIN ÇALIŞMA PLANI (7 GÜNDE TAM TEKRAR)</div>
      <div class="st-grid">
        <div><strong>1–2. Gün:</strong> Sayfa 5–6 (TYMM %30 = 24 soru)</div>
        <div><strong>3–4. Gün:</strong> Sayfa 2–4 (Mevzuat %20 = 16 soru)</div>
        <div><strong>5. Gün:</strong> Sayfa 7–8 (Eğitim Bilimleri %15 = 12 soru)</div>
        <div><strong>6. Gün:</strong> Sayfa 9–10 (İnkılap Tarihi %15 = 12 soru)</div>
        <div><strong>7. Gün:</strong> Sayfa 11–12 (Genel Kültür %20 = 16 soru)</div>
        <div><strong>Sınav Sabahı:</strong> Sayfa 4 Süre Merdiveni + Sayfa 5 Değerler</div>
      </div>
    </div>
  </div>

  <footer class="p-foot">
    <span class="p-tip"><strong>★ EKYS PUAN KURALI:</strong> Sadece doğru cevaplar değerlendirilir (Puan = Doğru × 1,25). Hiçbir soruyu boş bırakmayın.</span>
    <span class="p-brand">1 / ${TOTAL_PAGES}</span>
  </footer>
</section>`;

// =====================================================================
// SAYFA 2: MEVZUAT (1/3) — ANAYASA + 657 DMK
// =====================================================================
const PAGE_2 = pageWrap({
  num: 2,
  badge: 'MEVZUAT • 1/3',
  title: '1982 Anayasası & 657 Sayılı Devlet Memurları Kanunu',
  subtitle: 'TBMM yeter sayıları, Cumhurbaşkanlığı, AYM süreleri ile 657 DMK izin, disiplin ve zamanaşımı tabloları',
  footerTip: '657\'de savunma en az <strong>7 gün</strong>, itiraz <strong>7 gün</strong>, ceza verme zamanaşımı <strong>2 yıl</strong>; özlükten silinme <strong>5 / 10 yıl</strong>!',
  body: `
    <div class="sec-title"><span>A</span> 1982 Anayasası — Yeter Sayılar, Süreler &amp; Yüksek Organlar</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">TBMM (600 Milletvekili • 5 Yıl)</div>
        ${tableHtml(
          ['İşlem / Karar', 'Sayı / Oran'],
          [
            ['Toplantı Yeter Sayısı (1/3)', '<strong>200</strong> milletvekili'],
            ['En Az Karar Yeter Sayısı (1/4 + 1)', '<strong>151</strong> milletvekili'],
            ['Üye Tam Sayısının Salt Çoğunluğu', '<strong>301</strong> (Kanun iade, CB yard./bakan soruşturma önergesi)'],
            ['3/5 Nitelikli Çoğunluk', '<strong>360</strong> (Seçim yenileme, genel/özel af, Anayasa ref., soruşturma açma)'],
            ['2/3 Nitelikli Çoğunluk', '<strong>400</strong> (Anayasa ref.sız kabul, Yüce Divan\'a sevk)'],
          ],
          ['62%', '38%']
        )}
      </div>
      <div class="box">
        <div class="box-h">Cumhurbaşkanı, OHAL &amp; Anayasa Mahkemesi</div>
        ${tableHtml(
          ['Kurum / İşlem', 'Altın Kural / Süre'],
          [
            ['Cumhurbaşkanı Şartları', '40 yaş, yükseköğrenim, <strong>5+5 yıl</strong> (en fazla 2 kez)'],
            ['Kanun Yayımlama / İade', '<strong>15 gün</strong> içinde yayımlar veya TBMM\'ye geri gönderir'],
            ['OHAL İlanı &amp; Uzatma', 'İlk ilan en çok <strong>6 ay</strong>; TBMM her defasında en çok <strong>4 ay</strong> uzatır'],
            ['AYM (15 Üye • 12 Yıl)', '12 üye CB, 3 üye TBMM seçer; 65 yaş sınırı'],
            ['AYM Dava &amp; Başvuru', 'Şekil iptali <strong>10 gün</strong> • Esas iptali <strong>60 gün</strong> • Bireysel <strong>30 gün</strong>'],
          ],
          ['40%', '60%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>B</span> 657 Sayılı DMK — İstihdam, Adaylık, İzinler &amp; Nakil</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">İzin Süreleri Altın Tablosu</div>
        ${tableHtml(
          ['İzin Türü', 'Süre / Kural'],
          [
            ['Yıllık İzin (m.102)', '1–10 yıl hizmet: <strong>20 gün</strong> • 10+ yıl: <strong>30 gün</strong> (en fazla 2 yıl birleşir)'],
            ['Analık İzni (m.104)', 'Doğum öncesi <strong>8</strong> + sonrası <strong>8 hafta</strong> (çoğul +2 hafta)'],
            ['Süt İzni', 'İlk 6 ay günde <strong>3 saat</strong> • İkinci 6 ay günde <strong>1,5 saat</strong>'],
            ['Babalık / Evlilik / Ölüm', 'Babalık <strong>10 gün</strong> • Evlilik &amp; Ölüm <strong>7 gün</strong>'],
            ['Refakat İzni (m.105)', '<strong>3 ay</strong> + gerekirse aynı koşullarla <strong>+3 ay</strong>'],
            ['Aylıksız İzin (m.108)', 'Doğum sonrası <strong>24 ay</strong> • 5 yıl hizmette en fazla 2 defada <strong>1 yıl</strong>'],
          ],
          ['36%', '64%']
        )}
      </div>
      <div class="box">
        <div class="box-h">Temel Statü &amp; Özlük Süreleri</div>
        ${tableHtml(
          ['Konu', 'Altın Kural / Süre'],
          [
            ['İstihdam (m.4)', '<strong>4/A</strong> Memur • <strong>4/B</strong> Sözleşmeli • <strong>4/D</strong> İşçi (4/C mülga)'],
            ['Adaylık Süresi (m.54)', 'En az <strong>1 yıl</strong>, en çok <strong>2 yıl</strong> (başka kuruma nakil yok)'],
            ['Göreve Başlama (m.62)', 'Aynı yer: <strong>ertesi iş günü</strong> • Başka yer: <strong>15 gün</strong> (mehil)'],
            ['Çekilme (İstifa) Dönüşü', 'Usulüne uygun: <strong>6 ay</strong> • Usulsüz: <strong>1 yıl</strong> • Devir-teslimsiz: <strong>3 yıl</strong>'],
            ['Görevden Uzaklaştırma', 'Disiplin: en çok <strong>3 ay</strong> • Ceza: her <strong>2 ayda</strong> inceleme (<strong>2/3</strong> aylık)'],
            ['Mal Bildirimi', 'Sonu <strong>0 ve 5</strong> ile biten yılların Şubat ayı sonuna kadar'],
          ],
          ['38%', '62%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>C</span> 657 DMK Disiplin Cezaları, Yetkili Merciler, Zamanaşımı &amp; Silinme</div>
    ${tableHtml(
      ['Ceza Türü (m.125)', 'Veren Merci', 'İtiraz (7 Gün)', 'Soruşturma Başlama', 'Özlükten Silinme'],
      [
        ['<strong>Uyarma</strong>', 'Disiplin Amiri', 'Disiplin Kurulu', '<strong>1 ay</strong>', '<strong>5 yıl</strong> sonra'],
        ['<strong>Kınama</strong>', 'Disiplin Amiri', 'Disiplin Kurulu', '<strong>1 ay</strong>', '<strong>5 yıl</strong> sonra'],
        ['<strong>Aylıktan Kesme</strong> (1/30–1/8)', 'Disiplin Amiri', 'Disiplin Kurulu', '<strong>1 ay</strong>', '<strong>10 yıl</strong> sonra'],
        ['<strong>Kademe İlerlemesinin Durd.</strong> (1–3 yıl)', 'Atamaya Yetkili Amir (Kurul kararıyla)', 'Yüksek Disiplin Kurulu', '<strong>1 ay</strong>', '<strong>10 yıl</strong> sonra'],
        ['<strong>Devlet Memurluğundan Çıkarma</strong>', 'Yüksek Disiplin Kurulu', 'İdari Yargı (60 gün)', '<strong>6 ay</strong>', 'Silinmez'],
      ],
      ['27%', '23%', '18%', '15%', '17%']
    )}
    <div class="note-strip">
      <strong>Kritik 657 Kuralları:</strong> Savunma hakkı tanınmadan ceza verilemez (en az <strong>7 gün</strong>). Ceza verme zamanaşımı fiilin işlendiği tarihten itibaren <strong>2 yıl</strong>dır. <strong>8 yıl</strong> disiplin cezası almayan memura <strong>1 kademe</strong> verilir.
    </div>
  `,
});

// =====================================================================
// SAYFA 3: MEVZUAT (2/3) — 222, 1739, 3071, 4483, 4688
// =====================================================================
const PAGE_3 = pageWrap({
  num: 3,
  badge: 'MEVZUAT • 2/3',
  title: '222, 1739, 3071, 4483 ve 4688 Sayılı Kanunlar Altın Özeti',
  subtitle: 'İlköğretim oranları, Millî Eğitim temel ilkeleri, dilekçe, yargılama izni ve sendika süreleri',
  footerTip: '<strong>3071</strong> (30/60 gün) ile <strong>4982 Bilgi Edinme</strong> (15/30 iş günü) ve <strong>4483</strong> (30+15 gün / 10 gün / 3 ay) sayılarını karıştırma!',
  body: `
    <div class="sec-title"><span>A</span> 222 Sayılı İlköğretim ve Eğitim Kanunu — Altın Sayılar &amp; Oranlar</div>
    ${tableHtml(
      ['Başlık', 'Altın Kural / Sayı / Oran', 'Başlık', 'Altın Kural / Sayı / Oran'],
      [
        ['Mecburi Çağ &amp; Kayıt', '<strong>6–14 yaş</strong> • Eylül sonu <strong>69 ay</strong> (72+ ay kesin)', 'Gelir Payları (m.76)', 'Devlet <strong>%3</strong> • Köy <strong>%10</strong> • İl Özel İd. <strong>%20</strong>'],
        ['Şube Mevcudu (m.50)', 'Bir öğretmene en fazla <strong>40 öğrenci</strong>', 'Ödenek Dağılımı (m.77)', '<strong>%70</strong> yapım/büyük onarım • <strong>%30</strong> küçük onarım'],
        ['Arsa &amp; Bahçe (m.60)', 'Uygulama bahçesi <strong>2–10 dönüm</strong> (gelir max 50)', 'İdari Para Cezaları', 'Devamsız <strong>15 TL/gün</strong> • Göndermeme <strong>500 TL</strong>'],
        ['Mesafe Kuralı (m.61)', 'Meyhane/kahvehane/oyun yeri en az <strong>100 m</strong>', 'Diğer Cezalar &amp; İzin', 'Bilgi vermeme <strong>100 TL</strong> • Çalıştırma <strong>400–1000 TL</strong> • Veli izin <strong>15 gün</strong>'],
      ],
      ['19%', '31%', '19%', '31%']
    )}

    <div class="sec-title"><span>B</span> 1739 Sayılı Millî Eğitim Temel Kanunu (14 İlke &amp; Kademeler)</div>
    <div class="box">
      <div class="pill-row">
        <span>1. Genellik ve Eşitlik</span><span>2. Fert-Toplum İhtiyacı</span><span>3. Yöneltme</span><span>4. Eğitim Hakkı</span>
        <span>5. Fırsat-İmkân Eşitliği</span><span>6. Süreklilik</span><span>7. Atatürk İnkılap/Milliyetçiliği</span><span>8. Demokrasi Eğitimi</span>
        <span>9. Laiklik</span><span>10. Bilimsellik</span><span>11. Planlılık</span><span>12. Karma Eğitim</span>
        <span>13. Okul-Aile İş Birliği</span><span>14. Her Yerde Eğitim</span>
      </div>
      <div class="mini-line">
        <strong>Örgün (4 Kademe):</strong> Okul Öncesi (isteğe bağlı) → İlköğretim (mecburi) → Ortaöğretim → Yükseköğretim &nbsp;|&nbsp;
        <strong>Yaygın:</strong> Örgün yanında/dışında (HEM). <strong>m.50/A:</strong> Öğretmen yaz tatili en az 1 ay. <strong>m.58:</strong> Diğer bakanlık okullarının denkliğini MEB iptal eder. <em>(m.43–45 mülga → 7528 ÖMK)</em>.
      </div>
    </div>

    <div class="grid-2">
      <div class="box">
        <div class="box-h">3071 Sayılı Dilekçe Hakkı Kanunu</div>
        ${tableHtml(
          ['Unsur / Kural', 'Detay'],
          [
            ['Zorunlu Unsurlar', '<strong>Ad-soyad, imza, iş veya ikametgâh adresi</strong> (yoksa incelenmez)'],
            ['İncelenemeyecekler', 'Belli bir konuyu içermeyen, <strong>yargı</strong> görevine giren, zorunlu unsuru eksik'],
            ['İdari Makam Cevap', 'En geç <strong>30 gün</strong> içinde gerekçeli cevap verilir'],
            ['TBMM Dilekçe Kom.', 'Gönderilen dilekçeler <strong>60 gün</strong> içinde karara bağlanır'],
            ['Karşılaştırma: 4982', 'Bilgi Edinme: <strong>15 iş günü</strong> (başka kurum/birim: <strong>30 iş günü</strong>)'],
          ],
          ['36%', '64%']
        )}
      </div>

      <div class="box">
        <div class="box-h">4483 Sayılı Memurların Yargılanması Kanunu</div>
        ${tableHtml(
          ['Aşama / Merci', 'Altın Süre / Kural'],
          [
            ['Ön İnceleme + Karar', '<strong>30 gün</strong> + zorunlu hâlde en fazla <strong>15 gün</strong> (= max <strong>45 gün</strong>)'],
            ['Karara İtiraz Süresi', 'Tebliğden itibaren <strong>10 gün</strong> (verme: memur; vermeme: savcı/şikâyetçi)'],
            ['İtirazda Kesin Karar', 'Bölge İdare Mahkemesi / Danıştay <strong>3 ay</strong> içinde kesin karar'],
            ['İzin Mercileri', 'İlçe memuru: <strong>Kaymakam</strong> • İl/merkez ilçe: <strong>Vali</strong> • Merkez: <strong>En üst amir</strong>'],
            ['4483 Kapsam Dışı', '<strong>Ağır ceza suçüstü</strong> hâli &amp; <strong>3628</strong> (rüşvet, zimmet, irtikâp)'],
          ],
          ['36%', '64%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>C</span> 4688 Sayılı Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu</div>
    ${tableHtml(
      ['Altın Sayı / Kavram', 'Kural ve Sınav Odağı', 'Altın Sayı / Kavram', 'Kural ve Sınav Odağı'],
      [
        ['<strong>4 Saat / Hafta</strong>', 'İşyeri sendika temsilcisi haftalık izin süresi', '<strong>11 Hizmet Kolu</strong>', '1. Hizmet Kolu: Eğitim, Öğretim ve Bilim Hizmetleri'],
        ['<strong>1 Gün / Hafta</strong>', 'Sendika il/ilçe temsilcisi &amp; şube yönetim kurulu üyesi izni', '<strong>400 Üye / 5 Sendika</strong>', 'Şube açma: <strong>400 üye</strong> • Konfederasyon: <strong>5 farklı kol</strong>'],
        ['<strong>30 Gün</strong>', 'Üyelikten çekilme bildirimden <strong>30 gün</strong> sonra geçerli olur', '<strong>15 Mayıs / Ağustos</strong>', 'Üye tespiti <strong>15 Mayıs</strong> • Toplu sözleşme <strong>Ağustos 1. iş günü</strong>'],
        ['<strong>11 Üye / 5 Gün</strong>', 'Kamu Görevlileri Hakem Kurulu (3 iş günü başvuru → <strong>5 günde kesin</strong>)', '<strong>Nisan &amp; Ekim</strong>', 'Kurum İdari Kurulu yılda 2 kez toplanır • <strong>Grev YASAKTIR!</strong>'],
      ],
      ['18%', '32%', '18%', '32%']
    )}
    <div class="note-strip">
      <strong>4688 Üye Olamayacaklar (m.15):</strong> 100\'den fazla kamu görevlisinin çalıştığı kurumların en üst amirleri (okul müdürü dâhil olabilir), müfettiş/denetim elemanları, TSK, emniyet, hâkim-savcılar, MİT, ceza infaz kurumu çalışanları.
    </div>
  `,
});

// =====================================================================
// SAYFA 4: MEVZUAT (3/3) — 5018, 5442, 1 SAYILI CBK, 7528 ÖMK & MERDİVEN
// =====================================================================
const PAGE_4 = pageWrap({
  num: 4,
  badge: 'MEVZUAT • 3/3',
  title: '5018, 5442, 1 Sayılı CBK, 7528 ÖMK & Büyük Süre Merdiveni',
  subtitle: 'Kamu malî yönetimi, Vali-Kaymakam ayrımı, MEB teşkilatı, Millî Eğitim Akademisi ve tüm mevzuat sayıları',
  footerTip: '<strong>7528 ÖMK:</strong> ÖYGM kaldırıldı, <strong>Millî Eğitim Akademisi</strong> kuruldu! <strong>5442:</strong> Yetki genişliği + genel emir SADECE Validedir!',
  body: `
    <div class="grid-2">
      <div class="box">
        <div class="box-h">5018 Sayılı Kamu Malî Yönetimi ve Kontrol Kanunu</div>
        ${tableHtml(
          ['Başlık', 'Altın Kural'],
          [
            ['I–IV Sayılı Cetveller', '<strong>I</strong> Genel (MEB) • <strong>II</strong> Özel (Ünv.) • <strong>III</strong> Düzenleyici (RTÜK) • <strong>IV</strong> Sosyal Güv. (SGK)'],
            ['Görevler Ayrılığı', '<strong>Harcama Yetkilisi</strong> (Okul Müd.) ≠ <strong>Muhasebe Yetkilisi</strong> (Sayman) + Gerçekleştirme Gör.'],
            ['Bütçe &amp; Kesin Hesap', 'Bütçe teklifi <strong>75 gün önce (17 Ekim)</strong> TBMM\'ye • Kesin Hesap yıl sonundan <strong>6 ay</strong> içinde'],
            ['Denetim &amp; Zarar', 'Dış denetim: <strong>Sayıştay</strong> • Kamu zararı zamanaşımı: <strong>10 yıl</strong>'],
          ],
          ['32%', '68%']
        )}
      </div>

      <div class="box">
        <div class="box-h">5442 Sayılı İl İdaresi Kanunu (Vali vs. Kaymakam)</div>
        ${tableHtml(
          ['Özellik', 'VALİ (İl)', 'KAYMAKAM (İlçe)'],
          [
            ['Statü', 'CB\'nin <strong>temsilcisi</strong> + yürütme vasıtası', 'CB\'nin idari yürütme vasıtası (temsilci değil)'],
            ['Atama', 'Cumhurbaşkanı <strong>kararı</strong>', 'Cumhurbaşkanı <strong>onayı</strong>'],
            ['Yetki Genişliği', '<strong>VAR</strong>', '<strong>YOK</strong>'],
            ['Genel Emir', '<strong>Çıkarabilir</strong> (m.66 ceza)', '<strong>Çıkaramaz</strong>'],
            ['Kuruluş Usulü', 'İl/İlçe kurma-kaldırma: <strong>Kanun</strong>', 'Köy kurma/ad değiştirme: <strong>İçişleri Bak.</strong>'],
          ],
          ['28%', '36%', '36%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>A</span> 1 Sayılı CBK (MEB Teşkilatı) &amp; 7528 Sayılı Öğretmenlik Mesleği Kanunu (ÖMK)</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">1 Sayılı CBK (m.301–331) — MEB Kurulları &amp; Birimleri</div>
        ${tableHtml(
          ['Birim / Kurul', 'Görev &amp; Kritik Bilgi'],
          [
            ['Talim ve Terbiye Kurulu (m.319)', '<strong>1 Başkan + 10 Üye (4 yıl)</strong>; bilimsel danışma, öğretim programı, ders kitabı ve denklik'],
            ['Teftiş Kurulu (m.320)', 'Rehberlik, denetim, inceleme ve soruşturma (Eğitim Müfettişleri)'],
            ['Millî Eğitim Şûrası', 'En yüksek danışma kurulu; kararları <strong>tavsiye</strong> niteliğindedir'],
            ['Hizmet Birimleri', 'Temel, Ortaöğretim, MTEM, DÖGM, Özel Eğt., HBÖ, ÖÖK, <strong>YEĞİTEK</strong> (EBA), <strong>ÖDSGM</strong> (sınav)'],
            ['Taşra / Yurt Dışı', 'İl ve İlçe Millî Eğitim Müdürlükleri (m.327) • Eğitim Müşavirliği/Ataşeliği (m.328)'],
          ],
          ['36%', '64%']
        )}
      </div>

      <div class="box">
        <div class="box-h">7528 Sayılı ÖMK &amp; Millî Eğitim Akademisi (GÜNCEL!)</div>
        ${tableHtml(
          ['Düzenleme', '2027 EKYS Altın Kuralı'],
          [
            ['Millî Eğitim Akademisi', '<strong>ÖYGM mülga!</strong> Öğretmen hazırlık, mesleki gelişim ve yönetici yetiştirme merkezi'],
            ['Hazırlık Eğitimi', 'Atama öncesi <strong>4 dönem</strong> (ilgili lisans mezunlarına 3 dönem) Akademi eğitimi'],
            ['Sözleşmeli → Kadro', '<strong>3 yıl</strong> sözleşmeli + <strong>1 yıl</strong> kadrolu (3+1 sistemi)'],
            ['Kariyer Basamakları', '<strong>Uzman:</strong> 10 yıl + Akademi • <strong>Başöğretmen:</strong> 10 yıl uzman + Akademi (<em>Geçici: 20 yıl kıdem</em>); yazılı sınav yok'],
            ['Yönetici &amp; Şiddet', 'Akademi <strong>Yönetici Yetiştirme Programı</strong> (4+4=8 yıl) • Şiddette ceza <strong>+%50</strong>, erteleme <strong>yok</strong>'],
          ],
          ['34%', '66%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>B</span> Sınav Sabahı Tek Bakışta Mevzuat Süre &amp; Sayı Merdiveni</div>
    <div class="ladder-grid">
      <div class="lad"><b>7 GÜN</b><span>657 Savunma • İtiraz • Evlilik/Ölüm</span></div>
      <div class="lad"><b>10 GÜN</b><span>4483 İtiraz • 657 Babalık • AYM Şekil</span></div>
      <div class="lad"><b>15 GÜN</b><span>657 Mehil • CB Kanun • 222 Veli İzin</span></div>
      <div class="lad"><b>30 GÜN</b><span>3071 İdare • 4688 Çekilme • AYM Bireysel</span></div>
      <div class="lad"><b>45 GÜN</b><span>4483 En Çok Karar (30+15)</span></div>
      <div class="lad"><b>60 GÜN</b><span>3071 TBMM • AYM Esas • İdari Dava</span></div>
      <div class="lad"><b>75 GÜN</b><span>5018 Bütçe Sunuşu (17 Ekim)</span></div>
      <div class="lad"><b>3 AY</b><span>4483 Kesin Karar • 657 Uzaklaştırma • Refakat</span></div>
      <div class="lad"><b>6 AY</b><span>OHAL İlk İlan • 5018 Kesin Hesap • İhraç Başlama</span></div>
      <div class="lad"><b>5 / 10 YIL</b><span>657 Silinme (5/10) • 5018 Kamu Zararı (10)</span></div>
    </div>
  `,
});

// =====================================================================
// SAYFA 5: TYMM (%30) ALTIN ÖZET (1/2)
// =====================================================================
const PAGE_5 = pageWrap({
  num: 5,
  badge: 'TYMM (%30 • 24 SORU) • 1/2',
  title: 'Türkiye Yüzyılı Maarif Modeli: Profil, 20 Değer & SDB',
  subtitle: 'Bütüncül eğitim felsefesi, 10 Öğrenci Profili, Erdem–Değer–Eylem Çerçevesi (3 Çatı + 17) ve SDB1–SDB3',
  footerTip: '<strong>Çatı Değerler YALNIZCA 3\'tür:</strong> Adalet, Saygı, Sorumluluk! <strong>SDB3</strong> = Uyum, Esneklik, Sorumlu Karar Verme!',
  body: `
    <div class="note-strip" style="margin-top:0;">
      <strong>TYMM Temel Felsefesi ("Köklerden Geleceğe"):</strong> Nihai amaç <strong>"Yetkin ve Erdemli İnsan"</strong> yetiştirmektir.
      Bütüncül eğitim yaklaşımı zihin, duygu, beden, ruh ve eylem bütünlüğünü esas alır.
      <strong>5 Denge (NİZAM):</strong> Nefis–Vicdan • İnsan–Toplum • Zaman–Mekân • Akıl–Duygu • Madde–Mana.
    </div>

    <div class="sec-title"><span>A</span> Öğrenci Profili — 10 Temel Özellik (3 Kalp • 3 Zihin • 4 Kişilik)</div>
    <div class="grid-5">
      <div class="mini-tile"><b>1. Ahlaklı</b><span>Doğru-iyi eylem, vicdan</span></div>
      <div class="mini-tile"><b>2. Bilge</b><span>Hikmet, derin kavrayış</span></div>
      <div class="mini-tile"><b>3. Cesaretli</b><span>Haklıda kararlı duruş</span></div>
      <div class="mini-tile"><b>4. Estetik</b><span>Güzellik ve sanat duyarlığı</span></div>
      <div class="mini-tile"><b>5. İradeli</b><span>Öz denetim, azim, sebat</span></div>
      <div class="mini-tile"><b>6. Merhametli</b><span>Şefkat, empati, incitmeme</span></div>
      <div class="mini-tile"><b>7. Sağlıklı</b><span>Beden-ruh-zihin dengesi</span></div>
      <div class="mini-tile"><b>8. Sorgulayıcı</b><span>Eleştirel, kanıt arayan</span></div>
      <div class="mini-tile"><b>9. Üretken</b><span>Çalışkan, tasarım/değer</span></div>
      <div class="mini-tile"><b>10. Vatansever</b><span>Millî şuur, sorumluluk</span></div>
    </div>

    <div class="sec-title"><span>B</span> Erdem – Değer – Eylem Çerçevesi (3 Çatı + 17 Değer = 20 Değer)</div>
    <div class="roof-bar">
      <span class="roof-tag">3 ÇATI DEĞER (AS-S)</span>
      <span class="roof-vals">◈ ADALET &nbsp;&nbsp;•&nbsp;&nbsp; ◈ SAYGI &nbsp;&nbsp;•&nbsp;&nbsp; ◈ SORUMLULUK</span>
    </div>
    <div class="grid-3">
      <div class="box">
        <div class="box-h">Huzurlu İnsan — Kişisel (6 Değer)</div>
        <ul class="clean-list">
          <li><strong>Çalışkanlık</strong> — Emek, gayret ve üretme</li>
          <li><strong>Mahremiyet</strong> — Özel alan ve sınır bilinci</li>
          <li><strong>Mütevazılık</strong> — Alçakgönüllülük, tevazu</li>
          <li><strong>Sabır</strong> — Zorluklarda sebat ve soğukkanlılık</li>
          <li><strong>Sağlıklı Yaşam</strong> — Beden ve ruh sağlığını koruma</li>
          <li><strong>Tasarruf</strong> — Tutumluluk, israftan kaçınma</li>
        </ul>
      </div>
      <div class="box">
        <div class="box-h">Huzurlu Aile &amp; Toplum — Sosyal (7 Değer)</div>
        <ul class="clean-list">
          <li><strong>Aile Bütünlüğü</strong> — Aile bağlarını koruma</li>
          <li><strong>Dostluk</strong> — Vefa, samimiyet ve güven</li>
          <li><strong>Dürüstlük</strong> — Doğruluk ve güvenilirlik</li>
          <li><strong>Özgürlük</strong> — Sorumlu ve bilinçli özgürlük</li>
          <li><strong>Sevgi</strong> — Koşulsuz ilgi ve bağlılık</li>
          <li><strong>Vatanseverlik</strong> — Millî değer ve tarih bilinci</li>
          <li><strong>Yardımseverlik</strong> — Dayanışma ve paylaşma</li>
        </ul>
      </div>
      <div class="box">
        <div class="box-h">Yaşanabilir Çevre — Fiziksel (4 • DEMET)</div>
        <ul class="clean-list">
          <li><strong>D — Duyarlılık</strong> — Doğa ve çevre bilinci</li>
          <li><strong>E — Estetik</strong> — Çevrede güzellik ve zarafet</li>
          <li><strong>M — Merhamet</strong> — Tüm canlılara şefkat</li>
          <li><strong>T — Temizlik</strong> — Bireysel ve çevresel hijyen</li>
        </ul>
        <div class="sub-note">
          <strong>Akış Zinciri:</strong> Eylem (gözlenebilir davranış) → Değer (ahlaki pusula) → Erdem (kalıcı karakter). Değerler ayrı ders değil, tüm programlara bütünleştirilir.
        </div>
      </div>
    </div>

    <div class="sec-title"><span>C</span> Sosyal-Duygusal Öğrenme Becerileri (SDB1 • SDB2 • SDB3 — Toplam 9 Beceri)</div>
    ${tableHtml(
      ['SDB Kümesi', 'Alt Beceriler (Kodlarıyla)', 'Sınavda Ayırt Edici Odak'],
      [
        ['<strong>SDB1 • Benlik Becerileri</strong>', '<strong>SDB1.1</strong> Kendini Tanıma (Öz Farkındalık) • <strong>SDB1.2</strong> Kendini Düzenleme (Öz Düzenleme) • <strong>SDB1.3</strong> Kendine Uyarlama (Öz Yansıtma)', 'Bireyin kendi duygu, düşünce ve davranışını fark edip yönetmesi'],
        ['<strong>SDB2 • Sosyal Yaşam</strong>', '<strong>SDB2.1</strong> İletişim • <strong>SDB2.2</strong> İş Birliği • <strong>SDB2.3</strong> Sosyal Farkındalık', 'Başkalarıyla etkili ilişki, empati, farklılıklara saygı, ekip çalışması'],
        ['<strong>SDB3 • Ortak / Birleşik</strong>', '<strong>SDB3.1</strong> Uyum • <strong>SDB3.2</strong> Esneklik • <strong>SDB3.3</strong> Sorumlu Karar Verme', 'Benlik + Sosyal yaşamın kesişimi; değişime uyum ve etik karar'],
      ],
      ['22%', '46%', '32%']
    )}
  `,
});

// =====================================================================
// SAYFA 6: TYMM (%30) ALTIN ÖZET (2/2)
// =====================================================================
const PAGE_6 = pageWrap({
  num: 6,
  badge: 'TYMM (%30 • 24 SORU) • 2/2',
  title: 'KB1–KB3, Eğilimler, 9 Okuryazarlık, Farklılaştırma & Ölçme',
  subtitle: 'Kavramsal beceri hiyerarşisi, sistem okuryazarlığı, zenginleştirme vs. destekleme ve süreç odaklı ölçme',
  footerTip: '<strong>KB1</strong>\'de süreç bileşeni yazılmaz! <strong>KB3 (KEP)</strong> = Karar Verme, Eleştirel Düşünme, Problem Çözme! <strong>Okuryazarlık:</strong> Farkındalık → İşlevsellik → Eylemsellik.',
  body: `
    <div class="sec-title"><span>A</span> Kavramsal Beceriler (KB1 – KB2 – KB3) &amp; 3 Eğilim Kümesi</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">Kavramsal Beceri Hiyerarşisi</div>
        ${tableHtml(
          ['Düzey', 'Kapsam ve Altın Kural'],
          [
            ['<strong>KB1 • Temel Beceriler</strong>', 'Doğrudan gözlenebilir (sayma, okuma, yazma, çizme, ölçme, eşleştirme). <strong>Süreç bileşeni YAZILMAZ!</strong>'],
            ['<strong>KB2 • Bütünleşik (20)</strong>', 'Süreç bileşenleri olan beceriler: çözümleme, sınıflandırma, özetleme, çıkarım, muhakeme, tartışma, sentezleme vb.'],
            ['<strong>KB3 • Üst Düzey (3 — KEP)</strong>', 'En az 2 bütünleşik beceriyi içerir: <strong>KB3.1 Karar Verme</strong> • <strong>KB3.2 Problem Çözme</strong> • <strong>KB3.3 Eleştirel Düşünme</strong>'],
          ],
          ['32%', '68%']
        )}
      </div>
      <div class="box">
        <div class="box-h">Eğilimler (Beceriyi Eyleme Geçiren İtici Güç)</div>
        ${tableHtml(
          ['Küme', 'Öne Çıkan Eğilimler'],
          [
            ['<strong>E1 • Benlik</strong>', 'Merak, Bağımsızlık, Azim ve Kararlılık, Kendine İnanma, Öz Yansıtma, <strong>Seçicilik</strong>'],
            ['<strong>E2 • Sosyal</strong>', 'Empati, Sorumluluk, Girişkenlik, Güven, Oyunseverlik'],
            ['<strong>E3 • Entelektüel</strong>', 'Odaklanma, Yaratıcılık, Gerçeği Arama, Açık Fikirlilik, Analitik/Sistematik/Özgün Düşünme, Sorgulama, Şüphe Duyma, Uzmanlaşma'],
          ],
          ['26%', '74%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>B</span> 9 Sistem Okuryazarlığı (OB1 – OB9) • 3 Aşama: Farkındalık → İşlevsellik → Eylemsellik</div>
    <div class="grid-3">
      <div class="ob-item"><b>OB1. Bilgi</b><span>Erişim, doğrulama, etik kullanım</span></div>
      <div class="ob-item"><b>OB2. Dijital</b><span>Güvenli, üretken, etik teknoloji</span></div>
      <div class="ob-item"><b>OB3. Finansal</b><span>Bütçe, tasarruf, bilinçli tüketim</span></div>
      <div class="ob-item"><b>OB4. Görsel</b><span>Grafik, harita, medya çözümleme</span></div>
      <div class="ob-item"><b>OB5. Kültür</b><span>Millî ve evrensel mirası koruma</span></div>
      <div class="ob-item"><b>OB6. Vatandaşlık</b><span>Hak, sorumluluk, hukuk, demokrasi</span></div>
      <div class="ob-item"><b>OB7. Veri</b><span>Veri toplama, analiz ve karar alma</span></div>
      <div class="ob-item"><b>OB8. Sürdürülebilirlik</b><span>Ekolojik denge, kaynak korunumu</span></div>
      <div class="ob-item"><b>OB9. Sanat</b><span>Estetik algı, sanat eserini anlama</span></div>
    </div>

    <div class="sec-title"><span>C</span> Farklılaştırma (Zenginleştirme vs. Destekleme) &amp; Program Yapısı</div>
    ${tableHtml(
      ['Boyut', 'ZENGİNLEŞTİRME', 'DESTEKLEME'],
      [
        ['Hedef Kitle', 'Öğrenme profili, ilgi ve hızı <strong>ileri düzeyde</strong> olan öğrenciler', 'Öğrenme sürecinde <strong>ek desteğe / zamana</strong> ihtiyaç duyan öğrenciler'],
        ['Amaç &amp; Yöntem', 'İçeriği <strong>derinleştirme ve genişletme</strong>; üst düzey araştırma, disiplinler arası proje, özgün ürün tasarlama', 'İçeriği <strong>sadeleştirme, somutlaştırma</strong>; görsel/işitsel materyal, kademeli ipucu, akran desteği ve ek süre'],
        ['Ortak İlke', 'Her ikisi de aynı öğrenme çıktısına ulaşmada kapsayıcıdır; etiketleme yapılmaz. <strong>OTP (Okul Temelli Planlama)</strong> yerel esneklik sağlar.', '<strong>3 Program Yapısı (TÜB):</strong> Tematik (Dil) • Ünite Temelli (Mat/Fen/Sos) • Beceri/Öğrenme Alanı (Sanat/Spor)'],
      ],
      ['16%', '42%', '42%']
    )}

    <div class="sec-title"><span>D</span> Süreç Odaklı Ölçme ve Değerlendirme (Öğrenme Kanıtları)</div>
    <div class="box">
      <div class="mini-line" style="margin-top:0;">
        <strong>Temel İlke:</strong> Sonuç odaklı tek tip sınav yerine <strong>süreç ve sonuç bütünlüğü</strong> esastır. Amaç not vermek değil, <strong>öğrenmeyi desteklemek ve anında geri bildirim (dönüt)</strong> sunmaktır.
        <br/><strong>Başlıca Araçlar:</strong> Performans görevleri, proje, <strong>dereceli puanlama anahtarı (rubrik)</strong>, kontrol listesi, gözlem formu, <strong>portfolyo</strong> (ürün dosyası), öz / akran / grup değerlendirme, kavram haritası, tanılayıcı dallanmış ağaç.
        <br/><strong>4 Bilgi Kümesi (OKİÜ):</strong> Olgusal → Kavramsal → İşlemsel → Üst Bilişsel Bilgi.
      </div>
    </div>
  `,
});

// =====================================================================
// SAYFA 7: EĞİTİM BİLİMLERİ (1/2) — YÖNETİM KURAMLARI & LİDERLİK
// =====================================================================
const PAGE_7 = pageWrap({
  num: 7,
  badge: 'EĞİTİM BİLİMLERİ (%15 • 12 SORU) • 1/2',
  title: 'Yönetim Kuramları, Yönetim Süreçleri & Liderlik Stilleri',
  subtitle: 'Klasik\'ten Postmodern\'e yönetim evrimi, okul yönetimi süreçleri ve çağdaş liderlik yaklaşımları',
  footerTip: '<strong>Hawthorne (Mayo)</strong> = Neo-Klasik! <strong>Okul müdürünün temel rolü</strong> = Öğretimsel Liderlik! <strong>Karar verme</strong> = Yönetimin kalbi!',
  body: `
    <div class="sec-title"><span>A</span> Yönetim Kuramlarının Tarihsel Evrimi (Klasik → Postmodern)</div>
    ${tableHtml(
      ['Dönem', 'Öncü Kuramcılar &amp; Yaklaşım', 'Temel Odak ve Okul Yönetimine Yansıması'],
      [
        ['<strong>Klasik</strong><br/>(1900–1930)', '<strong>F. Taylor</strong> (Bilimsel Yönetim) • <strong>H. Fayol</strong> (Yönetim Süreci / 14 İlke) • <strong>M. Weber</strong> (Bürokrasi)', 'Verimlilik, zaman-hareket etüdü, hiyerarşi, yazılı kurallar, gayrişahsilik. İnsanı "ekonomik/rasyonel makine" görür.'],
        ['<strong>Neo-Klasik</strong><br/>(1930–1950)', '<strong>Elton Mayo</strong> (Hawthorne) • <strong>C. Barnard</strong> (İş Birliği) • <strong>M. P. Follett</strong> • <strong>D. McGregor</strong> (X ve Y Kuramı)', 'İnsan ilişkileri, informal gruplar, moral, iletişim ve katılım. Fiziksel şarttan çok <strong>sosyal ilgi</strong> verimi artırır.'],
        ['<strong>Modern</strong><br/>(1950–1980)', '<strong>Sistem Yaklaşımı</strong> (Açık Sistem: Girdi-Süreç-Çıktı-Dönüt) • <strong>Durumsallık</strong> (Fiedler, Burns-Stalker)', 'Okul çevresiyle etkileşen açık sistemdir. "Tek en iyi yöntem yoktur", yönetim <strong>duruma/koşula</strong> göre şekillenir.'],
        ['<strong>Postmodern</strong><br/>(1980+)', '<strong>Toplam Kalite</strong> (Deming/Kaizen) • <strong>Öğrenen Örgüt</strong> (P. Senge: 5 Disiplin) • <strong>Kaos</strong> • <strong>Örgüt Kültürü</strong>', 'Sürekli iyileştirme, paylaşılan vizyon, ekip hâlinde öğrenme, esneklik, belirsizliğe uyum ve etik kültür.'],
      ],
      ['16%', '36%', '48%']
    )}

    <div class="sec-title"><span>B</span> Yönetim Süreçleri (Gregg: 7 Süreç) &amp; Örgüt İklimi</div>
    <div class="box">
      <div class="pill-row">
        <span>1. Karar Verme (Kalbi)</span><span>2. Planlama</span><span>3. Örgütleme</span><span>4. İletişim</span>
        <span>5. Etkileme (Yöneltme)</span><span>6. Eşgüdümleme (Koordinasyon)</span><span>7. Değerlendirme (Denetim)</span>
      </div>
      <div class="mini-line">
        <strong>McGregor X Kuramı:</strong> İnsan tembeldir, sıkı denetim/ceza gerekir. &nbsp;|&nbsp;
        <strong>Y Kuramı:</strong> İnsan sorumluluk alır, öz denetim ve katılım esastır. &nbsp;|&nbsp;
        <strong>Ouchi Z Kuramı:</strong> Uzun süreli istihdam, ortak karar, güven. &nbsp;|&nbsp;
        <strong>Senge 5 Disiplin:</strong> Sistem düşüncesi, kişisel ustalık, zihni modeller, paylaşılan vizyon, takım hâlinde öğrenme.
      </div>
    </div>

    <div class="sec-title"><span>C</span> Liderlik Stilleri &amp; Çağdaş Liderlik Yaklaşımları Altın Tablosu</div>
    ${tableHtml(
      ['Liderlik Stili', 'Ayırt Edici Anahtar Kelimeler &amp; Okul Uygulaması'],
      [
        ['<strong>Otokratik / Demokratik / Laissez-Faire</strong>', 'Lewin: Tek karar verici (Otokratik) • Katılımcı-paylaşımcı (Demokratik) • Tam serbestlik/müdahalesiz (Laissez-Faire)'],
        ['<strong>Etkileşimci (Transaksiyonel)</strong>', 'Mevcut düzeni korur; <strong>koşullu ödül</strong>, istisnalarla yönetim, görev-ödül takası esastır (Burns / Bass)'],
        ['<strong>Dönüşümcü (Transformasyonel)</strong>', 'Değişim ve yenilik yaratır; <strong>4I:</strong> İdeal Etki (Karizma), İlham Verici Motivasyon, Entelektüel Uyarım, Bireysel İlgi'],
        ['<strong>Öğretimsel Liderlik</strong>', 'Okul müdürünün temel liderlik rolü: Okul misyonunu tanımlama, <strong>öğretim programını yönetme</strong>, olumlu öğrenme iklimi'],
        ['<strong>Dağıtımcı (Paylaşılan) Liderlik</strong>', 'Liderlik tek kişide değil; müdür, öğretmen, zümre ve paydaşlar arasında <strong>yatay etkileşimle</strong> paylaşılır'],
        ['<strong>Hizmetkâr / Etik / Kültürel</strong>', '<strong>Hizmetkâr:</strong> Önce takipçilere hizmet (Greenleaf) • <strong>Etik:</strong> Adalet-dürüstlük • <strong>Kültürel:</strong> Sembol, tören, ortak değerler'],
        ['<strong>Durumsal Liderlik (Hersey-Blanchard)</strong>', 'Çalışanın <strong>olgunluk düzeyine</strong> göre 4 stil: S1 Emredici → S2 Satıcı (Koç) → S3 Katılımcı → S4 Yetki Devredici'],
        ['<strong>Vizyoner / Kuantum / Dijital</strong>', 'Gelecek tasarımı (Vizyoner) • Belirsizlik ve karmaşıklık yönetimi (Kuantum) • Teknoloji entegrasyonu (Dijital)'],
      ],
      ['33%', '67%']
    )}
  `,
});

// =====================================================================
// SAYFA 8: EĞİTİM BİLİMLERİ (2/2) — MOTİVASYON, ÇATIŞMA & 5176 ETİK
// =====================================================================
const PAGE_8 = pageWrap({
  num: 8,
  badge: 'EĞİTİM BİLİMLERİ (%15 • 12 SORU) • 2/2',
  title: 'Motivasyon Kuramları, Çatışma Yönetimi & 5176 Etik İlkeleri',
  subtitle: 'Kapsam ve süreç motivasyon kuramları, 5 çatışma stili, 5176 Sayılı Kanun ve etik kuramları',
  footerTip: '<strong>Herzberg:</strong> Maaş = Hijyen (güdüleyici değil)! <strong>5176 Etik Kurulu:</strong> 11 üye / 4 yıl; CB, TBMM, TSK, Yargı, Üniversiteler <strong>kapsam dışı</strong>!',
  body: `
    <div class="sec-title"><span>A</span> Motivasyon Kuramları (Kapsam vs. Süreç Kuramları)</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">Kapsam Kuramları ("Ne Güdüler?")</div>
        ${tableHtml(
          ['Kuram', 'Altın Özet'],
          [
            ['<strong>Maslow</strong><br/>(İhtiyaçlar)', '5 Basamak: 1. Fizyolojik → 2. Güvenlik → 3. Ait Olma/Sevgi → 4. Saygınlık → 5. <strong>Kendini Gerçekleştirme</strong>'],
            ['<strong>Herzberg</strong><br/>(Çift Faktör)', '<strong>Hijyen</strong> (maaş, fiziki şart, denetim → yokluğu tatminsizlik) vs. <strong>Güdüleyici</strong> (başarı, tanınma, sorumluluk, gelişim)'],
            ['<strong>Alderfer</strong><br/>(ERG)', 'Varoluş (E) • İlişki (R) • Gelişme (G) — aynı anda birden fazla ihtiyaç; <strong>hüsran-gerileme</strong> ilkesi'],
            ['<strong>McClelland</strong>', 'Öğrenilmiş 3 ihtiyaç: <strong>Başarı</strong>, <strong>Güç</strong> ve <strong>Bağlılık (İlişki)</strong> ihtiyacı'],
          ],
          ['26%', '74%']
        )}
      </div>
      <div class="box">
        <div class="box-h">Süreç Kuramları ("Nasıl Güdüler?")</div>
        ${tableHtml(
          ['Kuram', 'Altın Özet'],
          [
            ['<strong>Vroom</strong><br/>(Beklenti)', '<strong>M = Valens × Beklenti × Araçsallık</strong>. Biri sıfırsa motivasyon <strong>0</strong> olur!'],
            ['<strong>Adams</strong><br/>(Eşitlik)', 'Kişi kendi <strong>Çıktı/Girdi</strong> oranını başkalarıyla kıyaslar; eşitsizlik algısı motivasyonu düşürür'],
            ['<strong>Locke</strong><br/>(Amaç)', 'Açık, zorlayıcı ama ulaşılabilir hedefler + düzenli <strong>geri bildirim</strong> performansı artırır'],
            ['<strong>Skinner</strong><br/>(Pekiştirme)', 'Ödüllendirilen davranış tekrarlanır; olumlu/olumsuz pekiştirme, sönme ve ceza'],
          ],
          ['26%', '74%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>B</span> Çatışma Yönetimi — 5 Temel Stil (Rahim / Thomas-Kilmann)</div>
    ${tableHtml(
      ['Stil', 'Kendi / Karşı İlgi', 'Sonuç', 'Ne Zaman Kullanılır?'],
      [
        ['<strong>Tümleştirme (İş Birliği)</strong>', 'Yüksek / Yüksek', '<strong>Kazan – Kazan</strong>', 'En ideal stil; karmaşık sorunlarda kalıcı ortak çözüm üretmek için'],
        ['<strong>Uzlaşma (Orta Yol)</strong>', 'Orta / Orta', 'Karşılıklı Taviz', 'Taraflar eşit güçteyse, zaman kısıtlıysa geçici/hızlı çözüm için'],
        ['<strong>Hükmetme (Rekabet)</strong>', 'Yüksek / Düşük', 'Kazan – Kaybet', 'Acil kriz anlarında, hayati/ilkesel kararlarda hızlı otorite gerektiğinde'],
        ['<strong>Ödün Verme (Uyma)</strong>', 'Düşük / Yüksek', 'Kaybet – Kazan', 'Hatalı olunduğu anlaşıldığında veya ilişkiyi korumak konudan önemliyse'],
        ['<strong>Kaçınma</strong>', 'Düşük / Düşük', 'Kaybet – Kaybet', 'Konu önemsizse, ortam çok gerginse (soğuma süresi için)'],
      ],
      ['24%', '17%', '16%', '43%']
    )}

    <div class="sec-title"><span>C</span> 5176 Sayılı Kamu Görevlileri Etik Kurulu Kanunu &amp; Etik Kuramları</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">5176 Sayılı Kanun &amp; Etik Davranış İlkeleri</div>
        <ul class="clean-list">
          <li><strong>Kurul Yapısı:</strong> <strong>11 üye</strong> (CB tarafından atanır), görev süresi <strong>4 yıl</strong>.</li>
          <li><strong>Kapsam Dışı:</strong> Cumhurbaşkanı, TBMM üyeleri, Bakanlar/CB Yardımcıları, <strong>TSK, Yargı mensupları ve Üniversiteler</strong>!</li>
          <li><strong>Başlıca İlkeler:</strong> Halka hizmet bilinci, tarafsızlık, <strong>çıkar çatışmasından kaçınma</strong>, <strong>hediye alma yasağı</strong>, kamu kaynaklarını koruma, hesap verebilirlik, saydamlık, mal bildirimi, eski görevlilerle ilişkiler.</li>
          <li><strong>Etik Sözleşme:</strong> Göreve başlarken 1 ay içinde imzalanıp özlük dosyasına konur.</li>
        </ul>
      </div>
      <div class="box">
        <div class="box-h">4 Temel Etik Kuramı</div>
        ${tableHtml(
          ['Kuram', 'Öncü &amp; Temel Ölçüt'],
          [
            ['<strong>Teleolojik (Sonuçsal)</strong>', 'Bentham / Mill (<strong>Faydacılık</strong>): En çok sayıda insana en yüksek fayda sağlayan eylem iyidir'],
            ['<strong>Deontolojik (Ödev)</strong>', '<strong>I. Kant</strong>: Sonuç değil <strong>niyet ve evrensel ödev</strong> (koşulsuz buyruk) esastır'],
            ['<strong>Erdem Etiği</strong>', '<strong>Aristoteles</strong>: "Altın Orta"; eylemden çok kişinin erdemli karakteri esastır'],
            ['<strong>Adalet &amp; Haklar</strong>', '<strong>J. Rawls</strong> (Bilgisizlik Peçesi) / Locke: Temel insan hakları ve hakkaniyetli paylaşım'],
          ],
          ['32%', '68%']
        )}
      </div>
    </div>
  `,
});

// =====================================================================
// SAYFA 9: İNKILAP TARİHİ (1/2) — KRONOLOJİ, CEPHELER & ANTLAŞMALAR
// =====================================================================
const PAGE_9 = pageWrap({
  num: 9,
  badge: 'İNKILAP TARİHİ (%15 • 12 SORU) • 1/2',
  title: 'Millî Mücadele Kronolojisi, Cepheler & Antlaşmalar Tablosu',
  subtitle: '1918–1923 adım adım hazırlık dönemi, Doğu-Güney-Batı cepheleri ve Mudanya–Lozan kazanımları',
  footerTip: '<strong>Amasya Genelgesi:</strong> Amaç-Gerekçe-Yöntem! <strong>Erzurum:</strong> İlk kez millî sınırlar! <strong>Moskova:</strong> Batum ilk taviz! <strong>Lozan\'da çözülemeyen:</strong> Musul!',
  body: `
    <div class="sec-title"><span>A</span> Hazırlık Dönemi &amp; TBMM Açılışı Kronolojisi (1918 – 1923)</div>
    ${tableHtml(
      ['Tarih', 'Olay / Belge', 'Sınavda Mutlaka Bilinmesi Gereken Altın Özellik'],
      [
        ['30 Ekim 1918', '<strong>Mondros Ateşkesi</strong>', 'm.7 (güvenlik tehdidinde işgal) &amp; m.24 (Vilayet-i Sitte) — Osmanlı fiilen sona erdi'],
        ['19–28 Mayıs 1919', '<strong>Samsun → Havza Genelgesi</strong>', '9. Ordu Müfettişi olarak çıkış; Havza\'da ilk kez işgallere karşı miting ve protesto çağrısı'],
        ['22 Haziran 1919', '<strong>Amasya Genelgesi</strong>', 'Kurtuluş Savaşı\'nın <strong>amaç, gerekçe ve yöntemi</strong> ("Milletin bağımsızlığını yine milletin azim ve kararı...")'],
        ['23 Temmuz 1919', '<strong>Erzurum Kongresi</strong>', 'Toplanış bölgesel, kararları <strong>ulusal</strong>; ilk kez <strong>millî sınırlar</strong>, manda-himaye reddi, <strong>Temsil Heyeti</strong>'],
        ['4 Eylül 1919', '<strong>Sivas Kongresi</strong>', 'Tüm yararlı cemiyetler <strong>ARMHC</strong> altında birleşti; <strong>İrade-i Millîye</strong> gazetesi; manda kesin ret'],
        ['28 Ocak 1920', '<strong>Misak-ı Millî</strong>', 'Son Osmanlı Mebusan Meclisinde kabul (<strong>KAPSAR</strong>: Kapitülasyon, Azınlık, Boğaz, Sınır, Arap, Referandum)'],
        ['23 Nisan 1920', '<strong>I. TBMM Açılışı</strong>', 'Güçler birliği, Meclis Hükûmeti sistemi, kurucu meclis; ilk anayasa <strong>1921 Teşkilat-ı Esasiye</strong>'],
        ['1 Kasım 1922', '<strong>Saltanatın Kaldırılması</strong>', 'Lozan öncesi ikiliği önlemek için; Osmanlı resmen sona erdi, <strong>laikliğin ilk adımı</strong>'],
      ],
      ['17%', '25%', '58%']
    )}

    <div class="sec-title"><span>B</span> Cepheler, Muharebeler &amp; İmzalanan Antlaşmalar Altın Tablosu</div>
    ${tableHtml(
      ['Cephe / Savaş', 'Komutan / Güç', 'Sonuç ve İmzalanan Antlaşma'],
      [
        ['<strong>Doğu Cephesi</strong>', 'Kazım Karabekir<br/>(15. Kolordu)', '<strong>Gümrü Antlaşması (3 Aralık 1920):</strong> TBMM\'nin ilk askerî ve siyasi başarısı; TBMM\'yi tanıyan ilk devlet Ermenistan; Sevr\'in geçersizliği ilk kez kabul edildi.'],
        ['<strong>Güney Cephesi</strong>', 'Kuvayımilliye<br/>(Maraş, Urfa, Antep)', 'Sakarya sonrası <strong>Ankara Antlaşması (20 Ekim 1921):</strong> Fransa ile imzalandı; TBMM\'yi tanıyan ilk İtilaf devleti. <strong>Hatay</strong> hariç güney sınırı çizildi (2. taviz).'],
        ['<strong>I. İnönü</strong> (Ocak 1921)', 'İsmet İnönü<br/>(Düzenli Ordu)', '<strong>MİLAT:</strong> <strong>M</strong>oskova Ant. (16 Mart 1921 — Batum ilk taviz), <strong>İ</strong>stiklal Marşı (12 Mart), <strong>L</strong>ondra Konf., <strong>A</strong>fgan Dostluk, <strong>T</strong>eşkilat-ı Esasiye (20 Ocak).'],
        ['<strong>II. İnönü</strong> (Mart 1921)', 'İsmet İnönü', '"Siz orada yalnız düşmanı değil, milletin makûs talihini de yendiniz." İtalya çekilmeye başladı.'],
        ['<strong>Kütahya-Eskişehir</strong>', 'Düzenli Ordu', 'Tek yenilgi; ordu Sakarya doğusuna çekildi. <strong>Başkomutanlık Yasası</strong> &amp; <strong>Tekâlif-i Millîye</strong> + <strong>Maarif Kongresi</strong> (Temmuz 1921).'],
        ['<strong>Sakarya Meydan</strong><br/>(23 Ağ.–13 Eyl. 1921)', 'Mustafa Kemal<br/>(Başkomutan)', '"Hattı müdafaa yoktur, sathı müdafaa vardır." <strong>Gazi + Mareşal</strong> unvanı. <strong>Kars Antlaşması (13 Ekim 1921):</strong> Doğu sınırı kesinleşti. <strong>Ankara Ant.</strong>'],
        ['<strong>Büyük Taarruz</strong><br/>(26–30 Ağ. 1922)', 'Mustafa Kemal<br/>(Başkomutan)', 'Dumlupınar zaferi, 9 Eylül İzmir\'in kurtuluşu → <strong>Mudanya Ateşkesi (11 Ekim 1922):</strong> Doğu Trakya, İstanbul ve Boğazlar <strong>savaşsız</strong> kurtarıldı.'],
      ],
      ['21%', '17%', '62%']
    )}

    <div class="sec-title"><span>C</span> Sevr (10 Ağ. 1920) vs. Lozan Barış Antlaşması (24 Temmuz 1923)</div>
    <div class="box">
      <div class="mini-line" style="margin-top:0;">
        <strong>Lozan Kazanımları:</strong> Yeni Türk devletinin tam bağımsızlığı tanındı • <strong>Kapitülasyonlar tamamen kaldırıldı</strong> • Düyun-ı Umumiye sona erdi, borçlar taksitlendirildi • Azınlıklar Türk vatandaşı sayıldı • Yunanistan savaş tazminatı olarak <strong>Karaağaç</strong>\'ı verdi • Nüfus mübadelesi (İstanbul Rumları &amp; Batı Trakya Türkleri hariç).
        <br/><strong>Lozan\'da Çözülemeyen:</strong> <strong>Musul / Irak Sınırı</strong> (1926 Ankara Antlaşması ile Irak\'a bırakıldı). &nbsp;|&nbsp;
        <strong>Sonradan Lehimize Çözülenler:</strong> Boğazlar (<strong>1936 Montrö</strong>) • Hatay (<strong>1939</strong>).
      </div>
    </div>
  `,
});

// =====================================================================
// SAYFA 10: İNKILAP TARİHİ (2/2) — 3 MART 1924, İNKILAPLAR, 6 İLKE
// =====================================================================
const PAGE_10 = pageWrap({
  num: 10,
  badge: 'İNKILAP TARİHİ (%15 • 12 SORU) • 2/2',
  title: '3 Mart 1924, İnkılaplar, Atatürk\'ün 6 İlkesi & Dış Politika',
  subtitle: '3 Mart 1924 dörtlü kanun paketi, alanlara göre inkılaplar, ilkeler ve 1923–1939 dış politika',
  footerTip: '<strong>Kadın Hakları (0-3-4):</strong> 1930 Belediye • 1933 Muhtar • 1934 Milletvekili! <strong>Balkan Antantı (1934):</strong> TaYYaR (TR-YUN-YUG-ROM)!',
  body: `
    <div class="sec-title"><span>A</span> 3 Mart 1924\'te Çıkarılan 4 Temel Kanun (ÖSYM\'nin Vazgeçilmezi!)</div>
    <div class="grid-4">
      <div class="gold-card"><b>1. Halifeliğin Kaldırılması</b><span>Ulusal egemenlik ve laiklik pekişti; Osmanlı hanedanı yurt dışına çıkarıldı.</span></div>
      <div class="gold-card"><b>2. Tevhid-i Tedrisat Kanunu</b><span>Tüm eğitim kurumları MEB\'e bağlandı; eğitimde birlik ve laiklik sağlandı.</span></div>
      <div class="gold-card"><b>3. Şer'iye ve Evkaf Vekâleti</b><span>Kaldırıldı; yerine <strong>Diyanet İşleri Başkanlığı</strong> ve <strong>Vakıflar GM</strong> kuruldu.</span></div>
      <div class="gold-card"><b>4. Erkân-ı Harbiye Vekâleti</b><span>Kaldırıldı; yerine <strong>Genelkurmay Başkanlığı</strong> kurularak ordu siyasetten ayrıldı.</span></div>
    </div>

    <div class="sec-title"><span>B</span> Alanlara Göre Atatürk İnkılapları Kronolojik Özet</div>
    ${tableHtml(
      ['Alan', 'Başlıca İnkılaplar ve Tarihleri'],
      [
        ['<strong>Siyasi Alan</strong>', 'Saltanatın kaldırılması (1922) • Ankara\'nın başkent olması (13 Ekim 1923) • <strong>Cumhuriyetin İlanı</strong> (29 Ekim 1923) • Halifeliğin kaldırılması (1924) • 1924 Anayasası • Kadınlara siyasi haklar: <strong>1930</strong> Belediye, <strong>1933</strong> Muhtar, <strong>1934</strong> Milletvekili (<strong>0-3-4</strong>)'],
        ['<strong>Hukuk Alanı</strong>', 'Şer\'iye mahkemelerinin kaldırılması (1924) • <strong>Türk Medeni Kanunu</strong> (17 Şubat 1926 — İsviçre: tek eşlilik, resmi nikâh, mirasta-boşanmada eşitlik; <em>siyasi hak yok!</em>) • Ceza (İtalya), Ticaret (Almanya), Borçlar (İsviçre)'],
        ['<strong>Eğitim &amp; Kültür</strong>', '<strong>Tevhid-i Tedrisat</strong> (1924) • Maarif Teşkilatı Kanunu (1926) • <strong>Yeni Türk Harfleri</strong> &amp; Millet Mektepleri (1928) • <strong>TTK</strong> (1931) • <strong>TDK</strong> (1932) • <strong>Üniversite Reformu</strong> (1933 — Darülfünun → İstanbul Ünv., Albert Malche)'],
        ['<strong>Toplumsal</strong>', 'Şapka Kanunu (1925) • Tekke, Zaviye ve Türbelerin kapatılması (1925) • Miladi Takvim ve uluslararası saat (1925/26) • Ölçü-tartı birimleri (1931) • <strong>Soyadı Kanunu</strong> (1934 — "Atatürk" soyadı, unvan/lakapların kaldırılması)'],
        ['<strong>Ekonomi</strong>', '<strong>İzmir İktisat Kongresi</strong> (1923 — Misak-ı İktisadi) • İş Bankası (1924) • <strong>Aşar Vergisinin kaldırılması</strong> (1925) • <strong>Kabotaj Kanunu</strong> (1926 — denizlerde milliyetçilik) • Teşvik-i Sanayi (1927) • I. Beş Yıllık Sanayi Planı (1934 — Sümerbank, Etibank)'],
      ],
      ['18%', '82%']
    )}

    <div class="sec-title"><span>C</span> Atatürk\'ün 6 Temel İlkesi (1937\'de Anayasaya Girdi)</div>
    <div class="grid-3">
      <div class="ob-item"><b>Cumhuriyetçilik</b><span>Millî egemenlik, seçim, çok partili hayat, TBMM</span></div>
      <div class="ob-item"><b>Milliyetçilik</b><span>Ortak kültür, Misak-ı Millî, TTK, TDK, Kabotaj</span></div>
      <div class="ob-item"><b>Halkçılık</b><span>Eşitlik, sosyal devlet, Aşar, Soyadı, Medeni K.</span></div>
      <div class="ob-item"><b>Devletçilik</b><span>Karma ekonomi, I. BYSP, Sümerbank, Etibank</span></div>
      <div class="ob-item"><b>Laiklik</b><span>Din-devlet ayrımı, akıl-bilim, Saltanat/Halifelik</span></div>
      <div class="ob-item"><b>İnkılapçılık</b><span>Çağdaşlaşma, dinamizm, takvim-saat-harf</span></div>
    </div>

    <div class="sec-title"><span>D</span> Atatürk Dönemi Türk Dış Politikası ("Yurtta Sulh, Cihanda Sulh")</div>
    ${tableHtml(
      ['Yıl', 'Gelişme', 'Önem ve Sınav İpucu'],
      [
        ['1926', '<strong>Ankara Antlaşması (İngiltere)</strong>', 'Musul-Kerkük Irak\'a bırakıldı; petrol gelirinin %10\'u 25 yıllığına Türkiye\'ye'],
        ['1932', '<strong>Milletler Cemiyetine Üyelik</strong>', 'İspanya\'nın önerisi, Yunanistan\'ın desteğiyle <strong>davet üzerine</strong> üye olundu'],
        ['1934', '<strong>Balkan Antantı</strong>', 'Batı sınırını koruma: <strong>TaYYaR</strong> (Türkiye, Yunanistan, Yugoslavya, Romanya)'],
        ['1936', '<strong>Montrö Boğazlar Sözleşmesi</strong>', 'Boğazlar Komisyonu kaldırıldı; Boğazlarda <strong>tam Türk egemenliği</strong> sağlandı'],
        ['1937', '<strong>Sadabat Paktı</strong>', 'Doğu sınırını koruma (Tahran): <strong>Türkiye, İran, Irak, Afganistan</strong>'],
        ['1939', '<strong>Hatay\'ın Anavatana Katılması</strong>', '1938\'de Hatay Devleti (Tayfur Sökmen), 1939\'da Meclis kararıyla Türkiye\'ye katıldı'],
      ],
      ['10%', '30%', '60%']
    )}
  `,
});

// =====================================================================
// SAYFA 11: GENEL KÜLTÜR (1/2) — TÜRKİYE COĞRAFYASI
// =====================================================================
const PAGE_11 = pageWrap({
  num: 11,
  badge: 'GENEL KÜLTÜR (%20 • 16 SORU) • 1/2',
  title: 'Türkiye Coğrafyası: Dağlar, Göller, Madenler & Projeler',
  subtitle: 'Yer şekilleri, akarsular, göl türleri, stratejik madenler/enerji kaynakları ve bölgesel kalkınma projeleri',
  footerTip: '<strong>Kırık Dağlar:</strong> KaZMa YuTMuŞ BoZ Ayı + Nur! <strong>En uzun sınır içi akarsu:</strong> Kızılırmak! <strong>Bor:</strong> Dünya 1.\'si!',
  body: `
    <div class="sec-title"><span>A</span> Türkiye\'nin Dağları &amp; Akarsuları Altın Tablosu</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">Oluşumuna Göre Dağlar</div>
        ${tableHtml(
          ['Tür', 'Başlıca Dağlar'],
          [
            ['<strong>Kırık (Horst)</strong>', 'Ege: <strong>Kaz, Madra, Yunt, Bozdağlar, Aydın</strong> + Menteşe • Akdeniz: <strong>Nur (Amanos)</strong>'],
            ['<strong>Volkanik</strong>', 'Doğu: <strong>Ağrı (5137 m)</strong>, Tendürek, Süphan, Nemrut • İç An.: <strong>Erciyes</strong>, Melendiz, Hasan, Karacadağ, Karadağ • GD: Karacadağ (kalkan)'],
            ['<strong>Kıvrım</strong>', 'Kuzey Anadolu (Küre, Ilgaz, Köroğlu, <strong>Kaçkar</strong>) • Toroslar (Bey, Bolkar, Aladağlar, <strong>Cilo</strong>)'],
          ],
          ['24%', '76%']
        )}
      </div>
      <div class="box">
        <div class="box-h">Akarsular &amp; Havzalar</div>
        ${tableHtml(
          ['Özellik', 'Akarsular'],
          [
            ['Sınır İçi En Uzun', '<strong>Kızılırmak</strong> (1355 km — Karadeniz\'e dökülür)'],
            ['TR\'den Doğup Dışarı', '<strong>Fırat, Dicle</strong> (Basra) • <strong>Aras, Kura</strong> (Hazar — kapalı) • <strong>Çoruh</strong> (Gürcistan/Karadeniz)'],
            ['Dışarıdan Gelip TR', '<strong>Meriç</strong> (Bulgaristan → Ege) • <strong>Asi</strong> (Lübnan/Suriye → Akdeniz)'],
            ['Kapalı Havzalar', 'Tuz Gölü • Van Gölü • Göller Yöresi • Afyon-Akarçay • Aras-Kura'],
          ],
          ['32%', '68%']
        )}
      </div>
    </div>

    <div class="sec-title"><span>B</span> Oluşumlarına Göre Türkiye Gölleri</div>
    ${tableHtml(
      ['Göl Türü', 'Başlıca Göller &amp; Sınav İpucu', 'Göl Türü', 'Başlıca Göller &amp; Sınav İpucu'],
      [
        ['<strong>Tektonik</strong>', 'Tuz (2. büyük), İznik, Sapanca, Manyas, Ulubat, Burdur, Beyşehir (en büyük tatlı su), Eğirdir', '<strong>Volkanik Set</strong>', '<strong>Van Gölü</strong> (en büyük, sodalı), Erçek, Nazik, Haçlı, Balık, Çıldır'],
        ['<strong>Karstik</strong>', '<strong>Salda</strong> (Burdur), Kestel, Avlan, Elmalı, Suğla, Kızören Obruğu', '<strong>Alüvyal Set</strong>', 'Bafa (Çamiçi), Köyceğiz, Eymir, Mogan, Marmara, Uzun Göl'],
        ['<strong>Volkanik/Krater</strong>', '<strong>Nemrut</strong> (kaldera), <strong>Meke Tuzlası</strong> (maar — Konya), Acıgöl, Gölcük', '<strong>Heyelan Set</strong>', '<strong>Tortum</strong> (Erzurum), Sera (Trabzon), Abant, Yedigöller (Bolu), Zinav'],
      ],
      ['16%', '34%', '16%', '34%']
    )}

    <div class="sec-title"><span>C</span> Türkiye\'nin Stratejik Madenleri &amp; Enerji Kaynakları</div>
    ${tableHtml(
      ['Maden / Enerji', 'Başlıca Çıkarım / Üretim Yerleri &amp; Kritik Bilgi'],
      [
        ['<strong>Bor Mineralleri</strong>', '<strong>Dünya rezerv 1.\'si (%73):</strong> Balıkesir (Susurluk/Bigadiç), Kütahya (Emet), Eskişehir (Kırka), Bursa (M. Kemalpaşa)'],
        ['<strong>Demir / Krom</strong>', '<strong>Demir:</strong> Sivas (Divriği), Malatya (Hekimhan-Hasan Çelebi) • <strong>Krom:</strong> Elazığ (Guleman), Muğla (Fethiye-Köyceğiz)'],
        ['<strong>Bakır (KADE)</strong>', '<strong>K</strong>astamonu (Küre), <strong>A</strong>rtvin (Murgul), <strong>D</strong>iyarbakır (Ergani), <strong>E</strong>lazığ (Maden), Rize (Çayeli)'],
        ['<strong>Boksit / Mermer / Lityum</strong>', '<strong>Boksit (Alüminyum):</strong> Konya (Seydişehir) • <strong>Mermer:</strong> Afyon, Marmara Adası • <strong>Nadir Toprak:</strong> Eskişehir (Beylikova)'],
        ['<strong>Kömür / Petrol / Gaz</strong>', '<strong>Taşkömürü:</strong> Zonguldak • <strong>Linyit:</strong> Afşin-Elbistan, Soma • <strong>Petrol:</strong> Şırnak (Gabar), Batman • <strong>Doğal Gaz:</strong> Sakarya Gaz Sahası'],
        ['<strong>Yenilenebilir &amp; Nükleer</strong>', '<strong>Jeotermal:</strong> Denizli (Sarayköy), Aydın (Germencik) • <strong>Rüzgâr:</strong> Ege/Marmara • <strong>Nükleer:</strong> Mersin (Akkuyu)'],
      ],
      ['24%', '76%']
    )}

    <div class="sec-title"><span>D</span> Bölgesel Kalkınma Projeleri (6 Proje)</div>
    <div class="grid-3">
      <div class="ob-item"><b>GAP (Güneydoğu)</b><span>Sulama + hidroelektrik (Atatürk, Ilısu); en kapsamlı proje</span></div>
      <div class="ob-item"><b>KOP (Konya Ovası)</b><span>Mavi Tünel ile Göksu suyunun ovaya aktarılması, tarım</span></div>
      <div class="ob-item"><b>DAP (Doğu Anadolu)</b><span>Hayvancılık, mera ıslahı ve tarıma dayalı sanayi</span></div>
      <div class="ob-item"><b>DOKAP (Doğu Karadeniz)</b><span>Yayla turizmi, Yeşil Yol, ulaşım, balıkçılık, çay-fındık</span></div>
      <div class="ob-item"><b>ZBK (Zong.-Bartın-Kar.)</b><span>Taşkömürü, demir-çelik (Filyos Limanı), alternatif sektör</span></div>
      <div class="ob-item"><b>YHGP (Yeşilırmak)</b><span>Amasya-Çorum-Samsun-Tokat; taşkın/erozyon kontrolü</span></div>
    </div>
  `,
});

// =====================================================================
// SAYFA 12: GENEL KÜLTÜR (2/2) — 22 UNESCO, TEKNOLOJİ, KÜLTÜR-SANAT
// =====================================================================
const PAGE_12 = pageWrap({
  num: 12,
  badge: 'GENEL KÜLTÜR (%20 • 16 SORU) • 2/2',
  title: '22 UNESCO Mirası (2025), Millî Teknoloji & Kültür-Sanat',
  subtitle: 'Türkiye\'nin 22 UNESCO Dünya Mirası tam listesi (2025 Sardis/Bin Tepe dâhil), savunma-uzay ve uluslararası örgütler',
  footerTip: '<strong>22. UNESCO (2025):</strong> Sardis ve Bin Tepe (Manisa)! <strong>2 Karma Miras:</strong> Göreme-Kapadokya &amp; Hierapolis-Pamukkale! <strong>UAD:</strong> Lahey!',
  body: `
    <div class="sec-title"><span>A</span> Türkiye\'nin 22 UNESCO Dünya Mirası Tam Listesi (20 Kültürel + 2 Karma ★)</div>
    ${tableHtml(
      ['#', 'UNESCO Dünya Mirası (1–11)', 'İl / Yıl', '#', 'UNESCO Dünya Mirası (12–22)', 'İl / Yıl'],
      [
        ['1', 'İstanbul\'un Tarihi Alanları', 'İstanbul • 1985', '12', 'Bursa ve Cumalıkızık', 'Bursa • 2014'],
        ['2', '<strong>Göreme ve Kapadokya ★ (Karma)</strong>', 'Nevşehir • 1985', '13', 'Bergama Çok Katmanlı Kültürel Peyzaj', 'İzmir • 2014'],
        ['3', 'Divriği Ulu Camii ve Darüşşifası', 'Sivas • 1985', '14', 'Diyarbakır Kalesi ve Hevsel Bahçeleri', 'Diyarbakır • 2015'],
        ['4', 'Hattuşa: Hitit Başkenti', 'Çorum • 1986', '15', 'Efes Antik Kenti', 'İzmir • 2015'],
        ['5', 'Nemrut Dağı', 'Adıyaman • 1987', '16', 'Ani Arkeolojik Alanı', 'Kars • 2016'],
        ['6', '<strong>Hierapolis – Pamukkale ★ (Karma)</strong>', 'Denizli • 1988', '17', 'Afrodisias Antik Kenti', 'Aydın • 2017'],
        ['7', 'Xanthos – Letoon', 'Antalya-Muğla • 1988', '18', 'Göbekli Tepe', 'Şanlıurfa • 2018'],
        ['8', 'Safranbolu Şehri', 'Karabük • 1994', '19', 'Arslantepe Höyüğü', 'Malatya • 2021'],
        ['9', 'Troya Arkeolojik Alanı', 'Çanakkale • 1998', '20', '<strong>Gordion Antik Kenti</strong>', 'Ankara • 2023'],
        ['10', 'Edirne Selimiye Camii ve Külliyesi', 'Edirne • 2011', '21', '<strong>Anadolu\'nun Ahşap Hipostil Camileri (5)</strong>', '5 İl • 2023'],
        ['11', 'Çatalhöyük Neolitik Alanı', 'Konya • 2012', '22', '<strong>Sardis ve Bin Tepe Lidya Tümülüsleri</strong>', '<strong>Manisa • 2025</strong>'],
      ],
      ['4%', '31%', '15%', '4%', '31%', '15%']
    )}
    <div class="note-strip" style="margin-top:3px;">
      <strong>5 Ahşap Hipostil Cami (2023):</strong> Eşrefoğlu (Beyşehir/Konya) • Sivrihisar Ulu (Eskişehir) • Mahmut Bey (Kastamonu) • Ahi Şerefeddin/Arslanhane (Ankara) • Afyon Ulu (Afyonkarahisar).
    </div>

    <div class="sec-title"><span>B</span> Millî Teknoloji Hamlesi, Uzay &amp; Savunma Projeleri</div>
    <div class="grid-3">
      <div class="ob-item"><b>Havacılık &amp; İHA</b><span><strong>KAAN</strong> (5. nesil savaş uçağı), <strong>Kızılelma</strong>, Bayraktar TB2/TB3, Akıncı, ANKA-3, Hürjet, Atak, Gökbey</span></div>
      <div class="ob-item"><b>Uzay &amp; Otomotiv</b><span><strong>TÜRKSAT 6A</strong> (ilk yerli haberleşme uydusu), <strong>İMECE</strong> (gözlem), <strong>TOGG</strong> (T10X/T10F), Alper Gezeravcı &amp; Tuva C. Atasever</span></div>
      <div class="ob-item"><b>Deniz &amp; Kara</b><span><strong>TCG Anadolu</strong> (SİHA gemisi), MİLGEM, Altay Tankı, Kızılelma/TB3 deniz entegrasyonu, Siper, Hisar, Tayfun</span></div>
    </div>

    <div class="sec-title"><span>C</span> Kültür-Sanat Altın İsimleri &amp; Uluslararası Örgütler</div>
    <div class="grid-2">
      <div class="box">
        <div class="box-h">Türk Kültür, Sanat &amp; Bilim Öncüleri</div>
        <ul class="clean-list">
          <li><strong>Mimar Sinan:</strong> Çıraklık <em>Şehzade</em> • Kalfalık <em>Süleymaniye</em> • Ustalık <em>Selimiye</em></li>
          <li><strong>Osman Hamdi Bey:</strong> <em>Kaplumbağa Terbiyecisi</em>, Sanayi-i Nefise &amp; Arkeoloji Müzesi</li>
          <li><strong>Klasikler:</strong> Pîrî Reis (<em>Kitab-ı Bahriye</em>) • Kâtip Çelebi (<em>Cihannüma</em>) • Evliya Çelebi (<em>Seyahatname</em>)</li>
          <li><strong>Nobel Ödülleri:</strong> Orhan Pamuk (2006 Edebiyat) • Prof. Dr. Aziz Sancar (2015 Kimya)</li>
        </ul>
      </div>
      <div class="box">
        <div class="box-h">Uluslararası Örgütler &amp; Merkezleri</div>
        <ul class="clean-list">
          <li><strong>BM 5 Daimî (FIRÇA):</strong> Fransa, İngiltere, Rusya, Çin, ABD (veto yetkili)</li>
          <li><strong>BM Merkezleri:</strong> Genel Kurul/GK (New York) • <strong>UAD (Lahey)</strong> — tek NY dışı ana organ!</li>
          <li><strong>NATO:</strong> Brüksel (Türkiye <strong>1952</strong>\'de Kore Savaşı sonrası üye oldu)</li>
          <li><strong>Diğerleri:</strong> UNESCO &amp; OECD (Paris) • <strong>TDT</strong> (Sekreterya İstanbul) • İİT (Cidde)</li>
        </ul>
      </div>
    </div>
  `,
});

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<title>2027 MEB-EKYS Son Hafta Cep Özeti / Altın Sayfalar</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
    color: #0F1F33;
    background: #FFFFFF;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* A4 Portrait Fixed Page */
  .page {
    width: 210mm;
    height: 297mm;
    padding: 9mm 10.5mm 8.5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #FFFFFF;
    page-break-after: always;
    break-after: page;
    overflow: hidden;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }

  /* Cover Page */
  .cover-page { padding: 0; }
  .cover-banner {
    background: linear-gradient(135deg, #12263F 0%, #1E3A5F 72%, #244773 100%);
    color: #FFFFFF;
    padding: 14mm 12mm 11mm;
    border-bottom: 4px solid #C9A227;
  }
  .cover-kicker {
    display: inline-block;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #F3DE9A;
    border: 1px solid rgba(201,162,39,0.6);
    background: rgba(201,162,39,0.14);
    padding: 3.5px 10px;
    border-radius: 999px;
    margin-bottom: 9px;
  }
  .cover-banner h1 {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 31px;
    line-height: 1.15;
    font-weight: 700;
    letter-spacing: -0.2px;
  }
  .cover-banner h1 span { color: #F3DE9A; }
  .cover-lead {
    margin-top: 8px;
    font-size: 11.4px;
    line-height: 1.48;
    color: #E2E8F0;
    max-width: 96%;
  }
  .cover-meta-row {
    margin-top: 13px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .cm-box {
    background: rgba(255,255,255,0.09);
    border: 1px solid rgba(255,255,255,0.22);
    border-radius: 6px;
    padding: 7px 9px;
    display: flex;
    flex-direction: column;
    gap: 2.5px;
  }
  .cm-box span { font-size: 8px; font-weight: 700; color: #F3DE9A; letter-spacing: 0.5px; }
  .cm-box strong { font-size: 11px; font-weight: 800; color: #FFFFFF; }

  .cover-body {
    flex: 1;
    padding: 9mm 11mm 5mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 10px;
  }
  .cov-block { display: flex; flex-direction: column; gap: 7px; }
  .cover-page .p-foot { margin: 0 11mm 8.5mm; }

  .bar { height: 8px; background: #E2E8F0; border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: linear-gradient(90deg, #1E3A5F, #C9A227); border-radius: 999px; }

  .toc-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6.5px 10px;
  }
  .toc-item {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    padding: 6.5px 9px;
    background: #F8FAFC;
    font-size: 9.8px;
    line-height: 1.32;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .toc-item b {
    background: #1E3A5F;
    color: #F3DE9A;
    font-size: 8.8px;
    font-weight: 800;
    padding: 2.5px 6.5px;
    border-radius: 4px;
    flex-shrink: 0;
  }
  .toc-gold { background: #FBF7EA; border-color: #C9A227; }
  .toc-gold b { background: #C9A227; color: #12263F; }

  .strategy-box {
    border: 1.5px solid #1E3A5F;
    border-radius: 7px;
    overflow: hidden;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .st-head {
    background: #1E3A5F;
    color: #F3DE9A;
    font-size: 9.6px;
    font-weight: 800;
    letter-spacing: 0.4px;
    padding: 5.5px 10px;
  }
  .st-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5.5px 14px;
    padding: 8px 10px;
    background: #FBF7EA;
    font-size: 9.8px;
    line-height: 1.38;
  }

  /* Interior Page Header */
  .p-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #1E3A5F;
    padding-bottom: 6px;
    margin-bottom: 7px;
  }
  .p-head-left { display: flex; align-items: center; gap: 9px; }
  .p-badge {
    background: #1E3A5F;
    color: #F3DE9A;
    font-size: 8.8px;
    font-weight: 800;
    letter-spacing: 0.4px;
    padding: 4.5px 9px;
    border-radius: 5px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .p-head h2 {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 15px;
    color: #1E3A5F;
    line-height: 1.15;
  }
  .p-sub { font-size: 9.2px; color: #475569; margin-top: 2px; }
  .p-num { text-align: right; white-space: nowrap; flex-shrink: 0; }
  .p-num-big { font-size: 15.5px; font-weight: 800; color: #1E3A5F; }
  .p-num-tot { font-size: 10px; font-weight: 600; color: #64748B; }

  /* Body Layout */
  .p-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    gap: 8px;
  }

  .sec-title {
    display: flex;
    align-items: center;
    gap: 6.5px;
    font-size: 10.8px;
    font-weight: 800;
    color: #1E3A5F;
    border-bottom: 1.4px solid #CBD5E1;
    padding-bottom: 3px;
    margin-top: 2px;
    break-after: avoid;
    page-break-after: avoid;
  }
  .sec-title span {
    background: #C9A227;
    color: #12263F;
    font-size: 8.6px;
    font-weight: 800;
    padding: 1.5px 6px;
    border-radius: 3px;
  }

  /* Grids & Boxes */
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  .grid-5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }

  .box {
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    overflow: hidden;
    background: #FFFFFF;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .box-h {
    background: #EEF3F9;
    color: #1E3A5F;
    font-size: 9.6px;
    font-weight: 800;
    padding: 5px 8.5px;
    border-bottom: 1px solid #CBD5E1;
  }

  /* Editorial Tables */
  .tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.4px;
    line-height: 1.36;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .tbl th {
    background: #1E3A5F;
    color: #FFFFFF;
    text-align: left;
    font-weight: 700;
    padding: 5px 6.5px;
    font-size: 9px;
    border: 1px solid #1E3A5F;
  }
  .box .tbl th {
    background: #F1F5F9;
    color: #1E3A5F;
    border: 1px solid #CBD5E1;
    border-top: none;
  }
  .tbl td {
    padding: 4.8px 6.5px;
    border: 1px solid #DCE3EC;
    vertical-align: top;
    color: #1E293B;
  }
  .tbl tbody tr:nth-child(even) td { background: #F8FAFC; }
  .tbl strong { color: #0F1F33; }

  /* Chips, Tiles, Strips */
  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 4.5px;
    padding: 6.5px 8px 5px;
  }
  .pill-row span {
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-radius: 4px;
    padding: 2.5px 6.5px;
    font-size: 8.8px;
    font-weight: 700;
    color: #1E3A5F;
  }
  .mini-line {
    padding: 5.5px 8.5px 6.5px;
    font-size: 9.2px;
    line-height: 1.42;
    color: #1E293B;
    border-top: 1px dashed #CBD5E1;
  }
  .box > .mini-line:first-child { border-top: none; }

  .note-strip {
    background: #FBF7EA;
    border: 1px solid #C9A227;
    border-left: 4px solid #C9A227;
    border-radius: 5px;
    padding: 6px 9px;
    font-size: 9.2px;
    line-height: 1.4;
    color: #1E293B;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .roof-bar {
    background: #1E3A5F;
    color: #FFFFFF;
    border: 1.5px solid #C9A227;
    border-radius: 6px;
    padding: 6.5px 11px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .roof-tag {
    background: #C9A227;
    color: #12263F;
    font-size: 8.8px;
    font-weight: 800;
    padding: 2.5px 8px;
    border-radius: 4px;
  }
  .roof-vals { font-size: 11.2px; font-weight: 800; color: #F3DE9A; letter-spacing: 0.4px; }

  .clean-list {
    list-style: none;
    padding: 6.5px 9px;
    display: flex;
    flex-direction: column;
    gap: 4.5px;
    font-size: 9.1px;
    line-height: 1.36;
  }
  .clean-list li {
    padding-left: 10px;
    position: relative;
  }
  .clean-list li::before {
    content: '▪';
    position: absolute;
    left: 0;
    color: #C9A227;
    font-weight: 800;
  }
  .sub-note {
    margin: 0 8px 7px;
    padding: 5.5px 7.5px;
    background: #FBF7EA;
    border-left: 3px solid #C9A227;
    font-size: 8.7px;
    line-height: 1.36;
    color: #334155;
  }

  .mini-tile {
    border: 1px solid #CBD5E1;
    border-top: 3px solid #1E3A5F;
    border-radius: 5px;
    padding: 6px 7px;
    background: #F8FAFC;
    display: flex;
    flex-direction: column;
    gap: 2px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .mini-tile b { font-size: 9.4px; color: #1E3A5F; }
  .mini-tile span { font-size: 8.4px; color: #475569; line-height: 1.28; }

  .ob-item {
    border: 1px solid #CBD5E1;
    border-left: 3.5px solid #1E3A5F;
    border-radius: 5px;
    padding: 6px 8px;
    background: #F8FAFC;
    display: flex;
    flex-direction: column;
    gap: 2px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .ob-item b { font-size: 9.4px; color: #1E3A5F; }
  .ob-item span { font-size: 8.7px; color: #334155; line-height: 1.32; }

  .gold-card {
    border: 1px solid #C9A227;
    border-top: 3px solid #1E3A5F;
    border-radius: 6px;
    padding: 6.5px 8px;
    background: #FBF7EA;
    display: flex;
    flex-direction: column;
    gap: 3px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .gold-card b { font-size: 9.3px; color: #1E3A5F; }
  .gold-card span { font-size: 8.5px; color: #334155; line-height: 1.34; }

  .ladder-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
  }
  .lad {
    border: 1px solid #CBD5E1;
    border-top: 3px solid #C9A227;
    border-radius: 5px;
    padding: 6px 6.5px;
    background: #FFFFFF;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 2.5px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .lad b { font-size: 10px; color: #1E3A5F; font-weight: 800; }
  .lad span { font-size: 8.2px; color: #475569; line-height: 1.26; }

  /* Footer */
  .p-foot {
    border-top: 1.5px solid #1E3A5F;
    padding-top: 5px;
    margin-top: 6px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    font-size: 8.8px;
    color: #334155;
  }
  .p-tip strong { color: #1E3A5F; }
  .p-brand { font-weight: 700; color: #8A6B0E; white-space: nowrap; flex-shrink: 0; }
</style>
</head>
<body>
${PAGE_1}
${PAGE_2}
${PAGE_3}
${PAGE_4}
${PAGE_5}
${PAGE_6}
${PAGE_7}
${PAGE_8}
${PAGE_9}
${PAGE_10}
${PAGE_11}
${PAGE_12}
</body>
</html>`;

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = chromeCandidates.find((p) => fs.existsSync(p));
if (!browser) {
  console.error('Chrome veya Edge bulunamadi.');
  process.exit(1);
}

fs.mkdirSync(path.dirname(PUBLIC_PDF), { recursive: true });
fs.mkdirSync(path.dirname(RAPOR_PDF), { recursive: true });

try {
  fs.writeFileSync(TMP_HTML, html, 'utf8');
  const fileUrl = 'file:///' + TMP_HTML.replace(/\\/g, '/');
  execFileSync(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${PUBLIC_PDF}`,
      fileUrl,
    ],
    { stdio: 'inherit' }
  );
  fs.copyFileSync(PUBLIC_PDF, RAPOR_PDF);

  const bytes = fs.readFileSync(PUBLIC_PDF);
  const pdfDoc = await PDFDocument.load(bytes);
  const pageCount = pdfDoc.getPageCount();
  const kb = (bytes.length / 1024).toFixed(1);

  console.log(`PDF olusturuldu: ${PUBLIC_PDF} (${kb} KB, ${pageCount} sayfa)`);
  console.log(`PDF kopyalandi : ${RAPOR_PDF} (${kb} KB, ${pageCount} sayfa)`);

  if (pageCount < 10 || pageCount > 12) {
    console.warn(`UYARI: Sayfa sayisi hedef aralik (10-12) disinda: ${pageCount}`);
    process.exitCode = 1;
  }
} finally {
  if (fs.existsSync(TMP_HTML)) {
    fs.unlinkSync(TMP_HTML);
  }
}
