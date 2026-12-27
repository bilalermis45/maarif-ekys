import { readKbIndex, resolveApiCredentials } from '../server/core.mjs';

export default function handler(req, res) {
  const { apiKey, model } = resolveApiCredentials(req);
  const kb = readKbIndex();
  res.status(200).json({
    ok: true,
    aiConfigured: Boolean(apiKey),
    model,
    maskedKey: apiKey ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}` : null,
    knowledgeBase: kb
      ? {
          sources: kb.sources,
          unitCount: kb.units.length,
          totalChunks: kb.totalChunks,
          generatedAt: kb.generatedAt,
        }
      : null,
  });
}
