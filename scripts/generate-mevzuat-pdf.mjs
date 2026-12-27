import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'raporlar');
const HTML_PATH = path.join(OUT_DIR, 'mevzuat_16_kavram_haritasi.html');
const PDF_PATH = path.join(OUT_DIR, 'Mevzuat_16_Kavram_Haritasi_Kitapcigi.pdf');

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

function pageFrame({ code, num, section, title, subtitle, mnemonic, scenario, trap, bodyHtml }) {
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
        <div class="page-num">${num} / 16</div>
        <div class="brand-mini">2027 MEB-EKYS • MEVZUAT</div>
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
      ${note ? `<div class="card-note" style="background:${t.bg}; color:${t.text}; border-left:3px solid ${t.border};">${esc(note)}</div>` : ''}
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

const MAPS = [
  // M-01
  pageFrame({
    code: 'M-01', num: 1, section: '1982 Anayasası m.1–74',
    title: '1982 Anayasası: Temel İlkeler & Temel Hak ve Ödevler',
    subtitle: 'Değiştirilemez hükümler, devletin temel nitelikleri ve 3 kategorili haklar ağacı',
    mnemonic: '**K-S-S** (3 Hak Grubu: **K**işi Hakları [Negatif] • **S**osyal-Ekonomik [Pozitif] • **S**iyasi [Aktif])  |  **4 Değiştirilemez Madde:** m.1–3 (m.4 korur)',
    scenario: 'Devlet senin evine izinsiz girmez (**Kişi/Negatif**), okul ve hastane açar (**Sosyal/Pozitif**), seçimde oy hakkı vererek yönetime katar (**Siyasi/Aktif**).',
    trap: 'Eğitim ve öğrenim hakkı **Sosyal ve Ekonomik Haklar**dadır; Dilekçe hakkı (m.74) ve Kamu hizmetine girme ise **Siyasi Haklar ve Ödevler**dedir!',
    bodyHtml: `
      ${rootHub('1982 T.C. ANAYASASI • İLK 4 MADDE & TEMEL HAKLAR', 'm.1 Cumhuriyet • m.2 Demokratik, Laik, Sosyal Hukuk Devleti • m.3 Bayrak, Dil, Başkent, İstiklal Marşı • m.4 Değiştirilemez')}
      ${svgHubConnectors(3, ['#1E3A5F', '#059669', '#C9A227'])}
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Kişi Hakları ve Ödevleri (Negatif Statü)', items: [
          { k: 'Koruyucu Haklar', b: 'DOKUNMA', v: 'Yaşama, kişi dokunulmazlığı, özel hayatın gizliliği.' },
          { k: 'Hürriyetler', v: 'Konut dokunulmazlığı, din-vicdan, düşünce, bilim-sanat, basın.' },
          { k: 'Mülkiyet & Adalet', v: 'Mülkiyet hakkı, hak arama hürriyeti, kanuni hâkim güvencesi.' },
          { k: 'Dernek / Toplantı', v: 'Dernek kurma, toplantı ve gösteri yürüyüşü (izinsiz).' },
        ], note: 'Devletin müdahale ETMEYEREK koruduğu alandır.' })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Sosyal ve Ekonomik Haklar (Pozitif)', items: [
          { k: 'Eğitim ve Öğrenim', b: 'm.42', v: 'Kimse eğitim hakkından yoksun bırakılamaz; ilköğretim parasız.' },
          { k: 'Çalışma & Sendika', v: 'Çalışma, dinlenme, sendika kurma, toplu iş sözleşmesi, grev.' },
          { k: 'Sosyal Güvenlik', v: 'Sağlık, çevre, konut, sosyal güvenlik, ailenin korunması.' },
          { k: 'Ekonomi & Kültür', v: 'Tarih-kültür-tabiat varlıkları, kıyılar, toprak mülkiyeti.' },
        ], note: 'Devletten HİZMET ve ödev beklenen haklardır.' })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Siyasi Haklar ve Ödevler (Aktif)', items: [
          { k: 'Vatandaşlık & Seçim', b: 'm.66–67', v: 'Türk vatandaşlığı, seçme-seçilme (18 yaş), siyasi parti.' },
          { k: 'Kamu Hizmeti', v: 'Kamu hizmetlerine girme, mal bildirimi.' },
          { k: 'Ödevler', v: 'Vatan hizmeti (askerlik), vergi ödevi.' },
          { k: 'Dilekçe & Bilgi', b: 'm.74', v: 'Dilekçe, bilgi edinme ve Kamu Denetçisine başvurma.' },
        ], note: 'OHAL\'de dahi yaşama ve din-vicdan çekirdek haklarına dokunulamaz!' })}
      </div>
    `,
  }),

  // M-02
  pageFrame({
    code: 'M-02', num: 2, section: 'Anayasa — Yasama (m.75–100)',
    title: 'TBMM: Sayılar, Görevler, Kanun Yapımı & Denetim',
    subtitle: '600 milletvekili, kritik toplantı/karar yeter sayıları ve bilgi edinme-denetim yolları',
    mnemonic: '**151 • 200 • 301 • 360 • 400** (Salt Çoğunluk: **301** | Erken Seçim & Anayasa Referandum: **360** | Doğrudan Kabul: **400**)',
    scenario: 'TBMM salonu **600 koltuk**: Toplantıyı açmak için **200**, kanun geçirmek için oturanların yarısı+1 (**en az 151**), Cumhurbaşkanı vetosunu aşmak için **301**, Anayasayı değiştirmek için **360/400** gerekir!',
    trap: '2017 değişikliğiyle **Gensoru ve Sözlü Soru KALDIRILDI!** TBMM denetim yolları: Yazılı soru, Meclis araştırması, Genel görüşme, Meclis soruşturması.',
    bodyHtml: `
      <div class="stat-row5" style="margin-bottom:10px;">
        ${[
          ['151', 'En Az Karar Yeter Sayısı', 'navy'],
          ['200', 'TBMM Toplantı Yeter Sayısı', 'teal'],
          ['301', 'Salt Çoğunluk (Veto Aşma)', 'gold'],
          ['360', '3/5 (Seçim Yenileme / Ref.)', 'indigo'],
          ['400', '2/3 (Anayasa Doğrudan / Yüce Divan)', 'rose'],
        ].map(([n, d, tn]) => `<div class="big-num" style="border-top:4px solid ${TONES[tn].border};"><strong style="color:${TONES[tn].text};">${n}</strong><span>${esc(d)}</span></div>`).join('')}
      </div>
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'TBMM Yapısı & Seçim', items: [
          { k: 'Üye & Yaş', b: '600 / 18', v: 'Genel oyla 5 yılda bir, Cumhurbaşkanı seçimiyle birlikte.' },
          { k: 'Ara Seçim', v: '30 ay geçmeden ve genel seçime 1 yıl kala yapılmaz (boşalma %5 istisnası).' },
          { k: 'Yasama Dokunulmazlığı', v: 'Meclis kararıyla kaldırılabilir; 7 gün içinde AYM\'ye itiraz, 15 günde karar.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Kanun Yapımı & Veto', items: [
          { k: 'Teklif & Kabul', v: 'Milletvekilleri teklif eder; basit çoğunluk (≥151) ile kabul.' },
          { k: 'Cumhurbaşkanı Süresi', b: '15 GÜN', v: '15 gün içinde yayımlar veya geri gönderir (Bütçe geri gönderilemez).' },
          { k: 'Veto Aşma', b: '301', v: 'TBMM aynen kabul etmek için üye tam sayısının salt çoğunluğu (301) gerekir.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: '4 Denetim Aracı (2017 Sonrası)', items: [
          { k: 'Yazılı Soru', b: '15 GÜN', v: 'CB Yardımcıları ve Bakanlara sorulur; en geç 15 günde yazılı cevap.' },
          { k: 'Meclis Araştırması', v: 'Belirli konuda bilgi edinmek için inceleme.' },
          { k: 'Genel Görüşme', v: 'Toplumu ilgilendiren konunun Genel Kurulda görüşülmesi.' },
          { k: 'Meclis Soruşturması', b: '301 / 360 / 400', v: 'Önerge: 301 • Kurul: 360 • Yüce Divan: 400 (CB, CBY, Bakanlar).' },
        ] })}
      </div>
    `,
  }),

  // M-03
  pageFrame({
    code: 'M-03', num: 3, section: 'Anayasa — Yürütme (m.101–127)',
    title: 'Cumhurbaşkanı, CBK, Yönetmelik, DDK, MGK & OHAL',
    subtitle: 'Tek başlı yürütme, normlar hiyerarşisi ve olağanüstü hâl yönetimi',
    mnemonic: '**CBK = Sadece Yürütme!** (**S**osyal haklar hariç Kişi/Siyasi haklarda CBK **ÇIKMAZ**, **K**anunla çatışırsa **K**anun üstündür!)',
    scenario: 'Kanun ile **CBK** aynı konuda çelişirse **Kanun** kazanır; **Meclis** aynı konuda kanun çıkarırsa CBK hükümsüz olur. **OHAL**\'de ise her ikisi de tek elde: en çok **6 ay** ilan, **4 ay** uzatma!',
    trap: 'Sınavda sık sorulur: **DDK** (Devlet Denetleme Kurulu) **yargı organlarını** denetleyemez! **Sıkıyönetim** 2017 değişikliğiyle Anayasadan **KALDIRILMIŞTIR**.',
    bodyHtml: `
      ${rootHub('CUMHURBAŞKANI (DEVLETİN VE YÜRÜTMENİN BAŞI)', '40 yaş • Yükseköğrenim • 5 yıl • En fazla 2 dönem (TBMM 360 ile yenilerse 3. kez aday)')}
      ${svgHubConnectors(4, ['#1E3A5F', '#C9A227', '#059669', '#BE123C'])}
      <div class="grid g4">
        ${branchCard({ num: '1', tone: 'navy', title: 'Cumhurbaşkanlığı Kararnamesi', items: [
          { k: 'Konu Sınırı', v: 'Yürütme yetkisine ilişkin konularda çıkarılabilir.' },
          { k: 'Yasak Alanlar', b: 'ÇIKMAZ', v: 'Kişi hakları (m.12–40) ve siyasi haklar (m.66–74) ile kanunla açıkça düzenlenen alanlar.' },
          { k: 'Üstünlük', v: 'Kanunla farklı hükümde kanun uygulanır; TBMM kanun çıkarırsa CBK hükümsüzleşir.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Adaylık & Vekâlet', items: [
          { k: 'Aday Gösterme', b: '100.000', v: 'Siyasi parti grupları, %5 oy alan partiler veya en az 100.000 seçmen.' },
          { k: 'Seçim Yeterlilik', v: 'İlk tur salt çoğunluk (%50+1); yoksa 2. pazar en çok oy alan 2 aday.' },
          { k: 'Vekâlet', v: 'Hastalık/yurt dışı/boşalmada Cumhurbaşkanı Yardımcısı vekâlet eder (45 günde seçim).' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'DDK & MGK', items: [
          { k: 'DDK (Bağlı)', b: 'YARGI HARİÇ', v: 'CB\'ye bağlı; idari soruşturma, inceleme, araştırma yapar (TSK dâhil; yargı hariç).' },
          { k: 'MGK (Danışma)', b: '2 AYDA 1', v: 'Başkan: CB • Gündem: CB (CBY + Genelkurmay önerisiyle) • Kararlar tavsiye niteliğinde.' },
          { k: 'Yönetmelik', v: 'CB, Bakanlıklar ve kamu tüzel kişileri çıkarır.' },
        ] })}
        ${branchCard({ num: '4', tone: 'rose', title: 'OHAL (m.119)', items: [
          { k: 'İlan & Süre', b: '6 AY', v: 'CB en fazla 6 ay ilan eder; aynı gün Resmî Gazete + TBMM onayı.' },
          { k: 'Uzatma', b: '4 AY', v: 'TBMM her defasında en fazla 4 ay uzatır (savaşta süre aranmaz).' },
          { k: 'OHAL CBK', v: 'Kanun hükmündedir; 3 ayda TBMM\'de görüşülür, yoksa yürürlükten kalkar.' },
        ] })}
      </div>
    `,
  }),

  // M-04
  pageFrame({
    code: 'M-04', num: 4, section: 'Anayasa — Yargı (m.138–160)',
    title: '6 Yüksek Yargı / Anayasal Organ Tek Bakışta',
    subtitle: 'AYM • Danıştay • Yargıtay • Sayıştay • HSK • YSK üye sayısı ve görev karşılaştırması',
    mnemonic: '**A-15 • H-13 • Y-11 • D-3/4** (AYM: **15** üye / 12 yıl • HSK: **13** üye / 4 yıl • YSK: **11** üye • Danıştay: **3/4** HSK, **1/4** CB)',
    scenario: 'Kanun iptali için **AYM (15)**, idari dava için **Danıştay**, adli dava için **Yargıtay**, bütçe/mali denetim için **Sayıştay**, hâkim ataması için **HSK (13)**, seçim için **YSK (11)** kapısını çal!',
    trap: '**Sayıştay** ve **YSK** yüksek mahkeme olarak sayılmasa da **kararları kesindir**! **AYM**\'ye bireysel başvuruda süre kesinleşmeden itibaren **30 gün**dür.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Anayasa Mahkemesi (AYM)', items: [
          { k: 'Üye & Görev', b: '15 ÜYE / 12 YIL', v: '3 üye TBMM + 12 üye CB seçer (yeniden seçilemez; 65 yaş).' },
          { k: 'Norm Denetimi', v: 'Şekilden 10 gün • Esastan 60 gün • Anayasa değ. sadece şekilden.' },
          { k: 'Bireysel & Parti', v: 'Bireysel başvuru: 30 gün • Yüce Divan • Parti kapatma (2/3).' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Danıştay (İdari Yargı)', items: [
          { k: 'Üye Seçimi', b: '3/4 + 1/4', v: 'Üyelerin 3/4\'ünü HSK, 1/4\'ünü Cumhurbaşkanı seçer.' },
          { k: 'Başkan & Başsavcı', v: 'Genel Kurul kendi içinden 4 yıllığına seçer.' },
          { k: 'Görev', v: 'İdari yargının son inceleme mercii; kamu hizmeti imtiyaz şartlaşmaları.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Yargıtay (Adli Yargı)', items: [
          { k: 'Üye Seçimi', b: 'TAMAMI HSK', v: 'Üyelerin tamamını HSK seçer (adli yargı son mercii).' },
          { k: 'Cumhuriyet Başsavcısı', v: 'Yargıtay\'ın 5 adayından Cumhurbaşkanı 4 yıllığına seçer.' },
          { k: 'Görev', v: 'Adli mahkeme kararlarının temyiz incelemesi ve parti kapatma davası.' },
        ] })}
        ${branchCard({ num: '4', tone: 'indigo', title: 'Sayıştay (Malî Denetim)', items: [
          { k: 'Seçim', b: 'TBMM', v: 'Başkan ve üyelerini TBMM seçer; TBMM adına denetim.' },
          { k: 'Kapsam', v: 'Merkezî yönetim + sosyal güvenlik kurumlarının gelir-gider-malları.' },
          { k: 'Kararlar', b: 'KESİN', v: 'Kararlarına karşı yargı yolu kapalı; 15 günde bir kez düzeltme.' },
        ] })}
        ${branchCard({ num: '5', tone: 'teal', title: 'HSK (Hâkimler ve Savcılar Kurulu)', items: [
          { k: 'Üye Yapısı', b: '13 ÜYE / 4 YIL', v: 'Başkan: Adalet Bakanı + Bakan Yrd. (2) + 4 üye CB + 7 üye TBMM.' },
          { k: 'Daireler', v: '2 daire hâlinde çalışır.' },
          { k: 'Yargı Yolu', v: 'Meslekten çıkarma dışındaki kararlara yargı yolu kapalı.' },
        ] })}
        ${branchCard({ num: '6', tone: 'rose', title: 'YSK (Yüksek Seçim Kurulu)', items: [
          { k: 'Üye Yapısı', b: '11 ÜYE', v: '7 asıl + 4 yedek • 6\'sı Yargıtay, 5\'i Danıştay\'dan seçilir.' },
          { k: 'Görev', v: 'Seçimlerin yönetimi, denetimi ve tutanakların kabulü.' },
          { k: 'Kararlar', b: 'KESİN', v: 'YSK kararlarına karşı hiçbir yargı merciine başvurulamaz.' },
        ] })}
      </div>
    `,
  }),

  // M-05
  pageFrame({
    code: 'M-05', num: 5, section: '657 DMK m.1–98',
    title: '657 DMK: İstihdam, Sınıflar, Adaylık & Çekilme',
    subtitle: '3 temel ilke, 3 istihdam şekli, 12 hizmet sınıfı, adaylık (1–2 yıl) ve yeniden atanma',
    mnemonic: '**K-L-S** (3 Temel İlke: **K**ariyer • **L**iyakat • **S**ınıflandırma)  |  **Çekilme Bekleme:** Usullü **6 ay** • Usulsüz **1 yıl** • Devir-teslimsiz **3 yıl** • Olağanüstü **Asla!**',
    scenario: 'Aynı yerdeki göreve **ertesi iş günü**, başka yerdeki göreve **15 gün** içinde başlamazsan ataman iptal olur; istifa ederken haber verirsen **6 ay**, bırakıp gidersen **1 yıl**, zimmet devretmezsen **3 yıl** beklersin.',
    trap: '**4/C Geçici Personel** 657\'den **kaldırılmıştır (mülga)**! Güncel istihdam şekilleri **Memur (4/A)**, **Sözleşmeli Personel (4/B)** ve **İşçiler (4/D)** olmak üzere **3 tanedir**.',
    bodyHtml: `
      <div class="grid g4">
        ${branchCard({ num: '1', tone: 'navy', title: 'Temel İlkeler & İstihdam', items: [
          { k: '3 Temel İlke', b: 'K-L-S', v: 'Sınıflandırma, Kariyer, Liyakat.' },
          { k: '3 İstihdam Şekli', v: 'Memur (4/A) • Sözleşmeli (4/B) • İşçiler (4/D). (4/C mülga!)' },
          { k: '12 Hizmet Sınıfı', v: 'GİH, THS, SHS, EÖHS, AH, EHS, JHS, SGHS, DH, YH, MİAH, MİT.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Ödevler & Yasaklar', items: [
          { k: 'Mal Bildirimi', b: '0 ve 5', v: 'Sonu 0 ve 5 ile biten yıllarda (en geç Şubat sonu).' },
          { k: 'Toplu Eylem / Greve Katılma', v: 'Yasaktır; ticaret ve siyasi parti üyeliği yasak.' },
          { k: 'Hediye Alma & Çıkar', v: 'Göreviyle ilgili hediye alma ve menfaat sağlama yasak.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Adaylık & Göreve Başlama', items: [
          { k: 'Adaylık Süresi', b: '1 – 2 YIL', v: 'En az 1 yıl, en çok 2 yıl (bu sürede başka kuruma nakil yok).' },
          { k: 'Adaylık İlişik Kesme', v: '3 yıl süreyle tekrar Devlet memurluğuna alınmazlar.' },
          { k: 'Göreve Başlama', b: 'ERTESİ / 15 GÜN', v: 'Aynı yerde ertesi iş günü; başka yerde 15 gün (mehil müddeti).' },
        ] })}
        ${branchCard({ num: '4', tone: 'rose', title: 'Çekilme & Bekleme Süreleri', items: [
          { k: 'Usullü Çekilme', b: '6 AY', v: 'Yerine gelen beklenir veya 1 ay bekleyip amire haber vererek ayrılır.' },
          { k: 'Usulsüz Çekilme', b: '1 YIL', v: 'Haber vermeden ayrılma (çekilmiş sayılma: 10 gün izinsiz devamsızlık).' },
          { k: 'Devir-Teslimsiz', b: '3 YIL', v: 'Devir-teslim yükümlülüğüne uymayanlar.' },
          { k: 'Olağanüstü Hâl', b: 'ASLA', v: 'OHAL/seferberlik/savaşta izinsiz çekilen bir daha alınmaz.' },
        ] })}
      </div>
    `,
  }),

  // M-06
  pageFrame({
    code: 'M-06', num: 6, section: '657 DMK m.99–108',
    title: '657 DMK: Tüm İzin Türleri & Süreleri Tek Tablo',
    subtitle: 'Yıllık, mazeret, süt, hastalık, refakat ve aylıksız izinlerin kesin süreleri',
    mnemonic: '**Yıllık: 20/30** • **Evlilik/Ölüm: 7** • **Babalık: 10** • **Analık: 8+8 (16)** • **Refakat: 3+3 Ay** • **Aylıksız: 24 Ay (Doğum)**',
    scenario: 'Çocuk doğduğunda anne **8+8=16 hafta** (+ çoğul gebelikte 2 hafta), baba **10 gün**, süt izni ilk 6 ay **3 saat** / ikinci 6 ay **1,5 saat**; isterse **24 ay** aylıksız izin alabilir!',
    trap: 'Mazeret izinleri: **Babalık 10 gün**, **Evlilik 7 gün**, **Ölüm 7 gün** (karıştırılır!). Refakat izni **3 ay** + gerekirse **1 kat (3 ay daha) = en çok 6 ay**dır.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Yıllık & Mazeret İzinleri', items: [
          { k: 'Yıllık İzin', b: '20 / 30 GÜN', v: '1–10 yıl arası 20 gün • 10 yıldan fazla 30 gün (+ gidiş-dönüş 2\'şer gün).' },
          { k: 'Babalık İzni', b: '10 GÜN', v: 'Eşinin doğum yapması hâlinde istek üzerine.' },
          { k: 'Evlilik & Ölüm İzni', b: '7 GÜN', v: 'Kendisinin/çocuğunun evlenmesi veya yakınlarının ölümü.' },
          { k: 'Amir Mazeret İzni', b: '10 + 10 GÜN', v: '10 gün verilebilir; zarurette 10 gün daha (yıllık izinden düşülür; öğretmen hariç).' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Analık, Süt & Engelli Çocuk İzni', items: [
          { k: 'Analık İzni', b: '8 + 8 HAFTA', v: 'Doğumdan önce 8 + sonra 8 hafta (çoğul gebelikte +2 hafta).' },
          { k: 'Süt İzni', b: '3 / 1,5 SAAT', v: 'İlk 6 ayda günde 3 saat • İkinci 6 ayda günde 1,5 saat.' },
          { k: 'Engelli Çocuk İzni', b: '10 GÜN', v: 'En az %70 engelli/süreğen hastalıklı çocuk için yılda 10 gün.' },
          { k: 'Evlat Edinme', b: '8 HAFTA', v: '3 yaşını doldurmamış çocuğu evlat edinenlere 8 hafta.' },
        ] })}
        ${branchCard({ num: '3', tone: 'gold', title: 'Hastalık, Refakat & Aylıksız İzin', items: [
          { k: 'Ağır Hastalık (Kanser/Verem)', b: '18+18 AY', v: '18 aya kadar; iyileşmezse 1 kat uzatılır → hâlâ iyileşmezse emeklilik.' },
          { k: 'Diğer Hastalıklar', b: '12+12 AY', v: '12 aya kadar; iyileşmezse 1 kat uzatılır.' },
          { k: 'Refakat İzni', b: '3 + 3 AY', v: 'Aylık/özlük hakları korunarak 3 ay (+ 1 kat uzatma).' },
          { k: 'Aylıksız İzin (Doğum)', b: '24 AY', v: 'İsteğe bağlı 5 yıl hizmet sonrası toplam 1 yıl (en çok 2 defada).' },
        ] })}
      </div>
    `,
  }),

  // M-07
  pageFrame({
    code: 'M-07', num: 7, section: '657 DMK m.124–145',
    title: '657 DMK: 5 Disiplin Cezası, Zamanaşımı & Uzaklaştırma',
    subtitle: 'Uyarma → Kınama → Aylıktan Kesme → Kademe Durdurma → İhraç merdiveni',
    mnemonic: '**U-K-A-K-İ** (5 Ceza)  |  **Silinme: 5 – 5 – 10 – 10 – Silinmez!**  |  **Savunma: En az 7 gün • İtiraz: 7 gün • Soruşturma Başlama: 1 ay (ihraçta 6 ay)**',
    scenario: 'Hafif iki ceza (**Uyarma/Kınama**) **5 yılda**, orta iki ceza (**Aylıktan Kesme/Kademe**) **10 yılda** özlükten silinir; **Memurluktan Çıkarma** ise hiç silinmez! Karardan önce en az **7 gün savunma** şarttır.',
    trap: 'Sınavda en sık çıkan detay: **Görevden uzaklaştırma** bir **disiplin cezası değil**, ihtiyati tedbirdir! Süresi disiplin soruşturmasında en çok **3 ay** (maaşının **2/3\'ü** ödenir).',
    bodyHtml: `
      <div class="flow-5" style="margin-bottom:10px;">
        ${[
          ['1. Uyarma', '5 Yılda Silinir', 'Disiplin Amiri', 'emerald'],
          ['2. Kınama', '5 Yılda Silinir', 'Disiplin Amiri', 'teal'],
          ['3. Aylıktan Kesme', '10 Yılda • 1/30–1/8', 'Disiplin Amiri', 'gold'],
          ['4. Kademe Durdurma', '10 Yılda • 1–3 Yıl', 'Disiplin Kurulu + Atamaya Yetkili', 'indigo'],
          ['5. İhraç (Çıkarma)', 'ASLA Silinmez', 'Yüksek Disiplin Kurulu', 'rose'],
        ].map(([t, s, a, tn]) => `<div class="mini-card" style="border-top:4px solid ${TONES[tn].border}; background:#FFF;"><div class="mc-title" style="color:${TONES[tn].text};">${t}</div><div class="mc-badge" style="background:${TONES[tn].bg}; color:${TONES[tn].text};">${s}</div><div class="mc-desc"><strong>Yetkili:</strong> ${a}</div></div>`).join('')}
      </div>
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Süreler, Savunma & Zamanaşımı', items: [
          { k: 'Soruşturmaya Başlama', b: '1 AY / 6 AY', v: 'Fiilin öğrenilmesinden itibaren 1 ay (ihraçta 6 ay).' },
          { k: 'Ceza Verme Zamanaşımı', b: '2 YIL', v: 'Fiilin işlendiği tarihten itibaren 2 yıl içinde ceza verilmezse düşer.' },
          { k: 'Savunma & İtiraz', b: '7 GÜN', v: 'Savunma süresi en az 7 gün; itiraz süresi tebliğden 7 gün (30 günde karar).' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Görevden Uzaklaştırma (m.137–145)', items: [
          { k: 'Hukuki Niteliği', b: 'TEDBİR', v: 'Ceza değil, kamu hizmetinin gerektirdiği ihtiyati tedbirdir.' },
          { k: 'Süre & Maaş', b: '3 AY / 2/3', v: 'Disiplin soruşturmasında en fazla 3 ay; aylığın 2/3\'ü ödenir.' },
          { k: 'İade Hâli', v: 'Aklanma/soruşturma düşerse kesilen 1/3 maaş geri ödenir.' },
        ] })}
      </div>
    `,
  }),

  // M-08
  pageFrame({
    code: 'M-08', num: 8, section: '222 Sayılı Kanun m.1–84',
    title: '222 Sayılı İlköğretim ve Eğitim Kanunu',
    subtitle: 'Mecburi öğrenim çağı (6–14), kayıt-devam, idari para cezaları, 100 m kuralı ve %70/%30 ödenek',
    mnemonic: '**m.77 Ödenek = %70 Yapım / %30 Küçük Onarım**  |  **Cezalar: 15 TL/gün (Devamsızlık) • 500 TL (Göndermeme) • 100 TL (İzinsiz)**  |  **100 m Yasağı**',
    scenario: 'Çocuk **72 ayını** 31 Aralık\'ta bitirince okula başlar. **100 m** yakınında meyhane açılamaz. Okula ayrılan özel fasıl ödeneğinin **%70\'i büyük yapıma**, **%30\'u küçük onarım ve genel giderlere** gider.',
    trap: '**%70 / %30 oranını ters çevirmeyin!** %70 → m.78(a) yapım, tadil, esaslı onarım, donatım, istimlak; %30 → m.78(b) küçük onarım ve genel giderlerdir.',
    bodyHtml: `
      <div class="grid g4">
        ${branchCard({ num: '1', tone: 'navy', title: 'Çağ & Kurum Türleri', items: [
          { k: 'Mecburi Çağ', b: '6–14 YAŞ', v: 'Kayıt yılı 31 Aralık\'ta 72 ayını dolduranlar (14 bitirilen yıl sonu).' },
          { k: 'Mecburi Kurumlar', v: 'Gündüzlü, pansiyonlu, YİBO, gezici okullar, yetiştirici sınıflar.' },
          { k: 'İsteğe Bağlı', v: 'Okul öncesi eğitim kurumları ve tamamlayıcı sınıflar.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Kayıt & Devam (m.46–59)', items: [
          { k: 'Ders Yılı & Tatil', v: 'Ders yılı en az 180 iş günü; öğretmen izni yaz tatilinde.' },
          { k: 'Veliye İzin', b: '15 GÜN', v: 'Zorunlu hâlde yılda 15 günü geçmeyen izin verilebilir.' },
          { k: 'İlköğretim Haftası', v: 'Eylül ayının 3. haftası kutlanır; okul mevcudu en fazla 40 öğrenci.' },
        ] })}
        ${branchCard({ num: '3', tone: 'rose', title: 'İdari Para Cezaları', items: [
          { k: 'Her Devamsız Gün', b: '15 TL', v: 'Bildirime rağmen göndermeyene her gün için 15 TL.' },
          { k: 'Hâlâ Göndermeme', b: '500 TL', v: 'Cezaya rağmen göndermeyen veya sebep bildirmeyen veliye.' },
          { k: 'Bilgi Vermeme', b: '100 TL', v: 'Okula geç kayıt / bilgi vermeyen veliye 100 TL; çalıştıranlara 400–1000 TL.' },
        ] })}
        ${branchCard({ num: '4', tone: 'gold', title: 'Arsa & Ödenek (m.60–83)', items: [
          { k: '100 Metre Kuralı', b: '100 m', v: 'Meyhane, kahvehane, elektronik oyun yeri vb. en az 100 m uzakta.' },
          { k: 'Uygulama & Gelir', v: 'Uygulama bahçesi 2–10 dekar • Gelir arazisi en çok 50 dekar.' },
          { k: 'm.77 Dağılımı', b: '%70 / %30', v: '%70 yapım-donatım-istimlak • %30 küçük onarım ve genel gider.' },
        ] })}
      </div>
    `,
  }),

  // M-09
  pageFrame({
    code: 'M-09', num: 9, section: '1739 Sayılı Kanun m.1–58',
    title: '1739 Sayılı Millî Eğitim Temel Kanunu (14 İlke & Kademeler)',
    subtitle: 'Türk Millî Eğitiminin 14 temel ilkesi, örgün/yaygın eğitim yapısı ve güncel m.50/A – m.58',
    mnemonic: '**G-F-Y-E-S-F-B-K-H-A-D-B-P-O** → Öne Çıkan: **Genellik & Eşitlik (m.4)** • **Yöneltme (m.6)** • **Laiklik (m.12)** • **Karma Eğitim (m.15)**',
    scenario: 'Örgün eğitim 4 basamaklı bir merdivendir: **Okul Öncesi → İlköğretim → Ortaöğretim → Yükseköğretim**. Yaygın eğitim (Halk Eğitimi, çıraklık) ise bu merdivenin yanında/dışında ömür boyu sürer.',
    trap: '1739\'da **m.43 ve m.45 (öğretmen nitelikleri) 7354 sayılı Kanunla MÜLGA**dır! Öğretmen izinleri **m.50/A**\'da, diğer bakanlık okullarının **denkliğini iptal** yetkisi **m.58**\'dedir.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '14', tone: 'navy', title: 'Türk Millî Eğitiminin 14 Temel İlkesi (m.4–17)', items: [
          { k: 'm.4–7', v: 'Genellik ve Eşitlik • Ferdin ve Toplumun İhtiyaçları • Yöneltme • Eğitim Hakkı.' },
          { k: 'm.8–11', v: 'Fırsat ve İmkân Eşitliği • Süreklilik • Atatürk İnkılap ve İlkeleri/Milliyetçiliği • Demokrasi Eğitimi.' },
          { k: 'm.12–14', v: 'Laiklik • Bilimsellik • Planlılık.' },
          { k: 'm.15–17', v: 'Karma Eğitim • Okul ile Ailenin İş Birliği • Her Yerde Eğitim.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'Örgün vs. Yaygın + Güncel Maddeler', items: [
          { k: '4 Örgün Kademe', b: 'm.18–39', v: 'Okul Öncesi (isteğe bağlı) • İlköğretim (mecburi) • Ortaöğretim • Yükseköğretim.' },
          { k: 'Yaygın Eğitim', b: 'm.40–42', v: 'Örgün eğitim yanında veya dışında (Halk Eğitimi Merkezi vb.).' },
          { k: 'Öğretmen İzinleri', b: 'm.50/A', v: '2 hafta+ kesinti/rehberlik görevinde izin kısaltılabilir; en az 1 ay.' },
          { k: 'Diğer Bakanlık Okulları', b: 'm.58', v: 'MEB gözetim-denetiminde; uygun olmayanların denkliğini MEB iptal eder.' },
        ] })}
      </div>
    `,
  }),

  // M-10
  pageFrame({
    code: 'M-10', num: 10, section: '3071 Sayılı Kanun m.1–8',
    title: '3071 Dilekçe Hakkı Kanunu (Şartlar & 30 vs. 60 Gün)',
    subtitle: 'Zorunlu unsurlar, incelenemeyecek dilekçeler, idari makamlar (30 gün) ve TBMM (60 gün)',
    mnemonic: '**İdare = 30 GÜN** • **TBMM Dilekçe Komisyonu = 60 GÜN**  |  **3 Zorunlu Unsur: Ad-Soyad + İmza + İş/İkametgâh Adresi**',
    scenario: 'Veli okula imzasız ve adressiz şikâyet bırakırsa incelenmez (**m.6**). Eksiksiz dilekçe yanlış makama geldiyse yetkili makama gönderilir ve **en geç 30 gün** içinde gerekçeli cevap verilir!',
    trap: '4982 **Bilgi Edinme** süresi **15 iş günü** (başka kurumda 30 iş günü); 3071 **Dilekçe Hakkı** süresi ise **30 gün** (TBMM\'de **60 gün**)dür!',
    bodyHtml: `
      <div class="flow-3" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. ZORUNLU ŞARTLAR (m.4)</strong><span>Ad-soyad • İmza • İş/ikametgâh adresi</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8; border-color:#C9A227;"><strong>2. İDARİ MAKAM (m.7)</strong><span>En geç 30 gün içinde gerekçeli cevap</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>3. TBMM KOMİSYONU (m.8)</strong><span>60 günde karar • Kurumlar 30 günde bilgi verir</span></div>
      </div>
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'rose', title: 'İncelenemeyecek Dilekçeler (m.6)', items: [
          { k: 'Konusuz / Soyut', v: 'Belli bir konuyu ihtiva etmeyen dilekçeler.' },
          { k: 'Yargı Görevi', v: 'Yargı mercilerinin görevine giren konular.' },
          { k: 'Eksik Unsur', v: 'm.4\'teki şartlardan (ad-soyad, imza, adres) herhangi birini taşımayanlar.' },
        ] })}
        ${branchCard({ num: '2', tone: 'indigo', title: 'Yabancılar & Yanlış Makam (m.3, m.5)', items: [
          { k: 'Yabancı Uyruklular', b: '2 ŞART', v: 'Türkiye\'de ikamet + **Karşılıklılık (mütekabiliyet)** + **Türkçe** yazılması.' },
          { k: 'Yanlış Makama Başvuru', v: 'İdari makam dilekçeyi derhâl yetkili makama gönderir ve dilekçe sahibine bildirir.' },
        ] })}
      </div>
    `,
  }),

  // M-11
  pageFrame({
    code: 'M-11', num: 11, section: '4483 Sayılı Kanun m.1–16',
    title: '4483 Memurların Yargılanması (İzin Mercileri & Süreler)',
    subtitle: 'Görev sebebiyle işlenen suçlarda ön inceleme, 30+15 gün karar ve 10 gün itiraz zinciri',
    mnemonic: '**30 + 15 = 45 GÜN** (Karar Süresi)  •  **10 GÜN** (İtiraz Süresi)  •  **3 AY** (Danıştay/BİM Kesin Karar)',
    scenario: 'İlçedeki okul müdürü görevinden dolayı suçlanırsa **Kaymakam** izin verir (en çok **30+15 gün**); karara **10 gün** içinde **Bölge İdare Mahkemesi**\'ne itiraz edilir, **3 ayda** kesin karar çıkar!',
    trap: '**Ağır cezayı gerektiren suçüstü hâli** ve **4483 dışı özel kanun suçları** (ör. 3628 sayılı Mal Bildirimi/Rüşvet) 4483\'e **tabi DEĞİLDİR**, savcı doğrudan soruşturur!',
    bodyHtml: `
      <div class="flow-4" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. İHBAR / ŞİKÂYET</strong><span>Savcı sadece kaybolacak delilleri toplar</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8; border-color:#C9A227;"><strong>2. ÖN İNCELEME</strong><span>Yetkili merci karar: 30 gün (+15 gün)</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FFF1F2; border-color:#BE123C;"><strong>3. İTİRAZ (10 GÜN)</strong><span>Bölge İdare Mah. / Danıştay 2. Daire</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>4. KESİN KARAR</strong><span>En geç 3 ayda kesin (dava/soruşturma)</span></div>
      </div>
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'Soruşturma İzni Vermeye Yetkili Merciler (m.3)', items: [
          { k: 'İlçe Memurları', b: 'KAYMAKAM', v: 'İlçede görevli memur ve kamu görevlileri (okul müdürü/öğretmen dâhil).' },
          { k: 'İl & Merkez İlçe', b: 'VALİ', v: 'İlde ve merkez ilçede görevli memur ve diğer kamu görevlileri.' },
          { k: 'Büyükşehir / Belediye', b: 'İÇİŞLERİ BAK.', v: 'Büyükşehir, il ve ilçe belediye başkanları ve meclis üyeleri.' },
          { k: 'CB / Bakanlık Merkez', b: 'CB / BAKAN', v: 'Cumhurbaşkanına bağlı üst düzey ve bakanlık merkez görevlileri.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'İtiraz Mercileri & Ast-Üst (m.9–10)', items: [
          { k: 'Üst Düzey Kararlar', b: 'DANIŞTAY 2.', v: 'CB, TBMM Başkanı, Bakan, İçişleri Bakanı izin kararlarına itiraz.' },
          { k: 'Vali / Kaymakam Kararı', b: 'BİM', v: 'İl/ilçe kararlarına yargı çevresindeki Bölge İdare Mahkemesi bakar.' },
          { k: 'Ast-Üst Birlikte Suç', v: 'ÜSTÜN MERCİİ', v: 'İzin yetkisi üstün bağlı olduğu mercie aittir.' },
        ] })}
      </div>
    `,
  }),

  // M-12
  pageFrame({
    code: 'M-12', num: 12, section: '4688 Sayılı Kanun m.1–42',
    title: '4688 Sendikalar ve Toplu Sözleşme Kanunu',
    subtitle: '11 hizmet kolu, şube açma (400 üye), üyelik güvenceleri ve Hakem Kurulu',
    mnemonic: '**11 Hizmet Kolu** • **Şube: 400 Üye** • **Çekilme: 30 Gün** • **Üye Tespiti: 15 Mayıs** • **Görüşme: Ağustos İlk İş Günü** • **Hakem: 11 Üye / 5 Gün**',
    scenario: 'Sendikalar **15 Mayıs**\'ta üye sayılarını sayar; **Ağustos\'un ilk iş günü** masaya oturur; uzlaşmazlarsa **11 üyeli Kamu Görevlileri Hakem Kurulu** **5 gün** içinde **kesin** karar verir!',
    trap: '4688\'de sendikalara **grev hakkı YOKTUR**! Ayrıca **okul müdürleri** dâhil 100\'den fazla personeli olan kurumların en üst amirleri ve **müfettişler** üye olamaz.',
    bodyHtml: `
      <div class="grid g4">
        ${branchCard({ num: '1', tone: 'navy', title: 'Kuruluş & Hizmet Kolu', items: [
          { k: '11 Hizmet Kolu', v: 'Eğitim, öğretim ve bilim hizmetleri 1 numaralı hizmet koludur.' },
          { k: 'Konfederasyon', b: '5 SENDİKA', v: 'En az 5 değişik hizmet kolundaki sendika bir araya gelerek kurar.' },
          { k: 'Şube Açma', b: '400 ÜYE', v: 'Şube kurulabilmesi için en az 400 üye gerekir.' },
        ] })}
        ${branchCard({ num: '2', tone: 'rose', title: 'Üye Olamayacaklar (m.15)', items: [
          { k: 'Yönetici & Denetim', v: 'Bakan yrd., genel müdür, daire başkanı, teftiş/denetim elemanları.' },
          { k: 'Güvenlik & Yargı', v: 'TSK, emniyet, jandarma, hâkim-savcılar, MİT, ceza infaz.' },
          { k: 'Çekilme Süresi', b: '30 GÜN', v: 'Başvurudan 30 gün sonra geçerli olur (yeni üyeliğe eski sona erince).' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Temsilci & Kurul (m.21–23)', items: [
          { k: 'Kurum İdari Kurulu', b: 'NİSAN–EKİM', v: 'Yılda 2 kez (Nisan ve Ekim aylarında) toplanır.' },
          { k: 'İşyeri Temsilcisi', v: 'Yetkili sendikaca atanır; haftalık 4 saat izinli sayılır.' },
          { k: 'Gelir & Yasak', v: 'Siyasi parti faaliyeti, ticaret ve grev yasaktır.' },
        ] })}
        ${branchCard({ num: '4', tone: 'gold', title: 'Toplu Sözleşme & Hakem', items: [
          { k: 'Süre & Tarih', b: '2 YIL', v: '15 Mayıs üye tespiti → Ağustos ilk iş günü görüşme başlar.' },
          { k: 'Hakem Kurulu', b: '11 ÜYE', v: 'Uzlaşmazlıkta 3 iş gününde başvuru → 5 günde KESİN karar.' },
          { k: 'Kapsam', v: 'Mali ve sosyal haklar (aylık, ek ders, tazminat, ikramiye).' },
        ] })}
      </div>
    `,
  }),

  // M-13
  pageFrame({
    code: 'M-13', num: 13, section: '5018 Sayılı Kanun m.1–74',
    title: '5018 Kamu Malî Yönetimi: Bütçe & Görevler Ayrılığı',
    subtitle: '4 cetvel, bütçe takvimi, Harcama Yetkilisi–Gerçekleştirme–Muhasebe üçgeni ve kamu zararı',
    mnemonic: '**3 KİŞİLİK AYRILIK: Harcama (Müdür) • Gerçekleştirme (Müdür Yrd.) • Muhasebe (Sayman)**  |  **Kamu Zararı Zamanaşımı: 10 YIL**',
    scenario: 'Okulda alım emrini **Harcama Yetkilisi (Müdür)** verir, faturayı ve muayeneyi **Gerçekleştirme Görevlisi** düzenler, ödemeyi **Muhasebe Yetkilisi** yapar — **Harcama ile Muhasebe aynı kişide birleşemez!**',
    trap: 'Merkezî Yönetim Bütçe Kanunu teklifi, mali yılbaşından en az **75 gün önce** (en geç **17 Ekim**) TBMM\'ye sunulur; **Sayıştay** dış denetim, **İç Denetçi** iç denetim yapar.',
    bodyHtml: `
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Görevler Ayrılığı Üçgeni', items: [
          { k: 'Harcama Yetkilisi', b: 'TALİMAT', v: 'Bütçeyle ödenek tahsis edilen her birimin en üst yöneticisi (Okul/İlçe Müdürü).' },
          { k: 'Gerçekleştirme Görevlisi', b: 'BELGE', v: 'İşin yaptırılması, mal/hizmet teslimi ve ödeme emri belgesini düzenleme.' },
          { k: 'Muhasebe Yetkilisi', b: 'ÖDEME', v: 'Gelir tahsili, ödeme, kayıt ve raporlama (sertifikalı görevli).' },
        ], note: 'Harcama yetkilisi ile muhasebe yetkilisi görevi aynı kişide birleşemez!' })}
        ${branchCard({ num: '2', tone: 'gold', title: '4 Cetvel & Bütçe Takvimi', items: [
          { k: 'I – IV Sayılı Cetveller', v: 'I Genel (MEB) • II Özel (Ünv.) • III Düzenleyici (RTÜK) • IV Sosyal Güv.' },
          { k: 'TBMM\'ye Sunuş', b: '75 GÜN ÖNCE', v: 'Mali yılbaşından 75 gün önce (17 Ekim) sunulur.' },
          { k: 'Kesin Hesap', b: '6 AY', v: 'Mali yıl sonundan itibaren 6 ay içinde (Haziran sonu) sunulur.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Denetim & Kamu Zararı', items: [
          { k: 'İç Kontrol / İç Denetim', v: 'Üst yöneticiye bağlı iç denetçiler; ön mali kontrol ise mali hizmetler biriminde.' },
          { k: 'Dış Denetim', b: 'SAYIŞTAY', v: 'TBMM adına düzenlilik ve performans denetimi.' },
          { k: 'Kamu Zararı', b: '10 YIL', v: 'Tespit edildiği mali yılı izleyen yılın başından itibaren 10 yılda zamanaşımı.' },
        ] })}
      </div>
    `,
  }),

  // M-14
  pageFrame({
    code: 'M-14', num: 14, section: '5442 Sayılı Kanun m.1–66',
    title: '5442 İl İdaresi Kanunu (Vali vs. Kaymakam)',
    subtitle: 'Mülki idare kuruluş usulleri, yetki genişliği, genel emir ve İl/İlçe İdare Kurulları',
    mnemonic: '**Yetki Genişliği + Genel Emir = SADECE VALİ!**  |  **İl/İlçe Kurma = KANUN** • **Ad Değiştirme = CB / Bakan**',
    scenario: 'Devletin ildeki temsilcisi ve idari yürütme vasıtası **Vali** (*yetki genişliği var*); ilçedeki idari yürütme vasıtası **Kaymakam** (*yetki genişliği yok, genel emir çıkaramaz!*).',
    trap: '**İl ve ilçe kurma/kaldırma/merkez değiştirme → KANUN** ile; **Köy kurma/ad değiştirme → İçişleri Bakanlığı** onayı ile yapılır! **Adli ve askerî teşkilat** Vali/Kaymakam emrinde **DEĞİLDİR**.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({ num: '1', tone: 'navy', title: 'VALİ (İl İdaresi — Yetki Genişliği Var)', items: [
          { k: 'Hukuki Durumu', b: 'TEMSİLCİ', v: 'İlde **Cumhurbaşkanının temsilcisi** ve idari yürütme vasıtası.' },
          { k: 'Atama & Yetki', v: 'Cumhurbaşkanı kararıyla atanır; **yetki genişliği** ilkesinden yararlanır.' },
          { k: 'Genel Emir', b: 'VAR', v: 'Kamu düzeni ve güvenliği için genel emir çıkarabilir; m.66 uyarınca idari ceza.' },
          { k: 'İstisnalar', v: 'Hâkim-savcılar, adli ve askerî birlikler emrinde değildir.' },
        ] })}
        ${branchCard({ num: '2', tone: 'emerald', title: 'KAYMAKAM (İlçe İdaresi — Yetki Genişliği Yok)', items: [
          { k: 'Hukuki Durumu', b: 'YÜRÜTME', v: 'İlçede **Cumhurbaşkanının idari yürütme vasıtası** (temsilcisi DEĞİL!).' },
          { k: 'Atama & Yetki', v: 'Cumhurbaşkanı onayıyla atanır; **yetki genişliği YOKTUR**.' },
          { k: 'Genel Emir', b: 'YOK', v: 'Genel emir çıkaramaz; kanun ve yönetmeliklerin ilanı ve uygulanmasını sağlar.' },
          { k: 'İş Bölümü', v: 'Okul müdürü ve ilçe memurlarının hiyerarşik amiridir (adli/askeri hariç).' },
        ] })}
      </div>
      <div class="bottom-strip" style="margin-top:10px; background:#FDF8E8; border-color:#C9A22788;">
        <div class="strip-item"><strong>Mülki İdare Kuruluş:</strong> İl/İlçe kurma-kaldırma: <strong>Kanun</strong> • İlçenin başka ile bağlanması: <strong>Kanun</strong> • Köy kurma / yer-ad değiştirme: <strong>İçişleri Bakanlığı Onayı</strong> • Bucak (mülga yapı).</div>
      </div>
    `,
  }),

  // M-15
  pageFrame({
    code: 'M-15', num: 15, section: '1 Sayılı CBK m.301–331',
    title: '1 Sayılı CBK: MEB Teşkilatı & Talim ve Terbiye Kurulu',
    subtitle: 'Merkez-taşra-yurt dışı teşkilat, hizmet birimleri, TTKB (m.319) ve Teftiş Kurulu (m.320)',
    mnemonic: '**TTKB = m.319 (1 Başkan + 10 Üye, 4 Yıl)** • **Teftiş = m.320** • **Taşra = m.327** • **7528: ÖYGM → Millî Eğitim Akademisi!**',
    scenario: 'Öğretim programlarını ve ders kitaplarını **Talim ve Terbiye Kurulu (m.319)** inceler; sınavları **ÖDSGM**, dijital/EBA projelerini **YEĞİTEK**, teftişi **Teftiş Kurulu (m.320)** yürütür!',
    trap: '**Öğretmen Yetiştirme ve Geliştirme GM** güncel düzenlemede (**7528 sayılı Kanun**) mülga olup görevleri **Millî Eğitim Akademisi / Personel GM**\'ye devredilmiştir!',
    bodyHtml: `
      ${rootHub('MİLLÎ EĞİTİM BAKANLIĞI (1 SAYILI CBK m.301–331)', 'Bakan • Bakan Yardımcıları • Merkez Teşkilatı • Taşra Teşkilatı (m.327) • Yurt Dışı Teşkilatı (m.328)')}
      ${svgHubConnectors(3, ['#1E3A5F', '#C9A227', '#059669'])}
      <div class="grid g3">
        ${branchCard({ num: '1', tone: 'navy', title: 'Eğitim Genel Müdürlükleri', items: [
          { k: 'Temel / Ortaöğretim', v: 'Okul öncesi-ilköğretim-ortaokul (Temel) • Lise (Ortaöğretim).' },
          { k: 'Mesleki & Din Öğr.', v: 'MTEM (mesleki-teknik) • DÖGM (imam hatip ve din kültürü).' },
          { k: 'Özel Eğt. / HBÖ / ÖÖK', v: 'Özel Eğitim ve Rehberlik • Hayat Boyu Öğrenme • Özel Öğretim Kurumları.' },
        ] })}
        ${branchCard({ num: '2', tone: 'gold', title: 'Destek, Teknoloji & Sınav', items: [
          { k: 'YEĞİTEK / ÖDSGM', v: 'Eğitim teknolojileri ve EBA (YEĞİTEK) • Merkezî sınavlar (ÖDSGM).' },
          { k: 'Personel / Hukuk / SGB', v: 'Personel GM (atama-özlük) • Hukuk Hiz. • Strateji Geliştirme.' },
          { k: 'İnşaat / Bilgi İşlem', v: 'Daire başkanlıkları genel müdürlüğe dönüştürülmüştür.' },
        ] })}
        ${branchCard({ num: '3', tone: 'emerald', title: 'Danışma & Denetim Kurulları', items: [
          { k: 'TTKB (m.319)', b: '1+10 / 4 YIL', v: 'Bilimsel danışma ve inceleme organı; program, kitap ve denklik.' },
          { k: 'Teftiş Kurulu (m.320)', v: 'Eğitim müfettişi/yardımcısı; rehberlik, denetim ve soruşturma.' },
          { k: 'Millî Eğitim Şûrası', v: 'En yüksek danışma kurulu; kararları tavsiye niteliğindedir.' },
        ] })}
      </div>
    `,
  }),

  // M-16
  pageFrame({
    code: 'M-16', num: 16, section: '10 Kanun Tek Bakışta Poster',
    title: 'DEV EZBER POSTERİ: Tüm Mevzuat Süre, Oran & Sayılar',
    subtitle: 'EKYS\'de en çok sorulan tüm gün, ay, yıl, oran ve yeter sayılar tek sayfada',
    mnemonic: '**7–10–15–30–45–60–75** Gün Merdiveni  |  **6–12–18–24–36** Ay Merdiveni  |  **%70 / %30** (222) • **301 / 360 / 400** (TBMM)',
    scenario: 'Sınav günü gözünü kapatıp bu merdiveni say: **7** (savunma/evlilik/ölüm) → **10** (4483 itiraz/babalık) → **15** (nakil/kanun) → **30** (3071 idare/4688) → **45** (4483 karar) → **60** (TBMM dilekçe) → **75** (bütçe)!',
    trap: 'Sınav günü en çok şaşırılan 3 sayı: **3071 = 30/60 gün** (Bilgi edinme 15 iş günü) • **4483 = 30+15 gün karar / 10 gün itiraz** • **5018 = 75 gün önce bütçe!**',
    bodyHtml: `
      <div class="stat-grid-4">
        ${[
          ['7 GÜN', '657 Savunma & İtiraz • Evlilik & Ölüm İzni', 'navy'],
          ['10 GÜN', '4483 İtiraz • 657 Babalık • AYM Şekil İptal', 'rose'],
          ['15 GÜN', '657 Nakil Mehil • CB Kanun Yayımlama • 222 İzin', 'gold'],
          ['30 GÜN', '3071 İdare Cevap • 4688 Çekilme • AYM Bireysel', 'emerald'],
          ['45 GÜN', '4483 En Çok Karar (30+15) • CB Boşalma Seçimi', 'indigo'],
          ['60 GÜN', '3071 TBMM Karar • AYM Esas İptal', 'teal'],
          ['75 GÜN', '5018 Bütçe Sunuş Süresi (17 Ekim)', 'navy'],
          ['3 AY', '4483 İtiraz Kesin Karar • 657 Uzaklaştırma • Refakat', 'rose'],
          ['6 AY', 'OHAL İlk İlan • 657 Usullü Çekilme • İhraç Başlama', 'gold'],
          ['1 YIL', '657 Usulsüz Çekilme • Adaylık Min • Aylıksız (5 Yıl)', 'emerald'],
          ['5 / 10 YIL', '657 Ceza Silinme (U-K: 5 • A-K: 10) • 5018 Zarar: 10', 'indigo'],
          ['%70 / %30', '222 m.77 (%70 Yapım • %30 Küçük Onarım)', 'teal'],
        ].map(([n, d, tn]) => `<div class="poster-card" style="border-top:4px solid ${TONES[tn].border};"><strong style="color:${TONES[tn].text};">${esc(n)}</strong><span>${esc(d)}</span></div>`).join('')}
      </div>
    `,
  }),
];

