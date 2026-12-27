import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { apiKey, model } = req.body || {};
    if (typeof apiKey !== 'string' || apiKey.trim().length < 15) {
      return res.status(400).json({ error: 'Geçerli bir Google Gemini API anahtarı giriniz.' });
    }
    const cleanKey = apiKey.trim();
    const cleanModel = (typeof model === 'string' && model.trim()) || 'gemini-3.5-flash-lite';

    const testAi = new GoogleGenAI({ apiKey: cleanKey });
    const candidates = Array.from(
      new Set([cleanModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash'])
    );
    let verifiedModel = null;
    let lastErr = null;
    for (const candidate of candidates) {
      try {
        await testAi.models.generateContent({
          model: candidate,
          contents: 'Merhaba, tek kelimeyle "HAZIR" yaz.',
        });
        verifiedModel = candidate;
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!verifiedModel) throw lastErr || new Error('Model doğrulanamadı.');

    res.status(200).json({
      ok: true,
      model: verifiedModel,
      storage: 'browser',
      maskedKey: `${cleanKey.slice(0, 6)}...${cleanKey.slice(-4)}`,
      message: 'Google Gemini API anahtarı doğrulandı ve bu cihazın tarayıcısına güvenle kaydedildi.',
    });
  } catch (err) {
    res.status(400).json({
      error: `API anahtarı doğrulanamadı: ${err?.message || 'Bilinmeyen hata'}`,
    });
  }
}
