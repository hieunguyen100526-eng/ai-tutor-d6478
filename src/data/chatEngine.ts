import type { AiAccountsMap } from '../components/AiAccountsModal';

export type AiProviderId = 'chatgpt' | 'gemini' | 'claude' | 'perplexity';

export interface AiProviderMeta {
  id: AiProviderId;
  name: string;
  badgeColor: string;
  btnColor: string;
  dotColor: string;
}

export interface PipelineStage {
  step: number;
  phaseTitle: string;
  aiId: AiProviderId;
  whyThisAi: string;
  estTokens: number;
  prompt: string;
  simulatedOutput: string;
}

export interface MultiAiPlan {
  id: string;
  understoodIdea: string;
  singleAiTokens: number;
  zedLine: string;
  stages: PipelineStage[];
}

export interface QuickChip {
  emoji: string;
  label: string;
  question: string;
}

export const AI_PROVIDERS: Record<AiProviderId, AiProviderMeta> = {
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    btnColor: 'bg-indigo-600 hover:bg-indigo-700',
    dotColor: 'bg-indigo-500',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
    btnColor: 'bg-amber-600 hover:bg-amber-700',
    dotColor: 'bg-amber-500',
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    btnColor: 'bg-emerald-600 hover:bg-emerald-700',
    dotColor: 'bg-emerald-500',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-200',
    btnColor: 'bg-sky-600 hover:bg-sky-700',
    dotColor: 'bg-sky-500',
  },
};

export const QUICK_CHIPS: QuickChip[] = [
  {
    emoji: '🧋',
    label: 'Bán hàng / Marketing',
    question: 'Mở chiến dịch bán trà sữa online cho sinh viên',
  },
  {
    emoji: '📊',
    label: 'Làm bài thuyết trình',
    question: 'Làm bài thuyết trình 5 phút về xu hướng AI trong công việc 2026',
  },
  {
    emoji: '💻',
    label: 'Xây app / Website',
    question: 'Xây ứng dụng web quản lý chi tiêu cá nhân cho sinh viên',
  },
  {
    emoji: '🎯',
    label: 'Xin việc / Phỏng vấn',
    question: 'Chuẩn bị CV và luyện phỏng vấn vị trí thực tập Marketing',
  },
];

/** Cleanly extracts the user's real subject & target audience so outputs never feel generic or mismatched */
function extractTopicAndAudience(raw: string): {
  subject: string;
  audience: string;
} {
  const cleaned = raw
    .replace(/^(tôi muốn|mình muốn|hãy|giúp tôi|giúp mình|ý tưởng|làm sao để|cần)\s+/i, '')
    .trim();

  const lower = cleaned.toLowerCase();
  let audience = 'người dùng mục tiêu';
  if (/sinh viên|học sinh|đại học/.test(lower)) audience = 'sinh viên';
  else if (/văn phòng|nhân viên|công sở|sếp/.test(lower)) audience = 'dân văn phòng';
  else if (/doanh nghiệp|công ty|b2b/.test(lower)) audience = 'khách hàng doanh nghiệp';
  else if (/khách hàng|người mua/.test(lower)) audience = 'khách hàng mục tiêu';
  else if (/nhà tuyển dụng|hr|phỏng vấn/.test(lower)) audience = 'nhà tuyển dụng';

  const subject =
    cleaned.length > 72 ? `${cleaned.slice(0, 72).trim()}…` : cleaned;
  return { subject, audience };
}

