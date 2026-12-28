# ZED Core — Bộ tri thức huấn luyện tổng hợp từ GitHub

Nguồn dữ liệu đã quét và chắt lọc:
1. `dair-ai/Prompt-Engineering-Guide` (`README.md`, `pages/introduction/elements.en.mdx`)
2. `crewAIInc/crewAI` (`README.md` — Role-based Multi-Agent Delegation)
3. `langchain-ai/langgraph` (`README.md` — Supervisor Agent Oversight & Stateful Handoff)
4. `f/awesome-chatgpt-prompts` (`README.md` — Role-Prompting Standards)

## 1. Chuẩn cấu trúc Prompt 4 thành phần (Prompt Engineering Guide + Awesome Prompts)
- **Vai trò (Role):** Gán đúng chức danh/chuyên môn cụ thể để khóa giọng điệu và góc nhìn.
- **Bối cảnh (Context / Input Data):** Nêu rõ đối tượng, mục tiêu, ràng buộc ngân sách/thời gian/dữ liệu.
- **Yêu cầu (Instruction):** Nêu chính xác đầu việc cần làm, cấm suy diễn dữ liệu thiếu.
- **Định dạng (Output Indicator):** Quy định bảng, gạch đầu dòng, giới hạn số từ, công thức hoặc cấu trúc đầu ra.

## 2. Nguyên tắc Đầu não Chia việc Đa AI (CrewAI Role Delegation)
- Không dồn toàn bộ nhiệm vụ vào 1 AI để tránh loãng ngữ cảnh và ngốn token.
- Phân rã thành 4 tác vụ nguyên tử chạy nối luồng song song:
  1. **Perplexity (`perplexity`)**: Nghiên cứu thực tế, số liệu thị trường, xu hướng, insight.
  2. **Gemini (`gemini`)**: Phân tích cấu trúc, lập dàn ý, tính toán logic, bảng biểu.
  3. **Claude (`claude`)**: Viết nội dung, kịch bản, email, thông điệp tự nhiên và sắc bén.
  4. **ChatGPT (`chatgpt`)**: Đóng gói hành động, checklist thực thi, tối ưu vận hành.

## 3. Nguyên tắc AI Giám sát Từng Chặng (LangGraph Supervisor)
- Giám sát viên (`ZED Core`) kiểm tra riêng đầu ra của **từng AI một** (`[MODE: INSPECT]`):
  - Chấm điểm `0-100` theo mức độ bám đề, tính cụ thể (có số liệu/hành động) và độ rõ ràng.
  - Gắn trạng thái `pass` (>= 75) hoặc `revise` (< 75).
  - Ghi đúng 1 nhận xét giám sát ngắn gọn (`<= 14 từ`) và 1 gợi ý sửa nếu cần.

## 4. Nguyên tắc Đánh giá Hậu kì Tổng thể (`[MODE: AUDIT]`)
- Kiểm tra độ khớp mạch giữa 4 AI (`coherence 0-100`) và chất lượng sản phẩm cuối (`score 0-100`).
- Chỉ rõ 2 điểm mạnh, 2 lỗ hổng cần vá và 1 câu lệnh hậu kì chuẩn 4 thành phần để chốt bản 10/10.
