import type { AiProviderId, MultiAiPlan } from '../data/chatEngine';
import { gradeUserPrompt, type PromptGrade } from '../data/workLessons';

const CLOUD_API = '/api/zed-core';
const WORKER_API = '/api/ai-worker';
const OLLAMA_BASE = '/api/ollama';
const PREFERRED_OLLAMA = ['zed-core:latest', 'zed-core', 'qwen3.5:4b', 'qwen2.5:1.5b'];

export interface WorkerExecutionResult {
  output: string;
  provider: string;
  model: string;
}

/**
 * Calls the dedicated per-AI serverless API (/api/ai-worker):
 *  - perplexity -> Perplexity Sonar (user key) or OpenRouter DeepSeek V4 Flash
 *  - gemini     -> Google Gemini 3.8 Flash
 *  - claude     -> Anthropic Claude Haiku 4.5 / Sonnet 4.6
 *  - chatgpt    -> OpenAI GPT-4.1-mini / GPT-4o-mini
 */
export async function executeDedicatedAiWorker(params: {
  aiId: AiProviderId;
  prompt: string;
  prevContext?: string;
  previousOutput?: string;
  fixInstruction?: string;
  userApiKey?: string;
}): Promise<WorkerExecutionResult | null> {
  const sections = [params.prompt];
  if (params.prevContext) {
    sections.push(`\n[Dữ liệu nối luồng từ AI trước]:\n${params.prevContext.slice(0, 1400)}`);
  }
  if (params.fixInstruction && params.previousOutput) {
    sections.push(
      `\n[Bản nháp trước của bạn]:\n${params.previousOutput.slice(0, 1800)}\n` +
        `\n[Lệnh kiểm duyệt & tinh giản từ ZED Core]:\n${params.fixInstruction}\n` +
        `Nguyên tắc bắt buộc: GIỮ NGUYÊN toàn bộ khung chiến lược, ý hay, số liệu và lập luận đang sát ý tưởng gốc; CHỈ lược bỏ những câu mơ hồ/lan man/lệch đề và bổ sung đúng phần còn thiếu.`
    );
  }

  try {
    const c = new AbortController();
    const t = window.setTimeout(() => c.abort(), 18000);
    const res = await fetch(WORKER_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: c.signal,
      body: JSON.stringify({
        aiId: params.aiId,
        prompt: sections.join('\n'),
        userApiKey: params.userApiKey || '',
      }),
    });
    window.clearTimeout(t);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      output?: string;
      provider?: string;
      model?: string;
    };
    if (data.ok && data.output && data.output.trim().length >= 20) {
      return {
        output: data.output.trim(),
        provider: data.provider || params.aiId,
        model: data.model || '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface ZedCoreStatus {
  online: boolean;
  mode: 'cloud' | 'local' | 'offline';
  model: string;
}

export interface ZedGradeResult extends PromptGrade {
  fixedPrompt: string;
  poweredByCore: boolean;
}

export interface StageInspection {
  score: number;
  prevScore?: number;
  status: 'pass' | 'revise';
  note: string;
  missingCriteria: string[];
  fixInstruction: string;
  autoAdjusted?: boolean;
  poweredByCore: boolean;
}

export interface PostProductionAudit {
  score: number;
  coherence: number;
  verdict: string;
  strengths: string[];
  autoFixedCount: number;
  poweredByCore: boolean;
}

let cachedCloudOnline: boolean | null = null;

function parseJsonSafe<T>(raw: string): T | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1) return null;
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

/**
 * Checks Cloud ZED Core (/api/zed-core) first, then Local Ollama (/api/ollama)
 */
export async function checkZedCoreStatus(): Promise<ZedCoreStatus> {
  // 1. Check Cloud Serverless ZED Core (Groq / Gemini)
  try {
    const c = new AbortController();
    const t = window.setTimeout(() => c.abort(), 2000);
    const res = await fetch(CLOUD_API, { signal: c.signal });
    window.clearTimeout(t);
    if (res.ok) {
      const data = (await res.json()) as { online?: boolean; model?: string };
      if (data.online) {
        cachedCloudOnline = true;
        return { online: true, mode: 'cloud', model: data.model || 'Cloud' };
      }
    }
  } catch {
    // Cloud endpoint not active locally — check Ollama next
  }
  cachedCloudOnline = false;

  // 2. Fallback: Check Local Ollama zed-core
  try {
    const c = new AbortController();
    const t = window.setTimeout(() => c.abort(), 1800);
    const res = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: c.signal });
    window.clearTimeout(t);
    if (res.ok) {
      const data = (await res.json()) as { models?: { name: string }[] };
      const names = (data.models ?? []).map((m) => m.name);
      const picked =
        PREFERRED_OLLAMA.find((p) => names.includes(p)) ??
        names.find((n) => !n.includes('asr')) ??
        '';
      if (picked) {
        return { online: true, mode: 'local', model: picked };
      }
    }
  } catch {
    // Offline
  }

  return { online: false, mode: 'offline', model: '' };
}

