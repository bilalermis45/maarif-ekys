import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'raporlar');
const HTML_PATH = path.join(OUT_DIR, 'tymm_16_kavram_haritasi.html');
const PDF_PATH = path.join(OUT_DIR, 'TYMM_16_Kavram_Haritasi_Kitapcigi.pdf');

const TONES = {
  navy: { bg: '#EEF3F9', border: '#1E3A5F', head: '#1E3A5F', text: '#1E3A5F', chip: '#1E3A5F', chipText: '#FFFFFF' },
  gold: { bg: '#FDF8E8', border: '#C9A227', head: '#B38B16', text: '#7D610C', chip: '#C9A227', chipText: '#1A1A1A' },
  emerald: { bg: '#ECFDF5', border: '#059669', head: '#047857', text: '#065F46', chip: '#059669', chipText: '#FFFFFF' },
  indigo: { bg: '#EEF2FF', border: '#4F46E5', head: '#4338CA', text: '#3730A3', chip: '#4F46E5', chipText: '#FFFFFF' },
  rose: { bg: '#FFF1F2', border: '#E11D48', head: '#BE123C', text: '#9F1239', chip: '#E11D48', chipText: '#FFFFFF' },
  teal: { bg: '#F0FDFA', border: '#0D9488', head: '#0F766E', text: '#115E59', chip: '#0D9488', chipText: '#FFFFFF' },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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
        <span class="sec-pill">Ortak Metin ${esc(section)}</span>
        <div class="titles">
          <h1>${esc(title)}</h1>
          <p>${esc(subtitle)}</p>
        </div>
      </div>
      <div class="top-right">
        <div class="page-num">${num} / 16</div>
        <div class="brand-mini">2027 MEB-EKYS • TYMM</div>
      </div>
    </div>

    ${
      mnemonic || scenario
        ? `<div class="memory-box">
            ${mnemonic ? `<div class="mem-row mem-code"><span class="m-icon">◆ HAFIZA ŞİFRESİ</span><span class="m-text">${richText(mnemonic)}</span></div>` : ''}
            ${scenario ? `<div class="mem-row mem-scene"><span class="s-icon">▸ AKILDA KALICI SENARYO</span><span class="s-text">${richText(scenario)}</span></div>` : ''}
          </div>`
        : ''
    }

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
              ${it.v ? `<div class="li-desc">${esc(it.v)}</div>` : ''}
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
      `<path d="M 500 2 C 500 20, ${x} 16, ${x} 36" fill="none" stroke="${c}" stroke-width="2.6" />`,
      `<circle cx="${x}" cy="35" r="4" fill="${c}" />`
    );
  }
  return `<svg class="conn-svg" viewBox="0 0 1000 38" preserveAspectRatio="none"><circle cx="500" cy="4" r="4.5" fill="#C9A227"/>${paths.join('')}</svg>`;
}

function rootHub(title, sub) {
  return `
  <div class="hub-wrap">
    <div class="hub">
      <div class="hub-title">${esc(title)}</div>
      <div class="hub-sub">${esc(sub)}</div>
    </div>
  </div>`;
}

