# Hướng dẫn Deploy AI TUTOR 24/7 (Cloud ZED Core miễn phí & an toàn 100%)

Toàn bộ tri thức đã train trên Ollama (`Prompt-Engineering-Guide`, `Awesome-Prompts`, `CrewAI`, `LangGraph Supervisor` + 4 chế độ `PLAN / INSPECT / AUDIT / GRADE`) đã được đóng gói sẵn trong `shared/zedTraining.mjs` và kết nối qua API server ẩn key (`/api/zed-core`).

## Bước 1: Lấy 1 API Key miễn phí (chọn 1 trong 2)
- **Groq (Khuyên dùng — siêu nhanh ~0.4s, chạy Llama 3.3 70B miễn phí):** https://console.groq.com/keys
- **Hoặc Google Gemini Flash (miễn phí):** https://aistudio.google.com/apikey

## Bước 2: Đẩy thư mục `C:\AI TUTOR` lên GitHub (hoặc kết nối trực tiếp Netlify / Vercel)
- **Trên Netlify:** Import repo → Build command: `npm run build` · Publish dir: `dist` (đã có sẵn file `netlify.toml` + `netlify/functions/zed-core.mjs`).
- **Trên Vercel:** Import repo → bấm Deploy (đã có sẵn `vercel.json` + `api/zed-core.js`).

## Bước 3: Dán API Key vào Environment Variables (giấu kín 100% trên server)
- Nếu dùng Groq: thêm biến `GROQ_API_KEY` = key của bạn.
- Nếu dùng Gemini: thêm biến `GEMINI_API_KEY` = key của bạn.
- Bấm **Redeploy** → Xong! Link web chạy 24/7, tắt laptop mọi người vẫn test mượt, không lộ key và không chạm vào máy cá nhân của bạn.
