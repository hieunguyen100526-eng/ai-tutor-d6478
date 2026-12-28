import { callCloudZedProvider } from '../../shared/zedTraining.mjs';

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  const env = process.env;
  const hasCloudKey = Boolean((env.GROQ_API_KEY || '').trim() || (env.GEMINI_API_KEY || '').trim());

  if (req.method === 'GET') {
    const provider = (env.GROQ_API_KEY || '').trim()
      ? 'Groq Cloud'
      : (env.GEMINI_API_KEY || '').trim()
        ? 'Gemini Cloud'
        : '';
    return new Response(JSON.stringify({ online: hasCloudKey, model: provider }), {
      status: 200,
      headers,
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405, headers });
  }

  if (!hasCloudKey) {
    return new Response(JSON.stringify({ online: false, error: 'Missing cloud API key' }), {
      status: 503,
      headers,
    });
  }

  try {
    const body = await req.json();
    const content = typeof body?.content === 'string' ? body.content.slice(0, 4000) : '';
    if (!content.trim()) {
      return new Response(JSON.stringify({ error: 'Empty content' }), { status: 400, headers });
    }

    const result = await callCloudZedProvider(content, env);
    if (!result.ok) {
      return new Response(
        JSON.stringify({ online: false, error: result.error || 'Provider failed' }),
        { status: 502, headers }
      );
    }

    return new Response(
      JSON.stringify({
        online: true,
        provider: result.provider,
        model: result.model,
        text: result.text,
      }),
      { status: 200, headers }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message || 'Invalid request') }), {
      status: 400,
      headers,
    });
  }
}

export const config = {
  path: '/api/zed-core',
};