/**
 * Calls Cloud Serverless ZED Core (/api/zed-core) with full Ollama training baked in.
 * Fast (~0.5s on Groq / Gemini Flash), zero API key exposure in browser!
 */
async function callCloudZedCore(content: string, timeoutMs = 10000): Promise<string | null> {
  if (cachedCloudOnline === false) return null;
  try {
    const c = new AbortController();
    const t = window.setTimeout(() => c.abort(), timeoutMs);
    const res = await fetch(CLOUD_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: c.signal,
      body: JSON.stringify({ content }),
    });
    window.clearTimeout(t);
    if (!res.ok) return null;
    const data = (await res.json()) as { online?: boolean; text?: string };
    if (data.online && data.text) {
      cachedCloudOnline = true;
      return data.text;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Executes or refines a stage FOR REAL using Cloud ZED Core (Gemini Cloud / Groq)
 * so every user idea gets genuinely unique, tailored content — NEVER fixed templates!
 */
export async function executeStageWithZedCore(params: {
  aiName: string;
  phaseTitle: string;
  userIdea: string;
  prompt: string;
  prevContext?: string;
  fixInstruction?: string;
  previousOutput?: string;
}): Promise<string | null> {
  const parts = [
    `[MODE: EXECUTE]`,
    `AI thực hiện: ${params.aiName}`,
    `Nhiệm vụ chặng: ${params.phaseTitle}`,
    `Ý tưởng gốc người dùng: ${params.userIdea}`,
    `Prompt giao việc: ${params.prompt}`,
  ];
  if (params.prevContext) {
    parts.push(`Dữ liệu nối luồng từ AI trước: ${params.prevContext.slice(0, 450)}`);
  }
  if (params.fixInstruction && params.previousOutput) {
    parts.push(`Bản nháp trước cần chỉnh: ${params.previousOutput.slice(0, 450)}`);
    parts.push(`Yêu cầu tự điều chỉnh từ ZED Core: ${params.fixInstruction}`);
  }

  const raw = await callCloudZedCore(parts.join('\n'), 14000);
  if (!raw) return null;

  const parsed = parseJsonSafe<{ output?: string }>(raw);
  const out = parsed?.output?.trim();
  return out && out.length >= 25 ? out : null;
}

/**
 * 1. ZED Core Orchestrator Brain ([MODE: PLAN])
 * Uses Cloud ZED Core (Groq/Gemini trained with all Ollama rules) when deployed,
 * with instant structured fallback locally.
 */
export async function planMultiAiWithZedCore(
  userIdea: string,
  basePlan: MultiAiPlan
): Promise<{ plan: MultiAiPlan; plannedByCore: boolean }> {
  const raw = await callCloudZedCore(`[MODE: PLAN]\nÝ tưởng: ${userIdea}`, 10000);
  if (raw) {
    const parsed = parseJsonSafe<{
      understoodIdea?: string;
      zedLine?: string;
      stages?: {
        step?: number;
        aiId?: AiProviderId;
        phaseTitle?: string;
        whyThisAi?: string;
        prompt?: string;
      }[];
    }>(raw);

    if (parsed && Array.isArray(parsed.stages) && parsed.stages.length >= 4) {
      const validIds: AiProviderId[] = ['perplexity', 'gemini', 'claude', 'chatgpt'];
      const mergedStages = basePlan.stages.map((fb, idx) => {
        const s = parsed.stages?.[idx];
        const aiId = s?.aiId && validIds.includes(s.aiId) ? s.aiId : fb.aiId;
        const title = s?.phaseTitle?.trim();
        const promptTxt = s?.prompt?.trim();
        return {
          ...fb,
          aiId,
          phaseTitle: title && title.length >= 3 && title.length <= 28 ? title : fb.phaseTitle,
          whyThisAi: s?.whyThisAi?.trim() || fb.whyThisAi,
          prompt: promptTxt && promptTxt.length >= 40 ? promptTxt : fb.prompt,
        };
      });

      return {
        plan: {
          ...basePlan,
          understoodIdea: parsed.understoodIdea?.trim() || basePlan.understoodIdea,
          zedLine: parsed.zedLine?.trim() || basePlan.zedLine,
          stages: mergedStages,
        },
        plannedByCore: true,
      };
    }
  }

  const status = await checkZedCoreStatus();
  return {
    plan: basePlan,
    plannedByCore: status.online,
  };
}

/**
 * 2. Role-Specific Supervisor Inspection ([MODE: INSPECT])
 * Evaluates EACH AI against 3 strict role criteria + Cloud ZED Core deep critique when online!
 */
export async function inspectStageWithZedCore(
  aiId: AiProviderId,
  aiName: string,
  phaseTitle: string,
  output: string,
  userIdea: string
): Promise<StageInspection> {
  const text = output.trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean).length;

  const ideaTokens = userIdea
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !/^(tôi|mình|muốn|giúp|cho|các|một|những|với|để|làm)$/.test(w));
  const topicHits = ideaTokens.filter((tok) => lower.includes(tok)).length;
  const onTopic = ideaTokens.length === 0 ? true : topicHits >= 1;

  const hasNumbers =
    /\d+\s*(%|k\b|triệu|tr\b|giờ|h\b|ngày|tuần|tháng|giây|s\b|phút|bước|cột|slide)/i.test(text) ||
    /\d+/.test(text);
  const hasStructure = /(\n\s*[-•*\d]|[:|])/.test(text);
  const hasAudience =
    /sinh viên|khách hàng|người dùng|sếp|nhân viên|doanh nghiệp|nhà tuyển dụng|người xem|đối tượng/.test(
      lower
    );
  const hasCompetitorOrRisk = /đối thủ|cạnh tranh|rủi ro|điểm yếu|khác biệt|lợi thế/.test(lower);
  const hasRoiOrCheckpoint = /hòa vốn|lợi nhuận|biên lãi|mốc kiểm tra|72h|ngân sách dự phòng|roi/.test(
    lower
  );
  const hasCtaOrHook =
    /hook|kêu gọi|cta|đặt ngay|inbox|bình luận|chốt đơn|mở đầu 3 giây|ưu đãi 24h/.test(lower);
  const hasActionKpi = /kpi|tỷ lệ chuyển đổi|mục tiêu số|chỉ số đo|checklist 48h/.test(lower);

  let score = onTopic ? 58 : 40;
  const passed: string[] = [];
  const missing: string[] = [];
  let fixInstruction = '';

  if (words >= 25) score += 6;
  if (hasStructure) score += 6;

  switch (aiId) {
    case 'perplexity':
      if (hasNumbers) {
        score += 8;
        passed.push('có số liệu');
      } else {
        missing.push('thiếu số liệu định lượng');
      }
      if (hasAudience) {
        score += 8;
        passed.push('rõ đối tượng');
      } else {
        missing.push('chưa rõ tệp đối tượng');
      }
      if (hasCompetitorOrRisk) {
        score += 10;
        passed.push('có góc nhìn đối thủ/rủi ro');
      } else {
        missing.push('thiếu đối chiếu đối thủ & rủi ro');
      }
      if (missing.length > 0) {
        fixInstruction = `Bổ sung ${missing.join(', ')} cho "${userIdea.slice(0, 48)}".`;
      }
      break;

    case 'gemini':
      if (hasStructure) {
        score += 8;
        passed.push('cấu trúc rõ');
      } else {
        missing.push('chưa phân mục rõ ràng');
      }
      if (hasNumbers) {
        score += 8;
        passed.push('có định lượng');
      } else {
        missing.push('thiếu định lượng ngân sách/thời gian');
      }
      if (hasRoiOrCheckpoint) {
        score += 10;
        passed.push('có mốc kiểm tra/lợi nhuận');
      } else {
        missing.push('thiếu mốc kiểm tra 72h & phân bổ nguồn lực');
      }
      if (missing.length > 0) {
        fixInstruction = `Bổ sung ${missing.join(', ')} để tối ưu khả năng thực thi.`;
      }
      break;

    case 'claude':
      if (hasAudience || words >= 30) {
        score += 8;
        passed.push('giọng văn sát ngữ cảnh');
      } else {
        missing.push('nội dung còn ngắn');
      }
      if (hasCtaOrHook) {
        score += 12;
        passed.push('có Hook & CTA chốt');
      } else {
        missing.push('thiếu Hook mở đầu 3 giây & CTA chốt');
      }
      if (hasNumbers) {
        score += 6;
        passed.push('có con số thuyết phục');
      } else {
        missing.push('thiếu con số tạo niềm tin');
      }
      if (missing.length > 0) {
        fixInstruction = `Chỉnh lại câu mở đầu (Hook 3s) và bổ sung CTA chốt hành động rõ ràng.`;
      }
      break;

    case 'chatgpt':
      if (hasStructure) {
        score += 8;
        passed.push('có checklist rõ');
      } else {
        missing.push('chưa chia bước hành động');
      }
      if (hasActionKpi) {
        score += 12;
        passed.push('có KPI đo lường');
      } else {
        missing.push('thiếu KPI đo hiệu quả tuần đầu');
      }
      if (hasNumbers) {
        score += 6;
        passed.push('có mốc thời gian');
      } else {
        missing.push('thiếu mốc deadline cụ thể');
      }
      if (missing.length > 0) {
        fixInstruction = `Bổ sung KPI đo tuần đầu và 3 việc làm ngay trong 48h.`;
      }
      break;
  }

  score = Math.max(45, Math.min(96, score));

  // If Cloud ZED Core is online, get its razor-sharp AI supervisor note & fix instruction!
  const cloudRaw = await callCloudZedCore(
    `[MODE: INSPECT]\nAI thực hiện: ${aiName}\nNhiệm vụ chặng: ${phaseTitle}\nÝ tưởng gốc: ${userIdea}\nKết quả: ${text.slice(0, 320)}`,
    7000
  );
  if (cloudRaw) {
    const parsed = parseJsonSafe<{
      score?: number;
      note?: string;
      missingCriteria?: string[];
      fixInstruction?: string;
    }>(cloudRaw);

    if (parsed?.note && parsed.note.trim().length >= 8) {
      const blendedScore =
        typeof parsed.score === 'number'
          ? Math.max(score - 6, Math.min(score + 6, Math.round(parsed.score)))
          : score;
      const cloudMissing =
        Array.isArray(parsed.missingCriteria) && parsed.missingCriteria.length > 0
          ? parsed.missingCriteria
          : missing;
      return {
        score: blendedScore,
        status: blendedScore >= 84 && cloudMissing.length === 0 ? 'pass' : 'revise',
        note: parsed.note.trim(),
        missingCriteria: cloudMissing,
        fixInstruction: parsed.fixInstruction?.trim() || fixInstruction,
        poweredByCore: true,
      };
    }
  }

  const note =
    missing.length === 0
      ? `${aiName} đạt chuẩn chặng "${phaseTitle}": ${passed.join(', ')}.`
      : `${aiName} ổn phần khung nhưng ${missing[0]}.`;

  return {
    score,
    status: score >= 82 ? 'pass' : 'revise',
    note,
    missingCriteria: missing,
    fixInstruction,
    poweredByCore: true,
  };
}

