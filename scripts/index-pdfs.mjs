import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { slugifyFileName } from './ocr-scanned-pdfs.mjs';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
const AdmZip = require('adm-zip');

const ROOT = process.cwd();
const KB_DIR = path.join(ROOT, 'knowledge_base');
const CHUNKS_DIR = path.join(KB_DIR, 'chunks');
const OCR_DIR = path.join(KB_DIR, 'ocr');

// ---------------------------------------------------------------------------
// Kanonik EKYS ünite başlıkları ve anahtar kelime tabanlı akıllı sınıflandırıcı
// ---------------------------------------------------------------------------
const UNIT_TITLES = {
  'gk-tarih': 'Tarih (Kültür ve Medeniyet)',
  'gk-cografya': 'Türkiye Coğrafyası',
  'gk-guncel': 'Güncel Olaylar',
  'ink-milli-mucadele': 'Millî Mücadele Hazırlık ve Cepheler',
  'ink-inkilaplar-ilkeler': 'Atatürk İlkeleri, İnkılaplar ve Dış Politika',
  'eb-yonetim-denetim': 'Eğitim Yönetimi ve Denetimi',
  'eb-insan-kaynaklari': 'Eğitimde İnsan Kaynakları Yönetimi',
  'eb-yeterlilik': 'Eğitim Yöneticilerinin Yeterlilik Alanları',
  'eb-uygulamalar': 'Eğitim ve Öğretim Uygulamaları',
  'eb-okul-guvenligi': 'Okul Güvenliği, Sağlığı ve Kriz Yönetimi',
  'modul-1': 'Modül 1: Temel Yaklaşım ve Öğrenci Profili',
  'modul-2': 'Modül 2: Erdem-Değer-Eylem Çerçevesi',
  'modul-3': 'Modül 3: Beceriler Çerçevesi',
  'modul-4': 'Modül 4: Öğrenme-Öğretme Yaşantıları',
  'modul-5': 'Modül 5: Farklılaştırma ve Kapsayıcılık',
  'modul-6': 'Modül 6: Ölçme ve Değerlendirme',
  'mev-anayasa': 'T.C. Anayasası',
  'mev-222': '222 Sayılı İlköğretim ve Eğitim Kanunu',
  'mev-657': '657 Sayılı Devlet Memurları Kanunu',
  'mev-1739': '1739 Sayılı Millî Eğitim Temel Kanunu',
  'mev-3071': '3071 Sayılı Dilekçe Hakkı Kanunu',
  'mev-4483': '4483 Sayılı Memurların Yargılanması Kanunu',
  'mev-4688': '4688 Sayılı Kamu Görevlileri Sendikaları Kanunu',
  'mev-5018': '5018 Sayılı Kamu Malî Yönetimi Kanunu',
  'mev-5442': '5442 Sayılı İl İdaresi Kanunu',
  'mev-cbk1': '1 Sayılı Cumhurbaşkanlığı Kararnamesi (MEB)',
};

const UNIT_SUBJECT = (unitId) =>
  unitId.startsWith('gk-')
    ? 'genel-kultur'
    : unitId.startsWith('ink-')
      ? 'inkilap-tarihi'
      : unitId.startsWith('eb-')
        ? 'egitim-bilimleri'
        : unitId.startsWith('modul-')
          ? 'tymm'
          : 'mevzuat';

