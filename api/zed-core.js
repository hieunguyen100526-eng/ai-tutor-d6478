import { callCloudZedProvider } from '../shared/zedTraining.mjs';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const env = process.env;
  const hasCloudKey = Boolean((env.GROQ_API_KEY || '').trim() || (env.GEMINI_API_KEY || '').trim());

  if (req.method === 'GET') {
    const provider = (env.GROQ_API_KEY || '').trim()
      ? 'Groq Cloud'
      : (env.GEMINI_API_KEY || '').trim()
        ? 'Gemini Cloud'
        : '';
    return res.status(200).json({ online: hasCloudKey, model: provider });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!hasCloudKey) {
    return res.status(503).json({ online: false, error: 'Missing cloud API key' });
  }

  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.slice(0, 3000) : '';
    if (!content.trim()) {
      return res.status(400).json({ error: 'Empty content' });
    }

    const result = await callCloudZedProvider(content, env);
    if (!result.ok) {
      return res.status(502).json({ online: false, error: result.error || 'Provider failed' });
    }

    return res.status(200).json({
      online: true,
      provider: result.provider,
      model: result.model,
      text: result.text,
    });
  } catch {
    return res.status(400).json({ error: 'Invalid request' });
  }
}