export function analyzeIdeaMultiAi(userIdea: string): MultiAiPlan {
  const raw = userIdea.trim();
  const q = raw.toLowerCase();
  const { subject, audience } = extractTopicAndAudience(raw);

  // 1. Business / Selling / Marketing / Event / Product Campaign
  if (/bán|marketing|trà sữa|cà phê|bánh|quán|chiến dịch|kinh doanh|khởi nghiệp|sản phẩm|shop|tiktok|facebook|quảng cáo|sự kiện/.test(q)) {
    return {
      id: `plan-${Date.now()}`,
      understoodIdea: `Chiến dịch: “${subject}”`,
      singleAiTokens: 1850,
      zedLine:
        'Đừng dồn 1.850 token cho 1 AI kẻo nhanh hết lượt! Tui chia 4 khúc nhỏ cho 4 AI xử lý sát đúng ý tưởng của bạn! ⚡',
      stages: [
        {
          step: 1,
          phaseTitle: 'Soi nhu cầu & Điểm khác biệt',
          aiId: 'perplexity',
          whyThisAi: 'Tìm hành vi khách hàng & khoảng trống thực tế',
          estTokens: 185,
          prompt: `Phân tích đúng 3 ý ngắn cho "${subject}" (nhắm tới ${audience}): (1) Nỗi đau lớn nhất của khách, (2) Lý do họ chọn mua nhanh, (3) Điểm khác biệt dễ thắng đối thủ.`,
          simulatedOutput:
            `• Nhu cầu chính của ${audience} với "${subject}": ưu tiên nhanh gọn, giá minh bạch và tiện đặt ngay trên điện thoại.\n• Điểm chốt đơn mạnh nhất: gói combo tiết kiệm hoặc ưu đãi đặt theo nhóm.\n• Khoảng trống dễ thắng: giao/phản hồi nhanh hơn đối thủ và có cam kết chất lượng rõ ràng.`,
        },
        {
          step: 2,
          phaseTitle: 'Lộ trình triển khai 7 ngày',
          aiId: 'gemini',
          whyThisAi: 'Sắp xếp khung hành động gọn theo từng mốc',
          estTokens: 205,
          prompt: `Dựa trên dữ kiện Chặng 1, lập khung 7 ngày gọn 3 dòng để chạy "${subject}" cho ${audience}.`,
          simulatedOutput:
            `• Ngày 1–2 (Khởi động): Tung ưu đãi mở bán cho nhóm ${audience} đầu tiên để lấy phản hồi thật về "${subject}".\n• Ngày 3–5 (Lan tỏa): Đăng bài trải nghiệm thực tế + mã giới thiệu bạn bè.\n• Ngày 6–7 (Tối ưu): Giữ lại kênh ra đơn tốt nhất và cắt phần quảng cáo kém hiệu quả.`,
        },
        {
          step: 3,
          phaseTitle: 'Viết bài đăng thu hút',
          aiId: 'claude',
          whyThisAi: 'Giọng tiếng Việt tự nhiên, đánh trúng tâm lý',
          estTokens: 235,
          prompt: `Từ khung Chặng 2, viết 1 bài đăng ngắn (~85 từ) tự nhiên giới thiệu "${subject}" tới ${audience}.`,
          simulatedOutput:
            `“Đang tìm giải pháp gọn – chất lượng cho nhu cầu của ${audience}?\nGhé thử "${subject}" tuần này: trải nghiệm nhanh, mức giá hợp lý và có ngay ưu đãi dành riêng cho nhóm đặt sớm.\n👉 Nhắn tin hoặc tag 1 người bạn để nhận suất ưu đãi hôm nay nhé!”`,
        },
        {
          step: 4,
          phaseTitle: 'Dự trù chi phí & KPI tuần 1',
          aiId: 'chatgpt',
          whyThisAi: 'Tính toán ngân sách & chỉ số đo lường logic',
          estTokens: 215,
          prompt: `Lập bảng chi phí thử nghiệm tinh gọn và 2 chỉ số KPI tuần đầu cho "${subject}".`,
          simulatedOutput:
            `• Chi phí thử nghiệm "${subject}": 60% chất lượng sản phẩm/dịch vụ · 25% ưu đãi khách đầu · 15% hình ảnh/nội dung.\n• KPI tuần 1: Đạt ít nhất 20–30 lượt quan tâm thật và tỷ lệ quay lại/giới thiệu bạn bè ≥ 25%.`,
        },
      ],
    };
  }

  // 2. Software / App / Website / Coding
  if (/app|web|code|ứng dụng|phần mềm|lập trình|mvp|hệ thống|python|react|tool|bot/.test(q)) {
    return {
      id: `plan-${Date.now()}`,
      understoodIdea: `Sản phẩm công nghệ: “${subject}”`,
      singleAiTokens: 2050,
      zedLine:
        'Làm sản phẩm công nghệ mà dồn hết vô 1 AI là vừa cạn token vừa dễ rối kiến trúc! Chia đều 4 AI chạy bao mượt! 💻',
      stages: [
        {
          step: 1,
          phaseTitle: 'Soi điểm yếu giải pháp cũ',
          aiId: 'perplexity',
          whyThisAi: 'Tìm nhanh nỗi đau người dùng trên thị trường',
          estTokens: 175,
          prompt: `Chỉ ra đúng 2 điểm khiến ${audience} hay bỏ cuộc khi dùng các công cụ hiện có cho "${subject}".`,
          simulatedOutput:
            `• Các công cụ tương tự "${subject}" thường quá nhiều bước thao tác ban đầu khiến ${audience} ngại dùng lâu dài.\n• Thiếu phản hồi trực quan tức thì nên người dùng không thấy giá trị ngay trong 60 giây đầu.`,
        },
        {
          step: 2,
          phaseTitle: 'Chốt 3 tính năng lõi MVP',
          aiId: 'chatgpt',
          whyThisAi: 'Cấu trúc luồng sản phẩm sắc bén, tránh ôm đồm',
          estTokens: 215,
          prompt: `Từ 2 điểm yếu Chặng 1, chốt đúng 3 tính năng MVP tối giản nhất cho "${subject}".`,
          simulatedOutput:
            `1. Luồng nhập/bắt đầu 1 chạm giúp ${audience} trải nghiệm giá trị chính của "${subject}" trong 10 giây.\n2. Màn hình kết quả trực quan, tự động lưu lịch sử cục bộ.\n3. Gợi ý tối ưu thông minh (mở rộng cho gói Pro) để giữ chân người dùng quay lại.`,
        },
        {
          step: 3,
          phaseTitle: 'Kiến trúc & Khung code lõi',
          aiId: 'claude',
          whyThisAi: 'Đề xuất cấu trúc code sạch, dễ bảo trì',
          estTokens: 245,
          prompt: `Dựa trên 3 tính năng Chặng 2, đề xuất cấu trúc module React/TypeScript gọn nhất cho "${subject}".`,
          simulatedOutput:
            `// Kiến trúc MVP tinh gọn cho: ${subject}\n• src/data/engine.ts — Xử lý logic lõi & phân tích dữ liệu đầu vào\n• src/components/Workspace.tsx — Giao diện tương tác chính cho ${audience}\n• src/components/ResultView.tsx — Hiển thị kết quả & lưu trạng thái`,
        },
        {
          step: 4,
          phaseTitle: 'Dàn 4 Slide Demo MVP',
          aiId: 'gemini',
          whyThisAi: 'Tóm gọn súc tích để thuyết trình 3 phút',
          estTokens: 190,
          prompt: `Tóm gọn toàn bộ sản phẩm "${subject}" thành 4 slide thuyết trình demo 3 phút.`,
          simulatedOutput:
            `• Slide 1: Vấn đề của ${audience} hiện tại.\n• Slide 2: Giải pháp "${subject}" — xử lý nhanh trong 1 chạm.\n• Slide 3: Demo trực tiếp 3 tính năng lõi.\n• Slide 4: Mô hình gói Pro & lộ trình mở rộng.`,
        },
      ],
    };
  }

  // 3. Presentation / Research / Report / Study
  if (/thuyết trình|slide|báo cáo|nghiên cứu|tài liệu|xu hướng|ôn thi|đề tài|luận văn|học/.test(q)) {
    return {
      id: `plan-${Date.now()}`,
      understoodIdea: `Nghiên cứu & Trình bày: “${subject}”`,
      singleAiTokens: 1750,
      zedLine:
        'Chia 4 khâu cho 4 AI — mỗi con tốn có ~200 token mà bài của bạn vừa có dẫn chứng vừa có lời nói mượt! ⚡',
      stages: [
        {
          step: 1,
          phaseTitle: 'Tổng hợp 3 luận điểm cốt lõi',
          aiId: 'perplexity',
          whyThisAi: 'Tìm dẫn chứng thực tế & nguồn kiểm chứng',
          estTokens: 185,
          prompt: `Tìm 3 luận điểm hoặc số liệu nổi bật nhất (kèm hướng kiểm chứng nguồn) cho chủ đề "${subject}".`,
          simulatedOutput:
            `• Bối cảnh hiện tại của "${subject}": nhu cầu tối ưu hiệu suất đang tăng mạnh ở nhóm ${audience}.\n• Điểm nghẽn lớn nhất: đa số tiếp cận còn rời rạc, thiếu quy trình rõ ràng.\n• Xu hướng nổi bật: kết hợp công cụ tự động hóa giúp rút ngắn đáng kể thời gian thực hiện.`,
        },
        {
          step: 2,
          phaseTitle: 'Dàn khung 5 Slide súc tích',
          aiId: 'gemini',
          whyThisAi: 'Cô đọng ý cực gọn, dễ đưa lên Google Slides',
          estTokens: 200,
          prompt: `Từ 3 luận điểm Chặng 1, chia khung 5 slide ngắn gọn cho "${subject}".`,
          simulatedOutput:
            `• Slide 1: Tiêu đề & câu hỏi mở đầu về "${subject}"\n• Slide 2: Thực trạng & vấn đề cốt lõi\n• Slide 3–4: Giải pháp trọng tâm & ví dụ minh họa\n• Slide 5: Kết luận & thông điệp đọng lại`,
        },
        {
          step: 3,
          phaseTitle: 'Viết lời mở đầu 25 giây',
          aiId: 'claude',
          whyThisAi: 'Lời dẫn tự nhiên, cuốn hút người nghe',
          estTokens: 220,
          prompt: `Viết đoạn mở đầu tự nhiên (~60 từ) gây tò mò cho bài nói về "${subject}".`,
          simulatedOutput:
            `“Bạn có từng mất hàng giờ chỉ vì loay hoay với vấn đề xung quanh ${subject}? Hôm nay, trong vài phút ngắn gọn, mình sẽ chia sẻ góc nhìn thực tế nhất và cách áp dụng ngay để tạo ra khác biệt rõ rệt...”`,
        },
        {
          step: 4,
          phaseTitle: '2 câu hỏi phản biện Q&A',
          aiId: 'chatgpt',
          whyThisAi: 'Dự đoán câu hỏi xoáy của người nghe/giám khảo',
          estTokens: 195,
          prompt: `Dự đoán 2 câu hỏi khó nhất người nghe sẽ hỏi về "${subject}" và gợi ý trả lời gọn.`,
          simulatedOutput:
            `1. “Tính khả thi thực tế của ${subject} ra sao?” → Trả lời bằng ví dụ triển khai quy mô nhỏ + số liệu đo lường bước đầu.\n2. “Điểm khác biệt lớn nhất so với cách làm cũ là gì?” → Nhấn mạnh tốc độ, chi phí và trải nghiệm trực tiếp của ${audience}.`,
        },
      ],
    };
  }

  // 4. Job / CV / Interview
  if (/cv|phỏng vấn|xin việc|thực tập|tuyển dụng|ứng tuyển|lương/.test(q)) {
    return {
      id: `plan-${Date.now()}`,
      understoodIdea: `Hồ sơ & Phỏng vấn: “${subject}”`,
      singleAiTokens: 1800,
      zedLine:
        'Chia 4 khâu cho 4 AI — từ lọc từ khóa JD, bố cục CV, viết STAR tới luyện hỏi xoáy, siêu nhẹ token! 🎯',
      stages: [
        {
          step: 1,
          phaseTitle: 'Lọc 4 tiêu chí HR săn tìm',
          aiId: 'perplexity',
          whyThisAi: 'Cập nhật đúng yêu cầu tuyển dụng hiện nay',
          estTokens: 175,
          prompt: `Liệt kê 4 kỹ năng cốt lõi nhà tuyển dụng ưu tiên nhất cho "${subject}".`,
          simulatedOutput:
            `• Tiêu chí hàng đầu cho "${subject}": tư duy giải quyết vấn đề thực tế, minh chứng bằng dự án/sản phẩm cụ thể.\n• Điểm cộng lớn: biết dùng công cụ AI tăng tốc công việc và giao tiếp rõ ràng, chủ động.`,
        },
        {
          step: 2,
          phaseTitle: 'Bố cục CV 1 trang chuẩn',
          aiId: 'gemini',
          whyThisAi: 'Sắp xếp thứ tự mục giúp HR đọc 6 giây hiểu ngay',
          estTokens: 190,
          prompt: `Sắp xếp 4 mục ưu tiên trên CV 1 trang cho "${subject}".`,
          simulatedOutput:
            `1. Tóm tắt mục tiêu 2 dòng khớp đúng vị trí.\n2. Dự án / Kinh nghiệm nổi bật (ưu tiên con số cụ thể).\n3. Bộ kỹ năng chuyên môn & công cụ.\n4. Học vấn / Hoạt động liên quan.`,
        },
        {
          step: 3,
          phaseTitle: 'Viết kinh nghiệm chuẩn STAR',
          aiId: 'claude',
          whyThisAi: 'Diễn đạt sắc nét, chuyên nghiệp, không sáo rỗng',
          estTokens: 230,
          prompt: `Viết 2 gạch đầu dòng mô tả thành tích chuẩn STAR cho "${subject}".`,
          simulatedOutput:
            `• Chủ động đề xuất và triển khai dự án thực tế liên quan đến "${subject}", giúp rút ngắn 35% thời gian xử lý và tăng hiệu quả đầu ra.\n• Phối hợp nhóm hoàn thành đúng hạn các mốc quan trọng, được đánh giá cao về tính chủ động.`,
        },
        {
          step: 4,
          phaseTitle: '2 câu hỏi xoáy của HR',
          aiId: 'chatgpt',
          whyThisAi: 'Đóng vai HR phản biện sắc bén',
          estTokens: 205,
          prompt: `Đưa 2 câu hỏi tình huống khó nhất khi phỏng vấn "${subject}" và cách trả lời thông minh.`,
          simulatedOutput:
            `1. “Điểm yếu lớn nhất của bạn với vị trí này là gì?” → Nêu 1 kỹ năng đang cải thiện + hành động cụ thể bạn đang làm.\n2. “Nếu gặp deadline gấp và thiếu thông tin, bạn xử lý sao?” → Ưu tiên việc lõi, báo sớm tiến độ và đề xuất phương án thay thế.`,
        },
      ],
    };
  }

  // 5. General Smart Multi-AI Breakdown tailored directly to user's exact topic!
  return {
    id: `plan-${Date.now()}`,
    understoodIdea: `Chia tải 4 AI cho: “${subject}”`,
    singleAiTokens: 1700,
    zedLine:
      'Thay vì dồn 1.700 token vô 1 AI, tui tách đúng yêu cầu của bạn ra 4 chặng gọn nhẹ cho 4 AI xử lý! ⚡',
    stages: [
      {
        step: 1,
        phaseTitle: 'Phân tích bối cảnh & Dữ kiện',
        aiId: 'perplexity',
        whyThisAi: 'Lấy góc nhìn thực tế mới nhất, không suy diễn',
        estTokens: 175,
        prompt: `Nêu đúng 3 yếu tố quan trọng nhất cần biết trước khi bắt tay vào "${subject}".`,
        simulatedOutput:
          `• Yếu tố cốt lõi của "${subject}": xác định rõ mục tiêu đầu ra trước khi làm để tránh lan man.\n• Đối tượng liên quan (${audience}): cần kết quả dễ hiểu, áp dụng được ngay.\n• Sai lầm hay gặp: làm quá phức tạp ngay từ bước đầu thay vì thử gọn.`,
      },
      {
        step: 2,
        phaseTitle: 'Cấu trúc 3 phần trọng tâm',
        aiId: 'gemini',
        whyThisAi: 'Rút gọn dàn ý rõ ràng, bỏ phần thừa',
        estTokens: 190,
        prompt: `Từ dữ kiện Chặng 1, chia "${subject}" thành cấu trúc 3 phần rõ ràng.`,
        simulatedOutput:
          `• Phần 1 — Chuẩn bị: Gom đủ dữ kiện và tiêu chí thành công cho "${subject}".\n• Phần 2 — Thực hiện lõi: Tập trung giải quyết đúng điểm quan trọng nhất.\n• Phần 3 — Kiểm tra & Tinh chỉnh: Đối chiếu lại với kỳ vọng của ${audience}.`,
      },
      {
        step: 3,
        phaseTitle: 'Viết nội dung hoàn chỉnh',
        aiId: 'claude',
        whyThisAi: 'Diễn đạt tiếng Việt mượt mà, dễ thuyết phục',
        estTokens: 225,
        prompt: `Dựa trên cấu trúc Chặng 2, viết đoạn trình bày gọn (~80 từ) về "${subject}" thật tự nhiên và rõ giá trị.`,
        simulatedOutput:
          `“Mục tiêu của ‘${subject}’ là mang lại giải pháp trực diện, tiết kiệm thời gian cho ${audience}. Thay vì làm dàn trải, kế hoạch tập trung ngay vào khâu tạo giá trị cao nhất để có thể kiểm chứng kết quả ngay trong giai đoạn đầu.”`,
      },
      {
        step: 4,
        phaseTitle: 'Checklist 3 bước làm ngay',
        aiId: 'chatgpt',
        whyThisAi: 'Chuyển hóa thành hành động cụ thể & đo lường',
        estTokens: 200,
        prompt: `Chốt đúng 3 bước hành động làm được ngay hôm nay cho "${subject}".`,
        simulatedOutput:
          `• Bước 1 (15 phút đầu): Viết rõ mục tiêu 1 dòng cho "${subject}".\n• Bước 2 (Trong ngày): Hoàn thành bản nháp/thử nghiệm đầu tiên theo cấu trúc Chặng 2.\n• Bước 3 (Đánh giá): Xin phản hồi từ 2–3 người thuộc nhóm ${audience} để tối ưu ngay.`,
      },
    ],
  };
}