// [anahtar kelime, ağırlık]
const UNIT_KEYWORDS = {
  'mev-657': [['657 sayılı', 5], ['devlet memurları kanunu', 5], ['aylıktan kesme', 3], ['kademe ilerlemesinin durdurulması', 3], ['memurluktan çıkarma', 3], ['kınama', 2], ['uyarma cezası', 2], ['aday memur', 2], ['mazeret izni', 2], ['yıllık izin', 2], ['görevden uzaklaştırma', 2], ['disiplin', 1]],
  'mev-222': [['222 sayılı', 5], ['ilköğretim ve eğitim kanunu', 5], ['mecburi ilköğretim', 3], ['ilköğretim çağı', 3], ['devamsızlık', 1]],
  'mev-1739': [['1739 sayılı', 5], ['millî eğitim temel kanunu', 5], ['milli eğitim temel kanunu', 5], ['genellik ve eşitlik', 3], ['fırsat ve imkân eşitliği', 3], ['fırsat ve imkan eşitliği', 3], ['örgün eğitim', 2], ['yaygın eğitim', 2]],
  'mev-3071': [['3071 sayılı', 5], ['dilekçe hakkı', 5], ['dilekçe komisyonu', 3]],
  'mev-4483': [['4483 sayılı', 5], ['soruşturma izni', 4], ['ön inceleme', 3], ['memurlar ve diğer kamu görevlilerinin yargılanması', 5]],
  'mev-4688': [['4688 sayılı', 5], ['kamu görevlileri sendikaları', 5], ['toplu sözleşme', 3], ['sendika', 2], ['konfederasyon', 2], ['işyeri sendika temsilcisi', 3]],
  'mev-5018': [['5018 sayılı', 5], ['kamu malî yönetimi', 5], ['kamu mali yönetimi', 5], ['harcama yetkilisi', 4], ['gerçekleştirme görevlisi', 4], ['muhasebe yetkilisi', 3], ['iç kontrol', 2], ['iç denetçi', 2], ['ödenek', 1]],
  'mev-5442': [['5442 sayılı', 5], ['il idaresi kanunu', 5], ['il idare kurulu', 3], ['ilçe idare kurulu', 3], ['kaymakam', 2], ['vali', 1]],
  'mev-cbk1': [['cumhurbaşkanlığı teşkilatı', 4], ['1 sayılı cumhurbaşkanlığı', 5], ['talim ve terbiye kurulu', 3], ['hizmet birimleri', 2], ['bakan yardımcısı', 1]],
  'mev-anayasa': [['anayasa', 2], ['tbmm', 2], ['milletvekili', 2], ['anayasa mahkemesi', 3], ['temel hak ve hürriyet', 3], ['yasama', 2], ['yürütme', 2], ['yargıtay', 2], ['danıştay', 2], ['cumhurbaşkanı', 1], ['yurttaşlık', 2], ['vatandaşlık', 2]],
  'modul-1': [['maarif modeli', 2], ['öğrenci profili', 4], ['köklerden geleceğe', 4], ['yetkin ve erdemli', 4], ['bütüncül', 1], ['tymm', 2]],
  'modul-2': [['erdem-değer-eylem', 5], ['erdem değer eylem', 5], ['çatı değer', 3], ['değer alanı', 2], ['erdem', 1]],
  'modul-3': [['kavramsal beceri', 4], ['eğilimler', 2], ['sosyal-duygusal öğrenme', 4], ['sosyal duygusal öğrenme', 4], ['sistem okuryazarlığı', 3], ['okuryazarlık becerileri', 3]],
  'modul-4': [['öğrenme-öğretme yaşantıları', 5], ['öğrenme öğretme yaşantıları', 5], ['köprü kurma', 3], ['ön değerlendirme', 2], ['temel kabuller', 3]],
  'modul-5': [['farklılaştırma', 3], ['zenginleştirme', 3], ['destekleme', 2], ['okul temelli planlama', 4]],
  'modul-6': [['öğrenme kanıtları', 4], ['performans görevi', 3], ['ölçme ve değerlendirme', 2], ['öz değerlendirme', 1], ['akran değerlendirme', 1]],
  'ink-milli-mucadele': [['mondros', 4], ['kuvâ-yı millîye', 4], ['kuvayı milliye', 4], ['kuva-yı milliye', 4], ['amasya genelgesi', 4], ['erzurum kongresi', 4], ['sivas kongresi', 4], ['misâk-ı millî', 4], ['misak-ı millî', 4], ['misakı milli', 4], ['sakarya', 2], ['inönü', 2], ['büyük taarruz', 3], ['mudanya', 3], ['sevr', 3], ['cephe', 1], ['temsil heyeti', 3]],
  'ink-inkilaplar-ilkeler': [['saltanatın kaldırılması', 4], ['cumhuriyetin ilanı', 3], ['halifeliğin kaldırılması', 4], ['laiklik', 3], ['halkçılık', 3], ['devletçilik', 3], ['inkılapçılık', 3], ['milliyetçilik', 2], ['harf inkılabı', 3], ['soyadı kanunu', 3], ['lozan', 3], ['montrö', 3], ['hatay', 2], ['balkan antantı', 3], ['sadabat', 3], ['sadabad', 3], ['atatürk ilkeleri', 4]],
  'gk-tarih': [['osmanlı', 2], ['selçuklu', 2], ['göktürk', 3], ['uygur', 3], ['karahanlı', 3], ['islamiyet öncesi', 4], ['tanzimat', 2], ['kültür ve medeniyet', 2], ['divan-ı hümayun', 3], ['ikta', 2], ['tımar', 2]],
  'gk-cografya': [['iklim', 2], ['nüfus', 1], ['yer şekilleri', 3], ['akarsu', 2], ['coğrafya', 2], ['taşımacılık', 1], ['yeraltı kaynakları', 3], ['madenler', 2], ['fay hattı', 2], ['bitki örtüsü', 3], ['plato', 2], ['ova', 1]],
  'gk-guncel': [['güncel', 2], ['birleşmiş milletler', 2], ['nato', 2], ['avrupa birliği', 2], ['unesco', 2], ['türk devletleri teşkilatı', 3], ['olimpiyat', 2], ['nobel', 2], ['teknofest', 3]],
  'eb-yonetim-denetim': [['yönetim kuram', 3], ['klasik yönetim', 3], ['bürokrasi', 2], ['liderlik', 2], ['örgüt kültür', 3], ['denetim', 2], ['teftiş', 2], ['klinik denetim', 3], ['karar verme', 2], ['örgüt iklimi', 3], ['sistem yaklaşımı', 2]],
  'eb-insan-kaynaklari': [['insan kaynakları', 4], ['motivasyon', 2], ['performans değerlendirme', 3], ['hizmet içi eğitim', 3], ['işe alım', 2], ['çatışma yönetimi', 3], ['kariyer', 1]],
  'eb-yeterlilik': [['yönetici yeterlik', 4], ['yönetici yeterlilik', 4], ['öğretimsel liderlik', 4], ['yönetim etiği', 3], ['etik liderlik', 3], ['okul-çevre ilişkileri', 3], ['iletişim becerisi', 2]],
  'eb-uygulamalar': [['öğretim yöntem', 3], ['öğretim stratejisi', 3], ['rehberlik', 2], ['sınıf yönetimi', 3], ['program geliştirme', 3], ['öğrenme kuram', 3], ['ölçme aracı', 2]],
  'eb-okul-guvenligi': [['okul güvenliği', 4], ['kriz yönetimi', 4], ['afet', 2], ['iş sağlığı', 3], ['zorbalık', 3], ['acil durum', 2], ['okul sağlığı', 3]],
};