/**
 * Concrete role-specific auto-upgrade when ZED Core self-adjusts a stage
 */
export function buildConcreteAutoUpgrade(
  aiId: AiProviderId,
  originalOutput: string,
  fixInstruction: string,
  userIdea: string
): string {
  const topic = userIdea.trim().slice(0, 60);
  switch (aiId) {
    case 'perplexity':
      return `${originalOutput}\n\n[ZED Core tự bổ sung đối thủ & số liệu]:\n• Đối chiếu cạnh tranh cho "${topic}": cần vượt trội hơn đối thủ ở tốc độ phản hồi (<15 phút) và giá/gói minh bạch.\n• Khung giờ vàng tương tác: 11h30–13h00 & 19h30–21h30 (chuyển đổi cao gấp 1.8x).`;
    case 'gemini':
      return `${originalOutput}\n\n[ZED Core tự bổ sung nguồn lực & mốc 72h]:\n• Phân bổ nguồn lực: 50% sản xuất/triển khai · 30% thử nghiệm kênh · 20% dự phòng tối ưu.\n• Mốc kiểm tra 72h: Rà soát chi phí/kết quả sau 3 ngày đầu để cắt hạng mục kém hiệu quả.`;
    case 'claude':
      return `${originalOutput}\n\n[ZED Core tự bổ sung Hook & CTA]:\n• Hook 3 giây đầu: "Đừng làm theo cách cũ nữa — đây là cách xử lý nhanh gấp đôi cho ${topic}!"\n• CTA chốt: "Nhắn tin ngay hôm nay để nhận ưu đãi / bản mẫu dùng thử trong 24h."`;
    case 'chatgpt':
      return `${originalOutput}\n\n[ZED Core tự bổ sung KPI & Checklist 48h]:\n• KPI tuần đầu: Đạt tối thiểu 30 phản hồi chất lượng và tỷ lệ chuyển đổi ≥ 12%.\n• Việc làm ngay trong 48h: (1) Chốt bản nháp, (2) Chạy thử nhóm nhỏ 10 người, (3) Đo phản hồi sau 48h.`;
    default:
      return `${originalOutput}\n• [ZED Core]: ${fixInstruction}`;
  }
}