// =========================================================================
// 16 CUSTOM-DESIGNED VISUAL CONCEPT MAPS (T-01 .. T-16)
// =========================================================================
const MAPS = [
  // T-01: Temel Yaklaşım & 4 Bütünlük Boyutu
  pageFrame({
    code: 'T-01',
    num: 1,
    section: '1.1 – 1.2',
    title: 'Temel Yaklaşım, Köklerden Geleceğe & 4 Bütünlük Boyutu',
    subtitle: 'Eğitimin felsefi temeli, 3 Selim, 5 NİZAM dengesi ve 4 tamamlayıcı boyut',
    mnemonic: '**ÖZEA** ("Öz\'e Aşina" = Ontolojik • Epistemolojik • Zamansal • Aksiyolojik)  |  **3 SELİM** (Akıl • Kalp • Zevk)  |  **NİZAM** (5 Denge)',
    scenario: 'Bir çınar ağacı düşün: Kökleri geçmişten geleceğe uzanır (**Zamansal**), gövdesi beden-ruh sağlamlığıdır (**Ontolojik**), meyvesi ezber değil bilgeliktir (**Epistemolojik**), gölgesinde herkes huzur bulur (**Aksiyolojik**).',
    trap: 'Modelde "ruh" yalnızca duygusal alan DEĞİLDİR; benliği oluşturan entelektüel, ahlaki ve duygusal yetilerin bütünüdür. Bilgi + Erdem = Bilgelik!',
    bodyHtml: `
      ${rootHub('KÖKLERDEN GELECEĞE • BÜTÜNCÜL EĞİTİM', 'Aklıselim (Dengeli Zihin) • Kalbiselim (Temiz Vicdan) • Zevkiselim (Estetik Duyarlılık)')}
      ${svgHubConnectors(4, ['#1E3A5F', '#C9A227', '#059669', '#4F46E5'])}
      <div class="grid g4">
        ${branchCard({
          num: '1',
          tone: 'navy',
          title: 'Ontolojik Bütünlük',
          items: [
            { k: 'İnsana Bakış', b: 'RUH + BEDEN', v: 'İnsan ruhsal, bedensel, zihinsel ve sosyal yönleriyle bölünmez bütündür.' },
            { k: 'Beden Sağlığı', v: 'Beslenme, uyku, egzersiz, bağımlılıktan kaçınma.' },
            { k: 'Ruh Sağlığı', v: 'İrade, disiplin, sorumluluk, akıl ve vicdan dengesi.' },
          ],
        })}
        ${branchCard({
          num: '2',
          tone: 'gold',
          title: 'Epistemolojik Bütünlük',
          items: [
            { k: 'Bilgiye Bakış', b: 'BİLGELİK', v: 'Ezber yığını değil; bilgi + erdem = bilgelik.' },
            { k: 'Bilgi Transferi', v: 'Gerçek yaşam problemlerini çözme ve ahlaki karar alma.' },
            { k: 'Sorgulayıcı Zihin', v: 'Araştırma, eleştirel bakış ve özgün üretim.' },
          ],
        })}
        ${branchCard({
          num: '3',
          tone: 'emerald',
          title: 'Zamansal Bütünlük',
          items: [
            { k: 'Eğitim Sürecine Bakış', b: 'SÜREKLİLİK', v: 'Geçmiş (kökler) → Bugün → Gelecek bağı.' },
            { k: 'Kültürel Miras', v: 'Millî, manevi ve evrensel mirasın geleceğe taşınması.' },
            { k: 'Hayat Boyu', v: 'Eğitim herkesin hayat boyu erişeceği temel hak ve ödevdir.' },
          ],
        })}
        ${branchCard({
          num: '4',
          tone: 'indigo',
          title: 'Aksiyolojik Olgunluk',
          items: [
            { k: 'Değerlere Bakış', b: 'AHLAK + ESTETİK', v: 'İyi, doğru ve güzelin yaşama aktarılması.' },
            { k: 'Erdemli Eylem', v: 'Değerlerin soyut kalmayıp davranışa dönüşmesi.' },
            { k: '5 Denge (NİZAM)', v: 'Nefis-Vicdan, İnsan-Toplum, Zaman-Mekân, Akıl-Duygu, Madde-Mana.' },
          ],
        })}
      </div>
      <div class="bottom-strip" style="margin-top:10px; background:#FDF8E8; border-color:#C9A22788;">
        <div class="strip-item"><strong>5 DENGE (NİZAM):</strong> <strong>N</strong>efis–Vicdan • <strong>İ</strong>nsan–Toplum • <strong>Z</strong>aman–Mekân • <strong>A</strong>kıl–Duygu • <strong>M</strong>adde–Mana dengesi eğitimin tüm boyutlarını birbirine bağlar.</div>
      </div>
    `,
  }),

  // T-02: Öğrenci Profili (10 Özellik — 10-Spoke Radial Wheel SVG, Left 1-5 & Right 6-10 Aligned + 3-Cluster Color Coding!)
  pageFrame({
    code: 'T-02',
    num: 2,
    section: '1.3',
    title: 'Öğrenci Profili: Yetkin ve Erdemli İnsan (10 Özellik)',
    subtitle: 'Yetkinlik (bilgi + beceri) ile Erdem (ruhsal + ahlaki olgunluk) ekseninde 10 profil özelliği',
    mnemonic: '**3 KALP** (Ahlaklı, Merhametli, Vatansever) + **3 ZİHİN** (Bilge, Sorgulayıcı, Üretken) + **4 KİŞİLİK** (Cesaretli, Estetik, İradeli, Sağlıklı)',
    scenario: 'Okulda haksızlık gören öğrenci **Cesaretli** ve **Ahlaklı** duruşuyla gerçeği **Sorgular**; **Bilge** ve **İradeli** biçimde çözüm **Üretirken** **Merhametli**, **Sağlıklı**, **Estetik** ve **Vatansever** çizgisinden asla sapmaz.',
    trap: 'Sınavda en sık sorulan ayrım: **"Yetkinlik"** belli bir alandaki bilgi ve beceri donanımı; **"Erdem"** ise ruhsal olgunluk ve ahlaken övülen meziyetlerdir.',
    bodyHtml: (() => {
      // 3-Cluster Color Coding: Kalp (#BE123C), Zihin (#1E3A5F), Kişilik (#059669)
      const traits = [
        ['1. Ahlaklı', 'Adalet, dürüstlük ve vicdan rehberliği', '#BE123C', 'KALP'],
        ['2. Bilge', 'Bilgiyi hikmet ve erdemle birleştirme', '#1E3A5F', 'ZİHİN'],
        ['3. Cesaretli', 'Haklı olanı savunma ve girişimcilik', '#059669', 'KİŞİLİK'],
        ['4. Estetik', 'Zevkiselim, sanat ve güzellik duyarlılığı', '#059669', 'KİŞİLİK'],
        ['5. İradeli', 'Öz denetim, sabır ve kararlılık', '#059669', 'KİŞİLİK'],
        ['6. Merhametli', 'Şefkat, empati ve canlılara saygı', '#BE123C', 'KALP'],
        ['7. Sağlıklı', 'Beden-ruh dengesi ve sağlıklı yaşam', '#059669', 'KİŞİLİK'],
        ['8. Sorgulayıcı', 'Eleştirel düşünme ve hakikati arama', '#1E3A5F', 'ZİHİN'],
        ['9. Üretken', 'Çalışkanlık, tasarım ve değer üretme', '#1E3A5F', 'ZİHİN'],
        ['10. Vatansever', 'Millî şuur, tarih ve sorumluluk bilinci', '#BE123C', 'KALP'],
      ];
      // Exact visual alignment: 1-5 on LEFT arc (top to bottom), 6-10 on RIGHT arc (top to bottom)
      const anglesDeg = [-132, -156, 180, 156, 132, -48, -24, 0, 24, 48];
      return `
      <div class="wheel-layout">
        <div class="wheel-side">
          ${traits
            .slice(0, 5)
            .map(
              ([t, d, c, grp]) => `
            <div class="trait-card" style="border-left:4px solid ${c};">
              <div class="trait-top"><span class="trait-t" style="color:${c};">${esc(t)}</span><span class="grp-tag" style="color:${c}; border-color:${c}44; background:${c}10;">${grp}</span></div>
              <div class="trait-d">${esc(d)}</div>
            </div>`
            )
            .join('')}
        </div>
        <div class="wheel-center">
          <svg viewBox="0 0 320 320" class="wheel-svg">
            <defs>
              <linearGradient id="hubG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#1E3A5F"/>
                <stop offset="100%" stop-color="#294F80"/>
              </linearGradient>
            </defs>
            <circle cx="160" cy="160" r="144" fill="none" stroke="#C9A227" stroke-width="2" stroke-dasharray="6 5"/>
            <circle cx="160" cy="160" r="108" fill="#EEF3F9" stroke="#1E3A5F" stroke-width="1.5"/>
            ${anglesDeg
              .map((deg, i) => {
                const ang = deg * (Math.PI / 180);
                const x1 = 160 + Math.cos(ang) * 76;
                const y1 = 160 + Math.sin(ang) * 76;
                const x2 = 160 + Math.cos(ang) * 136;
                const y2 = 160 + Math.sin(ang) * 136;
                return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${traits[i][2]}" stroke-width="2" opacity="0.55"/>
                        <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="12.5" fill="${traits[i][2]}"/>
                        <text x="${x2.toFixed(1)}" y="${(y2 + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">${i + 1}</text>`;
              })
              .join('')}
            <circle cx="160" cy="160" r="74" fill="url(#hubG)" stroke="#C9A227" stroke-width="3.5"/>
            <text x="160" y="147" text-anchor="middle" font-size="13" font-weight="700" fill="#F3DE9A">ÖĞRENCİ PROFİLİ</text>
            <text x="160" y="167" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">YETKİN ve</text>
            <text x="160" y="185" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF">ERDEMLİ İNSAN</text>
          </svg>
          <div class="wheel-legend">
            <span><i style="background:#BE123C;"></i>3 Kalp</span>
            <span><i style="background:#1E3A5F;"></i>3 Zihin</span>
            <span><i style="background:#059669;"></i>4 Kişilik</span>
          </div>
        </div>
        <div class="wheel-side">
          ${traits
            .slice(5, 10)
            .map(
              ([t, d, c, grp]) => `
            <div class="trait-card" style="border-right:4px solid ${c}; text-align:right;">
              <div class="trait-top trait-top-r"><span class="grp-tag" style="color:${c}; border-color:${c}44; background:${c}10;">${grp}</span><span class="trait-t" style="color:${c};">${esc(t)}</span></div>
              <div class="trait-d">${esc(d)}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>`;
    })(),
  }),

  // T-03: Bütüncül Eğitim & Programın Genel Yapısı
  pageFrame({
    code: 'T-03',
    num: 3,
    section: '1.4 – 1.4.14',
    title: 'Bütüncül Eğitim & Öğretim Programının Genel Yapısı',
    subtitle: 'Beceri + Eğilim + Değer + Okuryazarlık bütünleşmesi ve 3 öğretim programı yapısı',
    mnemonic: '**TÜB** (3 Program Yapısı): **T**ematik (Türkçe/Yabancı Dil) • **Ü**nite Temelli (Mat/Fen/Sosyal) • **B**eceri/Öğrenme Alanı (Sanat/Spor/Bilişim)',
    scenario: 'Bir orkestra düşün: Enstrümanlar (**Beceriler**), nota kâğıdı (**İçerik**) ve şefin ruhu (**Eğilim + Değer**) aynı anda çalarsa müzik (**Yetkin ve Erdemli İnsan**) doğar; biri eksilirse bütüncül ahenk bozulur.',
    trap: 'TYMM’de bilgi, beceri, eğilim ve değerler birbirinden kopuk DEĞİL, tek bir bütüncül öğrenme çıktısı çatısında harmanlanır.',
    bodyHtml: `
      <div class="layer-stack">
        <div class="layer" style="background:#1E3A5F; color:#FFF;">
          <span class="l-tag" style="background:#C9A227; color:#1A1A1A;">NİHAİ AMAÇ</span>
          <strong>Yetkin ve Erdemli İnsan</strong> — Bütüncül Gelişim (Zihinsel • Sosyal • Duygusal • Fiziksel • Ahlaki)
        </div>
        <div class="layer-arrow">▲</div>
        <div class="grid g3">
          ${branchCard({
            num: 'A',
            tone: 'gold',
            title: 'Öğrenme Çıktıları Çerçevesi',
            items: [
              { k: 'Kavramsal Beceriler', b: 'KB1–KB3' },
              { k: 'Alan Becerileri', b: '10 ALAN' },
              { k: 'Fiziksel Beceriler', v: 'Psikomotor + zihinsel bütünlük' },
              { k: 'Eğilimler', b: '21 EĞİLİM' },
            ],
          })}
          ${branchCard({
            num: 'B',
            tone: 'emerald',
            title: 'Programlar Arası Bileşenler',
            items: [
              { k: 'Sosyal-Duygusal Öğrenme', b: 'SDB1–3' },
              { k: 'Erdem-Değer-Eylem', b: '3 ÇATI + 17' },
              { k: 'Sistem Okuryazarlığı', b: 'OB1–OB9' },
              { k: 'Disiplinler & Beceriler Arası', v: 'Yatay ve dikey transfer' },
            ],
          })}
          ${branchCard({
            num: 'C',
            tone: 'indigo',
            title: 'Uygulama & Kanıt Katmanı',
            items: [
              { k: 'Öğrenme-Öğretme Yaşantıları', b: '4 ADIM' },
              { k: 'Öğrenme Kanıtları', b: 'ÇOKLU ÖLÇME' },
              { k: 'Farklılaştırma', v: 'Zenginleştirme + Destekleme' },
              { k: 'OTP & Yansıtmalar', v: 'Okul temelli esnek süre' },
            ],
          })}
        </div>
        <div class="bottom-strip">
          <div class="strip-item"><strong>1. Tematik Yapı:</strong> Türkçe, Yabancı Dil gibi tema eksenli sarmal dersler</div>
          <div class="strip-item"><strong>2. Ünite Temelli Yapı:</strong> Matematik, Fen, Sosyal Bilimler gibi ardışık üniteli dersler</div>
          <div class="strip-item"><strong>3. Beceri/Öğrenme Alanı Yapısı:</strong> Sanat, Beden Eğitimi, Bilişim gibi uygulama odaklı dersler</div>
        </div>
      </div>
    `,
  }),

  // T-04: Kavramsal Beceriler (KB1 – KB2 – KB3)
  pageFrame({
    code: 'T-04',
    num: 4,
    section: '1.4.1.1',
    title: 'Kavramsal Beceriler (KB1 • KB2 • KB3)',
    subtitle: 'Temel becerilerden 20 bütünleşik beceriye ve 3 üst düzey düşünme becerisine hiyerarşi',
    mnemonic: '**KEP** (Mezuniyet Kepi = 3 Üst Düzey Beceri KB3): **K**arar Verme • **E**leştirel Düşünme • **P**roblem Çözme  |  KB1 (Süreçsiz) → KB2 (20) → KB3 (3)',
    scenario: 'Mezuniyet **KEP**\'ini takmak isteyen öğrenci önce temel adımları (**KB1: oku-yaz-say**) atar, sonra 20 bütünleşik aracı (**KB2**) kullanır, zirvede **Karar Verme, Eleştirel Düşünme ve Problem Çözme (KB3)** ile ödülünü alır.',
    trap: 'KB1 Temel Becerilerde (sayma, okuma, yazma, ölçme) süreç bileşeni **YAZILMAZ!** Üst düzey beceriler (KB3) en az iki bütünleşik beceriyi içerir.',
    bodyHtml: `
      <div class="tier-stack">
        <div class="tier" style="border-color:#C9A227; background:#FDF8E8;">
          <div class="tier-badge" style="background:#C9A227; color:#1A1A1A;">KB3 • ÜST DÜZEY DÜŞÜNME BECERİLERİ (3 BECERİ — KEP)</div>
          <div class="tier-row g3">
            <div class="mini-box"><strong>KB3.1 Karar Verme</strong><span>Amaç belirleme, seçenek üretme, ölçütlere göre en uygun kararı seçme</span></div>
            <div class="mini-box"><strong>KB3.2 Problem Çözme</strong><span>Problemi tanımlama, çözüm stratejisi geliştirme, uygulama ve değerlendirme</span></div>
            <div class="mini-box"><strong>KB3.3 Eleştirel Düşünme</strong><span>Sorgulama, akıl yürütme, kanıtları sınama ve yansıtma yapma</span></div>
          </div>
        </div>
        <div class="layer-arrow">▲</div>
        <div class="tier" style="border-color:#1E3A5F; background:#EEF3F9;">
          <div class="tier-badge" style="background:#1E3A5F; color:#FFFFFF;">KB2 • BÜTÜNLEŞİK BECERİLER (20 SÜREÇLİ BECERİ: KB2.1 – KB2.20)</div>
          <div class="pill-cloud">
            ${[
              'KB2.1 Çelişki Giderme', 'KB2.2 Gözlemleme', 'KB2.3 Özetleme', 'KB2.4 Çözümleme', 'KB2.5 Sınıflandırma',
              'KB2.6 Bilgi Toplama', 'KB2.7 Karşılaştırma', 'KB2.8 Sorgulama', 'KB2.9 Genelleme', 'KB2.10 Çıkarım Yapma',
              'KB2.11 Gözleme Dayalı Tahmin', 'KB2.12 Mevcut Bilgiye Dayalı Tahmin', 'KB2.13 Yapılandırma', 'KB2.14 Yorumlama', 'KB2.15 Yansıtma',
              'KB2.16 Muhakeme (Tümdengelim/Tümevarım/Analoji)', 'KB2.17 Değerlendirme', 'KB2.18 Tartışma', 'KB2.19 Mantıksal Denetleme', 'KB2.20 Sentezleme',
            ]
              .map((x) => `<span class="pill-item">${esc(x)}</span>`)
              .join('')}
          </div>
        </div>
        <div class="layer-arrow">▲</div>
        <div class="tier" style="border-color:#059669; background:#ECFDF5;">
          <div class="tier-badge" style="background:#059669; color:#FFFFFF;">KB1 • TEMEL BECERİLER (Doğrudan Gözlenebilir — Süreç Bileşeni Eklenmez)</div>
          <div class="tier-note">Saymak • Okumak • Yazmak • Çizmek • Seçmek • Ölçmek • İşaretlemek • Eşleştirmek • Sıralamak • Adlandırmak</div>
        </div>
      </div>
    `,
  }),

  // T-05: Fiziksel Beceriler & 10 Alan Becerisi
  pageFrame({
    code: 'T-05',
    num: 5,
    section: '1.4.1.2 – 1.4.1.4',
    title: 'Fiziksel Beceriler & 10 Alan Becerisi Çerçevesi',
    subtitle: 'Disiplinlere özgü 10 alan becerisi ve öğrenme çıktısı oluşturma formülü',
    mnemonic: '**ÇIKTI = B + İ + S** (Beceri + İçerik + Süreç Bileşeni)  |  Sayı Sırası: **Sosyal (17) > Fen & Sanat (13) > Beden (10) > Bilişim (6) > Mat (5)**',
    scenario: 'Fen laboratuvarında deney yapan öğrenci zihniyle hipotez kurar (**Alan Becerisi**), eliyle tüpü dengede tutar (**Fiziksel Beceri**) ve adımları raporlar (**Süreç Bileşeni**); yani el ile zihin bütün derslerde birlikte çalışır.',
    trap: 'Fiziksel beceriler yalnızca Beden Eğitimi dersine ait DEĞİLDİR; deney yapma, harita çizme, konuşma ve teknoloji kullanma süreçlerinin tümüne nüfuz eder.',
    bodyHtml: `
      <div class="grid g5" style="margin-bottom:10px;">
        ${[
          ['1. Türkçe', '4 Alan Becerisi', 'Dinleme/İzleme, Okuma, Konuşma, Yazma', 'navy'],
          ['2. Matematik', '5 Alan Becerisi', 'Muhakeme, Problem Çözme, Temsil, Veri, Araç', 'gold'],
          ['3. Fen Bilimleri', '13 Alan Becerisi', 'Bilimsel gözlem, hipotez, deney, modelleme', 'emerald'],
          ['4. Sosyal Bilimler', '17 Alan Becerisi', 'Zaman-kronoloji, mekân, kanıt, harita, empati', 'indigo'],
          ['5. Sanat', '13 Alan Becerisi', 'Estetik algı, sanatsal üretim, eleştiri, miras', 'rose'],
          ['6. Beden & Spor', '10 Alan Becerisi', 'Hareket yetkinliği, aktif/sağlıklı yaşam', 'teal'],
          ['7. Bilişim & Yazılım', '6 Alan Becerisi', 'Algoritmik düşünme, dijital ürün, güvenlik', 'navy'],
          ['8. Tasarım', '4 Alan Becerisi', 'Tasarım odaklı düşünme, prototip, test', 'gold'],
          ['9. DKAB', 'Alana Özgü', 'Dinî metin/kaynak okuma, değer yorumlama', 'emerald'],
          ['10. Yabancı Dil', 'Alana Özgü', 'İletişimsel dil becerileri + destek becerileri', 'indigo'],
        ]
          .map(([t, b, d, tn]) => {
            const st = TONES[tn];
            return `<div class="mini-card" style="border-top:3px solid ${st.border}; background:${st.bg}55;">
              <div class="mc-title" style="color:${st.text};">${esc(t)}</div>
              <div class="mc-badge" style="background:${st.head}; color:#FFF;">${esc(b)}</div>
              <div class="mc-desc">${esc(d)}</div>
            </div>`;
          })
          .join('')}
      </div>
      <div class="grid g2">
        ${branchCard({
          tone: 'teal',
          title: 'Fiziksel Beceriler (Bütüncül Akış)',
          items: [
            { k: 'Sinir + Kas + Beyin', v: 'Kol, bacak, gövde ve kas gruplarının doğru ve tutarlı hareketleri.' },
            { k: 'Tüm Derslere Nüfuz', v: 'Matematik aracı, harita, deney, yazma ve konuşma hem zihinsel hem fizikseldir.' },
          ],
        })}
        ${branchCard({
          tone: 'navy',
          title: 'Öğrenme Çıktısı & Süreç Bileşenleri',
          items: [
            { k: 'Ölçülebilir Hedef', v: 'Eski "kazanım" yerine beceri + içerik bütünleşik "öğrenme çıktısı" kullanılır.' },
            { k: 'Aşamalı Süreç', v: 'Her bütünleşik beceri gözlenebilir alt süreç adımlarına ayrılır.' },
          ],
        })}
      </div>
    `,
  }),

  // T-06: Eğilimler (3 Küme • 21 Eğilim)
  pageFrame({
    code: 'T-06',
    num: 6,
    section: '1.4.1.3',
    title: 'Eğilimler Çerçevesi (3 Küme • 21 Eğilim)',
    subtitle: 'Beceriye sahip olmayı tek başına yeterli görmeyip beceriyi eyleme geçiren içsel itici güç',
    mnemonic: '**6 Benlik** (MAB-KKS: Merak, Azim, Bağımsızlık, Kendine İnanma/Güvenme, **Seçicilik**) + **5 Sosyal** (ES-GGO) + **10 Entelektüel** = **21 Eğilim**',
    scenario: 'Yüzme bilmek (**Beceri**) yetmez; suya atlama isteği (**Eğilim**) yoksa yüzemezsin! Önce kendi içinde (**6 Benlik**), sonra arkadaşlarınla (**5 Sosyal**), en genişte de zihninde (**10 Entelektüel**) harekete geçersin.',
    trap: 'Eğilimler becerilerin yerine geçmez; beceriyi KULLANMA İSTEĞİNİ belirler. Dikkat: **E1.6 "Sorumluluk" değil "SEÇİCİLİK"tir** (Sorumluluk E2.2 Sosyal Eğilimdedir)!',
    bodyHtml: `
      ${rootHub('21 EĞİLİM (E1 • E2 • E3)', 'Becerilerin Gerçek Yaşamda Eyleme Dönüşmesini Sağlayan Duyuşsal-Bilişsel Yönelimler')}
      ${svgHubConnectors(3, ['#1E3A5F', '#059669', '#C9A227'])}
      <div class="grid g3">
        ${branchCard({
          num: 'E1',
          tone: 'navy',
          title: 'Benlik Eğilimleri (6 Eğilim)',
          items: [
            { k: 'E1.1 Merak', v: 'Gözlemleme, araştırma, keşfetme arzusu' },
            { k: 'E1.2 Bağımsızlık', v: 'Baskısız özgür seçim ve sorumluluk alma' },
            { k: 'E1.3 Azim ve Kararlılık', v: 'Güçlüklerde yılmadan çabayı sürdürme' },
            { k: 'E1.4 Kendine İnanma (Öz Yeterlilik)', v: 'Hedef için planlayıp yürütme inancı' },
            { k: 'E1.5 Kendine Güvenme (Öz Güven)', v: 'Kapasite ve yargılarına güvenme' },
            { k: 'E1.6 Seçicilik', b: 'KRİTİK!', v: 'Amaç, değer ve ölçütlere göre gerekçeli tercih' },
          ],
        })}
        ${branchCard({
          num: 'E2',
          tone: 'emerald',
          title: 'Sosyal Eğilimler (5 Eğilim)',
          items: [
            { k: 'E2.1 Empati', v: 'Başkasının duygu ve düşüncesini anlama' },
            { k: 'E2.2 Sorumluluk', v: 'Görev ve kararların sonucunu üstlenme' },
            { k: 'E2.3 Girişkenlik', v: 'Haklara saygıyla sosyal girişimde bulunma' },
            { k: 'E2.4 Güven', v: 'Karşı tarafın yapıcı davranacağına inanma' },
            { k: 'E2.5 Oyunseverlik', v: 'Öğrenmeyi etkileşimli ve keyifli kılma' },
          ],
          note: 'E2 Sosyal Eğilimler toplam 5 tanedir — en küçük kümedir!',
        })}
        <div class="card" style="border-color:#C9A227; background:#FFFFFF;">
          <div class="card-head" style="background:#B38B16; color:#FFFFFF;">
            <span class="c-num">E3</span>
            <span>Entelektüel Eğilimler (10 Eğilim)</span>
          </div>
          <div class="card-body">
            <div class="e3-grid">
              ${[
                ['E3.1', 'Muhakeme'], ['E3.2', 'Odaklanma'],
                ['E3.3', 'Yaratıcılık'], ['E3.4', 'Gerçeği Arama'],
                ['E3.5', 'Açık Fikirlilik'], ['E3.6', 'Analitiklik'],
                ['E3.7', 'Sistematiklik'], ['E3.8', 'Soru Sorma'],
                ['E3.9', 'Şüphe Duyma'], ['E3.10', 'Eleştirel Bakma'],
              ]
                .map(([c, n]) => `<div class="e3-pill"><strong>${c}</strong> ${esc(n)}</div>`)
                .join('')}
            </div>
            <div class="card-note" style="background:#FDF8E8; color:#7D610C; border-left:3px solid #C9A227;">E3 Entelektüel Eğilimler toplam 10 tanedir — en geniş kümedir!</div>
          </div>
        </div>
      </div>
    `,
  }),

  // T-07: Sosyal-Duygusal Öğrenme Becerileri (SDB1–SDB3)
  pageFrame({
    code: 'T-07',
    num: 7,
    section: '1.4.4.1',
    title: 'Sosyal-Duygusal Öğrenme Becerileri (SDB1 • SDB2 • SDB3)',
    subtitle: 'Benlik ve Sosyal Yaşam becerilerinin kesişiminde Ortak/Birleşik Beceriler (Toplam 9 SDB)',
    mnemonic: '**3 × 3 = 9 SDB**  |  SDB3 Kesişim Köprüsü = **"UES"** (**U**yum • **E**sneklik • **S**orumlu Karar Verme)',
    scenario: 'Yeni okula nakil gelen öğrenci önce kendi heyecanını tanıyıp sakinleşir (**SDB1 Benlik**), sınıf arkadaşlarıyla iletişim ve iş birliği kurar (**SDB2 Sosyal**), iki dünya arasında **Uyum, Esneklik ve Sorumlu Karar** köprüsünü (**SDB3**) kurar.',
    trap: 'SDB3 (Ortak/Birleşik Beceriler) yalnızca **"Uyum, Esneklik, Sorumlu Karar Verme"**dir; İletişim ve İş Birliği SDB2, Öz Farkındalık ise SDB1 içindedir!',
    bodyHtml: `
      <div class="sdb-row" style="margin-top:6px;">
        ${branchCard({
          num: 'SDB1',
          tone: 'navy',
          title: 'Benlik Becerileri (3 Beceri)',
          items: [
            { k: 'SDB1.1 Kendini Tanıma', b: 'ÖZ FARKINDALIK', v: 'Duygu, düşünce, güçlü-zayıf yönlerini tanıma.' },
            { k: 'SDB1.2 Kendini Düzenleme', b: 'ÖZ DÜZENLEME', v: 'Duygu, dikkat ve davranışını hedefe göre yönetme.' },
            { k: 'SDB1.3 Kendine Uyarlama', b: 'ÖZ YANSITMA', v: 'Deneyimlerinden ders çıkarıp kendini geliştirme.' },
          ],
          note: 'Odak: Kişinin kendi iç kaynakları ve kişilik süreçleri.',
        })}
        <div class="sdb-arrow">➜</div>
        ${branchCard({
          num: 'SDB3',
          tone: 'gold',
          title: 'Ortak / Birleşik (SDB1 ∩ SDB2)',
          items: [
            { k: 'SDB3.1 Uyum', b: 'KESİŞİM 1', v: 'Değişen durumlara yapıcı biçimde adapte olma.' },
            { k: 'SDB3.2 Esneklik', b: 'KESİŞİM 2', v: 'Farklı bakış açılarına ve çözümlere açık olma.' },
            { k: 'SDB3.3 Sorumlu Karar Verme', b: 'KESİŞİM 3', v: 'Etik, güvenli ve toplumsal sonuçları gözeterek karar alma.' },
          ],
          note: 'Hem Benlik (SDB1) hem Sosyal Yaşam (SDB2) alanından beslenir!',
        })}
        <div class="sdb-arrow">⬅</div>
        ${branchCard({
          num: 'SDB2',
          tone: 'emerald',
          title: 'Sosyal Yaşam Becerileri (3 Beceri)',
          items: [
            { k: 'SDB2.1 İletişim', b: 'ETKİN DİNLEME', v: 'Açık, saygılı, empatik ve etkili iletişim kurma.' },
            { k: 'SDB2.2 İş Birliği', b: 'TAKIM ÇALIŞMASI', v: 'Ortak amaç için dayanışma ve paylaşım içinde çalışma.' },
            { k: 'SDB2.3 Sosyal Farkındalık', b: 'EMPATİ', v: 'Farklılıklara saygı, toplumsal duyarlılık ve anlayış.' },
          ],
          note: 'Odak: Toplumsal yaşama etkin katılım ve ilişki yönetimi.',
        })}
      </div>
      <div class="bottom-strip" style="margin-top:12px;">
        <div class="strip-item"><strong>Programdaki Akış:</strong> Eğilimler → Becerileri eyleme geçirir → SDB ile duygusal ve toplumsal denge kurulur → Erdemli davranışa dönüşür.</div>
      </div>
    `,
  }),

  // T-08: Erdem-Değer-Eylem Çerçevesi (Roof-Pillar Temple Poster!)
  pageFrame({
    code: 'T-08',
    num: 8,
    section: '1.4.4.2',
    title: 'Erdem – Değer – Eylem Çerçevesi (3 Çatı + 17 Değer = 20 Değer)',
    subtitle: 'Eylem → Değer → Erdem zinciriyle Huzurlu İnsan, Huzurlu Aile-Toplum ve Yaşanabilir Çevre',
    mnemonic: '**3 ÇATI = "AS-S"** (Adalet • Saygı • Sorumluluk)  |  **4 Fiziksel = "DEMET"** (Duyarlılık • Estetik • Merhamet • Temizlik)  |  **6 Kişisel + 7 Sosyal**',
    scenario: 'Bir ev düşün: Çatısı **Adalet, Saygı ve Sorumluluk**\'tur; odasında huzurlu birey (**6 Kişisel**), salonunda sevgi dolu aile-toplum (**7 Sosyal**), bahçesinde ise **DEMET** gibi temiz, estetik ve merhametli bir doğa (**4 Fiziksel**) vardır.',
    trap: 'Çatı değerler YALNIZCA **3 tanedir (Adalet, Saygı, Sorumluluk)**. Sevgi veya Vatanseverlik çatı değer DEĞİL, Aile-Sosyal Çevre (7 değer) alanındadır!',
    bodyHtml: `
      <div class="temple-roof">
        <div class="roof-label">3 ÇATI DEĞER (TÜM ALANLARIN KESİŞİM MERKEZİ)</div>
        <div class="roof-pills">
          <span>◈ ADALET</span>
          <span>◈ SAYGI</span>
          <span>◈ SORUMLULUK</span>
        </div>
      </div>
      ${svgHubConnectors(3, ['#1E3A5F', '#059669', '#0D9488'])}
      <div class="grid g3">
        ${branchCard({
          num: '6',
          tone: 'navy',
          title: 'Huzurlu İnsan (Kişisel Hayat)',
          items: [
            { k: 'Çalışkanlık • Sabır', v: 'Emek, azim ve sebat' },
            { k: 'Mahremiyet • Mütevazılık', v: 'Özel alan saygısı ve tevazu' },
            { k: 'Sağlıklı Yaşam • Tasarruf', v: 'Beden-ruh sağlığı ve tutumluluk' },
          ],
        })}
        ${branchCard({
          num: '7',
          tone: 'emerald',
          title: 'Huzurlu Aile ve Toplum (Sosyal Çevre)',
          items: [
            { k: 'Aile Bütünlüğü • Sevgi • Dostluk', v: 'Güçlü aile ve samimi ilişkiler' },
            { k: 'Dürüstlük • Özgürlük', v: 'Güvenilirlik ve sorumlu özgürlük' },
            { k: 'Vatanseverlik • Yardımseverlik', v: 'Millî bilinç ve dayanışma' },
          ],
        })}
        ${branchCard({
          num: '4',
          tone: 'teal',
          title: 'Yaşanabilir Çevre (Fiziksel — DEMET)',
          items: [
            { k: 'D — Duyarlılık', v: 'Doğa ve çevre bilinci' },
            { k: 'E — Estetik', v: 'Güzellik ve zarafet algısı' },
            { k: 'M — Merhamet', v: 'Tüm canlılara şefkat' },
            { k: 'T — Temizlik', v: 'Bireysel ve çevresel hijyen' },
          ],
        })}
      </div>
      <div class="bottom-strip" style="margin-top:8px;">
        <div class="strip-item"><strong>Zincir:</strong> Eylem (gözlenebilir davranış) → Değer (ahlaki pusula) → Erdem (güçlü kişilik özelliği) | Değerler ayrı bir ders değil, tüm programlara bütünleştirilir.</div>
      </div>
    `,
  }),

  // T-09: Sistem Düşüncesi & 9 Sistem Okuryazarlığı (OB1–OB9)
  pageFrame({
    code: 'T-09',
    num: 9,
    section: '1.4.4.3',
    title: 'Sistem Düşüncesi & 9 Sistem Okuryazarlığı (OB1 – OB9)',
    subtitle: 'Bütünü ve parçalar arası ilişkileri görme + 3 aşamalı okuryazarlık gelişimi',
    mnemonic: '**F-İ-E** ("Fark Et → İşlet → Eyleme Geç" = **F**arkındalık → **İ**şlevsellik → **E**ylemsellik)  |  **9 Sistem Okuryazarlığı (OB1–OB9)**',
    scenario: 'Okuldaki su israfını gören öğrenci önce fatura grafiğini okur (**Farkındalık**), verileri analiz edip maliyetini hesaplar (**İşlevsellik**), sonunda tasarruf kampanyası başlatır (**Eylemsellik**) — **Veri, Finansal ve Sürdürülebilirlik** birleşir.',
    trap: 'Okuryazarlık becerileri 9 tanedir ve her biri 3 kademede (Farkındalık → İşlevsellik → Eylemsellik) yapılandırılır. Sistem düşüncesi tümünün zeminidir.',
    bodyHtml: `
      <div class="flow-3" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. FARKINDALIK</strong><span>Kavramı tanıma, anlama ve bilgiyi fark etme</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8; border-color:#C9A227;"><strong>2. İŞLEVSELLİK</strong><span>Çözümleme, yapılandırma, yorumlama ve tartışma</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>3. EYLEMSELLİK</strong><span>Problem çözme, ürün üretme ve eyleme dönüştürme</span></div>
      </div>
      <div class="grid g3">
        ${[
          ['OB1. Bilgi Okuryazarlığı', 'Bilgiye erişim, doğrulama, etik ve eleştirel kullanım', 'navy'],
          ['OB2. Dijital Okuryazarlık', 'Dijital araçları güvenli, üretken ve etik kullanma', 'indigo'],
          ['OB3. Finansal Okuryazarlık', 'Bütçe, tasarruf, bilinçli tüketim ve finansal karar', 'gold'],
          ['OB4. Görsel Okuryazarlık', 'Görsel, grafik, harita ve medya mesajlarını çözümleme', 'teal'],
          ['OB5. Kültür Okuryazarlığı', 'Millî ve evrensel kültürel mirası tanıma ve koruma', 'rose'],
          ['OB6. Vatandaşlık Okuryazarlığı', 'Hak-sorumluluk bilinci, demokrasi ve hukuka saygı', 'navy'],
          ['OB7. Veri Okuryazarlığı', 'Veri toplama, analiz etme, yorumlama ve karar alma', 'indigo'],
          ['OB8. Sürdürülebilirlik Okuryazarlığı', 'Ekolojik denge, kaynak korunumu ve sürdürülebilir kalkınma', 'emerald'],
          ['OB9. Sanat Okuryazarlığı', 'Sanat eserlerini anlama, estetik değerlendirme ve ifade', 'gold'],
        ]
          .map(([t, d, tn]) => {
            const st = TONES[tn];
            return `<div class="mini-card" style="border-left:4px solid ${st.border}; background:#FFF;">
              <div class="mc-title" style="color:${st.text};">${esc(t)}</div>
              <div class="mc-desc">${esc(d)}</div>
            </div>`;
          })
          .join('')}
      </div>
    `,
  }),

  // T-10: Öğrenme Çıktıları, İçerik Çerçevesi & İlişkiler
  pageFrame({
    code: 'T-10',
    num: 10,
    section: '1.4.2 – 1.4.6',
    title: 'Öğrenme Çıktıları, İçerik Çerçevesi & Disiplinler/Beceriler Arası İlişkiler',
    subtitle: 'Sadeleştirilmiş ve derinleştirilmiş içerik, 4 bilgi kümesi ve transfer köprüleri',
    mnemonic: '**OKİÜ** ("Oku, Kavra, İşle, Üstüne Çık!" = **O**lgusal • **K**avramsal • **İ**şlemsel • **Ü**st Bilişsel Bilgi)',
    scenario: 'Bir aşçı malzemeleri tanır (**Olgusal**), tatların uyum ilkelerini bilir (**Kavramsal**), yemeği tarife göre pişirir (**İşlemsel**), sonunda "tuzu nasıl dengeledim, daha iyi nasıl yaparım?" diye kendi sürecini yönetir (**Üst Bilişsel**).',
    trap: 'TYMM’de içerik azaltılarak yüzeysellikten kaçınılır; amaç "çok konu yetiştirmek" değil, "az konuda derinleşmek ve disiplinler arası transfer sağlamak"tır.',
    bodyHtml: `
      <div class="grid g2">
        ${branchCard({
          num: '1',
          tone: 'navy',
          title: 'İçerik Çerçevesi & 4 Bilgi Kümesi',
          items: [
            { k: 'Olgusal Bilgi', v: 'Temel terimler, semboller ve somut gerçekler.' },
            { k: 'Kavramsal Bilgi', v: 'Sınıflamalar, ilkeler, genellemeler ve kuramlar.' },
            { k: 'İşlemsel Bilgi', v: 'Yöntemler, algoritmalar, teknikler ve ölçütler.' },
            { k: 'Üst Bilişsel Bilgi', v: 'Kendi öğrenme sürecini bilme ve stratejik yönetme.' },
          ],
          note: 'İçerik çerçevesi sadeleştirilmiş ve kavram odaklı derinleştirilmiştir.',
        })}
        ${branchCard({
          num: '2',
          tone: 'gold',
          title: 'Disiplinler & Beceriler Arası İlişkiler',
          items: [
            { k: 'Disiplinler Arası İlişki', b: 'DERSLER ARASI', v: 'Bir dersteki kavramın başka derslerde anlamlı bağlantılarla desteklenmesi.' },
            { k: 'Beceriler Arası İlişki', b: 'TRANSFER', v: 'Kavramsal, alan, SDB ve okuryazarlık becerilerinin birlikte örülmesi.' },
            { k: 'Sarmal & Birikimli', v: 'Sınıf düzeyleri ilerledikçe beceriler derinleşerek genişler.' },
          ],
          note: 'Öğrenme çıktısı = Beceri + İçerik + Süreç Bileşenleri.',
        })}
      </div>
    `,
  }),

  // T-11: Öğrenme Kanıtları (Ölçme ve Değerlendirme)
  pageFrame({
    code: 'T-11',
    num: 11,
    section: '1.4.7',
    title: 'Öğrenme Kanıtları (Ölçme, Değerlendirme & Raporlama)',
    subtitle: 'Sürekli geliştirici ölçme, çoklu kanıtlar, performans görevleri ve Norm Referanslı Raporlama',
    mnemonic: '**T-B-D** (Tanılayıcı • Biçimlendirici • Düzey Belirleyici)  +  **S1R** (Sınıf İçi • Her Ünitede En Az 1 Performans • Rubrik & Norm Rapor)',
    scenario: 'Doktor hastayı sadece taburcu ederken değil; ilk gelişte (**Tanılayıcı**), tedavi boyunca (**Biçimlendirici**) ve iyileşince (**Düzey Belirleyici**) izler; tek tahlil yerine çoklu kanıtla anlaşılır bir gelişim raporu sunar.',
    trap: 'Performans görevleri EV ÖDEVİ olarak değil, öncelikle SINIF ORTAMINDA ve her ünite/temada EN AZ BİR adet uygulanmalıdır!',
    bodyHtml: `
      ${rootHub('ÖĞRENME KANITLARI (ÖLÇME VE DEĞERLENDİRME)', 'Tek Sınav Değil → Süreç Boyunca Çoklu Kanıt + Çift Yönlü Geri Bildirim')}
      ${svgHubConnectors(4, ['#1E3A5F', '#C9A227', '#059669', '#4F46E5'])}
      <div class="grid g4">
        ${branchCard({
          num: '1',
          tone: 'navy',
          title: '3 Kullanım Aşaması',
          items: [
            { k: 'Öğrenme Öncesi', b: 'TANILAYICI', v: 'Hazırbulunuşluk ve ön bilgi tespiti.' },
            { k: 'Öğrenme Süreci', b: 'BİÇİMLENDİRİCİ', v: 'Sürekli izleme, anlık dönüt ve düzeltme.' },
            { k: 'Öğrenme Sonrası', b: 'DÜZEY BELİRLEYİCİ', v: 'Çıktılara ulaşma düzeyini kanıtlama.' },
          ],
        })}
        ${branchCard({
          num: '2',
          tone: 'gold',
          title: 'Çoklu Öğrenme Kanıtları',
          items: [
            { k: 'Alternatif Araçlar', v: 'Portfolyo, proje, kontrol listesi, gözlem/görüşme formu, rol yapma, kavram haritası.' },
            { k: 'Öz & Akran Değ.', v: 'Öğrenci başarı ölçütlerini bilerek kendini ve akranını değerlendirir.' },
            { k: 'Dijital Ölçme', v: 'Simülasyon, çevrim içi platformlar ve senaryo tabanlı ölçme.' },
          ],
        })}
        ${branchCard({
          num: '3',
          tone: 'emerald',
          title: 'Performans Görevleri',
          items: [
            { k: 'Zorunlu Sıklık', b: 'EN AZ 1', v: 'Her ünite/tema/öğrenme alanında en az bir performans görevi.' },
            { k: 'Uygulama Yeri', b: 'SINIF İÇİ', v: 'Gerçek yaşamla ilişkili, bilgi transferine dayalı, sınıf ortamında.' },
            { k: 'Puanlama', v: 'Açık ölçütlü dereceli puanlama anahtarı (rubrik) ile.' },
          ],
        })}
        ${branchCard({
          num: '4',
          tone: 'indigo',
          title: 'Şeffaf & Norm Raporlama',
          items: [
            { k: 'Anlaşılır Dil', v: 'Karmaşık jargon yok; güçlü-zayıf yön + somut gelişim önerisi.' },
            { k: 'Norm Referanslı', v: 'Ülke çapında ve yıllara göre gelişimi karşılaştırmalı izleme.' },
            { k: 'Paydaş Paylaşımı', v: 'Ünite/tema bazlı veli ve öğrenciye açık paylaşım.' },
          ],
        })}
      </div>
    `,
  }),

  // T-12: Öğrenme-Öğretme Yaşantıları (4 Aşama + 5 Yaklaşım)
  pageFrame({
    code: 'T-12',
    num: 12,
    section: '1.4.8',
    title: 'Öğrenme-Öğretme Yaşantıları (4 Aşama + 5 Temel Yaklaşım)',
    subtitle: 'Her ünitenin 4 adımlı sınıf içi akışı ve öğrenci özerkliğini esas alan 5 yaklaşım',
    mnemonic: '**KÖK-U** (4 Aşama: **K**abul → **Ö**n Değerlendirme → **K**öprü Kurma → **U**ygulama)  |  5 Yaklaşım = **YAB-PSİ** (Yaşantı, Bağlam, Proje, Sorgulama, İş Birliği)',
    scenario: 'Köprü ustası önce zemini varsayar (**Temel Kabul**), sonra ölçümle test eder (**Ön Değerlendirme**), eski yolla yeni yolu bağlar (**Köprü Kurma**) ve trafiği açar (**Uygulamalar**); tüm süreçte öğrenci yaşayarak öğrenir.',
    trap: '"Temel Kabuller" öğrencinin önceden bildiği VARSAYILAN bilgiler; "Ön Değerlendirme" ise bunu SINIFTA ÖLÇÜP doğrulama sürecidir!',
    bodyHtml: `
      <div class="flow-4" style="margin-bottom:10px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. TEMEL KABULLER</strong><span>Önceden edinildiği varsayılan ön bilgi ve beceriler</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8; border-color:#C9A227;"><strong>2. ÖN DEĞERLENDİRME</strong><span>Mevcut düzey, ilgi, zihinsel-sosyal hazırlık ölçümü</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>3. KÖPRÜ KURMA</strong><span>Önceki öğrenmeler ile yeni konu + günlük hayat bağı</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#EEF2FF; border-color:#4F46E5;"><strong>4. UYGULAMALAR</strong><span>Etkin katılım, beceri-değer bütünleşik yaşantılar</span></div>
      </div>
      <div class="grid g5">
        ${[
          ['1. Yaşantı Temelli', 'Deneyim → yansıtma → kavramsallaştırma → yeni duruma aktarma döngüsü.', 'navy'],
          ['2. Bağlam Temelli', 'Gerçek yaşam senaryoları ve günlük olaylar üzerinden anlamlı öğrenme.', 'gold'],
          ['3. Proje Tabanlı', 'Disiplinler arası uzun soluklu araştırma ve özgün ürün geliştirme.', 'emerald'],
          ['4. Sorgulamaya Dayalı', 'Soru sorma, hipotez kurma, kanıt toplama ve bilimsel çıkarım.', 'indigo'],
          ['5. İş Birlikli Öğrenme', 'Heterojen gruplarda olumlu bağlılık ve ortak sorumlulukla öğrenme.', 'teal'],
        ]
          .map(([t, d, tn]) => {
            const st = TONES[tn];
            return `<div class="mini-card" style="border-top:3px solid ${st.border}; background:#FFF;">
              <div class="mc-title" style="color:${st.text};">${esc(t)}</div>
              <div class="mc-desc">${esc(d)}</div>
            </div>`;
          })
          .join('')}
      </div>
    `,
  }),

  // T-13: Farklılaştırma (6 İlke + Zenginleştirme vs. Destekleme / UDL)
  pageFrame({
    code: 'T-13',
    num: 13,
    section: '1.4.9',
    title: 'Farklılaştırma: Zenginleştirme vs. Destekleme (UDL)',
    subtitle: '6 temel ilke, 4 farklılaştırma boyutu ve kapsayıcı eğitimde iki kanat',
    mnemonic: '**İSÜO** ("İçerikle Süreç, Ürünle Ortam")  |  6 İlkenin Kalbi: **ESNEKLİK**  |  2 Kanat: **Zenginleştirme + UDL Destekleme**',
    scenario: 'Aynı dağa tırmanan iki sporcudan hızlı olana daha dik ve derin bir rota (**Zenginleştirme**), desteğe ihtiyacı olana ise işaretli basamaklar, sesli rehber ve ek süre (**UDL Destekleme**) verilir; hedef aynı zirvedir!',
    trap: 'Farklılaştırma "her öğrenciye ayrı müfredat yazmak" DEĞİLDİR; Destekleme de öğrencinin "yetersizliği" anlamına gelmez, sadece daha fazla zaman/rehberlik uyarlamasıdır!',
    bodyHtml: `
      <div class="bottom-strip" style="margin-bottom:10px; background:#EEF3F9; border-color:#1E3A5F44;">
        <div class="strip-item"><strong>6 İLKE:</strong> 1. Esneklik (En kritik!) • 2. Bireysel farklılıklara saygı • 3. Değişime açıklık • 4. Birey-grup dengesi • 5. Kendi hızında ilerleme • 6. Sürekli/çeşitli değerlendirme</div>
      </div>
      <div class="grid g2">
        ${branchCard({
          num: 'A',
          tone: 'gold',
          title: 'ZENGİNLEŞTİRME (İleri Düzey / Programın Ötesi)',
          items: [
            { k: 'Hedef Kitle', b: 'İLERİ DÜZEY', v: 'Program bileşenlerine hâkim, yüksek öğrenme potansiyelli öğrenciler.' },
            { k: 'İçerik', v: 'Soyutluk, karmaşıklık, çeşitlilik, seçkin kişiler ve derinleştirme.' },
            { k: 'Süreç', v: 'Üst düzey düşünme, açık uçluluk, keşifçi öğrenme, seçim özgürlüğü.' },
            { k: 'Ürün & Ortam', v: 'Gerçek alıcı kitleye yönelik özgün sentez ürünler ve bağımsız araştırma.' },
          ],
        })}
        ${branchCard({
          num: 'B',
          tone: 'emerald',
          title: 'DESTEKLEME (UDL — Öğrenme İçin Evrensel Tasarım)',
          items: [
            { k: 'Hedef Kitle', b: 'EK REHBERLİK', v: 'Daha fazla zaman, tekrar veya yapılandırılmış desteğe ihtiyaç duyanlar.' },
            { k: 'İçerik (UDL)', v: 'Sesli kitap, alt yazılı video, küçük parçalara bölme, görsel/simge ipucu.' },
            { k: 'Süreç (UDL)', v: 'Kendi hızında ilerleme, kontrol listesi, adım adım modelleme, akran desteği.' },
            { k: 'Ürün & Ortam', v: 'Uzatılmış süre, alternatif sunum (sözlü/görsel), dikkat dağıtıcısı az ortam.' },
          ],
        })}
      </div>
    `,
  }),

  // T-14: Okul Temelli Planlama (OTP) & Öğretmen Yansıtmaları
  pageFrame({
    code: 'T-14',
    num: 14,
    section: '1.4.10 – 1.4.13',
    title: 'Okul Temelli Planlama (OTP) & Öğretmen Yansıtmaları',
    subtitle: 'Zümre öğretmenler kurulu özerkliği, yerel esnek süre ve sürekli mesleki gelişim',
    mnemonic: '**İPUE** ("İpucu Zümrede!" = **İ**htiyaç → **P**lanlama → **U**ygulama → **E**tki  |  Yetkili Kurul: **Zümre Öğretmenler Kurulu**)',
    scenario: 'Karadeniz\'deki bir okul yerel tarımı, İzmir\'deki bir okul deniz ekosistemini **Zümre** kararıyla **OTP** saatinde işler; dönem sonunda öğretmenler **Yansıtma** raporlarıyla programı bir sonraki yıl daha da güçlendirir.',
    trap: 'OTP saatleri merkezi olarak tek tip DAYATILMAZ; okulun yerel imkânları ve öğrenci ihtiyacına göre **ZÜMRE ÖĞRETMENLER KURULU** tarafından planlanır.',
    bodyHtml: `
      <div class="flow-4" style="margin-bottom:12px;">
        <div class="flow-step" style="background:#EEF3F9; border-color:#1E3A5F;"><strong>1. İHTİYAÇ ANALİZİ</strong><span>Okul, çevre ve öğrenci profilini belirleme</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#FDF8E8; border-color:#C9A227;"><strong>2. PLANLAMA</strong><span>Zümre kararıyla esnek OTP saatlerini kurgulama</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#ECFDF5; border-color:#059669;"><strong>3. UYGULAMA</strong><span>Gezi, proje, yerel kültür ve okuma etkinlikleri</span></div>
        <div class="flow-arrow">➜</div>
        <div class="flow-step" style="background:#EEF2FF; border-color:#4F46E5;"><strong>4. ETKİ DEĞERLENDİRME</strong><span>Öğretmen yansıtması ve sonraki yıl için güncelleme</span></div>
      </div>
      <div class="grid g2">
        ${branchCard({
          num: '1',
          tone: 'navy',
          title: 'Okul Temelli Planlama (OTP)',
          items: [
            { k: 'Yetkili Kurul', b: 'ZÜMRE', v: 'Ders kapsamında Zümre Öğretmenler Kurulu kararıyla belirlenir.' },
            { k: 'Kapsam', v: 'Araştırma-gözlem, proje, sosyal etkinlik, yerel çalışma, gezi ve okuma.' },
            { k: '4 Adımlı Döngü', v: '1. İhtiyaç Analizi → 2. Planlama → 3. Uygulama → 4. Etki Değerlendirme.' },
            { k: 'Esnek Süre', v: 'Öğretim programlarının süre tablolarında OTP için özel esnek saat ayrılır.' },
          ],
          note: 'Amaç: Okulun yerel kültür, coğrafya ve öğrenci profiliyle programın bütünleşmesi.',
        })}
        ${branchCard({
          num: '2',
          tone: 'indigo',
          title: 'Öğretmen Yansıtmaları',
          items: [
            { k: 'Çift Yönlü Amaç', b: 'GELİŞİM', v: 'Hem öğretmenin kendi uygulamasını hem de öğretim programını geliştirmesi.' },
            { k: 'Yansıtma Araçları', v: 'Öz değerlendirme, anekdot kayıtları, mikro öğretim, meslektaş gözlemi.' },
            { k: 'Kurumsal Dönüt', v: 'Zümre ve ŞÖK (Şube Öğretmenler Kurulu) raporları + veli/öğrenci dönütü.' },
            { k: 'Sürekli İyileştirme', v: 'Programın dinamik biçimde güncellenmesine sahadan veri sağlar.' },
          ],
          note: 'Öğretmen pasif uygulayıcı değil, programı sahada yansıtarak geliştiren aktif uzmandır.',
        })}
      </div>
    `,
  }),

  // T-15: Program Dışı Etkinlikler
  pageFrame({
    code: 'T-15',
    num: 15,
    section: '1.4.11',
    title: 'Program Dışı Etkinlikler (Sosyal Sorumluluk & Hayat Boyu Öğrenme)',
    subtitle: 'Eğitimi sınıf duvarlarının ötesine taşıyan 2 ana boyut',
    mnemonic: '**2 KANAT = S + H** (**S**osyal Sorumluluk [Gönüllülük & Toplum Hizmeti]  +  **H**ayat Boyu Öğrenme [Sürekli Gelişim])',
    scenario: 'Ders zili çaldığında eğitim bitmez: Öğrenci hafta sonu huzurevi ziyaretiyle (**Sosyal Sorumluluk**) merhameti yaşar, robotik veya sanat kulübüyle (**Hayat Boyu Öğrenme**) ömür boyu sürecek bir öğrenme tutkusu kazanır.',
    trap: 'Program dışı etkinlikler "boş zaman / eğlence" etkinliği DEĞİLDİR; bütüncül gelişimi (zihinsel, sosyal-duygusal, fiziksel, ahlaki) tamamlayan planlı yaşantılardır.',
    bodyHtml: `
      ${rootHub('PROGRAM DIŞI ETKİNLİKLER', 'Okul Sınırlarının Ötesinde Gerçek Yaşam Deneyimi ve Toplumsal Katkı')}
      ${svgHubConnectors(2, ['#059669', '#1E3A5F'])}
      <div class="grid g2">
        ${branchCard({
          num: '1',
          tone: 'emerald',
          title: 'Sosyal Sorumluluk Programı (2 Boyut)',
          items: [
            { k: 'Toplumsal Fayda', b: 'GÖNÜLLÜLÜK', v: 'İhtiyaç sahiplerine destek, yaşlı/engelli ziyareti, afet ve çevre duyarlılığı.' },
            { k: 'Aktif Vatandaşlık', v: 'Öğrencinin toplumsal sorunlara duyarlı çözüm üretmesi ve empati geliştirmesi.' },
            { k: 'Değer-Eylem Köprüsü', v: 'Yardımseverlik, sorumluluk ve merhamet değerlerinin somut eyleme dönüşmesi.' },
          ],
        })}
        ${branchCard({
          num: '2',
          tone: 'navy',
          title: 'Hayat Boyu Öğrenme',
          items: [
            { k: 'Sürekli Öğrenme', b: 'YAŞAM BOYU', v: 'Okul sonrası da devam eden merak, kendi kendine öğrenme ve yenilenme alışkanlığı.' },
            { k: 'Çok Yönlü Gelişim', v: 'Kulüp, spor, sanat, bilim, teknoloji, kültür ve mesleki keşif etkinlikleri.' },
            { k: 'Kişisel Özerklik', v: 'Öğrencinin ilgi ve yeteneğini keşfederek öz düzenleme kazanması.' },
          ],
        })}
      </div>
    `,
  }),

  // T-16: Kapsamlı Gelişimsel Rehberlik Programı (KGRP)
  pageFrame({
    code: 'T-16',
    num: 16,
    section: '1.4.12',
    title: 'Kapsamlı Gelişimsel Rehberlik Programı (KGRP)',
    subtitle: 'Tüm öğrencilere yönelik, önleyici-gelişimsel, okul bütününe yayılan rehberlik modeli',
    mnemonic: '**A-K-S** ("Rehberliğin 3 Aksı": **A**kademik • **K**ariyer • **S**osyal-Duygusal Gelişim)  |  Önleyici + Gelişimsel + Tüm Öğrenciler',
    scenario: 'Bir arabanın **AKS**\'ı bozulmadan önce düzenli bakım yapılır: **KGRP** de sorun çıkmasını beklemez; tüm öğrencileri **Akademik, Kariyer ve Sosyal-Duygusal** yönden önleyici ve gelişimsel biçimde destekler.',
    trap: 'KGRP yalnızca "sorunlu öğrencilere kriz anında müdahale" DEĞİLDİR; TÜM öğrencilere yönelik, ÖNLEYİCİ, GELİŞİMSEL ve öğretmen-yönetici-veli iş birliğine dayalıdır!',
    bodyHtml: `
      ${rootHub('TYMM KAPSAMLI GELİŞİMSEL REHBERLİK PROGRAMI (KGRP)', 'Tüm Öğrenciler İçin • Önleyici & Gelişimsel • Okul Geneli İş Birliği')}
      ${svgHubConnectors(3, ['#1E3A5F', '#C9A227', '#059669'])}
      <div class="grid g3">
        ${branchCard({
          num: '1',
          tone: 'navy',
          title: 'Akademik Gelişim Alanı',
          items: [
            { k: 'Öğrenmeyi Öğrenme', v: 'Verimli ders çalışma, zaman yönetimi ve hedef belirleme.' },
            { k: 'Okula Uyum', v: 'Üst öğrenime geçiş ve akademik motivasyon desteği.' },
          ],
        })}
        ${branchCard({
          num: '2',
          tone: 'gold',
          title: 'Kariyer Gelişimi Alanı',
          items: [
            { k: 'Kendini & Meslekleri Tanıma', v: 'İlgi, yetenek ve değerlerin mesleklerle eşleştirilmesi.' },
            { k: 'Kariyer Planlama', v: 'Gelecek tasarımı ve üretken toplumsal rol bilinci.' },
          ],
        })}
        ${branchCard({
          num: '3',
          tone: 'emerald',
          title: 'Sosyal-Duygusal Gelişim Alanı',
          items: [
            { k: 'SDB & Değer Uyumu', v: 'Öz farkındalık, duygu düzenleme, sağlıklı iletişim ve empati.' },
            { k: 'Güvenli Yaşam', v: 'Zorbalıkla mücadele, mahremiyet ve psikolojik sağlamlık.' },
          ],
        })}
      </div>
      <div class="bottom-strip" style="margin-top:10px;">
        <div class="strip-item"><strong>KGRP Temel İlkeleri:</strong> Tüm öğrencilere açıktır • Gelişim dönemlerine göre aşamalıdır • Sınıf rehber öğretmeni, rehber öğretmen/psikolojik danışman, okul yönetimi ve veli eşgüdümüyle yürütülür.</div>
      </div>
    `,
  }),
];

