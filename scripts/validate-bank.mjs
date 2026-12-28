import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const AI_TESTS_DIR = path.join(DATA_DIR, 'ai_tests');
const LESSONS_DIR = path.join(DATA_DIR, 'konular');
const DEEP_REPORT = process.argv.includes('--report');

const seenQIds = new Set();
const seenStems = new Set();
const seenFCIds = new Set();
const seenLessonIds = new Set();

let testCount = 0;
let questionCount = 0;
let flashcardCount = 0;
let lessonCount = 0;
let issues = 0;

// Deep QA telemetry
const warnings = {
  duplicateChoices: [],
  answerSkew: [],
  shortExplanation: [],
  shortStem: [],
  nearDuplicates: [],
  typeDist: { kavram: 0, oncul: 0, senaryo: 0, pekistirme: 0, other: 0 },
  answerDist: { A: 0, B: 0, C: 0, D: 0, E: 0 },
  bySubject: {},
};
const stemTokens = []; // { file, id, subject, tokens: Set<string>, stem }

function tokenize(text) {
  const stop = new Set([
    'bir', 've', 'ile', 'bu', 'şu', 'da', 'de', 'için', 'göre', 'olan', 'olarak', 'aşağıdakilerden',
    'hangisidir', 'hangisi', 'hangileri', 'hangisinde', 'verilen', 'ilgili', 'karşı', 'üzere',
    'kapsamında', 'doğru', 'yanlış', 'temel', 'okul', 'eğitim', 'öğrenci', 'öğretmen',
  ]);
  const words = String(text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/[^a-zçğıöşü0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w));
  return new Set(words);
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const w of small) if (big.has(w)) inter++;
  return inter / (a.size + b.size - inter);
}

for (const file of fs.readdirSync(DATA_DIR).sort()) {
  if (!file.endsWith('.json')) continue;
  const full = path.join(DATA_DIR, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    console.log(`INVALID JSON: ${file} -> ${err.message}`);
    issues++;
    continue;
  }

  if (Array.isArray(data.sorular)) {
    testCount++;
    const count = data.sorular.length;
    const sub = data.ders_id || (/^m\d_/.test(file) ? 'tymm' : file.split('_')[0]);
    if (!warnings.bySubject[sub]) {
      warnings.bySubject[sub] = { tests: 0, questions: 0, avgExplLen: 0, totalExplLen: 0, avgStemLen: 0, totalStemLen: 0 };
    }
    warnings.bySubject[sub].tests++;

    if (count !== 10 && count !== 15) {
      console.log(`BAD COUNT: ${file} has ${count} questions (expected 10 or 15)`);
      issues++;
    }
    const diffs = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const testAns = { A: 0, B: 0, C: 0, D: 0, E: 0 };

    for (const q of data.sorular) {
      questionCount++;
      warnings.bySubject[sub].questions++;
      if (!q.id || seenQIds.has(q.id)) {
        console.log(`DUP/MISSING Q ID: ${file} -> ${q.id}`);
        issues++;
      } else {
        seenQIds.add(q.id);
      }

      const stemText = String(q.soru_metni || '').trim();
      warnings.bySubject[sub].totalStemLen += stemText.length;
      if (stemText.length < 40) {
        warnings.shortStem.push({ file, id: q.id, len: stemText.length });
      }

      const normStem = stemText.toLocaleLowerCase('tr-TR');
      if (seenStems.has(normStem)) {
        console.log(`DUP STEM: ${file} -> ${q.id}`);
        issues++;
      } else {
        seenStems.add(normStem);
      }

      if (DEEP_REPORT) {
        stemTokens.push({ file, id: q.id, subject: sub, tokens: tokenize(stemText), stem: stemText.slice(0, 95) });
      }

      diffs[q.zorluk] = (diffs[q.zorluk] || 0) + 1;
      const tur = q.tur || 'other';
      warnings.typeDist[tur] = (warnings.typeDist[tur] || 0) + 1;

      const expl = String(q.aciklama || '').trim();
      warnings.bySubject[sub].totalExplLen += expl.length;
      if (expl.length < 70) {
        warnings.shortExplanation.push({ file, id: q.id, len: expl.length });
      }

      const keys = Object.keys(q.siklar || {});
      if (keys.join('') !== 'ABCDE' || !['A', 'B', 'C', 'D', 'E'].includes(q.dogru_cevap)) {
        console.log(`BAD SIKLAR/ANSWER: ${file} -> ${q.id}`);
        issues++;
      } else {
        testAns[q.dogru_cevap]++;
        warnings.answerDist[q.dogru_cevap]++;

        // Duplicate choice text check inside same question
        const normChoices = keys.map((k) => String(q.siklar[k] || '').trim().toLocaleLowerCase('tr-TR'));
        if (new Set(normChoices).size < 5) {
          console.log(`DUP CHOICE TEXT: ${file} ${q.id}`);
          issues++;
          warnings.duplicateChoices.push({ file, id: q.id });
        }

        const isRoman = keys.every((k) => /^[IVX,\sveYalnız]+$/.test(q.siklar[k]));
        if (!isRoman) {
          const lens = keys.map((k) => ({ k, len: q.siklar[k].length }));
          const maxLen = Math.max(...lens.map((x) => x.len));
          const maxKeys = lens.filter((x) => x.len === maxLen).map((x) => x.k);
          if (maxKeys.length === 1 && maxKeys[0] === q.dogru_cevap) {
            console.log(`CORRECT LONGEST: ${file} ${q.id} (${q.dogru_cevap})`);
            issues++;
          }
        }
        for (const k of keys) {
          const low = q.siklar[k].toLocaleLowerCase('tr-TR');
          if (low.includes('hepsi') || low.includes('hiçbiri') || low.includes('tamamı')) {
            console.log(`FORBIDDEN CHOICE: ${file} ${q.id} ${k}`);
            issues++;
          }
        }
      }

      if (/(değildir|söylenemez|yer almaz|ulaşılamaz|bulunmaz|yanlıştır|beklenmez)\b/i.test(stemText)) {
        if (!/\*\*[^*]+\*\*/.test(stemText)) {
          console.log(`UNBOLDED NEGATIVE: ${file} ${q.id}`);
          issues++;
        }
      }
    }

    // Answer key skew check per test
    const maxSame = Math.max(...Object.values(testAns));
    const skewLimit = count === 15 ? 6 : 5;
    if (maxSame >= skewLimit) {
      warnings.answerSkew.push({ file, count, dist: testAns });
    }

    const countOk10 = count === 10 && diffs[1] === 3 && diffs[2] === 4 && diffs[3] === 3;
    const countOk15 = count === 15 && diffs[1] === 4 && diffs[2] === 6 && diffs[3] === 5;
    if ((count === 10 || count === 15) && !countOk10 && !countOk15) {
      console.log(`BAD DIFF DIST (${count}q): ${file} -> ${JSON.stringify(diffs)}`);
      issues++;
    }
  } else if (Array.isArray(data.kartlar)) {
    for (const c of data.kartlar) {
      flashcardCount++;
      if (!c.id || seenFCIds.has(c.id)) {
        console.log(`DUP/MISSING FC ID: ${file} -> ${c.id}`);
        issues++;
      } else {
        seenFCIds.add(c.id);
      }
    }
  }
}