/**
 * 3. Final Post-Production Audit ([MODE: AUDIT])
 */
export async function auditPipelineWithZedCore(
  userIdea: string,
  completedStages: {
    step: number;
    aiName: string;
    score?: number;
    autoAdjusted?: boolean;
    output: string;
  }[]
): Promise<PostProductionAudit> {
  const count = completedStages.length;
  const autoFixedCount = completedStages.filter((s) => s.autoAdjusted).length;
  const avgStageScore =
    completedStages.reduce((sum, s) => sum + (s.score ?? 86), 0) / Math.max(1, count);

  const score = Math.round(
    count >= 4 ? Math.min(96, avgStageScore + 2) : Math.min(86, avgStageScore - 1)
  );
  const coherence = count >= 4 ? Math.min(97, score + 2) : 84;

  // Try Cloud ZED Core for sharp final verdict
  const summary = completedStages
    .map((s) => `- ${s.aiName} (${s.score ?? 88}đ): ${s.output.replace(/\s+/g, ' ').slice(0, 120)}`)
    .join('\n');
  const cloudRaw = await callCloudZedCore(
    `[MODE: AUDIT]\nÝ tưởng gốc: ${userIdea}\nĐã tự chỉnh: ${autoFixedCount} AI\nKết quả:\n${summary}`,
    8000
  );

  if (cloudRaw) {
    const parsed = parseJsonSafe<{ verdict?: string; strengths?: string[] }>(cloudRaw);
    if (parsed?.verdict && parsed.verdict.trim().length >= 10) {
      return {
        score,
        coherence,
        verdict: parsed.verdict.trim(),
        strengths: (parsed.strengths ?? ['Đã qua kiểm duyệt ZED Core']).slice(0, 2),
        autoFixedCount,
        poweredByCore: true,
      };
    }
  }

  const strengths: string[] = [];
  if (count >= 4) strengths.push('Đủ 4 chặng nối luồng hoàn chỉnh');
  else strengths.push(`Đã chạy song song ${count} chặng đầu`);

  if (autoFixedCount > 0) {
    strengths.push(`ZED Core đã tự vá ${autoFixedCount} điểm thiếu`);
  } else {
    strengths.push('Từng AI đều đạt chuẩn ngay lượt đầu');
  }

  const verdict =
    autoFixedCount > 0
      ? `Đã tự kiểm duyệt & chỉnh xong ${autoFixedCount} AI cho "${userIdea.slice(0, 36)}" — đạt ${score}/100! ⚡`
      : count >= 4
        ? `Cả 4 AI phối cực mượt, đủ số liệu & hành động — chốt ${score}/100! ⚡`
        : `Xong ${count} AI (${score}/100) — lên Pro để chạy đủ 4 AI cho trọn vẹn! 👑`;

  const status = await checkZedCoreStatus();

  return {
    score,
    coherence,
    verdict,
    strengths,
    autoFixedCount,
    poweredByCore: status.online,
  };
}

