import { resolveApiCredentials, runQualityAudit } from '../../server/core.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { apiKey, model } = resolveApiCredentials(req);
    const result = await runQualityAudit({ apiKey, model, body: req.body });
    res.status(200).json(result);
  } catch (err) {
    res.status(err?.status || 500).json({
      error: err?.message || 'Kalite kontrol denetimi sırasında hata oluştu.',
    });
  }
}