if (fs.existsSync(LESSONS_DIR)) {
  for (const file of fs.readdirSync(LESSONS_DIR).sort()) {
    if (!file.endsWith('.json')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(LESSONS_DIR, file), 'utf8'));
    for (const l of j.konular || []) {
      lessonCount++;
      if (!l.id || seenLessonIds.has(l.id)) {
        console.log(`DUP LESSON ID: ${file} -> ${l.id}`);
        issues++;
      } else {
        seenLessonIds.add(l.id);
      }
    }
  }
}

if (DEEP_REPORT) {
  // Near-duplicate stem scan within same subject
  const bySub = {};
  for (const item of stemTokens) {
    (bySub[item.subject] = bySub[item.subject] || []).push(item);
  }
  for (const [sub, arr] of Object.entries(bySub)) {
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const sim = jaccard(arr[i].tokens, arr[j].tokens);
        if (sim >= 0.72) {
          warnings.nearDuplicates.push({
            subject: sub,
            sim: Number(sim.toFixed(2)),
            a: `${arr[i].file}:${arr[i].id}`,
            b: `${arr[j].file}:${arr[j].id}`,
            stemA: arr[i].stem,
          });
        }
      }
    }
  }

  console.log('\n================ DERIN OSYM KALITE RAPORU ================');
  for (const [sub, s] of Object.entries(warnings.bySubject)) {
    s.avgExplLen = Math.round(s.totalExplLen / Math.max(1, s.questions));
    s.avgStemLen = Math.round(s.totalStemLen / Math.max(1, s.questions));
    console.log(
      `  ${sub.padEnd(18)} | ${String(s.tests).padStart(2)} test | ${String(s.questions).padStart(4)} soru | Ort. Kök: ${s.avgStemLen} krk | Ort. Açıklama: ${s.avgExplLen} krk`
    );
  }
  console.log('Tür Dağılımı      :', JSON.stringify(warnings.typeDist));
  console.log('Şık Dağılımı (A-E):', JSON.stringify(warnings.answerDist));
  console.log('Kısa Kök (<40 krk):', warnings.shortStem.length);
  console.log('Kısa Açıklama(<70):', warnings.shortExplanation.length);
  console.log('Şık Yığılması     :', warnings.answerSkew.length);
  console.log('Yakın Kopya (>=72%):', warnings.nearDuplicates.length);
  if (warnings.answerSkew.length) {
    console.log('  Şık Yığılması Örnek:', JSON.stringify(warnings.answerSkew.slice(0, 8)));
  }
  if (warnings.shortExplanation.length) {
    console.log('  Kısa Açıklama Örnek:', JSON.stringify(warnings.shortExplanation.slice(0, 8)));
  }
  if (warnings.nearDuplicates.length) {
    console.log('  Yakın Kopya Örnek  :', JSON.stringify(warnings.nearDuplicates.slice(0, 10), null, 2));
  }
  console.log('==========================================================\n');
}

// Also validate AI-generated tests inside data/ai_tests/ if present
if (fs.existsSync(AI_TESTS_DIR)) {
  for (const file of fs.readdirSync(AI_TESTS_DIR).sort()) {
    if (!file.endsWith('.json')) continue;
    try {
      const data = JSON.parse(fs.readFileSync(path.join(AI_TESTS_DIR, file), 'utf8'));
      const qs = Array.isArray(data.sorular) ? data.sorular : [];
      for (const q of qs) {
        if (!q?.id || !q?.soru_metni || !q?.siklar || !q?.dogru_cevap) {
          console.log(`INVALID AI QUESTION: ai_tests/${file} -> ${q?.id || 'unknown'}`);
          issues++;
        }
      }
    } catch (err) {
      console.log(`INVALID AI TEST JSON: ai_tests/${file} -> ${err.message}`);
      issues++;
    }
  }
}

console.log(
  `BANK AUDIT -> Tests: ${testCount} | Questions: ${questionCount} | Lessons: ${lessonCount} | Flashcards: ${flashcardCount} | Issues: ${issues}`
);
process.exit(issues > 0 ? 1 : 0);
