export type TopicId = 'email' | 'summary' | 'planning' | 'data';

export interface WriteFirstLesson {
  id: TopicId;
  label: string;
  hoverTroll: string;
  task: string;
  weakDemo: string;
  fixedPrompt: string;
  topicKeywords: string[];
}

export interface BossScenario {
  id: string;
  bossName: string;
  bossRole: string;
  bossAvatar: string;
  crisis: string;
  weakSample: string;
  proPrompt: string;
  weakAiDraft: string;
  weakBossReply: string;
  proAiDraft: string;
  proBossReply: string;
  topicKeywords: string[];
}

export const POKE_LINES = [
  'Này! Chọc mặt tui làm gì? Trả tiền Pro chưa mà đòi sờ? 😤',
  'Ê ê, deadline dí tới cổ rồi còn rảnh bấm tui hả? 💀',
  'Chọc nữa tui gửi bài viết ngây thơ của bạn cho sếp bây giờ! 📸',
];

export const WRITE_LESSONS: WriteFirstLesson[] = [
  {
    id: 'email',
    label: 'Email',
    hoverTroll: 'Bấm vô đây tui coi bạn viết mail cho sếp có bị đuổi việc không! 😏',
    task: 'Sếp đòi báo cáo Quý 3 lúc 17h hôm nay, nhưng Kế toán mới chốt số. Viết prompt nhờ AI soạn email xin lùi sang 10h sáng mai.',
    weakDemo: 'Viết email xin sếp lùi deadline báo cáo quý 3.',
    fixedPrompt:
      'Vai trò: Chuyên viên kinh doanh.\nBối cảnh: Cần gửi email cho Trưởng phòng xin lùi hạn nộp Báo cáo Quý 3 từ 17h hôm nay sang 10h sáng mai vì Kế toán vừa chốt số liệu lúc 14h.\nYêu cầu: Đề xuất gửi trước bản tóm tắt 3 chỉ số chính lúc 16h45 để sếp kịp họp.\nĐịnh dạng: Có sẵn dòng Tiêu đề, dưới 100 từ, giọng chuyên nghiệp và chủ động.',
    topicKeywords: ['email', 'mail', 'báo cáo', 'deadline', 'lùi', 'hạn', 'sếp', 'trưởng phòng', 'quý 3', 'kế toán', '10h', '17h'],
  },
  {
    id: 'summary',
    label: 'Tóm tắt',
    hoverTroll: 'Họp 2 tiếng xong quên sạch đúng không? Bấm vô thử sức coi! 🐟',
    task: 'Bạn có biên bản họp dài 2 trang. Viết prompt nhờ AI tóm tắt thành bảng đầu việc mà KHÔNG tự bịa người làm hay hạn chót.',
    weakDemo: 'Tóm tắt ngắn gọn cuộc họp này giúp tôi.',
    fixedPrompt:
      'Vai trò: Thư ký dự án.\nBối cảnh: Tôi sẽ dán ghi chú cuộc họp dài 2 trang ngay bên dưới.\nYêu cầu: Chỉ tổng hợp thông tin có thật trong văn bản, tuyệt đối không tự suy diễn. Mục nào thiếu thông tin hãy ghi [Chưa rõ].\nĐịnh dạng: Chia 2 phần — (1) Tối đa 3 quyết định đã chốt, (2) Bảng gồm 3 cột: Đầu việc | Người phụ trách | Deadline.',
    topicKeywords: ['tóm tắt', 'biên bản', 'họp', 'ghi chú', 'đầu việc', 'quyết định', 'bảng', 'người phụ trách', 'deadline', 'không bịa', 'suy diễn'],
  },
  {
    id: 'planning',
    label: 'Kế hoạch',
    hoverTroll: 'Định vẽ kế hoạch trên mây nữa hả? Vô gõ thử xem tui chấm mấy điểm! 🔥',
    task: 'Team chỉ có 2 người, ngân sách dưới 5 triệu, cần tổ chức workshop AI cho 50 nhân viên trong 3 tuần. Viết prompt lập kế hoạch sát thực tế.',
    weakDemo: 'Lập kế hoạch đào tạo AI cho công ty.',
    fixedPrompt:
      'Vai trò: Quản lý đào tạo nội bộ (L&D).\nBối cảnh: Tổ chức workshop ứng dụng AI cơ bản cho 50 nhân viên trong 3 tuần, nhân sự tổ chức chỉ có 2 người, tổng ngân sách tối đa 5 triệu đồng.\nYêu cầu: Phân bổ đầu việc khả thi cho 2 người và nêu 2 rủi ro lớn nhất kèm phương án dự phòng.\nĐịnh dạng: Bảng lịch trình theo từng tuần (Tuần 1–3) + mục Dự trù chi phí.',
    topicKeywords: ['kế hoạch', 'workshop', 'đào tạo', 'nhân viên', '50', '3 tuần', '2 người', 'ngân sách', '5 triệu', 'rủi ro', 'chi phí'],
  },
  {
    id: 'data',
    label: 'Excel',
    hoverTroll: 'Gõ hàm Excel toàn ra #VALUE! đúng không? Vô đây thử viết câu lệnh coi! 💻',
    task: 'Bảng Excel 365 (dòng 2–500): Cột A Ngày, Cột B Khu vực, Cột C Doanh thu. Viết prompt tạo công thức tính tổng doanh thu "Miền Nam" tháng 11.',
    weakDemo: 'Viết công thức Excel tính doanh thu miền Nam tháng 11.',
    fixedPrompt:
      'Vai trò: Chuyên gia Excel 365.\nBối cảnh: Bảng dữ liệu từ dòng 2 đến dòng 500 — Cột A là Ngày (định dạng dd/mm/yyyy), Cột B là Khu vực, Cột C là Doanh thu.\nYêu cầu: Viết 1 công thức SUMIFS tính tổng doanh thu khu vực "Miền Nam" trong tháng 11/2026 và tự xử lý lỗi nếu có ô trống.\nĐịnh dạng: Đưa công thức trước để copy ngay, bên dưới giải thích ngắn gọn tối đa 2 dòng.',
    topicKeywords: ['excel', 'công thức', 'hàm', 'sumifs', 'sum', 'doanh thu', 'miền nam', 'tháng 11', 'cột', 'dòng', 'ngày', 'khu vực'],
  },
];