const INDEX_ITEMS = [
  ['M-01', 'Anayasa: İlkeler & Temel Haklar', true],
  ['M-02', 'Anayasa: Yasama (151–400)', true],
  ['M-03', 'Anayasa: Yürütme, CBK & OHAL', true],
  ['M-04', 'Anayasa: 6 Yüksek Yargı Organı', true],
  ['M-05', '657 DMK: Sınıflar & Çekilme', true],
  ['M-06', '657 DMK: Tüm İzin Süreleri', true],
  ['M-07', '657 DMK: 5 Disiplin Cezası', false],
  ['M-08', '222 İlköğretim Kanunu', false],
  ['M-09', '1739 MEB Temel (14 İlke)', true],
  ['M-10', '3071 Dilekçe Hakkı (30/60)', false],
  ['M-11', '4483 Memurların Yargılanması', false],
  ['M-12', '4688 Sendikalar & Toplu Söz.', false],
  ['M-13', '5018 Kamu Mali Yönetimi', false],
  ['M-14', '5442 Vali vs. Kaymakam', false],
  ['M-15', '1 Sayılı CBK (MEB & TTKB)', true],
  ['M-16', 'DEV Süre, Oran & Sayı Posteri', true],
];

const BACK_COVER_HTML = `
  <section class="page back-page">
    <div class="top-bar">
      <div class="top-left">
        <span class="code-pill" style="background:#C9A227; color:#12243B;">ÖZET</span>
        <span class="sec-pill">Sınav Sabahı 5 Dakikalık Tekrar</span>
        <div class="titles">
          <h1>Tek Bakışta Mevzuat: 16 Hafıza Şifresi &amp; 5 Kritik ÖSYM Tuzağı</h1>
          <p>10 kanun ve CBK\'nın en sık karıştırılan süreleri, yetkili mercileri ve mülga madde uyarıları tek sayfada</p>
        </div>
      </div>
      <div class="top-right">
        <div class="page-num">18 / 18</div>
        <div class="brand-mini">ARKA KAPAK • ÖZET KARTI</div>
      </div>
    </div>

    <div class="back-bottom" style="margin-top:12px;">
      <div class="back-panel" style="border-color:#1E3A5F;">
        <div class="bp-head" style="background:#1E3A5F;">1. 16 MEVZUAT HAFIZA ŞİFRESİ TEK LİSTEDE</div>
        <div class="cheat-grid">
          ${[
            ['M-01', 'K-S-S (Kişi / Sosyal / Siyasi)'],
            ['M-02', '151 • 200 • 301 • 360 • 400'],
            ['M-03', 'CBK = Sosyal hariç, Kanun üstün'],
            ['M-04', 'A-15 • H-13 • Y-11 • D-3/4'],
            ['M-05', 'K-L-S | Çekilme: 6 ay / 1 / 3 yıl'],
            ['M-06', '20/30 • Babalık 10 • Evl/Ölüm 7'],
            ['M-07', 'U-K-A-K-İ | Silinme: 5-5-10-10-Ø'],
            ['M-08', '222: 100 m • %70/%30 • 15/100/500'],
            ['M-09', '1739: 14 İlke • m.50/A • m.58'],
            ['M-10', '3071: İdare 30 • TBMM 60 gün'],
            ['M-11', '4483: 30+15 • 10 gün • 3 ay'],
            ['M-12', '4688: 11 kol • 400 üye • 15 Mayıs'],
            ['M-13', '5018: 3\'lü Ayrılık • 75 gün • 10 yıl'],
            ['M-14', '5442: Yetki Genişliği = Sadece Vali'],
            ['M-15', 'CBK-1: TTKB m.319 • Teftiş m.320'],
            ['M-16', '7-10-15-30-45-60-75 Gün Zinciri'],
          ].map(([c, s]) => `<div class="ch-item"><span>${c}</span><strong>${esc(s)}</strong></div>`).join('')}
        </div>
      </div>

      <div class="back-panel" style="border-color:#BE123C;">
        <div class="bp-head" style="background:#BE123C;">2. EN ÇOK KARIŞTIRILAN 5 MEVZUAT TUZAĞI</div>
        <div class="pair-list">
          <div class="pair-item"><strong>1. Mülga Maddeler:</strong> 657\'de 4/C, 1739\'da m.43/45, Anayasada Sıkıyönetim/Gensoru ve CBK-1\'de ÖYGM <strong>KALDIRILMIŞTIR</strong>!</div>
          <div class="pair-item"><strong>2. 222 m.77 (%70 / %30):</strong> %70 yapım-tadil-donatım-istimlak; %30 küçük onarım ve genel giderlerdir (ters verilmesine dikkat!).</div>
          <div class="pair-item"><strong>3. 3071 vs. 4982 Süreleri:</strong> Dilekçe Hakkı (3071) <strong>30 / 60 gün</strong>; Bilgi Edinme (4982) <strong>15 / 30 iş günü</strong>dür.</div>
          <div class="pair-item"><strong>4. Vali vs. Kaymakam (5442):</strong> <em>Yetki genişliği</em> ve <em>genel emir</em> yalnızca <strong>Vali</strong>dedir; ikisi de adli/askeri makama emir veremez.</div>
          <div class="pair-item"><strong>5. 5018 Görevler Ayrılığı:</strong> <em>Harcama Yetkilisi</em> (talimat) ile <em>Muhasebe Yetkilisi</em> (ödeme) aynı kişide birleşemez!</div>
        </div>
      </div>
    </div>

    <div class="trap-bar" style="background:#EEF3F9; border-color:#1E3A5F55;">
      <span class="trap-badge" style="background:#1E3A5F; color:#F3DE9A;">★ ÇALIŞMA İPUCU</span>
      <span class="trap-text" style="color:#1E3A5F;">Mevzuat sınavın <strong>%20\'sini (16 soru)</strong> oluşturur! Bu kitapçığı <strong>Mevzuat 150 Test</strong> ile paralel tekrar edersen 16/16 çok gerçekçidir.</span>
    </div>
  </section>`;

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<title>MEB-EKYS Mevzuat — 16 Görsel Kavram Haritası Kitapçığı</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0F172A; background: #FFFFFF; }

  .cover {
    width: 297mm; height: 210mm; page-break-after: always; position: relative; overflow: hidden;
    background: linear-gradient(135deg, #102033 0%, #1E3A5F 55%, #162C49 100%);
    color: #FFFFFF; padding: 14mm 16mm; display: flex; flex-direction: column; justify-content: space-between;
  }
  .cover::before { content: ""; position: absolute; inset: 6mm; border: 1.5px solid rgba(201,162,39,0.45); border-radius: 14px; pointer-events: none; }
  .cover-top { display: flex; justify-content: space-between; align-items: center; }
  .cover-badge { background: rgba(201,162,39,0.18); border: 1px solid #C9A227; color: #F3DE9A; padding: 5px 14px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 1px; }
  .cover-weight { font-size: 11px; color: #CBD5E1; font-weight: 600; }
  .cover-hero { margin-top: 6mm; }
  .cover-hero h1 { font-family: Georgia, 'Times New Roman', serif; font-size: 32px; line-height: 1.15; }
  .cover-hero h1 span { color: #F3DE9A; }
  .cover-hero p { margin-top: 6px; font-size: 13px; color: #CBD5E1; max-width: 225mm; }
  .cover-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-top: 10mm; }
  .cov-item { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; padding: 7px 9px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10.2px; }
  .cov-left { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .cov-code { background: #C9A227; color: #12243B; font-weight: 800; font-size: 9.2px; padding: 2px 6px; border-radius: 5px; flex-shrink: 0; }
  .cov-star { color: #F3DE9A; font-size: 10px; margin-left: 2px; }
  .cov-dots { color: rgba(255,255,255,0.45); font-size: 9px; letter-spacing: 1px; flex-shrink: 0; }
  .cover-foot { display: flex; justify-content: space-between; font-size: 10.5px; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 8px; }

  .page {
    width: 297mm; height: 210mm; page-break-after: always; overflow: hidden;
    padding: 9mm 11mm 8mm; display: flex; flex-direction: column; justify-content: space-between;
    background-color: #FFFFFF;
    background-image: radial-gradient(circle, rgba(30,58,95,0.07) 1px, transparent 1px);
    background-size: 16px 16px;
  }
  .page:last-child { page-break-after: auto; }
  .top-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1E3A5F; padding-bottom: 6px; background: rgba(255,255,255,0.92); }
  .top-left { display: flex; align-items: center; gap: 9px; }
  .code-pill { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 13px; padding: 5px 10px; border-radius: 8px; }
  .sec-pill { background: #FDF8E8; border: 1px solid #C9A227; color: #7D610C; font-weight: 700; font-size: 10px; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
  .titles h1 { font-family: Georgia, serif; font-size: 16.5px; color: #1E3A5F; line-height: 1.15; }
  .titles p { font-size: 10.5px; color: #475569; margin-top: 2px; }
  .top-right { text-align: right; flex-shrink: 0; }
  .page-num { font-size: 12px; font-weight: 800; color: #1E3A5F; }
  .brand-mini { font-size: 9px; font-weight: 700; color: #8E6F10; letter-spacing: 0.5px; }

  .memory-box { margin-top: 6px; border: 1.5px solid #C9A227; border-radius: 9px; overflow: hidden; background: #FFF; }
  .mem-row { display: flex; align-items: center; gap: 9px; padding: 5px 11px; }
  .mem-code { background: #FDF8E8; border-bottom: 1px dashed #C9A22788; font-size: 10.8px; }
  .mem-scene { background: #F0F6FF; font-size: 10.4px; }
  .m-icon { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 9px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .m-text { color: #1E293B; font-weight: 700; line-height: 1.28; }
  .s-icon { background: #0D9488; color: #FFF; font-weight: 800; font-size: 9px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .s-text { color: #1E3A5F; font-style: italic; font-weight: 500; line-height: 1.3; }
  .hl { font-weight: 800; font-style: normal; color: #0F172A; }
  .mem-scene .hl { color: #12243B; text-decoration: underline; text-decoration-color: #C9A22788; text-underline-offset: 2px; }

  .canvas { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 7px 0; }
  .hub-wrap { display: flex; justify-content: center; }
  .hub { background: linear-gradient(135deg, #1E3A5F, #284E7D); color: #FFF; border: 2px solid #C9A227; border-radius: 12px; padding: 9px 24px; text-align: center; }
  .hub-title { font-family: Georgia, serif; font-size: 14.5px; font-weight: 700; color: #F3DE9A; }
  .hub-sub { font-size: 10.8px; color: #E2E8F0; margin-top: 2px; }
  .conn-svg { width: 100%; height: 26px; display: block; }

  .grid { display: grid; gap: 10px; }
  .g2 { grid-template-columns: repeat(2, 1fr); }
  .g3 { grid-template-columns: repeat(3, 1fr); }
  .g4 { grid-template-columns: repeat(4, 1fr); }

  .card { border: 1.8px solid #1E3A5F; border-radius: 11px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 2px 6px rgba(15,23,42,0.05); }
  .card-head { padding: 8px 11px; font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
  .c-num { background: rgba(255,255,255,0.22); border-radius: 999px; padding: 1px 6.5px; font-size: 10px; }
  .card-body { padding: 10px 11px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; }
  .tree { list-style: none; border-left: 2px solid #CBD5E1; padding-left: 10px; display: flex; flex-direction: column; gap: 7px; }
  .tree li { position: relative; font-size: 11px; line-height: 1.35; }
  .dot { position: absolute; left: -14.8px; top: 4.5px; width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid #FFF; }
  .li-top { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
  .li-top strong { color: #0F172A; font-size: 11.4px; }
  .badge { font-size: 8.6px; font-weight: 800; padding: 1px 5.5px; border-radius: 4px; }
  .li-desc { color: #475569; margin-top: 1.5px; font-size: 10.4px; }
  .card-note { padding: 6px 9px; border-radius: 6px; font-size: 10px; font-weight: 600; }

  .stat-row5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 9px; }
  .big-num { background: #FFF; border: 1px solid #CBD5E1; border-radius: 10px; padding: 10px; text-align: center; }
  .big-num strong { display: block; font-size: 24px; font-weight: 900; }
  .big-num span { font-size: 9.8px; color: #475569; font-weight: 700; }

  .flow-3 { display: grid; grid-template-columns: 1fr 22px 1fr 22px 1fr; align-items: center; gap: 5px; }
  .flow-4 { display: grid; grid-template-columns: 1fr 18px 1fr 18px 1fr 18px 1fr; align-items: center; gap: 4px; }
  .flow-5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .flow-step { border: 1.8px solid #1E3A5F; border-radius: 10px; padding: 9px 11px; text-align: center; display: flex; flex-direction: column; gap: 2px; }
  .flow-step strong { font-size: 11.5px; color: #1E3A5F; }
  .flow-step span { font-size: 10px; color: #475569; }
  .flow-arrow { text-align: center; font-size: 17px; font-weight: 800; color: #C9A227; }

  .mini-card { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 11px; display: flex; flex-direction: column; gap: 4px; }
  .mc-title { font-size: 12px; font-weight: 800; }
  .mc-badge { align-self: flex-start; font-size: 9px; font-weight: 700; padding: 1.5px 7px; border-radius: 4px; }
  .mc-desc { font-size: 10.2px; color: #475569; line-height: 1.3; }

  .stat-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .poster-card { background: #FFF; border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 12px 13px; display: flex; flex-direction: column; gap: 4px; box-shadow: 0 2px 5px rgba(15,23,42,0.04); }
  .poster-card strong { font-size: 19px; font-weight: 900; }
  .poster-card span { font-size: 10.5px; color: #334155; font-weight: 600; line-height: 1.3; }

  .bottom-strip { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 9px; padding: 8px 12px; font-size: 10.8px; color: #334155; }

  .back-bottom { flex: 1; display: grid; grid-template-columns: 1.1fr 1fr; gap: 10px; margin: 8px 0; align-items: stretch; }
  .back-panel { background: #FFF; border: 1.6px solid #1E3A5F; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; }
  .bp-head { color: #FFF; font-size: 10.8px; font-weight: 800; padding: 7px 12px; letter-spacing: 0.4px; }
  .cheat-grid { padding: 10px 11px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 9px; flex: 1; align-content: space-between; }
  .ch-item { display: flex; align-items: center; gap: 6px; font-size: 10px; border-bottom: 1px dashed #E2E8F0; padding-bottom: 4px; }
  .ch-item span { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 8.6px; padding: 1.5px 5.5px; border-radius: 4px; flex-shrink: 0; }
  .ch-item strong { color: #1E293B; font-weight: 700; }
  .pair-list { padding: 11px 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; flex: 1; }
  .pair-item { font-size: 10.5px; line-height: 1.38; color: #334155; background: #FFF8F8; border-left: 3px solid #BE123C; padding: 6px 9px; border-radius: 0 6px 6px 0; }
  .pair-item strong { color: #9F1239; }

  .trap-bar { background: #FFF1F2; border: 1.5px solid #FDA4AF; border-radius: 8px; padding: 6.5px 12px; display: flex; align-items: center; gap: 9px; font-size: 10.8px; }
  .trap-badge { background: #BE123C; color: #FFF; font-weight: 800; font-size: 9.2px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; }
  .trap-text { color: #881337; font-weight: 600; }
</style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <span class="cover-badge">2027 MEB-EKYS • MEVZUAT KAVRAM HARİTALARI KİTAPÇIĞI</span>
      <span class="cover-weight">Sınav Ağırlığı: %20 • 16 Soru</span>
    </div>
    <div class="cover-hero">
      <h1>10 Kanun &amp; CBK <span>Mevzuat</span><br/>16 Tek Bakışta Kavram Haritası</h1>
      <p>Güncel yürürlükteki resmî mevzuata %100 sadık; mülga uyarıları, akılda kalıcı şifreler, senaryolar ve dev ezber posteriyle hazırlanmıştır.</p>
    </div>
    <div class="cover-grid">
      ${INDEX_ITEMS.map(([c, t, star]) => `<div class="cov-item"><div class="cov-left"><span class="cov-code">${c}</span><span>${esc(t)}${star ? '<span class="cov-star">★</span>' : ''}</span></div><span class="cov-dots">○○○</span></div>`).join('')}
    </div>
    <div class="cover-foot">
      <span>MEB EKYS Yapay Zekâ Çalışma Portalı  •  ★ Yüksek ÖSYM Ağırlığı  •  ○○○ 3 Tekrar Takibi</span>
      <span>18 Sayfa (Kapak + 16 Harita + Özet) • A4 Yatay Çift Taraflı Baskı (9 Yaprak)</span>
    </div>
  </section>
  ${MAPS.join('\n')}
  ${BACK_COVER_HTML}
</body>
</html>`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(HTML_PATH, html, 'utf8');
console.log('HTML yazildi:', HTML_PATH);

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