function countOccurrences(hay, kw) {
  let idx = 0;
  let n = 0;
  while ((idx = hay.indexOf(kw, idx)) !== -1) {
    const prev = idx > 0 ? hay[idx - 1] : ' ';
    if (!/[a-zçğıöşüâîû0-9]/.test(prev)) n++;
    idx += kw.length;
  }
  return n;
}

function classifyChunk(text, subjectPrior = null) {
  const hay = text.toLocaleLowerCase('tr-TR');
  let best = null;
  let bestScore = 0;
  for (const [unitId, kws] of Object.entries(UNIT_KEYWORDS)) {
    let score = 0;
    for (const [kw, w] of kws) score += Math.min(6, countOccurrences(hay, kw)) * w;
    if (subjectPrior && UNIT_SUBJECT(unitId) === subjectPrior) score *= 1.5;
    if (score > bestScore) {
      bestScore = score;
      best = unitId;
    }
  }
  return bestScore >= 4 ? best : null;
}

// Tek konulu dosyalar için dosya adından kesin ünite eşlemesi
const FILE_UNIT_RULES = [
  [/657/, 'mev-657'],
  [/(^|[^0-9])222([^0-9]|$)/, 'mev-222'],
  [/5442/, 'mev-5442'],
  [/5018/, 'mev-5018'],
  [/1739/, 'mev-1739'],
  [/4688/, 'mev-4688'],
  [/4483/, 'mev-4483'],
  [/3071/, 'mev-3071'],
  [/(yasama|yürütme|anayasa)/, 'mev-anayasa'],
];