export const BOSS_SCENARIOS: BossScenario[] = [
  {
    id: 'boss-report',
    bossName: 'Sếp Minh',
    bossRole: 'Trưởng phòng khó tính',
    bossAvatar: '😡',
    crisis: 'Sếp nhắn 16h30: "Báo cáo Quý 3 đâu? 17h tôi họp!" — Viết prompt nhờ AI xin lùi sang 10h mai vì Kế toán mới chốt số.',
    weakSample: 'Viết tin nhắn xin lỗi sếp vì chưa xong báo cáo.',
    proPrompt:
      'Vai trò: Chuyên viên kinh doanh.\nBối cảnh: Gửi tin nhắn Zalo cho Trưởng phòng xin lùi Báo cáo Quý 3 sang 10h sáng mai vì Kế toán mới chốt số lúc 14h.\nYêu cầu: Chủ động đề xuất gửi trước bản tóm tắt 3 chỉ số chính (đã xong 80%) trước 16h45 để sếp kịp họp 17h.\nĐịnh dạng: Dưới 85 từ, lịch sự, thẳng thắn, không vòng vo.',
    weakAiDraft: 'Em xin lỗi anh, báo cáo Quý 3 em chưa làm xong vì có trục trặc. Em sẽ gửi sớm nhất có thể ạ.',
    weakBossReply: 'Trục trặc gì? "Sớm nhất có thể" là mấy giờ? 17h tôi họp lấy gì báo cáo?!',
    proAiDraft:
      'Chào anh Minh, do Kế toán vừa chốt số lúc 14h nên em xin gửi bản full Báo cáo Quý 3 vào 10h sáng mai. Để anh kịp họp 17h hôm nay, em gửi trước bản tóm tắt 3 chỉ số chính (đã xong 80%) trước 16h45 ạ.',
    proBossReply: 'Ok, chủ động có phương án dự phòng vậy là tốt! Gửi bản tóm tắt trước 16h45 nhé.',
    topicKeywords: ['báo cáo', 'quý 3', 'sếp', 'lùi', '10h', '17h', 'kế toán', 'tóm tắt', 'tin nhắn', 'họp', 'deadline'],
  },
  {
    id: 'boss-client',
    bossName: 'Chị Linh',
    bossRole: 'Khách VIP sắp hủy đơn',
    bossAvatar: '😤',
    crisis: 'Đơn trễ 2 ngày, chị Linh nhắn: "Làm ăn kiểu này chị hủy hợp đồng luôn!" — Viết prompt xoa dịu & giữ khách.',
    weakSample: 'Viết tin nhắn xin lỗi khách hàng giao hàng trễ.',
    proPrompt:
      'Vai trò: Quản lý CSKH B2B.\nBối cảnh: Khách VIP (chị Linh) bức xúc đòi hủy hợp đồng vì đơn hàng giao trễ 2 ngày do sự cố vận chuyển.\nYêu cầu: Xin lỗi chân thành không đổ lỗi, cam kết giao đúng 9h sáng mai và tặng ưu đãi giảm 10% cho đơn tiếp theo.\nĐịnh dạng: Dưới 90 từ, giọng cầu thị, rõ mốc thời gian.',
    weakAiDraft: 'Chào chị, bên em rất xin lỗi vì đơn hàng bị chậm. Mong chị thông cảm ạ.',
    weakBossReply: 'Nói suông thế ai chẳng nói được? Mấy giờ giao? Không rõ tôi hủy đơn luôn!',
    proAiDraft:
      'Chào chị Linh, em thành thật xin lỗi chị về sự chậm trễ 2 ngày. Em đã điều xe giao tận nơi đúng 9h00 sáng mai và xin gửi tặng ưu đãi giảm 10% cho đơn kế tiếp thay lời xin lỗi ạ.',
    proBossReply: 'Được rồi, thấy em xử lý rõ ràng và có trách nhiệm nên chị giữ đơn. Nhớ đúng 9h sáng mai nhé!',
    topicKeywords: ['khách', 'vip', 'linh', 'hủy', 'đơn', 'trễ', 'chậm', 'giao', 'xin lỗi', 'giảm', 'ưu đãi', 'hợp đồng'],
  },
];