const INDEX_ITEMS = [
  ['T-01', 'Temel Yaklaşım & 4 Bütünlük Boyutu', false],
  ['T-02', 'Öğrenci Profili (10 Özellik Çarkı)', true],
  ['T-03', 'Bütüncül Eğitim & Program Yapısı', false],
  ['T-04', 'Kavramsal Beceriler (KB1–KB3)', true],
  ['T-05', 'Fiziksel & 10 Alan Becerisi', false],
  ['T-06', 'Eğilimler (3 Küme • 21 Eğilim)', true],
  ['T-07', 'Sosyal-Duygusal Öğrenme (SDB1–3)', false],
  ['T-08', 'Erdem-Değer-Eylem (3 Çatı + 17)', true],
  ['T-09', '9 Sistem Okuryazarlığı (OB1–OB9)', false],
  ['T-10', 'Çıktılar, İçerik & 4 Bilgi Kümesi', false],
  ['T-11', 'Öğrenme Kanıtları (Ölçme-Değ.)', true],
  ['T-12', 'Öğrenme-Öğretme Yaşantıları', false],
  ['T-13', 'Farklılaştırma (Zenginleştirme/UDL)', true],
  ['T-14', 'Okul Temelli Planlama & Yansıtma', false],
  ['T-15', 'Program Dışı Etkinlikler', false],
  ['T-16', 'Kapsamlı Gelişimsel Rehberlik', false],
];