/** Executes a single micro-stage IN-APP: uses real API key if provided, otherwise context-matched Demo */
export async function executeStageInApp(
  stage: PipelineStage,
  previousOutput: string,
  accounts: AiAccountsMap
): Promise<{ output: string; isLive: boolean }> {
  const acc = accounts[stage.aiId];
  const fullPrompt = previousOutput
    ? `${stage.prompt}\n\nNgữ cảnh rút gọn từ chặng trước:\n${previousOutput}`
    : stage.prompt;

  if (stage.aiId === 'gemini' && acc.apiKey.trim()) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          acc.apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${fullPrompt}\nTrả lời ngắn gọn, cụ thể bằng tiếng Việt (tối đa 4 dòng).` }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { output: text.trim(), isLive: true };
      }
    } catch {
      // Fallback to demo
    }
  }

  if (stage.aiId === 'chatgpt' && acc.apiKey.trim()) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${acc.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'Trả lời ngắn gọn, cụ thể bằng tiếng Việt (tối đa 4 dòng).' },
            { role: 'user', content: fullPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return { output: text.trim(), isLive: true };
      }
    } catch {
      // Fallback to demo
    }
  }

  await new Promise((r) => setTimeout(r, 700));
  return { output: stage.simulatedOutput, isLive: false };
}