function forcedUnitFromFileName(fileName) {
  const lower = fileName.toLocaleLowerCase('tr-TR');
  for (const [rx, unit] of FILE_UNIT_RULES) if (rx.test(lower)) return unit;
  return null;
}

function loadOcrPages(fileName) {
  const dir = path.join(OCR_DIR, slugifyFileName(fileName));
  if (!fs.existsSync(dir)) return null;
  const parts = fs.readdirSync(dir).filter((f) => /^part-\d+-\d+\.txt$/.test(f)).sort();
  if (parts.length === 0) return null;
  const pageMap = new Map();
  for (const p of parts) {
    const [, s] = p.match(/^part-(\d+)-(\d+)\.txt$/);
    const raw = fs.readFileSync(path.join(dir, p), 'utf8');
    const segments = raw.split(/===\s*SAYFA\s*(\d+)\s*===/i);
    if (segments.length < 3) {
      pageMap.set(Number(s), cleanText(raw));
      continue;
    }
    for (let i = 1; i < segments.length; i += 2) {
      const pageNo = Number(segments[i]);
      const txt = cleanText(segments[i + 1] || '').replace(/^\[görsel sayfa\]$/i, '');
      pageMap.set(pageNo, ((pageMap.get(pageNo) || '') + '\n' + txt).trim());
    }
  }
  const maxPage = Math.max(...pageMap.keys());
  const pages = [];
  for (let i = 1; i <= maxPage; i++) pages.push(pageMap.get(i) || '');
  return pages;
}

function chunkPages(pages, maxChars = 3400) {
  const out = [];
  let buf = '';
  let start = 1;
  pages.forEach((pageText, idx) => {
    const pageNo = idx + 1;
    const paras = pageText.split(/\n{2,}/).filter((p) => p.trim());
    for (const p of paras) {
      if ((buf + '\n\n' + p).length > maxChars && buf.length > 0) {
        out.push({ content: buf.trim(), startPage: start, endPage: pageNo });
        buf = p;
        start = pageNo;
      } else {
        if (!buf) start = pageNo;
        buf = buf ? `${buf}\n\n${p}` : p;
      }
    }
  });
  if (buf.trim()) out.push({ content: buf.trim(), startPage: start, endPage: pages.length });
  return out;
}