const BACK_COVER_HTML = `
  <section class="page back-page">
    <div class="top-bar">
      <div class="top-left">
        <span class="code-pill" style="background:#C9A227; color:#12243B;">ÖZET</span>
        <span class="sec-pill">Sınav Sabahı 5 Dakikalık Tekrar</span>
        <div class="titles">
          <h1>Tek Bakışta TYMM: Kritik Sayılar, 16 Hafıza Şifresi &amp; 5 ÖSYM Tuzağı</h1>
          <p>Tüm kitapçığın en sık sorulan rakamları, akılda kalıcı şifreleri ve çeldirici ayrımları tek sayfada</p>
        </div>
      </div>
      <div class="top-right">
        <div class="page-num">18 / 18</div>
        <div class="brand-mini">ARKA KAPAK • ÖZET KARTI</div>
      </div>
    </div>

    <div class="back-sec-title">1. TYMM KRİTİK SAYILAR TABLOSU (SINAVDA EN ÇOK SORULAN RAKAMLAR)</div>
    <div class="stat-grid">
      ${[
        ['3 Selim', 'Akıl • Kalp • Zevk'],
        ['4 Bütünlük', 'O • E • Z • A'],
        ['5 NİZAM', '5 Temel Denge'],
        ['10 Profil', '3 Kalp • 3 Zihin • 4 Kişilik'],
        ['3 + 20 KB', 'KB3 (KEP) + 20 KB2'],
        ['10 Alan', 'Sosyal 17 • Fen/Sanat 13'],
        ['21 Eğilim', '6 Benlik • 5 Sosyal • 10 Ent.'],
        ['9 SDB', '3 Benlik • 3 Sosyal • 3 Ortak'],
        ['20 Değer', '3 Çatı + 6 Kiş. + 7 Sos. + 4 Fiz.'],
        ['9 OB × 3', 'Farkındalık → İşlev → Eylem'],
        ['4 + 5 Akış', '4 Yaşantı + 5 Yaklaşım'],
        ['6 İlke / 4 Boyut', 'Esneklik • İ-S-Ü-O'],
      ]
        .map(([n, d]) => `<div class="stat-card"><strong>${esc(n)}</strong><span>${esc(d)}</span></div>`)
        .join('')}
    </div>

    <div class="back-bottom">
      <div class="back-panel" style="border-color:#1E3A5F;">
        <div class="bp-head" style="background:#1E3A5F;">2. 16 HAFIZA ŞİFRESİ TEK LİSTEDE</div>
        <div class="cheat-grid">
          ${[
            ['T-01', 'ÖZEA + 3 Selim + NİZAM'],
            ['T-02', '3 Kalp + 3 Zihin + 4 Kişilik'],
            ['T-03', 'TÜB (Tematik • Ünite • Beceri)'],
            ['T-04', 'KEP (Karar • Eleştirel • Problem)'],
            ['T-05', 'ÇIKTI = B + İ + S'],
            ['T-06', '6 Benlik + 5 Sosyal + 10 Entelektüel'],
            ['T-07', '3×3 = 9 SDB | Kesişim: UES'],
            ['T-08', '3 Çatı: AS-S | 4 Fiziksel: DEMET'],
            ['T-09', 'F-İ-E (Fark Et → İşlet → Eyleme Geç)'],
            ['T-10', 'OKİÜ (Olgusal • Kav. • İşl. • Üst B.)'],
            ['T-11', 'T-B-D + S1R (Sınıf İçi, En Az 1)'],
            ['T-12', 'KÖK-U (4 Aşama) + YAB-PSİ (5 Yak.)'],
            ['T-13', 'İSÜO + ESNEKLİK (Zengin. / UDL)'],
            ['T-14', 'İPUE (İhtiyaç-Plan-Uyg.-Etki / Zümre)'],
            ['T-15', '2 Kanat: Sosyal Sor. + Hayat Boyu'],
            ['T-16', 'A-K-S (Akademik • Kariyer • S-D)'],
          ]
            .map(([c, s]) => `<div class="ch-item"><span>${c}</span><strong>${esc(s)}</strong></div>`)
            .join('')}
        </div>
      </div>

      <div class="back-panel" style="border-color:#BE123C;">
        <div class="bp-head" style="background:#BE123C;">3. EN ÇOK KARIŞTIRILAN 5 ÖSYM İKİLİSİ</div>
        <div class="pair-list">
          <div class="pair-item"><strong>1. Yetkinlik ↔ Erdem:</strong> Yetkinlik bilgi+beceri donanımıdır; Erdem ruhsal olgunluk ve ahlaki meziyetlerdir.</div>
          <div class="pair-item"><strong>2. E1.6 Seçicilik ↔ E2.2 Sorumluluk:</strong> E1.6 Benlik eğilimi <em>Seçicilik</em>tir; Sorumluluk E2.2 Sosyal eğilimdedir.</div>
          <div class="pair-item"><strong>3. Çatı Değerler ↔ Aile/Sosyal Değerler:</strong> Çatı yalnızca 3 tanedir (Adalet, Saygı, Sorumluluk); Sevgi ve Vatanseverlik Sosyal (7) alandadır.</div>
          <div class="pair-item"><strong>4. Temel Kabuller ↔ Ön Değerlendirme:</strong> Temel kabul <em>varsayılan</em> ön bilgidir; Ön değerlendirme bunu sınıfta <em>ölçüp</em> doğrulamaktır.</div>
          <div class="pair-item"><strong>5. Zenginleştirme ↔ UDL Destekleme:</strong> İkisi de ayrı müfredat değildir; Zenginleştirme ileri derinleştirme, Destekleme ek zaman/rehberlik uyarlamasıdır.</div>
        </div>
      </div>
    </div>

    <div class="trap-bar" style="background:#EEF3F9; border-color:#1E3A5F55;">
      <span class="trap-badge" style="background:#1E3A5F; color:#F3DE9A;">★ ÇALIŞMA İPUCU</span>
      <span class="trap-text" style="color:#1E3A5F;">Bu sayfayı sınav haftasında günde 1 kez (3 dakika) tara; kapaktaki <strong>○ ○ ○</strong> dairelerini 3 tekrar bitirdikçe doldur!</span>
    </div>
  </section>`;