export interface PromptGrade {
  score: number;
  hasRole: boolean;
  hasContext: boolean;
  hasFormat: boolean;
  isOnTopic: boolean;
  roast: string;
}

export function gradeUserPrompt(input: string, topicKeywords: string[] = []): PromptGrade {
  const lower = input.toLowerCase().trim();
  const words = lower.split(/\s+/).filter(Boolean).length;

  // 1. Relevance check (so off-topic / gibberish never gets a fake high score!)
  const matchedKeywords = topicKeywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
  const isOnTopic = topicKeywords.length === 0 ? words >= 4 : matchedKeywords >= 1;

  // 2. Strict 3-pillar evaluation: Role, Context, Format
  const hasRole =
    /đóng vai|vai trò|bạn là|với tư cách|act as|you are|chuyên gia|quản lý|trợ lý|thư ký|chuyên viên|cskh|nhân sự|l&d|marketing|kế toán|excel 365/.test(
      lower
    );

  const hasContext =
    /bối cảnh|vì |do |bởi vì|nguyên nhân|gửi |cho |đối tượng|trưởng phòng|khách|vip|cột |dòng |ngân sách|triệu|nhân viên|tuần|tháng|10h|17h|14h|9h|2 ngày|50 |không bịa|không suy diễn|chưa rõ|tình huống/.test(
      lower
    );

  const hasFormat =
    /định dạng|bảng|table|cột|gạch đầu dòng|bullet|danh sách|dưới \d+|tối đa \d+|từ\b|tiêu đề|subject|ngắn gọn|giọng|chuyên nghiệp|lịch sự|chủ động|cầu thị|2 phần|từng tuần|rủi ro|giải thích|phương án|giải pháp|sumifs|công thức/.test(
      lower
    );

  if (!isOnTopic || words < 4) {
    return {
      score: Math.min(22, Math.max(8, words * 4)),
      hasRole: false,
      hasContext: false,
      hasFormat: false,
      isOnTopic: false,
      roast: 'Ủa lạc đề rồi bạn ơi! Đọc kỹ tình huống phía trên rồi viết lại prompt sát việc đi! 😂',
    };
  }

  let score = 18;
  if (hasRole) score += 26;
  if (hasContext) score += 26;
  if (hasFormat) score += 22;
  if (matchedKeywords >= 3) score += 4;
  if (words >= 22) score += 4;

  // Cap short generic prompts so 6-word prompts can never score high
  if (words < 10) score = Math.min(score, 42);
  else if (words < 16 && !(hasRole && hasContext && hasFormat)) score = Math.min(score, 68);

  score = Math.max(15, Math.min(98, score));

  const missing: string[] = [];
  if (!hasRole) missing.push('Vai trò');
  if (!hasContext) missing.push('Ngữ cảnh');
  if (!hasFormat) missing.push('Định dạng');

  const roast =
    score < 45
      ? `${score}/100 — Còn thiếu ${missing.join(', ')}! Viết cụt ngủn vậy AI nó tự bịa tùm lum đấy! 😂`
      : score < 75
        ? `${score}/100 — Đúng hướng nhưng thiếu ${missing.join(', ')}. Xem bản chuẩn bên dưới để nâng cấp liền! 🔥`
        : `${score}/100 — Chuẩn bài luôn! Đủ ý, sát việc, AI đọc phát hiểu ngay! ⚡`;

  return { score, hasRole, hasContext, hasFormat, isOnTopic, roast };
}
