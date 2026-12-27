import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'raporlar');
const HTML_PATH = path.join(OUT_DIR, 'ekys_karma_23_kavram_haritasi.html');
const PDF_PATH = path.join(OUT_DIR, 'EKYS_Karma_23_Kavram_Haritasi_Kitapcigi.pdf');

const TONES = {
  navy: { bg: '#EEF3F9', border: '#1E3A5F', head: '#1E3A5F', text: '#1E3A5F' },
  gold: { bg: '#FDF8E8', border: '#C9A227', head: '#B38B16', text: '#7D610C' },
  emerald: { bg: '#ECFDF5', border: '#059669', head: '#047857', text: '#065F46' },
  indigo: { bg: '#EEF2FF', border: '#4F46E5', head: '#4338CA', text: '#3730A3' },
  rose: { bg: '#FFF1F2', border: '#E11D48', head: '#BE123C', text: '#9F1239' },
  teal: { bg: '#F0FDFA', border: '#0D9488', head: '#0F766E', text: '#115E59' },
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function richText(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong class="hl">$1</strong>');
}

function pageFrame({ code, num, total, subject, section, title, subtitle, mnemonic, scenario, trap, bodyHtml }) {
  return `
  <section class="page">
    <div class="top-bar">
      <div class="top-left">
        <span class="code-pill">${esc(code)}</span>
        <span class="sec-pill">${esc(section)}</span>
        <div class="titles">
          <h1>${esc(title)}</h1>
          <p>${esc(subtitle)}</p>
        </div>
      </div>
      <div class="top-right">
        <div class="page-num">${num} / ${total}</div>
        <div class="brand-mini">2027 MEB-EKYS • ${esc(subject)}</div>
      </div>
    </div>
    <div class="memory-box">
      <div class="mem-row mem-code"><span class="m-icon">◆ HAFIZA ŞİFRESİ</span><span class="m-text">${richText(mnemonic)}</span></div>
      <div class="mem-row mem-scene"><span class="s-icon">▸ AKILDA KALICI SENARYO</span><span class="s-text">${richText(scenario)}</span></div>
    </div>
    <div class="canvas">${bodyHtml}</div>
    <div class="trap-bar">
      <span class="trap-badge">▲ ÖSYM SINAV TUZAĞI</span>
      <span class="trap-text">${richText(trap)}</span>
    </div>
  </section>`;
}

function branchCard({ title, tone = 'navy', num, items = [], note = '' }) {
  const t = TONES[tone] || TONES.navy;
  return `
  <div class="card" style="border-color:${t.border}; background:#FFFFFF;">
    <div class="card-head" style="background:${t.head}; color:#FFFFFF;">
      ${num ? `<span class="c-num">${esc(num)}</span>` : ''}
      <span>${esc(title)}</span>
    </div>
    <div class="card-body">
      <ul class="tree" style="border-left-color:${t.border}44;">
        ${items
          .map(
            (it) => `
          <li>
            <span class="dot" style="background:${t.border};"></span>
            <div class="li-wrap">
              <div class="li-top">
                <strong>${esc(it.k)}</strong>
                ${it.b ? `<span class="badge" style="background:${t.bg}; color:${t.text}; border:1px solid ${t.border}55;">${esc(it.b)}</span>` : ''}
              </div>
              ${it.v ? `<div class="li-desc">${richText(it.v)}</div>` : ''}
            </div>
          </li>`
          )
          .join('')}
      </ul>
      ${note ? `<div class="card-note" style="background:${t.bg}; color:${t.text}; border-left:3px solid ${t.border};">${richText(note)}</div>` : ''}
    </div>
  </div>`;
}

function svgHubConnectors(count, colors) {
  const paths = [];
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count) * 1000;
    const c = colors[i % colors.length];
    paths.push(
      `<path d="M 500 2 C 500 18, ${x} 14, ${x} 30" fill="none" stroke="${c}" stroke-width="2.5" />`,
      `<circle cx="${x}" cy="29" r="3.8" fill="${c}" />`
    );
  }
  return `<svg class="conn-svg" viewBox="0 0 1000 32" preserveAspectRatio="none"><circle cx="500" cy="4" r="4.2" fill="#C9A227"/>${paths.join('')}</svg>`;
}

function rootHub(title, sub) {
  return `<div class="hub-wrap"><div class="hub"><div class="hub-title">${esc(title)}</div><div class="hub-sub">${esc(sub)}</div></div></div>`;
}