const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<title>Türkiye Yüzyılı Maarif Modeli (TYMM) — 16 Görsel Kavram Haritası Kitapçığı</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0F172A; background: #FFFFFF; }

  /* COVER PAGE */
  .cover {
    width: 297mm; height: 210mm; page-break-after: always; position: relative; overflow: hidden;
    background: linear-gradient(135deg, #12243B 0%, #1E3A5F 55%, #162C49 100%);
    color: #FFFFFF; padding: 14mm 16mm; display: flex; flex-direction: column; justify-content: space-between;
  }
  .cover::before {
    content: ""; position: absolute; inset: 6mm; border: 1.5px solid rgba(201,162,39,0.45); border-radius: 14px; pointer-events: none;
  }
  .cover-top { display: flex; justify-content: space-between; align-items: center; }
  .cover-badge { background: rgba(201,162,39,0.18); border: 1px solid #C9A227; color: #F3DE9A; padding: 5px 14px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 1px; }
  .cover-weight { font-size: 11px; color: #CBD5E1; font-weight: 600; }
  .cover-hero { margin-top: 6mm; }
  .cover-hero h1 { font-family: Georgia, 'Times New Roman', serif; font-size: 32px; line-height: 1.15; letter-spacing: -0.3px; }
  .cover-hero h1 span { color: #F3DE9A; }
  .cover-hero p { margin-top: 6px; font-size: 13.5px; color: #CBD5E1; max-width: 220mm; }
  .cover-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-top: 10mm; }
  .cov-item { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; padding: 7px 9px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10.2px; }
  .cov-left { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .cov-code { background: #C9A227; color: #12243B; font-weight: 800; font-size: 9.2px; padding: 2px 6px; border-radius: 5px; flex-shrink: 0; }
  .cov-star { color: #F3DE9A; font-size: 10px; margin-left: 2px; }
  .cov-dots { color: rgba(255,255,255,0.45); font-size: 9px; letter-spacing: 1px; flex-shrink: 0; }
  .cover-foot { display: flex; justify-content: space-between; font-size: 10.5px; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 8px; }

  /* MAP PAGES */
  .page {
    width: 297mm; height: 210mm; page-break-after: always; overflow: hidden;
    padding: 9mm 11mm 8mm; display: flex; flex-direction: column; justify-content: space-between;
    background-color: #FFFFFF;
    background-image: radial-gradient(circle, rgba(30,58,95,0.08) 1px, transparent 1px);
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

  .memory-box {
    margin-top: 6px; border: 1.5px solid #C9A227; border-radius: 9px; overflow: hidden;
    background: #FFFFFF; box-shadow: 0 1px 4px rgba(30,58,95,0.06);
  }
  .mem-row { display: flex; align-items: center; gap: 9px; padding: 5px 11px; }
  .mem-code { background: #FDF8E8; border-bottom: 1px dashed #C9A22788; font-size: 11px; }
  .mem-scene { background: #F0F6FF; font-size: 10.6px; }
  .m-icon { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 9.2px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .m-text { color: #1E293B; font-weight: 700; line-height: 1.28; }
  .s-icon { background: #0D9488; color: #FFFFFF; font-weight: 800; font-size: 9.2px; padding: 2.5px 8px; border-radius: 5px; white-space: nowrap; flex-shrink: 0; }
  .s-text { color: #1E3A5F; font-style: italic; font-weight: 500; line-height: 1.3; }
  .hl { font-weight: 800; font-style: normal; color: #0F172A; }
  .mem-scene .hl { color: #12243B; text-decoration: underline; text-decoration-color: #C9A22788; text-underline-offset: 2px; }

  .canvas { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 8px 0; }

  .hub-wrap { display: flex; justify-content: center; }
  .hub {
    background: linear-gradient(135deg, #1E3A5F, #284E7D); color: #FFF; border: 2px solid #C9A227;
    border-radius: 12px; padding: 10px 26px; text-align: center; box-shadow: 0 3px 10px rgba(30,58,95,0.14);
  }
  .hub-title { font-family: Georgia, serif; font-size: 15.5px; font-weight: 700; color: #F3DE9A; letter-spacing: 0.3px; }
  .hub-sub { font-size: 11.5px; color: #E2E8F0; margin-top: 3px; }
  .conn-svg { width: 100%; height: 30px; display: block; }

  .grid { display: grid; gap: 11px; }
  .g2 { grid-template-columns: repeat(2, 1fr); }
  .g3 { grid-template-columns: repeat(3, 1fr); }
  .g4 { grid-template-columns: repeat(4, 1fr); }
  .g5 { grid-template-columns: repeat(5, 1fr); }

  .card { border: 1.8px solid #1E3A5F; border-radius: 11px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 2px 6px rgba(15,23,42,0.06); }
  .card-head { padding: 9px 13px; font-size: 12.8px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
  .c-num { background: rgba(255,255,255,0.22); border-radius: 999px; padding: 1px 7px; font-size: 10.5px; }
  .card-body { padding: 12px 13px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 9px; }
  .tree { list-style: none; border-left: 2px solid #CBD5E1; padding-left: 11px; display: flex; flex-direction: column; gap: 9px; }
  .tree li { position: relative; font-size: 11.6px; line-height: 1.4; }
  .dot { position: absolute; left: -15.5px; top: 5px; width: 7.5px; height: 7.5px; border-radius: 50%; border: 1.5px solid #FFF; }
  .li-top { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .li-top strong { color: #0F172A; font-size: 12px; }
  .badge { font-size: 9.2px; font-weight: 800; padding: 1.5px 6px; border-radius: 4px; }
  .li-desc { color: #475569; margin-top: 2px; font-size: 11px; }
  .card-note { padding: 7px 10px; border-radius: 6px; font-size: 10.6px; font-weight: 600; }

  /* Wheel (T-02) */
  .wheel-layout { display: grid; grid-template-columns: 1fr 315px 1fr; gap: 14px; align-items: center; }
  .wheel-side { display: flex; flex-direction: column; gap: 9px; }
  .trait-card { background: #FFF; border: 1px solid #E2E8F0; border-radius: 9px; padding: 8px 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
  .trait-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .trait-top-r { justify-content: space-between; }
  .grp-tag { font-size: 8.2px; font-weight: 800; padding: 1px 6px; border-radius: 999px; border: 1px solid transparent; letter-spacing: 0.4px; }
  .trait-t { font-size: 12.6px; font-weight: 800; }
  .trait-d { font-size: 10.5px; color: #475569; margin-top: 2px; }
  .wheel-svg { width: 298px; height: 298px; display: block; margin: auto; }
  .wheel-legend { display: flex; justify-content: center; gap: 14px; margin-top: 4px; font-size: 10px; font-weight: 700; color: #334155; }
  .wheel-legend span { display: inline-flex; align-items: center; gap: 5px; }
  .wheel-legend i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; }

  /* E3 2-column grid (T-06) */
  .e3-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
  .e3-pill { background: #FDF8E8; border: 1px solid #C9A22766; border-radius: 7px; padding: 5.5px 8px; font-size: 10.6px; color: #1E293B; }
  .e3-pill strong { color: #8E6F10; font-size: 10px; margin-right: 3px; }

  /* SDB Arrow Row (T-07) */
  .sdb-row { display: grid; grid-template-columns: 1fr 22px 1fr 22px 1fr; gap: 6px; align-items: stretch; }
  .sdb-arrow { display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; color: #C9A227; }

  /* Back Cover Summary Page (Page 18) */
  .back-sec-title { font-size: 10.5px; font-weight: 800; color: #1E3A5F; letter-spacing: 0.5px; margin-top: 7px; margin-bottom: 5px; }
  .stat-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 7px; }
  .stat-card { background: #FFFFFF; border: 1.5px solid #1E3A5F33; border-top: 3px solid #C9A227; border-radius: 8px; padding: 6px 8px; text-align: center; display: flex; flex-direction: column; gap: 2px; }
  .stat-card strong { font-size: 12.5px; color: #1E3A5F; font-weight: 800; }
  .stat-card span { font-size: 9.2px; color: #475569; font-weight: 600; }
  .back-bottom { flex: 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 10px; margin: 8px 0; align-items: stretch; }
  .back-panel { background: #FFFFFF; border: 1.6px solid #1E3A5F; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; }
  .bp-head { color: #FFFFFF; font-size: 10.5px; font-weight: 800; padding: 6px 11px; letter-spacing: 0.4px; }
  .cheat-grid { padding: 8px 10px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 8px; flex: 1; align-content: space-between; }
  .ch-item { display: flex; align-items: center; gap: 6px; font-size: 9.6px; border-bottom: 1px dashed #E2E8F0; padding-bottom: 3px; }
  .ch-item span { background: #1E3A5F; color: #F3DE9A; font-weight: 800; font-size: 8.5px; padding: 1.5px 5px; border-radius: 4px; flex-shrink: 0; }
  .ch-item strong { color: #1E293B; font-weight: 700; }
  .pair-list { padding: 9px 11px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; flex: 1; }
  .pair-item { font-size: 10.2px; line-height: 1.35; color: #334155; background: #FFF8F8; border-left: 3px solid #BE123C; padding: 5px 8px; border-radius: 0 6px 6px 0; }
  .pair-item strong { color: #9F1239; }

  /* Layers (T-03) */
  .layer-stack { display: flex; flex-direction: column; gap: 9px; }
  .layer { border-radius: 10px; padding: 10px 16px; font-size: 12.5px; display: flex; align-items: center; gap: 10px; }
  .l-tag { font-size: 10px; font-weight: 800; padding: 3px 9px; border-radius: 5px; }
  .layer-arrow { text-align: center; font-size: 13px; color: #C9A227; line-height: 1; }
  .bottom-strip { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 9px; padding: 9px 13px; display: flex; gap: 16px; font-size: 11px; color: #334155; }
  .strip-item { flex: 1; }

  /* Tiers (T-04) */
  .tier-stack { display: flex; flex-direction: column; gap: 11px; }
  .tier { border: 1.8px solid #1E3A5F; border-radius: 11px; padding: 11px 14px; }
  .tier-badge { display: inline-block; font-size: 10.8px; font-weight: 800; padding: 3px 10px; border-radius: 5px; margin-bottom: 8px; }
  .tier-row { display: grid; gap: 10px; }
  .mini-box { background: #FFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 9px 11px; font-size: 11px; display: flex; flex-direction: column; gap: 3px; }
  .mini-box strong { color: #1E3A5F; font-size: 12px; }
  .pill-cloud { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill-item { background: #FFF; border: 1px solid #1E3A5F44; color: #1E3A5F; font-size: 10.6px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
  .tier-note { font-size: 11.8px; font-weight: 700; color: #065F46; }

  /* Mini Cards (T-05, T-09, T-12) */
  .mini-card { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
  .mc-title { font-size: 12px; font-weight: 800; }
  .mc-badge { align-self: flex-start; font-size: 9.2px; font-weight: 700; padding: 1.5px 7px; border-radius: 4px; }
  .mc-desc { font-size: 10.6px; color: #475569; line-height: 1.35; }

  /* Temple Roof (T-08) */
  .temple-roof { background: linear-gradient(135deg, #1E3A5F, #274B7A); border: 2px solid #C9A227; border-radius: 14px 14px 6px 6px; padding: 11px 18px; text-align: center; color: #FFF; }
  .roof-label { font-size: 10.5px; font-weight: 800; letter-spacing: 1px; color: #F3DE9A; }
  .roof-pills { display: flex; justify-content: center; gap: 18px; margin-top: 6px; }
  .roof-pills span { background: #C9A227; color: #12243B; font-weight: 800; font-size: 13px; padding: 5px 18px; border-radius: 999px; }

  /* Flow Steps (T-09, T-12) */
  .flow-3 { display: grid; grid-template-columns: 1fr 24px 1fr 24px 1fr; align-items: center; gap: 5px; }
  .flow-4 { display: grid; grid-template-columns: 1fr 20px 1fr 20px 1fr 20px 1fr; align-items: center; gap: 5px; }
  .flow-step { border: 1.8px solid #1E3A5F; border-radius: 10px; padding: 10px 13px; text-align: center; display: flex; flex-direction: column; gap: 3px; }
  .flow-step strong { font-size: 12.2px; color: #1E3A5F; }
  .flow-step span { font-size: 10.5px; color: #475569; }
  .flow-arrow { text-align: center; font-size: 18px; font-weight: 800; color: #C9A227; }

  /* Footer Trap Bar */
  .trap-bar {
    background: #FFF1F2; border: 1.5px solid #FDA4AF; border-radius: 8px;
    padding: 7px 12px; display: flex; align-items: center; gap: 9px; font-size: 11.2px;
  }
  .trap-badge { background: #BE123C; color: #FFF; font-weight: 800; font-size: 9.5px; padding: 3px 8px; border-radius: 5px; white-space: nowrap; }
  .trap-text { color: #881337; font-weight: 600; }
</style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <span class="cover-badge">2027 MEB-EKYS • GÖRSEL KAVRAM HARİTALARI KİTAPÇIĞI</span>
      <span class="cover-weight">Sınav Ağırlığı: %30 • 24 Soru</span>
    </div>
    <div class="cover-hero">
      <h1>Türkiye Yüzyılı <span>Maarif Modeli</span><br/>16 Tek Bakışta Kavram Haritası</h1>
      <p>Resmî MEB Ortak Metni'ne %100 sadık; kategorize edilmiş şemalar, hafıza şifreleri ve ÖSYM sınav tuzaklarıyla hızlı ve kalıcı öğrenme için tasarlandı.</p>
    </div>
    <div class="cover-grid">
      ${INDEX_ITEMS.map(
        ([c, t, star]) =>
          `<div class="cov-item"><div class="cov-left"><span class="cov-code">${c}</span><span>${esc(t)}${star ? '<span class="cov-star">★</span>' : ''}</span></div><span class="cov-dots">○○○</span></div>`
      ).join('')}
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
if (!browser) {
  console.error('Chrome veya Edge bulunamadi.');
  process.exit(1);
}

const fileUrl = 'file:///' + HTML_PATH.replace(/\\/g, '/');
execFileSync(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    `--print-to-pdf=${PDF_PATH}`,
    fileUrl,
  ],
  { stdio: 'inherit' }
);

const stat = fs.statSync(PDF_PATH);
console.log(`PDF olusturuldu: ${PDF_PATH} (${(stat.size / 1024).toFixed(1)} KB)`);