function cleanText(raw) {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/([a-zçğıöşüA-ZÇĞİÖŞÜ])-\n([a-zçğıöşü])/g, '$1$2')
    .replace(/\t+/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function extractPdfByPages(filePath) {
  const pages = [];
  const dataBuffer = fs.readFileSync(filePath);
  await pdfParse(dataBuffer, {
    pagerender: async (pageData) => {
      const textContent = await pageData.getTextContent();
      let lastY;
      let text = '';
      for (const item of textContent.items) {
        if (lastY === item.transform[5] || !lastY) {
          text += item.str;
        } else {
          text += '\n' + item.str;
        }
        lastY = item.transform[5];
      }
      pages.push(cleanText(text));
      return text;
    },
  });
  return pages;
}

function slicePages(pages, startPage1Based, endPage1Based) {
  const s = Math.max(0, startPage1Based - 1);
  const e = Math.min(pages.length, endPage1Based);
  return pages.slice(s, e).join('\n\n').trim();
}

function chunkText(text, maxChars = 3200) {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  const chunks = [];
  let buf = '';
  for (const p of paragraphs) {
    if ((buf + '\n\n' + p).length > maxChars && buf.length > 0) {
      chunks.push(buf.trim());
      buf = p;
    } else {
      buf = buf ? `${buf}\n\n${p}` : p;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

const SENDIKA_SECTIONS = [
  // Genel Kültür
  { subjectId: 'genel-kultur', unitId: 'gk-tarih', title: 'Tarih (İslamiyet Öncesi, Türk-İslam ve Osmanlı)', startPage: 9, endPage: 28 },
  { subjectId: 'genel-kultur', unitId: 'gk-cografya', title: 'Türkiye Coğrafyası (Fiziki, Ekonomik, Beşerî)', startPage: 29, endPage: 59 },
  { subjectId: 'genel-kultur', unitId: 'gk-guncel', title: 'Güncel Olaylar ve Genel Kültür Bilgileri', startPage: 60, endPage: 70 },
  // Atatürk İlkeleri ve İnkılap Tarihi
  { subjectId: 'inkilap-tarihi', unitId: 'ink-milli-mucadele', title: 'Millî Mücadele Hazırlık ve Cepheler Dönemi', startPage: 71, endPage: 102 },
  { subjectId: 'inkilap-tarihi', unitId: 'ink-inkilaplar-ilkeler', title: 'Atatürk İnkılapları, İlkeleri ve Türk Dış Politikası', startPage: 103, endPage: 134 },
  // Eğitim Bilimleri
  { subjectId: 'egitim-bilimleri', unitId: 'eb-yonetim-denetim', title: 'Eğitim Yönetimi ve Denetiminin Kuramsal Temelleri ve Süreçleri', startPage: 135, endPage: 147 },
  { subjectId: 'egitim-bilimleri', unitId: 'eb-insan-kaynaklari', title: 'Eğitimde İnsan Kaynakları Yönetimi', startPage: 148, endPage: 153 },
  { subjectId: 'egitim-bilimleri', unitId: 'eb-yeterlilik', title: 'Eğitim Yöneticilerinin Yeterlilik Alanları', startPage: 154, endPage: 158 },
  { subjectId: 'egitim-bilimleri', unitId: 'eb-uygulamalar', title: 'Eğitim ve Öğretim Uygulamaları', startPage: 159, endPage: 171 },
  { subjectId: 'egitim-bilimleri', unitId: 'eb-okul-guvenligi', title: 'Okul Güvenliği, Sağlığı ve Kriz Yönetimi', startPage: 172, endPage: 184 },
  // TYMM (Sendika özeti - ana kaynak ortak_metin.pdf ile birleştirilir)
  { subjectId: 'tymm', unitId: 'tymm-sendika-ozet', title: 'TYMM Özet Çerçeve (Sendika Kaynağı)', startPage: 185, endPage: 208 },
  // Mevzuat
  { subjectId: 'mevzuat', unitId: 'mev-anayasa', title: 'T.C. Anayasası', startPage: 209, endPage: 221 },
  { subjectId: 'mevzuat', unitId: 'mev-222', title: '222 Sayılı İlköğretim ve Eğitim Kanunu', startPage: 222, endPage: 226 },
  { subjectId: 'mevzuat', unitId: 'mev-657', title: '657 Sayılı Devlet Memurları Kanunu', startPage: 227, endPage: 241 },
  { subjectId: 'mevzuat', unitId: 'mev-1739', title: '1739 Sayılı Millî Eğitim Temel Kanunu', startPage: 242, endPage: 247 },
  { subjectId: 'mevzuat', unitId: 'mev-3071', title: '3071 Sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun', startPage: 248, endPage: 248 },
  { subjectId: 'mevzuat', unitId: 'mev-4483', title: '4483 Sayılı Memurlar ve Diğer Kamu Görevlilerinin Yargılanması Hakkında Kanun', startPage: 249, endPage: 251 },
  { subjectId: 'mevzuat', unitId: 'mev-4688', title: '4688 Sayılı Kamu Görevlileri Sendikaları ve Toplu Sözleşme Kanunu', startPage: 252, endPage: 263 },
  { subjectId: 'mevzuat', unitId: 'mev-5018', title: '5018 Sayılı Kamu Malî Yönetimi ve Kontrol Kanunu', startPage: 264, endPage: 279 },
  { subjectId: 'mevzuat', unitId: 'mev-5442', title: '5442 Sayılı İl İdaresi Kanunu', startPage: 280, endPage: 283 },
  { subjectId: 'mevzuat', unitId: 'mev-cbk1', title: '1 Sayılı Cumhurbaşkanlığı Teşkilatı Hakkında Kararname (MEB)', startPage: 284, endPage: 292 },
];

const ORTAK_METIN_SECTIONS = [
  { subjectId: 'tymm', unitId: 'modul-1', title: 'Modül 1: Temel Yaklaşım ve Öğrenci Profili', startPage: 3, endPage: 16 },
  { subjectId: 'tymm', unitId: 'modul-2', title: 'Modül 2: Erdem-Değer-Eylem Çerçevesi', startPage: 36, endPage: 38 },
  { subjectId: 'tymm', unitId: 'modul-3', title: 'Modül 3: Beceriler Çerçevesi (KB, Eğilimler, SDB, Okuryazarlık)', startPage: 17, endPage: 42 },
  { subjectId: 'tymm', unitId: 'modul-4', title: 'Modül 4: Öğrenme-Öğretme Yaşantıları, Program Dışı ve KGRP', startPage: 33, endPage: 57 },
  { subjectId: 'tymm', unitId: 'modul-5', title: 'Modül 5: Farklılaştırma, Zenginleştirme, Destekleme ve Okul Temelli Planlama', startPage: 49, endPage: 54 },
  { subjectId: 'tymm', unitId: 'modul-6', title: 'Modül 6: Öğrenme Kanıtları (Ölçme ve Değerlendirme)', startPage: 42, endPage: 45 },
];

function extractDocxText(filePath) {
  const zip = new AdmZip(filePath);
  const xml = zip.readAsText('word/document.xml', 'utf8');
  const paragraphs = xml.match(/<w:p[\s\S]*?<\/w:p>/g) || [];
  const lines = paragraphs
    .map((p) => {
      const texts = [...p.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((m) =>
        m[1]
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'")
      );
      return texts.join('');
    })
    .filter((l) => l.trim().length > 0);
  return cleanText(lines.join('\n'));
}

function isNonEkysFile(fileName) {
  const lower = fileName.toLocaleLowerCase('tr-TR');
  return /(scalping|forex|trading|crypto|bitcoin|borsa)/.test(lower);
}

function detectSubjectFromSource(fileName, sampleText) {
  const hay = `${fileName} ${sampleText.slice(0, 4000)}`.toLocaleLowerCase('tr-TR');
  if (/(anayasa|yurttaşlık|vatandaşlık|kanun|yönetmelik|mevzuat|kararname|genelge|7528|657|1739|5018|4483|4688|5442|222|3071)/.test(hay)) {
    return 'mevzuat';
  }
  if (/(maarif|tymm|erdem-değer-eylem|ortak metin|kavramsal beceriler)/.test(hay)) {
    return 'tymm';
  }
  if (/(inkılap|inkilap|atatürk|millî mücadele|lozan|kurtuluş savaşı|tbmm)/.test(hay)) {
    return 'inkilap-tarihi';
  }
  if (/(eğitim yönetimi|denetim|okul güvenliği|kriz yönetimi|liderlik|insan kaynakları|eğitim bilimleri)/.test(hay)) {
    return 'egitim-bilimleri';
  }
  if (/(tarih|coğrafya|güncel olaylar|genel kültür|osmanlı|iklim|nüfus)/.test(hay)) {
    return 'genel-kultur';
  }
  return 'ek-kaynaklar';
}

export async function runPdfIndexing() {
  fs.mkdirSync(CHUNKS_DIR, { recursive: true });

  const candidateDirs = [
    path.join(ROOT, 'pdf kaynaklar'),
    path.join(ROOT, 'kaynaklar'),
  ];

  const sourceFiles = [];
  const skippedFiles = [];
  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      const lower = entry.toLowerCase();
      if (lower === 'readme.md') continue;
      if (isNonEkysFile(entry)) {
        skippedFiles.push({ fileName: entry, folder: path.basename(dir), reason: 'EKYS dışı kaynak' });
        continue;
      }
      if (
        lower.endsWith('.pdf') ||
        lower.endsWith('.docx') ||
        lower.endsWith('.txt') ||
        lower.endsWith('.md')
      ) {
        sourceFiles.push({
          fileName: entry,
          ext: path.extname(lower),
          folder: path.basename(dir),
          fullPath: path.join(dir, entry),
        });
      }
    }
  }

  const subjectChunks = {
    'genel-kultur': [],
    'inkilap-tarihi': [],
    'egitim-bilimleri': [],
    tymm: [],
    mevzuat: [],
    'ek-kaynaklar': [],
  };

  const indexedSources = [];
  const unitCatalog = [];
  const seenHashes = new Map();

  for (const src of sourceFiles) {
    // Aynı içerikli mükerrer dosyaları atla
    const hash = crypto.createHash('md5').update(fs.readFileSync(src.fullPath)).digest('hex');
    if (seenHashes.has(hash)) {
      skippedFiles.push({
        fileName: src.fileName,
        folder: src.folder,
        reason: `Mükerrer içerik (${seenHashes.get(hash)} ile aynı)`,
      });
      continue;
    }
    seenHashes.set(hash, src.fileName);

    let pages = [];
    let usedOcr = false;
    try {
      if (src.ext === '.pdf') {
        pages = await extractPdfByPages(src.fullPath);
        const textChars = pages.reduce((a, p) => a + p.length, 0);
        if (textChars < pages.length * 60) {
          const ocrPages = loadOcrPages(src.fileName);
          if (ocrPages) {
            pages = ocrPages;
            usedOcr = true;
          }
        }
      } else if (src.ext === '.docx') {
        pages = [extractDocxText(src.fullPath)];
      } else {
        pages = [cleanText(fs.readFileSync(src.fullPath, 'utf8'))];
      }
    } catch (err) {
      skippedFiles.push({
        fileName: src.fileName,
        folder: src.folder,
        reason: `Okuma hatası: ${err.message}`,
      });
      continue;
    }

    const totalChars = pages.reduce((acc, p) => acc + p.length, 0);
    indexedSources.push({
      fileName: src.fileName,
      folder: src.folder,
      pages: pages.length,
      chars: totalChars,
      isScannedImage: totalChars < 300 && src.ext === '.pdf',
      ocr: usedOcr,
      indexedAt: new Date().toISOString(),
    });

    const lowerName = src.fileName.toLocaleLowerCase('tr-TR');

    if (lowerName.includes('sendika')) {
      for (const sec of SENDIKA_SECTIONS) {
        const text = slicePages(pages, sec.startPage, sec.endPage);
        if (!text) continue;
        const pieces = chunkText(text, 3400);
        pieces.forEach((content, idx) => {
          subjectChunks[sec.subjectId].push({
            chunkId: `${sec.unitId}-c${idx + 1}`,
            subjectId: sec.subjectId,
            unitId: sec.unitId,
            unitTitle: sec.title,
            sourceFile: src.fileName,
            pageRange: `${sec.startPage}-${sec.endPage}`,
            content,
          });
        });
        unitCatalog.push({
          subjectId: sec.subjectId,
          unitId: sec.unitId,
          title: sec.title,
          sourceFile: src.fileName,
          pageRange: `${sec.startPage}-${sec.endPage}`,
          chunkCount: pieces.length,
          charCount: text.length,
        });
      }
    } else if (lowerName.includes('ortak_metin')) {
      for (const sec of ORTAK_METIN_SECTIONS) {
        const text = slicePages(pages, sec.startPage, sec.endPage);
        if (!text) continue;
        const pieces = chunkText(text, 3400);
        pieces.forEach((content, idx) => {
          subjectChunks.tymm.push({
            chunkId: `${sec.unitId}-om-c${idx + 1}`,
            subjectId: 'tymm',
            unitId: sec.unitId,
            unitTitle: sec.title,
            sourceFile: src.fileName,
            pageRange: `${sec.startPage}-${sec.endPage}`,
            content,
          });
        });
        unitCatalog.push({
          subjectId: 'tymm',
          unitId: sec.unitId,
          title: sec.title,
          sourceFile: src.fileName,
          pageRange: `${sec.startPage}-${sec.endPage}`,
          chunkCount: pieces.length,
          charCount: text.length,
        });
      }
    } else {
      const fullText = pages.join('\n\n').trim();
      if (!fullText) continue;
      const detectedSubject = detectSubjectFromSource(src.fileName, fullText);
      const forcedUnit = forcedUnitFromFileName(src.fileName);
      const titleBase = src.fileName.replace(/\.(pdf|docx|txt|md)$/i, '');
      const slug = slugifyFileName(src.fileName);
      const fallbackUnit = `ek-${slug}`;
      const pieces = chunkPages(pages, 3400);
      const perUnit = new Map();

      pieces.forEach((piece, idx) => {
        const unitId = forcedUnit || classifyChunk(piece.content, detectedSubject) || fallbackUnit;
        const subjectId = unitId.startsWith('ek-')
          ? detectedSubject
          : UNIT_SUBJECT(unitId);
        const unitTitle = UNIT_TITLES[unitId] || titleBase;
        subjectChunks[subjectId].push({
          chunkId: `${slug}-c${idx + 1}`,
          subjectId,
          unitId,
          unitTitle,
          sourceFile: src.fileName,
          pageRange: `${piece.startPage}-${piece.endPage}`,
          content: piece.content,
        });
        const key = `${subjectId}|${unitId}`;
        const agg = perUnit.get(key) || { subjectId, unitId, title: unitTitle, chunkCount: 0, charCount: 0 };
        agg.chunkCount += 1;
        agg.charCount += piece.content.length;
        perUnit.set(key, agg);
      });

      for (const agg of perUnit.values()) {
        unitCatalog.push({
          ...agg,
          sourceFile: src.fileName,
          pageRange: `1-${pages.length}`,
        });
      }
    }
  }

  for (const [subjectId, chunks] of Object.entries(subjectChunks)) {
    fs.writeFileSync(
      path.join(CHUNKS_DIR, `${subjectId}.json`),
      JSON.stringify({ subjectId, chunks }, null, 2),
      'utf8'
    );
  }

  const totalChunks = Object.values(subjectChunks).reduce((a, c) => a + c.length, 0);
  const indexPayload = {
    version: 2,
    generatedAt: new Date().toISOString(),
    sources: indexedSources,
    skippedFiles,
    totalChunks,
    units: unitCatalog,
  };

  fs.writeFileSync(
    path.join(KB_DIR, 'index.json'),
    JSON.stringify(indexPayload, null, 2),
    'utf8'
  );

  return indexPayload;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('index-pdfs.mjs')) {
  runPdfIndexing()
    .then((res) => {
      console.log(
        `Knowledge Base indexed: ${res.sources.length} PDFs, ${res.units.length} units, ${res.totalChunks} chunks.`
      );
      for (const s of res.sources) {
        console.log(` - [${s.folder}] ${s.fileName}: ${s.pages} sayfa, ${s.chars} karakter`);
      }
    })
    .catch((err) => {
      console.error('PDF indexing failed:', err);
      process.exit(1);
    });
}
