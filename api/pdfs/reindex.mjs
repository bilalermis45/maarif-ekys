export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  res.status(400).json({
    error:
      'Yeni PDF tarama ve indeksleme işlemi yerel bilgisayarınızda "npm run index-pdfs" ile yapılır; ardından güncel knowledge_base/ klasörü Vercel\'e yeniden dağıtılır.',
  });
}
