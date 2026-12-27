import { retrieveContext } from '../../server/core.mjs';

export default function handler(req, res) {
  const { subjectId = 'all', unitId = 'all', q = '' } = req.query || {};
  const ctx = retrieveContext({
    subjectId: String(subjectId),
    unitId: String(unitId),
    query: String(q),
    maxChars: 8000,
  });
  res.status(200).json(ctx);
}
