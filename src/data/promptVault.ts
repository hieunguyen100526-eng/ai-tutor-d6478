import type { AiProviderId } from './chatEngine';

export type VaultCategory = 'all' | 'comm' | 'marketing' | 'office' | 'tech';

export interface VaultPromptItem {
  id: string;
  category: Exclude<VaultCategory, 'all'>;
  emoji: string;
  title: string;
  bestAi: AiProviderId;
  prompt: string;
  chatSeed: string;
}

export const VAULT_CATEGORIES: { id: VaultCategory; emoji: string; label: string }[] = [
  { id: 'all', emoji: '✨', label: 'Tất cả' },
  { id: 'comm', emoji: '📧', label: 'Giao tiếp' },
  { id: 'marketing', emoji: '📈', label: 'Marketing' },
  { id: 'office', emoji: '📊', label: 'Văn phòng' },
  { id: 'tech', emoji: '💻', label: 'Tech & Học' },
];

export const PROMPT_VAULT: VaultPromptItem[] = [
  {
    id: 'v-email-delay',
    category: 'comm',
    emoji: '📩',
    title: 'Xin lùi deadline',
    bestAi: 'claude',
    prompt:
      'Vai trò: Chuyên viên dự án.\nBối cảnh: Cần gửi email cho Trưởng phòng xin lùi hạn nộp [Tên báo cáo] sang [Giờ/Ngày] vì [Lý do thực tế].\nYêu cầu: Đề xuất gửi trước bản tóm tắt 80% tiến độ để sếp kịp họp.\nĐịnh dạng: Có dòng Tiêu đề, dưới 100 từ, giọng chuyên nghiệp và chủ động.',
    chatSeed: 'Soạn email xin sếp lùi deadline báo cáo Quý 3 sang sáng mai nhưng vẫn giữ thiện cảm',
  },
  {
    id: 'v-vip-apology',
    category: 'comm',
    emoji: '🤝',
    title: 'Giữ chân khách VIP',
    bestAi: 'claude',
    prompt:
      'Vai trò: Quản lý CSKH B2B.\nBối cảnh: Khách VIP bức xúc vì đơn hàng trễ [Số ngày] và dọa hủy hợp đồng.\nYêu cầu: Xin lỗi thẳng thắn không đổ lỗi, cam kết mốc giao cụ thể và tặng mã ưu đãi 10%.\nĐịnh dạng: Dưới 90 từ, giọng cầu thị, rõ mốc thời gian.',
    chatSeed: 'Xử lý khủng hoảng khách hàng VIP đòi hủy hợp đồng vì giao hàng trễ 2 ngày',
  },
  {
    id: 'v-budget-pitch',
    category: 'comm',
    emoji: '💼',
    title: 'Xin duyệt ngân sách',
    bestAi: 'gemini',
    prompt:
      'Vai trò: Trưởng nhóm vận hành.\nBối cảnh: Đề xuất sếp duyệt ngân sách [Số tiền] cho [Dự án/Công cụ] trong [Thời gian].\nYêu cầu: Nêu rõ 3 lợi ích đo được bằng số (tiết kiệm giờ/tăng doanh thu) và phương án hoàn vốn.\nĐịnh dạng: 1 đoạn mở đầu + bảng 3 cột (Hạng mục | Chi phí | Hiệu quả).',
    chatSeed: 'Lập đề xuất xin sếp duyệt ngân sách 10 triệu triển khai công cụ AI cho team 15 người',
  },
  {
    id: 'v-tiktok-15s',
    category: 'marketing',
    emoji: '🎬',
    title: 'Kịch bản TikTok 15s',
    bestAi: 'claude',
    prompt:
      'Vai trò: Copywriter Gen Z.\nBối cảnh: Quảng bá [Sản phẩm/Dịch vụ] cho [Đối tượng] với mức giá [Mức giá].\nYêu cầu: Tạo Hook 3 giây đầu đánh trúng nỗi đau, phần thân chứng minh nhanh và CTA chốt đơn.\nĐịnh dạng: Bảng 3 cảnh (Giây | Hình ảnh | Lời thoại).',
    chatSeed: 'Viết kịch bản TikTok 15 giây bán cà phê mang đi cho sinh viên trước cổng trường',
  },
  {
    id: 'v-aida-post',
    category: 'marketing',
    emoji: '🔥',
    title: 'Bài bán hàng AIDA',
    bestAi: 'claude',
    prompt:
      'Vai trò: Chuyên gia Content Marketing.\nBối cảnh: Viết bài Facebook bán [Sản phẩm] cho [Nhóm khách hàng].\nYêu cầu: Áp dụng khung AIDA, nêu 3 lợi ích thực tế (không sáo rỗng) và ưu đãi giới hạn 48h.\nĐịnh dạng: Dưới 180 từ, có 3 gạch đầu dòng và 1 câu CTA cuối bài.',
    chatSeed: 'Viết bài Facebook bán khóa học dùng AI cho dân văn phòng theo khung AIDA',
  },
  {
    id: 'v-competitor',
    category: 'marketing',
    emoji: '🔍',
    title: 'Soi đối thủ & Định vị',
    bestAi: 'perplexity',
    prompt:
      'Vai trò: Chuyên viên nghiên cứu thị trường.\nBối cảnh: Chuẩn bị ra mắt [Sản phẩm/Dịch vụ] tại [Khu vực/Phân khúc].\nYêu cầu: So sánh 3 đối thủ chính về giá, điểm mạnh, điểm yếu và chỉ ra 1 khe hở thị trường.\nĐịnh dạng: Bảng so sánh 4 cột + 2 khuyến nghị khác biệt hóa.',
    chatSeed: 'Phân tích đối thủ và tìm khe hở thị trường cho dịch vụ giao cơm văn phòng healthy',
  },
  {
    id: 'v-meeting-clean',
    category: 'office',
    emoji: '📝',
    title: 'Tóm tắt họp chống bịa',
    bestAi: 'gemini',
    prompt:
      'Vai trò: Thư ký dự án.\nBối cảnh: Dựa DUY NHẤT vào ghi chú cuộc họp được dán bên dưới.\nYêu cầu: Tuyệt đối không tự suy diễn; thông tin nào thiếu ghi [Chưa rõ].\nĐịnh dạng: (1) Tối đa 3 quyết định đã chốt, (2) Bảng: Đầu việc | Người phụ trách | Deadline.',
    chatSeed: 'Xây quy trình tóm tắt biên bản họp tự động thành bảng đầu việc không bịa thông tin',
  },
  {
    id: 'v-excel-formula',
    category: 'office',
    emoji: '🧮',
    title: 'Công thức Excel 365',
    bestAi: 'gemini',
    prompt:
      'Vai trò: Chuyên gia Excel 365.\nBối cảnh: Dữ liệu dòng 2–500 gồm Cột A [Ngày], Cột B [Nhóm], Cột C [Giá trị].\nYêu cầu: Viết 1 công thức tối ưu tính [Chỉ số cần tính] và tự xử lý lỗi nếu gặp ô trống.\nĐịnh dạng: Đưa công thức trước để copy ngay, bên dưới giải thích tối đa 2 dòng.',
    chatSeed: 'Tạo bộ công thức Excel 365 tự động tổng hợp doanh thu theo khu vực và tháng',
  },
  {
    id: 'v-plan-3w',
    category: 'office',
    emoji: '🗓️',
    title: 'Kế hoạch 3 tuần',
    bestAi: 'chatgpt',
    prompt:
      'Vai trò: Quản lý dự án thực chiến.\nBối cảnh: Cần hoàn thành [Mục tiêu] trong 3 tuần với team [Số người] và ngân sách [Số tiền].\nYêu cầu: Chia đầu việc khả thi theo từng tuần, nêu 2 rủi ro lớn nhất kèm cách phòng ngừa.\nĐịnh dạng: Bảng lịch trình Tuần 1–3 + checklist 3 việc làm ngay trong 48h.',
    chatSeed: 'Lập kế hoạch 3 tuần tổ chức sự kiện ra mắt sản phẩm cho 100 khách với team 3 người',
  },
  {
    id: 'v-code-review',
    category: 'tech',
    emoji: '🛡️',
    title: 'Soi bug & Tối ưu code',
    bestAi: 'claude',
    prompt:
      'Vai trò: Senior Software Engineer.\nBối cảnh: Kiểm tra đoạn code [Ngôn ngữ/Framework] dưới đây trước khi đưa lên production.\nYêu cầu: Chỉ ra lỗi logic, lỗ hổng bảo mật và điểm nghẽn hiệu năng; viết lại bản sạch hơn.\nĐịnh dạng: Danh sách lỗi đánh số (Mức độ | Nguyên nhân) + khối code đã sửa.',
    chatSeed: 'Xây checklist review code và tối ưu hiệu năng cho ứng dụng web React + Node.js',
  },
  {
    id: 'v-learn-30d',
    category: 'tech',
    emoji: '🚀',
    title: 'Lộ trình học 30 ngày',
    bestAi: 'chatgpt',
    prompt:
      'Vai trò: Gia sư cá nhân hóa.\nBối cảnh: Tôi là người mới, mỗi ngày học được [Số phút] để làm chủ [Kỹ năng] trong 30 ngày.\nYêu cầu: Thiết kế lộ trình 80% thực hành 20% lý thuyết, có bài tập nhỏ cuối mỗi tuần.\nĐịnh dạng: Bảng 4 tuần (Mục tiêu | Bài thực hành | Tiêu chí đạt).',
    chatSeed: 'Thiết kế lộ trình 30 ngày tự học phân tích dữ liệu với Excel và Python cho người mới',
  },
  {
    id: 'v-cv-interview',
    category: 'tech',
    emoji: '🎯',
    title: 'Tối ưu CV & Phỏng vấn',
    bestAi: 'perplexity',
    prompt:
      'Vai trò: Nhà tuyển dụng cấp cao (HR Manager).\nBối cảnh: Ứng tuyển vị trí [Tên vị trí] tại [Loại công ty].\nYêu cầu: Liệt kê 5 câu hỏi phỏng vấn khó nhất kèm khung trả lời STAR và 3 điểm cần sửa trong CV.\nĐịnh dạng: Gạch đầu dòng ngắn gọn, dễ luyện nói trong 15 phút.',
    chatSeed: 'Chuẩn bị CV ấn tượng và luyện 5 câu hỏi phỏng vấn khó cho vị trí thực tập Marketing',
  },
];
