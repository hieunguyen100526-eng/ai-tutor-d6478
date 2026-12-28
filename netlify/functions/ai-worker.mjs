import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from '@google/genai';

const WORKER_SYSTEM = {
  perplexity:
    'Bạn là chuyên gia Nghiên cứu & Phân tích Thị trường (vai trò Perplexity). Trả lời tiếng Việt đầy đủ ý trọng tâm, giàu số liệu thực tế, nêu rõ đối tượng và đối thủ. Không suy diễn vô căn cứ, không viết lan man sáo rỗng.',
  gemini:
    'Bạn là chuyên gia Cấu trúc, Chiến lược & Phân tích Logic (vai trò Gemini). Trả lời tiếng Việt có cấu trúc rõ ràng, định lượng ngân sách/nguồn lực và mốc kiểm tra hiệu quả. Giữ đủ chi tiết thực tế, tránh nói chung chung.',
  claude:
    'Bạn là Copywriter & Biên tập viên sắc sảo (vai trò Claude). Viết tiếng Việt tự nhiên, đánh trúng tâm lý đối tượng, có Hook mở đầu thu hút và CTA chốt hành động rõ ràng. Giữ trọn ý hay, không viết sáo rỗng hay vòng vo.',
  chatgpt:
    'Bạn là Quản lý Triển khai & Đóng gói Hành động (vai trò ChatGPT). Viết tiếng Việt dạng checklist làm được ngay, gắn mốc thời gian cụ thể (48h / 7 ngày) và KPI đo lường rõ ràng. Đầy đủ bước thiết thực, không thừa thãi.',
};

async function runOpenAiWorker(userPrompt, userKey) {
  const apiKey = userKey || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const client = userKey ? new OpenAI({ apiKey }) : new OpenAI();
  const models = ['gpt-4.1-mini', 'gpt-4o-mini', 'gpt-4.1'];
  for (const model of models) {
    try {
      const res = await client.chat.completions.create({
        model,
        temperature: 0.35,
        max_tokens: 650,
        messages: [
          { role: 'system', content: WORKER_SYSTEM.chatgpt },
          { role: 'user', content: userPrompt },
        ],
      });
      const text = res?.choices?.[0]?.message?.content?.trim();
      if (text) return { provider: 'openai', model, output: text };
    } catch {
      // try next model
    }
  }
  return null;
}

async function runClaudeWorker(userPrompt, userKey) {
  const apiKey = userKey || process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const client = userKey ? new Anthropic({ apiKey }) : new Anthropic();
  const models = ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-haiku-5-5'];
  for (const model of models) {
    try {
      const msg = await client.messages.create({
        model,
        max_tokens: 650,
        system: WORKER_SYSTEM.claude,
        messages: [{ role: 'user', content: userPrompt }],
      });
      const block = msg?.content?.find((b) => b.type === 'text');
      const text = block?.text?.trim();
      if (text) return { provider: 'anthropic', model, output: text };
    } catch {
      // try next model
    }
  }
  return null;
}

async function runGeminiWorker(userPrompt, userKey, systemText = WORKER_SYSTEM.gemini) {
  const apiKey = userKey || process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const ai = userKey ? new GoogleGenAI({ apiKey }) : new GoogleGenAI({});
  const models = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash', 'gemini-2.5-flash'];
  for (const model of models) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: systemText,
          temperature: 0.35,
          maxOutputTokens: 650,
        },
      });
      const text = res?.text?.trim();
      if (text) return { provider: 'gemini', model, output: text };
    } catch {
      // try next model
    }
  }
  return null;
}

async function runPerplexityWorker(userPrompt, userKey) {
  // 1. User's own Perplexity API key (direct Sonar)
  if (userKey) {
    try {
      const res = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userKey}`,
        },
        body: JSON.stringify({
          model: 'sonar',
          temperature: 0.3,
          max_tokens: 650,
          messages: [
            { role: 'system', content: WORKER_SYSTEM.perplexity },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return { provider: 'perplexity', model: 'sonar', output: text };
      }
    } catch {
      // fall through
    }
  }

  // 2. Netlify AI Gateway OpenRouter (DeepSeek V4 Flash — dedicated research worker!)
  if (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_BASE_URL) {
    const client = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: process.env.OPENROUTER_BASE_URL,
    });
    const models = ['deepseek/deepseek-v4-flash', 'deepseek/deepseek-chat', 'deepseek/deepseek-v3.2'];
    for (const model of models) {
      try {
        const res = await client.chat.completions.create({
          model,
          temperature: 0.3,
          max_tokens: 650,
          messages: [
            { role: 'system', content: WORKER_SYSTEM.perplexity },
            { role: 'user', content: userPrompt },
          ],
        });
        const text = res?.choices?.[0]?.message?.content?.trim();
        if (text) return { provider: 'openrouter', model, output: text };
      } catch {
        // try next model
      }
    }
  }

  // 3. Fallback to Gemini Flash with Perplexity research persona
  return runGeminiWorker(userPrompt, '', WORKER_SYSTEM.perplexity);
}

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  if (req.method === 'GET') {
    return new Response(
      JSON.stringify({
        ready: true,
        providers: {
          perplexity: Boolean(process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY),
          gemini: Boolean(process.env.GEMINI_API_KEY),
          claude: Boolean(process.env.ANTHROPIC_API_KEY),
          chatgpt: Boolean(process.env.OPENAI_API_KEY),
        },
      }),
      { status: 200, headers }
    );
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405, headers });
  }

  try {
    const body = await req.json();
    const aiId = body?.aiId;
    const prompt = typeof body?.prompt === 'string' ? body.prompt.slice(0, 3200) : '';
    const userKey = typeof body?.userApiKey === 'string' ? body.userApiKey.trim() : '';

    if (!prompt || !['perplexity', 'gemini', 'claude', 'chatgpt'].includes(aiId)) {
      return new Response(JSON.stringify({ error: 'Invalid aiId or prompt' }), {
        status: 400,
        headers,
      });
    }

    let result = null;
    if (aiId === 'chatgpt') result = await runOpenAiWorker(prompt, userKey);
    else if (aiId === 'claude') result = await runClaudeWorker(prompt, userKey);
    else if (aiId === 'gemini') result = await runGeminiWorker(prompt, userKey);
    else if (aiId === 'perplexity') result = await runPerplexityWorker(prompt, userKey);

    // Graceful cross-provider fallback if a specific gateway provider is temporarily unavailable
    if (!result) {
      result = await runGeminiWorker(prompt, '', WORKER_SYSTEM[aiId]);
    }

    if (!result) {
      return new Response(JSON.stringify({ ok: false, error: 'Worker unavailable' }), {
        status: 502,
        headers,
      });
    }

    return new Response(
      JSON.stringify({
        ok: true,
        aiId,
        provider: result.provider,
        model: result.model,
        output: result.output,
      }),
      { status: 200, headers }
    );
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e?.message || 'Error') }), {
      status: 500,
      headers,
    });
  }
}

export const config = {
  path: '/api/ai-worker',
};
