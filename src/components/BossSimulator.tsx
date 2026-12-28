import { useState } from 'react';
import { Send, Sparkles, Crown, Copy, Check, RotateCcw, Loader2 } from 'lucide-react';
import { BOSS_SCENARIOS } from '../data/workLessons';
import { gradePromptWithZedCore } from '../utils/localAi';
import type { MascotMood } from './FlyingMascot';

export function BossSimulator({
  isPro,
  freeLeft,
  onConsumeFree,
  onOpenPricing,
  onMascotAction,
}: {
  isPro: boolean;
  freeLeft: number;
  onConsumeFree: () => void;
  onOpenPricing: () => void;
  onMascotAction: (el: HTMLElement | null, msg: string, mood?: MascotMood) => void;
}) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [userPrompt, setUserPrompt] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [submitted, setSubmitted] = useState<{ score: number; aiDraft: string; bossReply: string; passed: boolean; localPowered?: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const scenario = BOSS_SCENARIOS[scenarioIdx];

  const handleTest = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const clean = userPrompt.trim();
    const targetEl = e.currentTarget;
    if (!clean || isGrading) {
      if (!clean) onMascotAction(targetEl, 'Chưa gõ gì mà đòi nộp hả? Gõ thử 1 câu đi! 😂', 'roast');
      return;
    }
    setIsGrading(true);
    onMascotAction(targetEl, 'ZED Core đang chấm prompt của bạn... 🧠', 'smug');

    const grade = await gradePromptWithZedCore(
      scenario.crisis,
      clean,
      scenario.proPrompt,
      scenario.topicKeywords
    );
    const passed = grade.score >= 75;
    setSubmitted({
      score: grade.score,
      aiDraft: passed ? scenario.proAiDraft : scenario.weakAiDraft,
      bossReply: passed ? scenario.proBossReply : scenario.weakBossReply,
      passed,
      localPowered: grade.poweredByCore,
    });
    setIsGrading(false);
    onMascotAction(
      targetEl,
      `${grade.roast} (${grade.score}/100)`,
      passed ? 'impressed' : 'roast'
    );
  };

  const handleProRescue = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isPro && freeLeft <= 0) {
      onMascotAction(e.currentTarget, 'Hết 3 lượt cứu rồi! Lên gói Pro để ZED gánh kèo gặp sếp cả năm! 👑', 'annoyed');
      onOpenPricing();
      return;
    }
    if (!isPro) onConsumeFree();
    setUserPrompt(scenario.proPrompt);
    setSubmitted({ score: 96, aiDraft: scenario.proAiDraft, bossReply: scenario.proBossReply, passed: true });
    onMascotAction(e.currentTarget, 'Bùm! Từ sếp quạu thành sếp khen 96%! Thấy sức mạnh Pro chưa? 👑', 'impressed');
  };

  return (
    <div className="space-y-4 animate-spring-in">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {BOSS_SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              onClick={(e) => { setScenarioIdx(i); setUserPrompt(''); setSubmitted(null); onMascotAction(e.currentTarget, `Đối đầu ${sc.bossName}! Gõ prompt trước coi sếp phản ứng sao! 😈`, 'smug'); }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${i === scenarioIdx ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white/90 text-indigo-950 border-indigo-100'}`}
            >
              <span>{sc.bossAvatar}</span> {sc.bossName}
            </button>
          ))}
        </div>
        {isPro ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full"><Crown className="w-3 h-3" /> PRO</span>
        ) : (
          <button onClick={onOpenPricing} className="text-[11px] font-bold text-pink-600 bg-pink-50 border border-pink-200 px-2.5 py-1 rounded-full cursor-pointer">Còn {freeLeft}/3 lượt cứu</button>
        )}
      </div>

      <div className="rounded-3xl bg-white/90 backdrop-blur-md border-2 border-indigo-100 p-5 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-pink-50 border border-pink-200 flex items-center justify-center text-2xl shrink-0">{scenario.bossAvatar}</div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-pink-600 uppercase">{scenario.bossName} · {scenario.bossRole}</span>
              <button type="button" onClick={() => { setUserPrompt(scenario.weakSample); setSubmitted(null); }} className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg cursor-pointer">Mẫu yếu</button>
            </div>
            <p className="text-sm font-semibold text-indigo-950 mt-1">{scenario.crisis}</p>
          </div>
        </div>
        <textarea rows={3} value={userPrompt} onChange={(e) => setUserPrompt(e.target.value)} placeholder="Nhập câu lệnh (prompt) của bạn trước..." className="w-full rounded-2xl bg-indigo-50/40 border-2 border-indigo-100 px-4 py-3 text-sm font-medium text-indigo-950 focus:outline-none focus:bg-white focus:border-indigo-500 resize-none" />
        <button
          onClick={(e) => void handleTest(e)}
          disabled={isGrading}
          className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-0.5 disabled:opacity-60 cursor-pointer"
        >
          {isGrading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> ZED CORE ĐANG CHẤM...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" /> GỬI CHO {scenario.bossName.toUpperCase()}
            </>
          )}
        </button>
      </div>

      {submitted && (
        <div className="animate-spring-in rounded-3xl bg-white/95 border-2 border-indigo-100 p-5 shadow-md space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-indigo-400 uppercase">Độ hài lòng</span>
              <span className={submitted.passed ? 'text-emerald-600' : 'text-pink-600'}>{submitted.score}% — {submitted.passed ? 'DUYỆT NGAY! 🤩' : 'QUẠU RỒI! 😡'}</span>
            </div>
            <div className="w-full h-3 rounded-full bg-indigo-50 overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-500 ${submitted.passed ? 'bg-emerald-500' : 'bg-pink-500'}`} style={{ width: `${submitted.score}%` }} />
            </div>
          </div>
          <div className="rounded-2xl bg-indigo-50/50 border border-indigo-100 p-3.5 text-sm text-indigo-900">“{submitted.aiDraft}”</div>
          <div className={`rounded-2xl p-3.5 border-2 text-sm font-semibold ${submitted.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-pink-50 border-pink-200 text-pink-950'}`}>
            <span className="mr-1.5">{submitted.passed ? '🤩' : scenario.bossAvatar}</span>“{submitted.bossReply}”
          </div>
          {!submitted.passed ? (
            <button onClick={handleProRescue} className="btn-shimmer animate-pulse-ring w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 to-rose-500 border-b-4 border-rose-700 cursor-pointer">
              <Sparkles className="w-4 h-4" /> ZED VIẾT LẠI CHO SẾP DUYỆT (PRO)
            </button>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <button onClick={() => { setUserPrompt(''); setSubmitted(null); }} className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-700 cursor-pointer"><RotateCcw className="w-3.5 h-3.5" /> Làm lại</button>
              <button onClick={() => { navigator.clipboard.writeText(scenario.proPrompt); setCopied(true); setTimeout(() => setCopied(false), 1600); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white cursor-pointer">
                {copied ? <><Check className="w-3.5 h-3.5" /> ĐÃ CHÉP</> : <><Copy className="w-3.5 h-3.5" /> CHÉP PROMPT</>}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