const RAW_MAPS = [
  // ================= EĞİTİM BİLİMLERİ (E-01 .. E-08) =================
  {
    code: 'E-01', subject: 'EĞİTİM BİLİMLERİ', section: 'Yönetim Kuramları',
    title: 'Yönetim Kuramları: Klasik → Neo-Klasik → Modern → Postmodern',
    subtitle: 'Tarihsel evrim, öncü kuramcılar ve okul yönetimine yansımaları',
    mnemonic: '**K-N-M-P** = **K**lasik (Makine) → **N**eo-Klasik (İnsan) → **M**odern (Sistem/Durum) → **P**ostmodern (Kaos/Kültür)',
    scenario: 'Bir okul önce saat gibi işleyen fabrika (**Klasik**), sonra insan ilişkileri yuvası (**Neo-Klasik**), ardından çevreyle etkileşen canlı sistem (**Modern**), bugün ise belirsizliğe uyum sağlayan öğrenen topluluk (**Postmodern**) olarak görülür.',
    trap: '**Hawthorne araştırmaları** (Mayo) **Neo-Klasik** dönemin dönüm noktasıdır; **Bilimsel Yönetim** (Taylor) ve **Bürokrasi** (Weber) ise **Klasik** dönemdedir!',
    bodyHtml: `
      <div class="grid g4">
        ${branchCard({ num: '1', tone: 'navy', title: 'Klasik (1900–1930)', items: [
          { k: 'F. Taylor', b: 'BİLİMSEL', v: 'Zaman-hareket etüdü, verimlilik ve standartlaştırma.' },
          { k: 'H. Fayol', b: 'SÜREÇ', v: 'Planlama, örgütleme, emir-komuta, eşgüdüm, kontrol (14 ilke).' },
          { k: 'M. Weber', b: 'BÜROKRASİ', v: 'Yazılı kural, hiyerarşi, liyakat ve Gayrişahsilik.' },
        ], note: 'İnsanı "rasyonel/ekonomik makine" olarak görür.' })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Neo-Klasik (1930–1950)', items: [
          { k: 'Elton Mayo', b: 'HAWTHORNE', v: 'Fiziksel şartlardan çok sosyal ilgi ve grup normları etkilidir.' },
          { k: 'McGregor', b: 'X ve Y', v: 'X: Çalışmayı sevmeyen • Y: Sorumluluk alan ve üretken insan.' },
          { k: 'İnformal Örgüt', v: 'Arkadaşlık, moral ve iletişim verimliliği artırır.' },
        ], note: 'Odak: "Sosyal insan" ve insan ilişkileri.' })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Modern (1950–1980)', items: [
          { k: 'Sistem Yaklaşımı', b: 'AÇIK SİSTEM', v: 'Girdi → Süreç → Çıktı → Dönüt • Çevreyle sürekli etkileşim.' },
          { k: 'Durumsallık', b: 'TEK DOĞRU YOK', v: 'En iyi yönetim biçimi duruma, çevreye ve göreve göre değişir.' },
          { k: 'Entropi / Sinerji', v: 'Negatif entropi sistemi yaşatır; sinerji 2+2=5 etkisi.' },
        ] })}
        ${branchCard({ num: '4', tone: 'indigo', title: 'Modern Sonrası (1980+)', items: [
          { k: 'Toplam Kalite (TKY)', v: 'Sürekli iyileştirme (Kaizen), paydaş odaklılık ve katılım.' },
          { k: 'Kaos & Karmaşıklık', v: 'Kelebek etkisi ve öngörülemez çevreye hızlı adaptasyon.' },
          { k: 'Öğrenen Örgüt', b: 'SENGE', v: '5 disiplin: Sistem düşüncesi, zihni modeller, ortak vizyon.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-02', subject: 'EĞİTİM BİLİMLERİ', section: 'Liderlik & Güç',
    title: 'Liderlik Stilleri & French-Raven 5 Güç Kaynağı',
    subtitle: 'Okul yöneticiliğinde çağdaş liderlik yaklaşımları ve örgütsel güç kaynakları',
    mnemonic: '**D-Ö-E-S** (Dönüşümcü • Öğretimsel • Etik • Sosyal Adalet)  |  **5 Güç: Y-Ö-Z-U-K** (Yasal, Ödül, Zorlayıcı, Uzmanlık, Karizmatik)',
    scenario: 'Makamından dolayı imza atan müdür **Yasal**, takdir veren **Ödül**, ceza kesen **Zorlayıcı**, bilgisinden dolayı dinlenen **Uzmanlık**, kişiliğiyle ilham veren ise **Karizmatik** güç kullanır!',
    trap: 'En kalıcı ve yüksek bağlılık üreten güçler **Uzmanlık** ve **Karizmatik** (kişisel güçler)dir; **Zorlayıcı** güç sadece geçici ve yüzeysel uyum sağlar.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Çağdaş Liderlik Yaklaşımları', items: [
          { k: 'Dönüşümcü (Bass)', b: 'İLHAM', v: '4I: İdeal etki, ilham verici motivasyon, entelektüel uyarım, bireysel ilgi.' },
          { k: 'Etkileşimci', b: 'TAKAS', v: 'Ödül-ceza ve mevcut düzenin korunması odaklı (koşullu ödül).' },
          { k: 'Öğretimsel (Hallinger)', b: 'OKUL', v: 'Misyon belirleme, öğretim programını yönetme, olumlu iklim.' },
          { k: 'Dağıtılmış & Etik', v: 'Yetkinin öğretmenlere paylaşılması; adalet, dürüstlük ve saygı.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'French & Raven 5 Güç Kaynağı', items: [
          { k: 'Yasal Güç', b: 'MAKAM', v: 'Mevzuat ve pozisyondan kaynaklanan resmî yetki.' },
          { k: 'Ödül Gücü', b: 'MAKAM', v: 'Terfi, teşekkür, olumlu görevlendirme verme imkânı.' },
          { k: 'Zorlayıcı Güç', b: 'MAKAM', v: 'Korku, yaptırım ve disiplin cezası uygulama gücü.' },
          { k: 'Uzmanlık & Karizmatik', b: 'KİŞİSEL', v: 'Mesleki bilgi/beceri (Uzmanlık) ve kişisel çekim/saygı (Karizma).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-03', subject: 'EĞİTİM BİLİMLERİ', section: 'Örgüt Davranışı',
    title: 'Örgüt Kültürü, İklimi, Adalet & Bağlılık',
    subtitle: 'Schein\'ın 3 kültür katmanı, iklim tipleri, 3 adalet ve 3 bağlılık türü',
    mnemonic: '**Kültür = KÖK (Kalıcı)** • **İklim = HAVA (Anlık)**  |  **Bağlılık = D-D-N** (Duygusal • Devam • Normatif)',
    scenario: 'Bir okulda "**İstediğim** için kalıyorum" (**Duygusal**), "**Çıkarsam kaybederim**" (**Devam**), "**Vefa borcum var**" (**Normatif**) demek 3 bağlılığı anında ayırır!',
    trap: 'Sınavda en sık çıkan fark: **Örgüt Kültürü** köklü ve zor değişen değer/varsayımlardır; **Örgüt İklimi** ise daha yüzeysel ve hızlı değişebilen atmosferdir.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Schein 3 Kültür Katmanı', items: [
          { k: '1. Artefaktlar', b: 'GÖRÜNÜR', v: 'Logo, törenler, bina düzeni, giyim, sloganlar.' },
          { k: '2. Değerler', v: 'Paylaşılan inançlar, okul ilkeleri ve hedefler.' },
          { k: '3. Temel Varsayımlar', b: 'EN DERİN', v: 'Bilinçdışı, sorgulanmayan köklü kabuller.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: '3 Örgütsel Adalet Türü', items: [
          { k: 'Dağıtım Adaleti', b: 'SONUÇ', v: 'Ödül, ek ders ve nöbet dağılımının adil algılanması.' },
          { k: 'Süreç (İşlem) Adaleti', b: 'YÖNTEM', v: 'Kararların şeffaf, tarafsız ve katılımlı alınması.' },
          { k: 'Etkileşim Adaleti', b: 'SAYGI', v: 'Yöneticinin nazik, dürüst ve bilgilendirici iletişimi.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: '3 Örgütsel Bağlılık (Meyer-Allen)', items: [
          { k: 'Duygusal Bağlılık', b: 'İSTEK', v: 'Okulu sevdiği ve benimsediği için kalır (en değerlisi).' },
          { k: 'Devam Bağlılığı', b: 'ZORUNLULUK', v: 'Ayrılmanın maliyeti yüksek olduğu için kalır.' },
          { k: 'Normatif Bağlılık', b: 'VEFA', v: 'Ahlaki yükümlülük ve borçluluk hissettiği için kalır.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-04', subject: 'EĞİTİM BİLİMLERİ', section: 'Denetim Yaklaşımları',
    title: 'Eğitim Denetimi Yaklaşımları (Klinik → Sanatsal)',
    subtitle: 'Teftişten rehberlik ve mesleki gelişim odaklı çağdaş denetim modellerine',
    mnemonic: '**Klinik = Gözlem + Dönüt** • **Gelişimsel = Öğretmene Göre** • **Farklılaştırılmış = Seçenekli** • **Sanatsal = Eleştirmen Gözü**',
    scenario: 'Müdürü derse misafir edip öncesinde görüşen, not alıp sonrasında objektif dönüt veren öğretmen **Klinik Denetim** yaşar; okulun ruhunu bir sanat eleştirmeni gibi sezen müfettiş ise **Sanatsal Denetim** yapar!',
    trap: '**Klinik denetim** "sorunlu/hasta öğretmeni tedavi" DEĞİLDİR; yüz yüze, bilimsel gözleme dayalı **yapıcı mesleki geliştirme** sürecidir.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Klinik Denetim (5 Aşama)', items: [
          { k: '1–2. Görüşme & Plan', v: 'Ön görüşme ve ders gözlem ölçütlerini belirleme.' },
          { k: '3. Sınıf Gözlemi', v: 'Objektif veri ve etkileşim kaydı alma.' },
          { k: '4–5. Analiz & Dönüt', v: 'Verileri düzenleme ve yapıcı son görüşme.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Gelişimsel (Glickman)', items: [
          { k: 'Yönlendirici', v: 'Düşük gelişim düzeyindeki öğretmene net yapı.' },
          { k: 'İş Birlikli', v: 'Orta düzey öğretmene ortak çözüm üretme.' },
          { k: 'Yönlendirici Olmayan', v: 'Yüksek düzey/uzman öğretmene tam özerklik.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Diğer Çağdaş Modeller', items: [
          { k: 'Farklılaştırılmış (Glatthorn)', v: 'Öğretmenin deneyimine göre yoğun/iş birlikli/öz yönelimli.' },
          { k: 'Sanatsal (Eisner)', v: 'Sınıfı canlı bir bütün ve estetik deneyim olarak değerlendirme.' },
          { k: 'Öğretimsel Denetim', v: 'Doğrudan öğrenme-öğretme kalitesini yükseltmeye odak.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-05', subject: 'EĞİTİM BİLİMLERİ', section: 'İK, Motivasyon & Çatışma',
    title: 'Motivasyon Kuramları & 5 Çatışma Yönetimi Stratejisi',
    subtitle: 'Maslow, Herzberg, Vroom, Adams, McClelland ve Thomas-Kilmann / Rahim matrisi',
    mnemonic: '**Herzberg = Hijyen (Dış) vs. Motive Edici (İç)**  |  **5 Çatışma: İ-U-R-K-K** (İş Birliği • Uzlaşma • Rekabet • Kaçınma • Kabullenme)',
    scenario: 'Yüksek maaş (**Hijyen**) mutsuzluğu önler ama öğretmeni coşturmaz; asıl coşkuyu takdir, başarı ve gelişim (**Motive Edici**) verir! İki öğretmen tartışırken **kazan-kazan** üreten **İş Birliği**dir.',
    trap: '**Herzberg**\'de ücret, çalışma şartları ve güvence **hijyen (koruyucu)** faktördür; **motivasyon faktörü DEĞİLDİR!**',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Temel Motivasyon Kuramları', items: [
          { k: 'Maslow (İhtiyaçlar)', v: 'Fizyolojik → Güvenlik → Ait Olma → Saygınlık → Kendini Gerçekleştirme.' },
          { k: 'Herzberg (Çift Faktör)', b: 'HİJYEN/MOTİVE', v: 'Hijyen: ücret, ortam, güvenlik • Motive: başarı, takdir, sorumluluk.' },
          { k: 'Vroom (Beklenti)', v: 'Motivasyon = Beklenti × Araçsallık × Valans.' },
          { k: 'Adams (Eşitlik)', v: 'Kişinin kendi girdi/çıktı oranını başkalarıyla kıyaslaması.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: '5 Çatışma Yönetimi Stratejisi', items: [
          { k: 'İş Birliği (Bütünleştirme)', b: 'KAZAN–KAZAN', v: 'Her iki tarafın da ihtiyacını tam karşılayan en yapıcı yol.' },
          { k: 'Uzlaşma', b: 'ORTA YOL', v: 'Karşılıklı taviz vererek kısmi anlaşma.' },
          { k: 'Rekabet (Hükmetme)', b: 'KAZAN–KAYBET', v: 'Acil/hayati krizde hızlı ve tek yönlü karar.' },
          { k: 'Kaçınma & Uyum (Kabullenme)', v: 'Önemsiz konuda bekleme (kaçınma) veya ilişkiyi koruma (uyum).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-06', subject: 'EĞİTİM BİLİMLERİ', section: 'Yeterlilik & İletişim',
    title: 'Katz Yönetici Yeterlilikleri & Örgütsel İletişim Ağları',
    subtitle: 'Teknik • İnsani • Kavramsal beceri piramidi ve merkezi/merkezi olmayan ağlar',
    mnemonic: '**Katz Piramidi: Teknik (Alt) • İnsani (Her Düzey Eşit!) • Kavramsal (Üst)**  |  **İletişim: Tekerlek (Hızlı) vs. Tam Kanal (Katılımcı)**',
    scenario: 'Bakan (Üst) büyük resmi görür (**Kavramsal**), usta/şef (Alt) işi bizzat yapar (**Teknik**), ama **İnsani** beceri okul müdüründen Bakana **her kademede eşit derecede** şarttır!',
    trap: 'Sınav tuzağı: **İnsani (sosyal) yeterlilik** yönetim basamakları yükseldikçe azalmaz veya artmaz — **tüm düzeylerde aynı yüksek öneme sahiptir!**',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Katz 3 Yönetici Yeterliliği', items: [
          { k: 'Teknik Yeterlilik', b: 'ALT DÜZEY', v: 'Uzmanlık, mevzuat, yazılım ve uygulama bilgisi.' },
          { k: 'İnsani Yeterlilik', b: 'HER DÜZEY', v: 'Empati, iletişim, motivasyon ve ekip çalışması.' },
          { k: 'Kavramsal Yeterlilik', b: 'ÜST DÜZEY', v: 'Örgütü bir bütün olarak görme ve stratejik vizyon.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'İletişim Ağları & Engeller', items: [
          { k: 'Tekerlek / Zincir / Y', b: 'MERKEZİ', v: 'Hızlı ve düzenli ama yaratıcılık ile doyum düşüktür.' },
          { k: 'Daire & Tam Kanal', b: 'SERBEST', v: 'Katılım, yaratıcılık ve doyum yüksek; karmaşık soruna ideal.' },
          { k: 'Başlıca Engeller', v: 'Algıda seçicilik, filtreleme, aşırı bilgi yükü, semantik engeller.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-07', subject: 'EĞİTİM BİLİMLERİ', section: 'Program & Ölçme',
    title: 'Program Türleri (Posner), Yöntemler & Ölçme Kavramları',
    subtitle: 'Resmî–Uygulamadaki–Örtük–İhmal–Ekstra programlar ile Geçerlik/Güvenirlik',
    mnemonic: '**Posner 5 Program: R-U-Ö-İ-E** (Resmî • Uygulamadaki • Örtük • İhmal Edilen • Ekstra)  |  **Geçerlik = Amaç • Güvenirlik = Tutarlılık**',
    scenario: 'Öğretmenin koridorda selamlaşmasıyla öğrettiği nezaket **Örtük Program**, sınavda çıkmayacağı için atladığı konu **İhmal Edilen Program**, kulüp çalışmaları ise **Ekstra Program**dır!',
    trap: '**Güvenirlik geçerliğin ön koşuludur ama yeterli değildir:** Bir sınav tutarlı (güvenilir) olup yine de yanlış şeyi ölçüyor (geçersiz) olabilir!',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Posner 5 Program Türü', items: [
          { k: 'Resmî Program', v: 'MEB tarafından yazılı olarak hazırlanan hedefler.' },
          { k: 'Uygulamadaki Program', v: 'Öğretmenin sınıfta gerçekte işlediği program.' },
          { k: 'Örtük Program', b: 'YAZISIZ', v: 'Okul iklimi, rol model olma ve yazılı olmayan normlar.' },
          { k: 'İhmal Edilen & Ekstra', v: 'Kasten atlanan (İhmal) • Kulüp/spor/tiyatro (Ekstra).' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Ölçmede Temel Kavramlar', items: [
          { k: 'Geçerlik', b: 'AMACA UYGUN', v: 'Ölçmek istenen özelliği başka özelliklere karıştırmadan ölçme.' },
          { k: 'Güvenirlik', b: 'TESADÜFİ HATA', v: 'Tekrarlarda benzer sonuç verme, kararlılık ve iç tutarlılık.' },
          { k: 'Kullanışlılık', v: 'Ekonomik, uygulanabilir ve kolay puanlanabilir olma.' },
          { k: 'Mutlak vs. Bağıl', v: 'Sabit ölçüt (Mutlak) • Sınıf ortalaması/norm (Bağıl).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'E-08', subject: 'EĞİTİM BİLİMLERİ', section: 'Okul Güvenliği & Kriz',
    title: 'Okul Güvenliği, 5×5 İSG Risk Matrisi & Kriz Aşamaları',
    subtitle: 'Proaktif risk yönetimi, kriz öncesi–anı–sonrası döngüsü ve zorbalıkla mücadele',
    mnemonic: '**Risk = Olasılık × Şiddet (5×5 = 25)**  |  **Kriz: Öncesi (Hazırlık) → Anı (Müdahale) → Sonrası (İyileştirme)**',
    scenario: 'Deprem olmadan tatbikat yapan okul **Kriz Öncesi**, sarsıntıda tahliye eden **Kriz Anı**, olay sonrası psikososyal destek veren ise **Kriz Sonrası** aşamadadır!',
    trap: 'Akran zorbalığını sıradan şakadan ayıran **3 şart**: **Kasıtlı zarar + Süreklilik (tekrar) + Güç dengesizliği**!',
    bodyHtml: `
      <div class="flow-3" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. KRİZ ÖNCESİ (ÖNLEME)</strong><span>Risk analizi, tatbikat, erken uyarı ve plan</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FFF1F2; border-color:#BE123C;"><strong>2. KRİZ ANI (MÜDAHALE)</strong><span>İlk müdahale, tahliye, iletişim ve güvenlik</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>3. KRİZ SONRASI (İYİLEŞTİRME)</strong><span>Psikososyal destek, değerlendirme ve öğrenme</span></div>
      </div>
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'gold', title: '5×5 İSG Risk Matrisi', items: [
          { k: 'Formül', b: 'R = O × Ş', v: 'Olasılık (1–5) × Şiddet (1–5) = 1–25 arası skor.' },
          { k: 'Kabul Edilemez', b: '15–25', v: 'İş derhâl durdurulur, acil önlem alınır.' },
          { k: 'Orta / Düşük', v: 'Dikkate değer (8–12) • Kabul edilebilir (1–6).' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Güvenli Okul & Zorbalık', items: [
          { k: '3 Zorbalık Ölçütü', v: 'Kasıt • Tekrar (süreklilik) • Güç dengesizliği.' },
          { k: 'Önleyici Adımlar', v: 'Siber güvenlik eğitimi, nöbet planı, okul-veli-rehberlik iş birliği.' },
        ] })}
      </div>
    `,
  },

  // ================= İNKILAP TARİHİ (İ-01 .. İ-07) =================
  {
    code: 'İ-01', subject: 'İNKILAP TARİHİ', section: '1911–1918',
    title: 'Trablusgarp, Balkanlar, I. Dünya Savaşı & Mondros',
    subtitle: 'Mustafa Kemal\'in ilk savaşı, cephe türleri (Taarruz / Savunma / Yardım) ve işgaller',
    mnemonic: '**Taarruz Cepheleri: K-K** (**K**afkas • **K**anal)  |  **Yardım: G-M-R** (**G**aliçya • **M**akedonya • **R**omanya)  |  **Mondros m.7 & m.24**',
    scenario: 'Taarruza geçtiklerimiz **K** harfli (**Kafkas, Kanal**); müttefiklere yardıma gittiklerimiz Avrupa\'daki 3 ülke (**Galiçya, Makedonya, Romanya**); gerisi **Savunma**dır!',
    trap: '**Mondros m.7** tüm yurdun işgaline, **m.24** ise **Vilayat-ı Sitte**\'de (6 doğu ili) Ermeni devleti kurulmasına zemin hazırlamıştır!',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Trablusgarp & Balkan Savaşları', items: [
          { k: 'Trablusgarp (1911)', b: 'UŞİ', v: 'M. Kemal\'in ilk askeri başarısı (Derne-Tobruk); Kuzey Afrika\'daki son toprak.' },
          { k: 'I. Balkan (1912)', b: 'LONDRA', v: 'Midye-Enez sınırı; Arnavutluk bağımsız oldu.' },
          { k: 'II. Balkan (1913)', b: 'BÜKREŞ', v: 'Edirne ve Kırklareli geri alındı (Enver Paşa).' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'I. Dünya Savaşı Cepheleri', items: [
          { k: 'Taarruz (2)', b: 'K-K', v: 'Kafkas (Sarıkamış/Brest-Litovsk) • Kanal (Süveyş).' },
          { k: 'Savunma (4)', v: 'Çanakkale (tek zafer!) • Irak (Kut\'ül Amare) • Hicaz-Yemen • Suriye-Filistin.' },
          { k: 'Yardım (3)', b: 'G-M-R', v: 'Galiçya, Makedonya, Romanya.' },
        ] })}
        ${branchCard({ num: '3', tone: 'rose', title: 'Mondros & İlk Tepki (1918)', items: [
          { k: 'Mondros m.7', b: 'EN AĞIR', v: 'Güvenlik bahanesiyle herhangi bir stratejik noktanın işgali.' },
          { k: 'Mondros m.24', v: 'Vilayat-ı Sitte\'de karışıklıkta işgal hakkı.' },
          { k: 'Wilson İlkeleri', v: 'Yenenler yenilenlerden toprak/tazminat almayacak; azınlıklara çoğunluk.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'İ-02', subject: 'İNKILAP TARİHİ', section: 'Hazırlık Dönemi (1919)',
    title: 'Cemiyetler, Genelgeler & Kongreler Zinciri',
    subtitle: 'Millî Mücadele\'nin teşkilatlanması: Havza → Amasya → Erzurum → Sivas → Misak-ı Millî',
    mnemonic: '**H-A-E-S-A-M** (**H**avza → **A**masya Gen. → **E**rzurum → **S**ivas → **A**masya Gör. → **M**isak-ı Millî)',
    scenario: '**Erzurum**\'da toplanış bölgesel ama kararlar ulusal (*Manda ilk kez red*); **Sivas**\'ta hem toplanış hem karar ulusal (*Tüm cemiyetler birleşti, manda kesin red*)!',
    trap: 'Mustafa Kemal **Balıkesir ve Alaşehir** kongrelerine **katılmamıştır**! **Amasya Görüşmeleri** ile İstanbul Hükûmeti **Temsil Heyeti\'ni resmen tanımıştır**.',
    bodyHtml: `
      <div class="flow-4" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9;"><strong>HAVZA (Mayıs 1919)</strong><span>İlk protesto ve miting çağrısı</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8;"><strong>AMASYA GEN.</strong><span>Amaç, gerekçe ve yöntem belirlendi</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5;"><strong>ERZURUM (Tem. 1919)</strong><span>İlk kez millî sınırlar ve Temsil Heyeti</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#EEF2FF;"><strong>SİVAS (Eyl. 1919)</strong><span>Tek çatı: A-R-M-H-C + İrade-i Milliye</span></div>
      </div>
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'emerald', title: 'Yararlı (Millî) Cemiyetler', items: [
          { k: 'Trakya-Paşaeli • İzmir', v: 'Bölgesel savunma ve işgale direniş.' },
          { k: 'Kilikyalılar', b: 'YARARLI!', v: 'Adı yabancı gibi ama Çukurova\'yı savunan millî cemiyettir!' },
          { k: 'Doğu Anadolu • Millî Kongre', v: 'Millî Kongre basın-yayınla tüm yurdu savunan tek cemiyet.' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Zararlı Cemiyetler', items: [
          { k: 'Azınlık Cemiyetleri', v: 'Mavri Mira, Etnik-i Eterya, Pontus Rum, Hınçak-Taşnak, Alyans.' },
          { k: 'Millî Varlığa Düşman', v: 'Wilson Prensipleri, İngiliz Muhipleri, Sulh ve Selamet-i Osmaniye, Kürt Teali.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'İ-03', subject: 'İNKILAP TARİHİ', section: '1920–1922',
    title: 'I. TBMM, Sevr & 3 Cephe (Doğu • Güney • Batı)',
    subtitle: 'Kurtuluş Savaşı muharebeleri, komutanlar ve kazanılan antlaşmalar',
    mnemonic: '**Batı Sırası: 1-2-K-S-B** (**I. İnönü** → **II. İnönü** → **Kütahya-Eskişehir** → **Sakarya** → **Büyük Taarruz**)  |  **I. İnönü Sonuç: T-A-L-İ-M**',
    scenario: '**I. İnönü**\'den sonra **TALİM** geldi: **T**eşkilat-ı Esasiye, **A**fgan Dostluk, **L**ondra Konferansı, **İ**stiklal Marşı, **M**oskova Antlaşması!',
    trap: '**Doğu Cephesi** → **Gümrü** (Ermenistan, TBMM\'nin ilk uluslararası zaferi); **Güney** → **Ankara Antlaşması (1921)** (Fransa, ilk İtilaf devleti tanıması); **Sakarya** → **Kars Antlaşması** (Doğu sınırı kesinleşti)!',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Doğu & Güney Cepheleri', items: [
          { k: 'Doğu (Kazım Karabekir)', b: 'GÜMRÜ', v: '3 Aralık 1920 — TBMM\'yi tanıyan ilk devlet Ermenistan.' },
          { k: 'Güney (Kuvayı Milliye)', b: 'ANKARA 1921', v: 'Maraş, Urfa, Antep direnişi • Fransa ile antlaşma (Hatay hariç).' },
          { k: 'Sevr (10 Ağustos 1920)', v: 'Osmanlı Mebusan Meclisi onaylamadığı için hukuken ölü doğmuştur.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Batı Cephesi (5 Muharebe)', items: [
          { k: 'I. İnönü (Ocak 1921)', b: 'TALİM', v: 'Teşkilat-ı Esasiye, Afgan, Londra, İstiklal Marşı, Moskova.' },
          { k: 'II. İnönü & Kütahya', v: 'II. İnönü\'de İtalya çekilmeye başladı; Kütahya\'da Sakarya doğusuna çekilme.' },
          { k: 'Sakarya (Ağustos 1921)', b: 'KARS + ANKARA', v: 'Hattı müdafaa yoktur, sathı müdafaa vardır • Gazi ve Mareşal unvanı.' },
          { k: 'Büyük Taarruz (1922)', v: 'Ordular ilk hedefiniz Akdeniz\'dir • Mudanya Ateşkesi.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'I. TBMM Özellikleri', items: [
          { k: 'Güçler Birliği', v: 'Yasama + yürütme + yargı (İstiklal Mahkemeleri) tek elde.' },
          { k: 'Meclis Hükûmeti', v: 'Meclis başkanı aynı zamanda hükûmet başkanıdır.' },
          { k: 'Yaptığı Tek İnkılap', b: 'SALTANAT', v: '1 Kasım 1922\'de Saltanatın kaldırılması.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'İ-04', subject: 'İNKILAP TARİHİ', section: '1922–1923',
    title: 'Mudanya\'dan Lozan\'a: Çözülen vs. Çözülemeyen Konular',
    subtitle: '24 Temmuz 1923 Lozan Barış Antlaşması\'nın kesin kazanımları ve ertelenen sorunlar',
    mnemonic: '**Mudanya = İstanbul + Boğazlar + Doğu Trakya** (savaşılmadan!)  |  **Lozan\'da Çözülemeyen Tek Konu: MUSUL (Irak Sınırı)!**',
    scenario: '**Kapitülasyonlar**, **Düyun-ı Umumiye** ve **azınlık ayrıcalıkları** Lozan\'da tarihe gömüldü; sadece **Musul** çözülmedi, **Boğazlar** ise **Montrö (1936)** ile tam egemenliğimize geçti!',
    trap: 'Sınavda en sık sorulan: **Lozan\'da çözülemeyip sonraya bırakılan TEK konu Irak sınırı (Musul)**dur; **Hatay** ise 1921 Ankara Antlaşmasıyla sınır dışı kalıp 1939\'da katıldı.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'emerald', title: 'Lozan\'da Kesin Çözülen / Kazanımlar', items: [
          { k: 'Kapitülasyonlar', b: 'TAMAMEN KALDIRILDI', v: 'Ekonomik ve hukuki tam bağımsızlık sağlandı.' },
          { k: 'Azınlıklar', v: 'Tümü Türk vatandaşı kabul edildi; dış müdahale önlendi.' },
          { k: 'Dış Borçlar', v: 'Osmanlı\'dan ayrılan devletlere paylaştırıldı; Düyun-ı Umumiye bitti.' },
          { k: 'Savaş Tazminatı', v: 'Yunanistan, Karaağaç\'ı tazminat olarak verdi.' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Kısmen Çözülen / Ertelenen Konular', items: [
          { k: 'Irak Sınırı (Musul)', b: 'ÇÖZÜLEMEDİ', v: '9 ay içinde İngiltere ile ikili görüşmeye bırakıldı (1926 Ankara Ant.).' },
          { k: 'Boğazlar', b: 'KOMİSYON', v: 'Başkanı Türk olan uluslararası komisyon → Montrö (1936) ile kalktı.' },
          { k: 'Yabancı Okullar', v: 'İç mesele sayıldı; Türk kanunlarına uymayanlar kapatıldı.' },
          { k: 'Hatay', v: 'Fransa mandasında özel yönetim → 1939\'da ana vatana katıldı.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'İ-05', subject: 'İNKILAP TARİHİ', section: 'Atatürk İlkeleri',
    title: 'Atatürk\'ün 6 İlkesi & Anahtar Kelimeler Çarkı',
    subtitle: 'Cumhuriyetçilik • Milliyetçilik • Halkçılık • Devletçilik • Laiklik • İnkılapçılık',
    mnemonic: '**C-M-H-D-L-İ** = **C** (Seçim/Oy) • **M** (Dil/Tarih/Birlik) • **H** (Eşitlik/İmtiyazsız) • **D** (Fabrika/Plan) • **L** (Akıl/Bilim) • **İ** (Çağdaş/Dinamik)',
    scenario: '**Seçim ve TBMM** görürsen **Cumhuriyetçilik**, **eşitlik ve Soyadı** görürsen **Halkçılık**, **Sümerbank/plan** görürsen **Devletçilik**, **akıl-bilim ve Medeni Kanun** görürsen **Laiklik** işaretle!',
    trap: '**Türk Medeni Kanunu** (1926) kadınlara **siyasi hak vermemiştir!** (Belediye 1930 • Muhtar 1933 • Vekil 1934 → **BMW = 0-3-4**).',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Cumhuriyetçilik', items: [
          { k: 'Anahtar', b: 'EGEMENLİK', v: 'Seçme-seçilme, demokrasi, çok partili hayat, TBMM.' },
          { k: 'İnkılaplar', v: 'Saltanatın/Hilafetin kaldırılması, Cumhuriyetin ilanı, kadın hakları.' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Milliyetçilik', items: [
          { k: 'Anahtar', b: 'BİRLİK', v: 'Ortak dil-tarih-ülkü, tam bağımsızlık, yerli malı.' },
          { k: 'İnkılaplar', v: 'TTK, TDK, Kabotaj Kanunu, Tevhid-i Tedrisat, İstiklal Marşı.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Halkçılık', items: [
          { k: 'Anahtar', b: 'EŞİTLİK', v: 'Sınıfsız ve imtiyazsız toplum, sosyal devlet, kamu yararı.' },
          { k: 'İnkılaplar', v: 'Aşar vergisinin kaldırılması, Soyadı Kanunu, kılık-kıyafet.' },
        ] })}
        ${branchCard({ num: '4', tone: 'gold', title: 'Devletçilik', items: [
          { k: 'Anahtar', b: 'KALKINMA', v: 'Özel sektörün yetersiz kaldığı alanda devlet yatırımı.' },
          { k: 'İnkılaplar', v: 'I. Beş Yıllık Sanayi Planı, Sümerbank, Etibank, MTA.' },
        ] })}
        ${branchCard({ num: '5', tone: 'indigo', title: 'Laiklik', items: [
          { k: 'Anahtar', b: 'AKIL & BİLİM', v: 'Din-devlet işlerinin ayrılması, vicdan özgürlüğü.' },
          { k: 'İnkılaplar', v: 'Halifeliğin/Şeriye Vekâletinin kaldırılması, Medeni Kanun, Tevhid-i Tedrisat.' },
        ] })}
        ${branchCard({ num: '6', tone: 'teal', title: 'İnkılapçılık', items: [
          { k: 'Anahtar', b: 'DİNAMİZM', v: 'Çağdaşlaşma, yenileşme, durağanlığa karşı olma.' },
          { k: 'İnkılaplar', v: 'Harf İnkılabı, takvim-saat-ölçü değişimi, tüm çağdaşlaşma adımları.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'İ-06', subject: 'İNKILAP TARİHİ', section: '1922–1937',
    title: '5 Alanda Cumhuriyet İnkılapları Kronolojik Tablosu',
    subtitle: 'Siyasi • Hukuk • Eğitim-Kültür • Toplumsal • Ekonomi alanındaki temel devrimler',
    mnemonic: '**BMV = 0-3-4** (Kadın Siyasi Hakları: **B**elediye 1930 • **M**uhtar 1933 • **V**ekil 1934)  |  **Tevhid-i Tedrisat = 3 Mart 1924**',
    scenario: '**3 Mart 1924** üçlü devrim günüdür: **Halifelik** kalktı, **Tevhid-i Tedrisat** ile eğitim birleşti, **Şeriye ve Evkaf** kaldırıldı!',
    trap: '**Kabotaj Kanunu (1 Temmuz 1926)** Türk denizlerinde ticaret ve taşıma hakkını **Türk vatandaşlarına** vererek **Milliyetçilik** ilkesinin en net örneği olmuştur.',
    bodyHtml: `
      <div class="grid g5">
        ${[
          ['Siyasi', ['1922 Saltanatın kaldırılması', '1923 Cumhuriyetin ilanı', '1924 Halifeliğin kaldırılması', '1924/1928/1937 Anayasa değ.'], 'navy'],
          ['Hukuk', ['1924 Anayasası', '1926 Türk Medeni Kanunu (İsviçre)', '1926 Borçlar / Ceza Kanunu', '1930-33-34 Kadın siyasi hakları'], 'indigo'],
          ['Eğitim-Kültür', ['1924 Tevhid-i Tedrisat', '1928 Yeni Türk Harfleri', '1928 Millet Mektepleri', '1931 TTK • 1932 TDK • 1933 Ünv.'], 'emerald'],
          ['Toplumsal', ['1925 Şapka Kanunu', '1925 Tekke ve Zaviyeler', '1926 Takvim-Saat-Ölçü', '1934 Soyadı Kanunu'], 'gold'],
          ['Ekonomi', ['1923 İzmir İktisat Kongresi', '1925 Aşar vergisinin kald.', '1926 Kabotaj • 1927 Teşvik-i Sanayi', '1933 I. Beş Yıllık Plan'], 'rose'],
        ].map(([h, list, tn]) => `<div class="card" style="border-color:${TONES[tn].border};"><div class="card-head" style="background:${TONES[tn].head}; color:#FFF; font-size:11px;">${h}</div><div class="card-body" style="padding:8px;"><ul class="tree" style="border-left-color:${TONES[tn].border}44; gap:6px;">${list.map((x) => `<li style="font-size:10px;"><span class="dot" style="background:${TONES[tn].border};"></span>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}
      </div>
    `,
  },
  {
    code: 'İ-07', subject: 'İNKILAP TARİHİ', section: '1923–1939',
    title: 'Atatürk Dönemi Türk Dış Politikası & Çok Partili Hayat',
    subtitle: 'Barışçıl dış politika hamleleri (1926–1939) ve çok partili hayata geçiş denemeleri',
    mnemonic: '**TAYYAR** (Balkan Antantı: **T**ürkiye, **Y**unanistan, **Y**ugoslavya, **R**omanya)  |  **İ-İ-T-A** (Sadabat Paktı: **İ**ran, **İ**rak, **T**ürkiye, **A**fganistan)',
    scenario: 'Batı sınırını **Balkan Antantı (1934)**, Boğazları **Montrö (1936)**, Doğu sınırını **Sadabat Paktı (1937)** ile güvenceye alan Türkiye, son barışçıl hamleyle **Hatay\'ı (1939)** kazandı!',
    trap: '**Terakkiperver CF** (1924, Şeyh Sait sonrası) ve **Serbest CF** (1930, Menemen öncesi) Atatürk döneminde kapatılmıştır; çok partili hayata kalıcı geçiş **1946**\'dadır.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: '1923–1939 Türk Dış Politikası', items: [
          { k: '1926 Ankara Antlaşması', v: 'Musul İngiltere mandasındaki Irak\'a bırakıldı.' },
          { k: '1930 Nüfus Mübadelesi', v: 'Yunanistan ile etabli sorunu çözüldü (dostluk dönemi).' },
          { k: '1932 Milletler Cemiyeti', v: 'İspanya\'nın teklifi, Yunanistan\'ın desteğiyle üyelik.' },
          { k: '1934 Balkan • 1936 Montrö • 1937 Sadabat', b: 'BARIŞ', v: '1939: Hatay Meclisi kararıyla ana vatana katıldı.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Çok Partili Hayata Geçiş Denemeleri', items: [
          { k: 'Cumhuriyet Halk Fırkası (1923)', v: 'İlk siyasi parti; kurucusu Mustafa Kemal.' },
          { k: 'Terakkiperver CF (1924)', b: 'İLK MUHALEFET', v: 'Kazım Karabekir liderliğinde; Şeyh Sait isyanıyla kapatıldı.' },
          { k: 'Serbest Cumhuriyet Fırkası (1930)', v: 'Fethi Okyar liderliğinde; rejim karşıtları sızınca kendini feshetti.' },
        ] })}
      </div>
    `,
  },

  // ================= GENEL KÜLTÜR (G-01 .. G-08) =================
  {
    code: 'G-01', subject: 'GENEL KÜLTÜR', section: 'Tarih — İlk Türkler',
    title: 'İslamiyet Öncesi Türk Devletleri & Kültür-Medeniyet',
    subtitle: 'Asya Hun, Kök Türk, Uygur özellikleri ile yönetim, ordu ve yazıtlar',
    mnemonic: '**Mete = Onlu Sistem** • **Kök Türk = İlk Millî Alfabe (Orhun)** • **Uygur = Yerleşik Hayat + Matbaa + Maniheizm**',
    scenario: 'Çadırda göçebe yaşayan Türkler, **Uygur** döneminde **Maniheizm** ile et yemeyi ve savaşı bırakıp **yerleşik hayata, tapınağa ve kâğıt-matbaaya** geçti!',
    trap: '**Töre**nin değişmez 4 ilkesi (**K-U-T-İ**): **K**önilik (Adalet), **U**zluk (İyilik), **T**üzlük (Eşitlik), **K**işilik (İnsanlık)!',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Önemli Devletler', items: [
          { k: 'Asya Hun (Mete Han)', b: 'MÖ 209', v: 'Bilinen ilk teşkilatlı Türk devleti; Onlu sistem (kara kuvvetleri).' },
          { k: 'I. & II. Kök Türk', v: 'Türk adını ilk kullanan; Orhun Yazıtları (Bilge Kağan, Kültigin, Tonyukuk).' },
          { k: 'Uygurlar', b: 'YERLEŞİK', v: 'Maniheizm, kâğıt-matbaa, duvar resmi (fresk), ilk kütüphane.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Yönetim & Toplum', items: [
          { k: 'Kut Anlayışı', v: 'Yönetme yetkisinin Gök Tanrı\'dan kan bağıyla geçtiğine inanış.' },
          { k: 'Kurultay (Toy / Kengeş)', v: 'Devlet işlerinin görüşüldüğü danışma meclisi.' },
          { k: 'İkili Teşkilat', v: 'Doğu (asıl kağan) ve Batı (Yabgu) yönetimi.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Kültür, Sanat & Din', items: [
          { k: 'Destanlar', v: 'Oğuz Kağan (Hun), Bozkurt-Ergenekon (Kök Türk), Türeyiş-Göç (Uygur).' },
          { k: 'Sanat & Ölüm', v: 'Hayvan üslubu • Kurgan (mezar) • Balbal (mezar taşı).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-02', subject: 'GENEL KÜLTÜR', section: 'Tarih — Türk-İslam',
    title: 'Türk-İslam Devletleri, Bilginler & İlk Türkçe Eserler',
    subtitle: 'Karahanlılar, Gazneliler, Büyük Selçuklu ve 4 temel başyapıt',
    mnemonic: '**K-D-A-D** (4 Büyük Eser: **K**utadgu Bilig [Yusuf Has Hacip] • **D**ivanü Lügati\'t-Türk [Kaşgarlı] • **A**tabetü\'l-Hakayık [Edip Ahmet] • **D**ivan-ı Hikmet [Yesevi])',
    scenario: '**1071 Malazgirt** ile Anadolu kapısı açıldı; **Nizamülmülk**\'ün kurduğu **Nizamiye Medreseleri** ve **Bimaristanlar** (hem hastane hem tıp okulu!) bilim yuvası oldu.',
    trap: '**İlk Türk-İslam devleti** (Orta Asya) **Karahanlılar**dır; **İslamiyeti kabul eden ilk Türk boyu** ise **Karluklar** (Talas 751)!',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'İlk 4 Türk-İslam Eseri', items: [
          { k: 'Kutadgu Bilig (1069)', b: 'YUSUF HAS HACİP', v: 'Mutluluk veren bilgi • İlk siyasetname & mesnevi.' },
          { k: 'Divanü Lügati\'t-Türk', b: 'KAŞGARLI MAHMUT', v: 'İlk Türkçe sözlük ve ilk Türk dünyası haritası.' },
          { k: 'Atabetü\'l-Hakayık', b: 'EDİP AHMET', v: 'Hakikatlerin eşiği • Ahlak ve nasihat kitabı.' },
          { k: 'Divan-ı Hikmet', b: 'AHMET YESEVİ', v: 'İlk tasavvufi eser (hece ölçüsü).' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Büyük Bilginler & Kurumlar', items: [
          { k: 'Farabi • İbn-i Sina', v: 'Muallim-i Sani (Farabi) • Tıbbın Kanunu / Avicenna (İbn-i Sina).' },
          { k: 'Harezmi • Biruni', v: 'Cebir ve sıfır (Harezmi) • Asarü\'l-Bakiye (Biruni).' },
          { k: 'Nizamiye Medresesi', v: 'Büyük Selçuklu\'da burslu ve özerk eğitim kurumu.' },
          { k: 'Bimaristan', v: 'Hem hasta tedavisi hem uygulamalı tıp eğitimi.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-03', subject: 'GENEL KÜLTÜR', section: 'Osmanlı Kültür-Medeniyet',
    title: 'Osmanlı Devlet Teşkilatı: Divan, 3 Sınıf & Toprak',
    subtitle: 'Seyfiye • İlmiye • Kalemiye, Divan-ı Hümayun üyeleri ve Dirlik toprak sistemi',
    mnemonic: '**S-İ-K** = **S**eyfiye (Kılıç/Asker) • **İ**lmiye (Din/Hukuk/Eğitim) • **K**alemiye (Kalem/Bürokrasi-Maliye)',
    scenario: 'Savaşta kılıç çeken **Sadrazam/Kaptan-ı Derya (Seyfiye)**, mahkemede karar veren **Kazasker/Kadı (İlmiye)**, ferman yazıp vergi sayan **Nişancı/Defterdar (Kalemiye)**dir!',
    trap: '**Dirlik (Tımar)** sisteminde toprak **Miri (Devlet)** malıdır; **Has** (100 bin akçe+), **Zeamet** (20–100 bin), **Tımar** (3–20 bin) olarak ayrılır.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: '3 Yönetici Sınıf', items: [
          { k: 'Seyfiye (Ehl-i Örf)', v: 'Sadrazam, Vezirler, Kaptan-ı Derya, Yeniçeri Ağası.' },
          { k: 'İlmiye (Ehl-i Şer)', v: 'Şeyhülislam, Kazasker, Kadı, Müderris.' },
          { k: 'Kalemiye (Ehl-i Kalem)', v: 'Nişancı, Defterdar, Reisülküttab.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Toprak Sistemi (Miri)', items: [
          { k: 'Dirlik (Tımar)', b: 'H-Z-T', v: 'Has (100b+) • Zeamet (20–100b) • Tımar (3–20b) → Cebelü (atlı asker).' },
          { k: 'Mukataa / İltizam', v: 'Geliri doğrudan hazineye giden; vergi toplama ihalesi.' },
          { k: 'Vakıf Toprak', v: 'Hayır, eğitim ve sağlık hizmetlerine ayrılan gelir.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Eğitim & Sosyal Kurumlar', items: [
          { k: 'Enderun Mektebi', v: 'Saray içinde devşirme yönetici yetiştiren okul.' },
          { k: 'Medreseler', v: 'İlk medrese İznik (Orhan Bey); Sahn-ı Seman (Fatih).' },
          { k: 'Darülaceze / Darüleytam', v: '1895 Darülaceze (II. Abdülhamid) • 1914 Darüleytam (yetim).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-04', subject: 'GENEL KÜLTÜR', section: 'Osmanlı Islahatları',
    title: 'Lale Devri\'nden Meşrutiyet\'e Islahatlar & Fikir Akımları',
    subtitle: 'Batılılaşma adımları, Tanzimat–Islahat fermanları ve 4 fikir akımı',
    mnemonic: '**T-I-M** (**T**anzimat 1839 → **I**slahat 1856 → **M**eşrutiyet 1876/1908)  |  **4 Fikir: O-İ-T-B** (Osmanlıcılık, İslamcılık, Türkçülük, Batıcılık)',
    scenario: '**Lale Devri**\'nde Batı\'dan ilk kez matbaa geldi (III. Ahmet); **Tanzimat** ile herkes eşitlendi, **Islahat** ile azınlıklara haklar arttı, **1876 Kanun-ı Esasi** ile ilk kez Meclis açıldı!',
    trap: '**İlk Türk matbaası** (İbrahim Müteferrika, 1727) **Lale Devri**nde **III. Ahmet** zamanında açıldı (**dini kitap basılmadı!**).',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Önemli Islahat Dönemleri', items: [
          { k: 'Lale Devri (1718–1730)', v: 'Pasarofça–Patrona Halil • Matbaa, geçici elçilik, çiçek aşısı, tulumbacılar.' },
          { k: 'III. Selim (Nizam-ı Cedid)', v: 'Daimî elçilikler (Londra), İrad-ı Cedid hazinesi.' },
          { k: 'II. Mahmut', v: 'Yeniçeri Ocağı kaldırma (1826), Takvim-i Vekayi, ilköğretim zorunluluğu.' },
          { k: 'Tanzimat (1839) • Islahat (1856)', v: 'Hukuk üstünlüğü ve anayasal yönetime geçiş (1876 Kanun-ı Esasi).' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: '4 Fikir Akımı', items: [
          { k: 'Osmanlıcılık', v: 'Din-dil ayrımı olmadan tüm tebaayı eşit vatandaş sayma (Jön Türkler).' },
          { k: 'İslamcılık (Ümmetçilik)', v: 'Tüm Müslümanları halife etrafında toplama (M. Akif).' },
          { k: 'Türkçülük (Milliyetçilik)', v: 'Millî bilinç ve dil-kültür birliği (Ziya Gökalp, Ö. Seyfettin).' },
          { k: 'Batıcılık', v: 'Bilim, teknik ve hukukta Avrupa\'yı örnek alma (T. Fikret).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-05', subject: 'GENEL KÜLTÜR', section: 'Türkiye Fiziki Coğrafya',
    title: 'Türkiye Yer Şekilleri: Dağlar, Ovalar, Göller & Akarsular',
    subtitle: 'Kıvrım-kırık-volkanik dağlar, karstik şekiller ve dışa/kapalı akarsu havzaları',
    mnemonic: '**Kırık Dağlar: K-A-Z-M-A-Y-U-T-B-O-Z** (Kaz, Madra, Yunt, Boz, Aydın, Menteşe, Nur)  |  **Karstik Ovalar: T-A-K-K-E-M**',
    scenario: '**Ege\'deki kırık dağlar** (*horst-graben*) denize **dik** uzanır; o yüzden deniz havası içeri girer ve girintili çıkıntılı kıyılar oluşur!',
    trap: '**Tuz Gölü, Van Gölü, Burdur ve Acıgöl** **kapalı havza**dır; **Fırat, Dicle, Aras, Kura, Çoruh** ise **Türkiye\'den doğup yurt dışına** dökülür!',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Dağ Tipleri', items: [
          { k: 'Kıvrım Dağlar', v: 'Kuzey Anadolu (Kaçkar, Ilgaz) ve Toroslar (Bolkar, Aladağlar).' },
          { k: 'Kırık Dağlar (Horst)', b: 'EGE + NUR', v: 'Kaz, Madra, Yunt, Boz, Aydın, Menteşe, Amanos (Nur).' },
          { k: 'Volkanik Dağlar', v: 'Ağrı, Tendürek, Süphan, Nemrut • Erciyes, Hasan, Melendiz.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Karstik & Delta Ovaları', items: [
          { k: 'Karstik (TAKKEM)', v: 'Tefenni, Acıpayam, Korkuteli, Kestel, Elmalı, Muğla.' },
          { k: 'Delta Ovaları', v: 'Çukurova (Seyhan-Ceyhan), Bafra (Kızılırmak), Çarşamba (Yeşilırmak).' },
          { k: 'Kıyı Tipleri', v: 'Boyuna (Karadeniz-Akdeniz) • Enine (Ege) • Ria (Boğazlar) • Dalmaçya (Kaş).' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Göller & Akarsular', items: [
          { k: 'Tektonik / Karstik', v: 'Tuz, İznik, Sapanca (Tektonik) • Salda, Kestel (Karstik).' },
          { k: 'Volkanik Set', v: 'Van Gölü (en büyük!), Nemrut (krater), Erçek, Çıldır.' },
          { k: 'Dışa Akanlar', v: 'Fırat, Dicle (Basra) • Aras, Kura (Hazar) • Çoruh (Karadeniz).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-06', subject: 'GENEL KÜLTÜR', section: 'İklim, Rüzgâr & Bitki',
    title: 'Türkiye İklimi, Rüzgârlar (KAYIP SAKAL) & Toprak/Bitki',
    subtitle: 'Basınç merkezleri, yerel rüzgâr yönleri, 4 iklim tipi ve karakteristik bitki örtüsü',
    mnemonic: '**KA-YIP SA-KAL** (Saat Yönü: **Ka**rayel • **Yı**ldız • **P**oyraz [SOĞUK]  |  **Sa**myeli • **K**ıble • **L**odos [SICAK])',
    scenario: 'Kuzeyden esen **K-Y-P** soğutur (Sibirya/İzlanda), güneyden esen **S-K-L** ısıtır (Basra/Asor) — **Lodos** kışın soba zehirlenmesine yol açan sıcak rüzgârdır!',
    trap: '**En fazla yağış:** Karadeniz → **Sonbahar** • İç/Doğu Anadolu → **İlkbahar/Yaz (42’ler)** • Akdeniz → **Kış**!',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Yerel Rüzgârlar (KAYIP SAKAL)', items: [
          { k: 'Soğuk (Kuzeyden)', b: 'KA-YIP', v: 'Karayel (KB) • Yıldız (K) • Poyraz (KD).' },
          { k: 'Sıcak (Güneyden)', b: 'SA-KAL', v: 'Samyeli/Keşişleme (GD) • Kıble (G) • Lodos (GB).' },
          { k: 'Fön Rüzgârı', v: 'Dağ yamacından inerken her 100 m\'de +1 °C ısınan kurutucu rüzgâr (Rize mikroklima).' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'İklim • Toprak • Bitki Eşlemesi', items: [
          { k: 'Akdeniz İklimi', v: 'Terra-Rossa (kırmızı toprak) • Kızılçam / Maki • Kış yağışlı.' },
          { k: 'Karadeniz İklimi', v: 'Kahverengi orman toprağı • Geniş/iğne yaprak • Her mevsim yağışlı.' },
          { k: 'Karasal (Bozkır)', v: 'Kestane/kahverengi step • Bozkır • İlkbahar yağışlı.' },
          { k: 'Sert Karasal (Erzurum-Kars)', v: 'Çernezyom (kara toprak — en verimli!) • Alpin çayır • Yaz yağışlı.' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-07', subject: 'GENEL KÜLTÜR', section: 'Beşerî & Ekonomik',
    title: 'Türkiye Nüfusu, Tarım, Madenler & Enerji Kaynakları',
    subtitle: 'Yoğunluk türleri, lider tarım/maden ürünleri ve stratejik enerji-ulaşım projeleri',
    mnemonic: '**Aritmetik = Alan** • **Fizyolojik = Ekili Alan** • **Tarımsal = Çiftçi / Ekili Alan**  |  **BOR = Dünya %73 Lider!**',
    scenario: 'Çay **Rize**\'de, fındık **Ordu**\'da, incir-zeytin **Ege**\'de, bor **Eskişehir-Balıkesir**\'de, taş kömürü **Zonguldak**\'ta, linyit **Afşin-Elbistan**\'da!',
    trap: '**Tarımsal nüfus yoğunluğu** dağlık ve tarım alanı dar olan **Doğu Karadeniz ve Doğu Anadolu**\'da çok **YÜKSEK**, düz olan **Konya ve Çukurova**\'da **DÜŞÜK**tür!',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Nüfus & Yoğunluk', items: [
          { k: 'Aritmetik Yoğunluk', v: 'Toplam nüfus / Toplam yüz ölçümü.' },
          { k: 'Fizyolojik Yoğunluk', v: 'Toplam nüfus / Ekili-dikili tarım alanı.' },
          { k: 'Tarımsal Yoğunluk', v: 'Tarım nüfusu / Tarım alanı (en yüksek: Doğu Karadeniz).' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Madenler & Enerji', items: [
          { k: 'Bor (Dünya 1.\'si)', v: 'Bigadiç, Susurluk, Emet, Kırka.' },
          { k: 'Taş Kömürü / Linyit', v: 'Zonguldak (demir-çelik) • Afşin-Elbistan, Soma, Tunçbilek.' },
          { k: 'Doğal Gaz / Petrol', v: 'Karadeniz Sakarya Gaz Sahası • Batman/Gabar petrol.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Boru Hatları & Projeler', items: [
          { k: 'Doğal Gaz Hatları', v: 'TANAP (Azerbaycan) • TürkAkım (Rusya) • Mavi Akım.' },
          { k: 'Nükleer & Yenilenebilir', v: 'Akkuyu NGS • Güneş (Karapınar) • Rüzgâr (Ege-Marmara).' },
        ] })}
      </div>
    `,
  },
  {
    code: 'G-08', subject: 'GENEL KÜLTÜR', section: 'Kuruluşlar & Güncel',
    title: 'Uluslararası Örgütler, UNESCO Türkiye & Millî Teknoloji',
    subtitle: 'BM organları, NATO, OECD, TDT, güncel UNESCO mirasları ve savunma-uzay projeleri',
    mnemonic: '**BM 5 Daimî (F-İ-R-Ç-A):** **F**ransa • **İ**ngiltere • **R**usya • **Ç**in • **A**BD  |  **2023 UNESCO: Gordion + Ahşap Hipostil Camiler**',
    scenario: '**BM Güvenlik Konseyi**\'ndeki veto yetkili 5 ülke **FIRÇA**\'dır; **Türkiye\'nin UNESCO mirası**na 2023\'te **Gordion** ve **5 Ahşap Hipostil Cami** eklendi!',
    trap: '**Uluslararası Adalet Divanı** merkezi **Lahey**\'dedir (BM\'nin New York dışındaki tek ana organı!). **UNESCO** merkezi **Paris**, **NATO** merkezi **Brüksel**\'dedir.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'BM & Büyük Örgütler', items: [
          { k: 'BM (1945 — New York)', b: 'FIRÇA', v: '5 daimî veto üyesi: Fransa, İngiltere, Rusya, Çin, ABD.' },
          { k: 'NATO (1949 — Brüksel)', v: 'Türkiye 1952\'de üye oldu.' },
          { k: 'UNESCO / OECD / TDT', v: 'UNESCO (Paris) • OECD (Paris) • TDT (İstanbul Sekreterya).' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'UNESCO Türkiye Mirasları', items: [
          { k: 'İlk Eklenenler (1985)', v: 'İstanbul Tarihi Alanları, Divriği Ulu Cami, Göreme.' },
          { k: 'Son Eklenenler (2023)', b: '2023', v: 'Gordion (Ankara) • Anadolu\'nun Orta Çağ Ahşap Hipostil Camileri.' },
          { k: 'Diğer Ünlüler', v: 'Göbeklitepe (2018), Arslantepe (2021), Efes, Troya, Nemrut.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Millî Teknoloji & Uzay', items: [
          { k: 'Havacılık & Savunma', v: 'KAAN, Kızılelma, Bayraktar TB2/TB3, Akıncı, Hürjet, TCG Anadolu.' },
          { k: 'Otomotiv & Uzay', v: 'TOGG • Türksat 6A (ilk yerli haberleşme uydusu) • İlk astronot Alper Gezeravcı.' },
        ] })}
      </div>
    `,
  },
];

const TOTAL = RAW_MAPS.length;
const PAGES = RAW_MAPS.map((m, idx) => pageFrame({ ...m, num: idx + 1, total: TOTAL }));

const BACK_COVER = `
  <section class="page back-page">
    <div class="top-bar">
      <div class="top-left">
        <span class="code-pill" style="background:#C9A227; color:#12243B;">ÖZET</span>
        <span class="sec-pill">55/55 Kavram Haritası Tamamlandı</span>
        <div class="titles">
          <h1>Tek Bakışta EB • İnkılap • GK: 23 Hafıza Şifresi &amp; Kritik Özet</h1>
          <p>TYMM (16) + Mevzuat (16) + EB (8) + İnkılap (7) + GK (8) = 55 haritalık tam EKYS görsel arşivi</p>
        </div>
      </div>
      <div class="top-right">
        <div class="page-num">25 / 25</div>
        <div class="brand-mini">ARKA KAPAK • ÖZET</div>
      </div>
    </div>
    <div class="back-grid">
      ${RAW_MAPS.map((m) => `<div class="ch-item"><span>${esc(m.code)}</span><strong>${esc(m.title.split(':')[0].split('(')[0].trim())}</strong></div>`).join('')}
    </div>
    <div class="trap-bar" style="background:#EEF3F9; border-color:#1E3A5F55;">
      <span class="trap-badge" style="background:#1E3A5F; color:#F3DE9A;">★ TÜM SERİ HAZIR</span>
      <span class="trap-text" style="color:#1E3A5F;">3 kitapçıkla toplam <strong>55 görsel kavram haritası</strong> (TYMM 16 + Mevzuat 16 + EB/İnkılap/GK 23) eksiksiz tamamlandı!</span>
    </div>
  </section>`;

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<title>MEB-EKYS — EB + İnkılap + GK 23 Kavram Haritası Kitapçığı</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0F172A; background: #FFFFFF; }
  .cover { width: 297mm; height: 210mm; page-break-after: always; position: relative; overflow: hidden; background: linear-gradient(135deg, #0F2035 0%, #1E3A5F 58%, #162C49 100%); color: #FFF; padding: 13mm 15mm; display: flex; flex-direction: column; justify-content: space-between; }
  .cover::before { content: ""; position: absolute; inset: 6mm; border: 1.5px solid rgba(201,162,39,0.45); border-radius: 14px; pointer-events: none; }
  .cover-top { display: flex; justify-content: space-between; align-items: center; }
  .cover-badge { background: rgba(201,162,39,0.18); border: 1px solid #C9A227; color: #F3DE9A; padding: 5px 14px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 1px; }
  .cover-weight { font-size: 11px; color: #CBD5E1; font-weight: 600; }
  .cover-hero h1 { font-family: Georgia, serif; font-size: 31px; line-height: 1.15; }
  .cover-hero h1 span { color: #F3DE9A; }
  .cover-hero p { margin-top: 6px; font-size: 13px; color: #CBD5E1; }
  .cover-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .cov-item { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); border-radius: 7px; padding: 5.5px 8px; display: flex; align-items: center; gap: 6px; font-size: 9.2px; }
  .cov-code { background: #C9A227; color: #12243B; font-weight: 800; font-size: 8.6px; padding: 1.5px 5px; border-radius: 4px; flex-shrink: 0; }
  .cover-foot { display: flex; justify-content: space-between; font-size: 10.5px; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 8px; }
  .page { width: 297mm; height: 210mm; page-break-after: always; overflow: hidden; padding: 9mm 11mm 8mm; display: flex; flex-direction: column; justify-content: space-between; background-color: #FFF; background-image: radial-gradient(circle, rgba(30,58,95,0.07) 1px, transparent 1px); background-size: 16px 16px; }
  .page:last-child { page-break-after: auto; }
  .top-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1E3A5F; padding-bottom: 6px; background: rgba(255,255,255,0.92); }
  .top-left { display: flex; align-items: center; gap: 9px; }
  .code-pill { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 13px; padding: 5px 10px; border-radius: 8px; }
  .sec-pill { background: #FDF8E8; border: 1px solid #C9A227; color: #7D610C; font-weight: 700; font-size: 10px; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
  .titles h1 { font-family: Georgia, serif; font-size: 16px; color: #1E3A5F; line-height: 1.15; }
  .titles p { font-size: 10.4px; color: #475569; margin-top: 2px; }
  .top-right { text-align: right; flex-shrink: 0; }
  .page-num { font-size: 12px; font-weight: 800; color: #1E3A5F; }
  .brand-mini { font-size: 8.8px; font-weight: 700; color: #8E6F10; }
  .memory-box { margin-top: 6px; border: 1.5px solid #C9A227; border-radius: 9px; overflow: hidden; background: #FFF; }
  .mem-row { display: flex; align-items: center; gap: 9px; padding: 5px 11px; }
  .mem-code { background: #FDF8E8; border-bottom: 1px dashed #C9A22788; font-size: 10.8px; }
  .mem-scene { background: #F0F6FF; font-size: 10.4px; }
  .m-icon { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 9px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .m-text { color: #1E293B; font-weight: 700; }
  .s-icon { background: #0D9488; color: #FFF; font-weight: 800; font-size: 9px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .s-text { color: #1E3A5F; font-style: italic; font-weight: 500; }
  .hl { font-weight: 800; font-style: normal; color: #0F172A; }
  .mem-scene .hl { color: #12243B; text-decoration: underline; text-decoration-color: #C9A22788; text-underline-offset: 2px; }
  .canvas { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 8px 0; }
  .grid { display: grid; gap: 10px; }
  .g2 { grid-template-columns: repeat(2, 1fr); }
  .g3 { grid-template-columns: repeat(3, 1fr); }
  .g4 { grid-template-columns: repeat(4, 1fr); }
  .g5 { grid-template-columns: repeat(5, 1fr); }
  .card { border: 1.8px solid #1E3A5F; border-radius: 11px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 2px 6px rgba(15,23,42,0.05); }
  .card-head { padding: 8px 11px; font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
  .c-num { background: rgba(255,255,255,0.22); border-radius: 999px; padding: 1px 6.5px; font-size: 10px; }
  .card-body { padding: 10px 11px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; }
  .tree { list-style: none; border-left: 2px solid #CBD5E1; padding-left: 10px; display: flex; flex-direction: column; gap: 8px; }
  .tree li { position: relative; font-size: 11px; line-height: 1.35; }
  .dot { position: absolute; left: -14.8px; top: 4.5px; width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid #FFF; }
  .li-top { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
  .li-top strong { color: #0F172A; font-size: 11.4px; }
  .badge { font-size: 8.6px; font-weight: 800; padding: 1px 5.5px; border-radius: 4px; }
  .li-desc { color: #475569; margin-top: 1.5px; font-size: 10.4px; }
  .card-note { padding: 6px 9px; border-radius: 6px; font-size: 10px; font-weight: 600; }
  .flow-3 { display: grid; grid-template-columns: 1fr 22px 1fr 22px 1fr; align-items: center; gap: 5px; }
  .flow-4 { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr 18px 1fr; align-items: center; gap: 4px; }
  .flow-step { border: 1.8px solid #1E3A5F; border-radius: 10px; padding: 9px 11px; text-align: center; display: flex; flex-direction: column; gap: 2px; }
  .flow-step strong { font-size: 11.2px; color: #1E3A5F; }
  .flow-step span { font-size: 9.8px; color: #475569; }
  .flow-arrow { text-align: center; font-size: 17px; font-weight: 800; color: #C9A227; }
  .back-grid { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px 10px; padding: 14px 0; align-content: space-between; }
  .ch-item { display: flex; align-items: center; gap: 7px; font-size: 10.5px; background: #FFF; border: 1px solid #CBD5E1; border-radius: 7px; padding: 7px 10px; }
  .ch-item span { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 9px; padding: 2px 6px; border-radius: 4px; flex-shrink: 0; }
  .trap-bar { background: #FFF1F2; border: 1.5px solid #FDA4AF; border-radius: 8px; padding: 6.5px 12px; display: flex; align-items: center; gap: 9px; font-size: 10.8px; }
  .trap-badge { background: #BE123C; color: #FFF; font-weight: 800; font-size: 9.2px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; }
  .trap-text { color: #881337; font-weight: 600; }
</style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <span class="cover-badge">2027 MEB-EKYS • KARMA 23 KAVRAM HARİTASI</span>
      <span class="cover-weight">Sınav Ağırlığı: %50 • 40 Soru (EB + İnkılap + GK)</span>
    </div>
    <div class="cover-hero">
      <h1>Eğitim Bilimleri • İnkılap • Genel Kültür<br/><span>23 Tek Bakışta Kavram Haritası</span></h1>
      <p>8 Eğitim Bilimleri + 7 İnkılap Tarihi + 8 Genel Kültür haritasıyla 55/55 tam görsel çalışma arşivi.</p>
    </div>
    <div class="cover-grid">
      ${RAW_MAPS.map((m) => `<div class="cov-item"><span class="cov-code">${esc(m.code)}</span><span>${esc(m.title.split(':')[0].split('(')[0].trim())}</span></div>`).join('')}
    </div>
    <div class="cover-foot">
      <span>MEB EKYS Yapay Zekâ Çalışma Portalı</span>
      <span>25 Sayfa (Kapak + 23 Harita + Özet) • A4 Yatay</span>
    </div>
  </section>
  ${PAGES.join('\n')}
  ${BACK_COVER}
</body>
</html>`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(HTML_PATH, html, 'utf8');
const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browser = chromeCandidates.find((p) => fs.existsSync(p));
if (!browser) { console.error('Chrome veya Edge bulunamadi.'); process.exit(1); }
const fileUrl = 'file:///' + HTML_PATH.replace(/\\/g, '/');
execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer', `--print-to-pdf=${PDF_PATH}`, fileUrl], { stdio: 'inherit' });
const stat = fs.statSync(PDF_PATH);
console.log(`PDF olusturuldu: ${PDF_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);
