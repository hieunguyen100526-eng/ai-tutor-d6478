import { useState } from 'react';
import { X, Crown, Check, Zap } from 'lucide-react';

interface PricingModalProps {
  isPro: boolean;
  onActivatePro: () => void;
  onClose: () => void;
}

export function PricingModal({
  isPro,
  onActivatePro,
  onClose,
}: PricingModalProps) {
  const [billing, setBilling] = useState<'yearly' | 'monthly'>('yearly');

  const price = billing === 'yearly' ? '59.000đ' : '79.000đ';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/40 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="animate-spring-in w-full max-w-md rounded-3xl bg-white border-2 border-indigo-100 shadow-2xl overflow-hidden text-indigo-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-pink-500 text-white px-6 pt-6 pb-5 text-center">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1.5 rounded-xl text-white/75 hover:text-white hover:bg-white/15 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-11 h-11 rounded-2xl bg-amber-300 text-indigo-950 flex items-center justify-center mx-auto mb-3 shadow-md">
            <Crown className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-black tracking-tight">AI TUTOR PRO</h3>
          <p className="text-xs text-white/90 mt-1">
            Chọn đúng AI mạnh nhất &amp; độ Prompt chuẩn trong 1 giây
          </p>

          <div className="mt-4 inline-flex items-center bg-white/20 p-1 rounded-2xl">
            <button
              onClick={() => setBilling('monthly')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                billing === 'monthly'
                  ? 'bg-white text-indigo-700'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Gói Tháng
            </button>
            <button
              onClick={() => setBilling('yearly')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                billing === 'yearly'
                  ? 'bg-amber-300 text-indigo-950'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Gói Năm
              <span className="px-1.5 py-0.5 rounded-md bg-indigo-950 text-amber-300 text-[10px] font-black">
                -25%
              </span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-black text-indigo-600">
                {price}
              </span>
              <span className="text-xs font-semibold text-indigo-400">
                / tháng
              </span>
            </div>
            {billing === 'yearly' && (
              <p className="text-[11px] text-emerald-600 font-bold mt-1">
                Tiết kiệm 240.000đ/năm
              </p>
            )}
          </div>

          <ul className="space-y-2.5 text-sm text-indigo-900">
            {[
              'Điều phối tự động nhiều AI (Perplexity · Claude · ChatGPT · Gemini) chạy liền mạch tại chỗ',
              'Tự động chuyển kết quả từ AI trước sang AI sau không cần mở nhiều tab',
              'Kết nối tài khoản AI cá nhân & lưu toàn bộ quy trình công việc',
            ].map((perk, idx) => (
              <li key={idx} className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs sm:text-sm font-bold">{perk}</span>
              </li>
            ))}
          </ul>

          {isPro ? (
            <div className="w-full py-3 rounded-2xl text-center text-sm font-black bg-emerald-50 text-emerald-700 border-2 border-emerald-200">
              ĐANG Ở GÓI AI TUTOR PRO 👑
            </div>
          ) : (
            <button
              onClick={() => {
                onActivatePro();
                onClose();
              }}
              className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-0.5 hover:brightness-105 transition cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current" />
              KÍCH HOẠT PRO (DEMO)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