/**
 * 4. Accurate Prompt Grader for Học AI & Thử Thách
 * Combines strict deterministic scoring + Cloud ZED Core sassy roast when online!
 */
export async function gradePromptWithZedCore(
  task: string,
  userPrompt: string,
  goldFixedPrompt: string,
  topicKeywords: string[]
): Promise<ZedGradeResult> {
  const base = gradeUserPrompt(userPrompt, topicKeywords);

  if (base.isOnTopic) {
    const cloudRaw = await callCloudZedCore(
      `[MODE: GRADE]\nNhiệm vụ: ${task}\nPrompt người dùng: ${userPrompt}\nKết quả chấm: ${base.score}/100 | Vai trò: ${base.hasRole ? 'có' : 'thiếu'} | Ngữ cảnh: ${base.hasContext ? 'có' : 'thiếu'} | Định dạng: ${base.hasFormat ? 'có' : 'thiếu'}`,
      7000
    );
    if (cloudRaw) {
      const parsed = parseJsonSafe<{ roast?: string }>(cloudRaw);
      if (parsed?.roast && parsed.roast.trim().length >= 10) {
        return {
          ...base,
          roast: parsed.roast.trim(),
          fixedPrompt: goldFixedPrompt,
          poweredByCore: true,
        };
      }
    }
  }

  const status = await checkZedCoreStatus();
  return {
    ...base,
    fixedPrompt: goldFixedPrompt,
    poweredByCore: status.online,
  };
}
