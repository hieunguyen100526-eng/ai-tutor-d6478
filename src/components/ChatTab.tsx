import { useCallback, useEffect, useRef, useState } from 'react';
import { Send, Sparkles, RotateCcw } from 'lucide-react';
import {
  QUICK_CHIPS,
  analyzeIdeaMultiAi,
  type AiProviderId,
  type MultiAiPlan,
} from '../data/chatEngine';
import { ChatAnswerCard } from './ChatAnswerCard';
import { ChatZedWidget, type ZedMood } from './ChatZedWidget';
import { AiLogo } from './AiLogo';
import type { AiAccountsMap } from './AiAccountsModal';
import { playChime, speakZed, stopZedVoice } from '../utils/zedVoice';
import { planMultiAiWithZedCore } from '../utils/localAi';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  userIdea?: string;
  plannedByCore?: boolean;
  answer?: MultiAiPlan;
}

interface ChatTabProps {
  accounts: AiAccountsMap;
  isPro: boolean;
  voiceEnabled: boolean;
  pendingSeed?: string | null;
  onConsumeSeed?: () => void;
  onOpenAccounts: () => void;
  onOpenPricing: () => void;
  onSpawnBurst: (emojis: string[]) => void;
}

const PIPELINE_LOGOS: { id: AiProviderId; name: string }[] = [
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'claude', name: 'Claude' },
  { id: 'chatgpt', name: 'ChatGPT' },
];

const POKE_LINES = [
  'Á à! Chọc mặt tui làm gì? Gõ ý tưởng đi! 😤',
  'Rảnh quá bấm tui hoài vậy? Thử 4 AI song song đi! 💀',
  'Chọc nữa tui chọn nhầm AI cho ngồi sửa cả ngày bây giờ! 😈',
];

const MOOD_ACCENT: Record<
  ZedMood,
  { ring: string; accentBg: string; accentText: string; userBubble: string }
> = {
  smug: {
    ring: 'focus-within:border-indigo-400 focus-within:ring-indigo-200/70',
    accentBg: 'bg-gradient-to-r from-indigo-500 to-violet-500 hover:brightness-105',
    accentText: 'text-indigo-600',
    userBubble: 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white',
  },
  roast: {
    ring: 'focus-within:border-rose-400 focus-within:ring-rose-200/70',
    accentBg: 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-105',
    accentText: 'text-rose-600',
    userBubble: 'bg-gradient-to-br from-rose-500 to-pink-500 text-white',
  },
  annoyed: {
    ring: 'focus-within:border-orange-400 focus-within:ring-orange-200/70',
    accentBg: 'bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-105',
    accentText: 'text-orange-600',
    userBubble: 'bg-gradient-to-br from-orange-500 to-rose-500 text-white',
  },
  thinking: {
    ring: 'focus-within:border-sky-400 focus-within:ring-sky-200/70',
    accentBg: 'bg-gradient-to-r from-sky-500 to-indigo-500 hover:brightness-105',
    accentText: 'text-sky-600',
    userBubble: 'bg-gradient-to-br from-sky-500 to-indigo-500 text-white',
  },
  impressed: {
    ring: 'focus-within:border-emerald-400 focus-within:ring-emerald-200/70',
    accentBg: 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105',
    accentText: 'text-emerald-600',
    userBubble: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white',
  },
};

export function ChatTab({
  accounts,
  isPro,
  voiceEnabled,
  pendingSeed,
  onConsumeSeed,
  onOpenAccounts,
  onOpenPricing,
  onSpawnBurst,
}: ChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [mood, setMood] = useState<ZedMood>('smug');
  const [moodKey, setMoodKey] = useState(0);
  const [zedLine, setZedLine] = useState('Gõ ý tưởng đi, tui chia 4 AI chạy song song cho! 😏');
  const [pokeIdx, setPokeIdx] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (pendingSeed && pendingSeed.trim()) {
      const seed = pendingSeed;
      onConsumeSeed?.();
      void handleSend(seed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSeed]);

  const setZedMood = useCallback(
    (nextMood: ZedMood, line: string) => {
      setMood(nextMood);
      setZedLine(line);
      setMoodKey((k) => k + 1);
      if (voiceEnabled) speakZed(line, nextMood);
      if (nextMood === 'impressed') {
        onSpawnBurst(['⚡', '✨', '🎉']);
        playChime('win');
      } else if (nextMood === 'roast' || nextMood === 'annoyed') {
        onSpawnBurst(['🔥', '😂']);
        playChime('roast');
      }
    },
    [onSpawnBurst, voiceEnabled]
  );

  const handleSend = async (customQuestion?: string) => {
    const text = (customQuestion ?? input).trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setZedMood('thinking', 'ZED Core đang phân tích & chia việc cho 4 AI... 🧠');

    const fallback = analyzeIdeaMultiAi(text);
    const { plan, plannedByCore } = await planMultiAiWithZedCore(text, fallback);
    const botMsg: ChatMessage = {
      id: plan.id,
      role: 'assistant',
      userIdea: text,
      plannedByCore,
      answer: plan,
    };
    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
    setZedMood('roast', plan.zedLine);
  };

  const theme = MOOD_ACCENT[mood];

  return (
    <div className="flex flex-col gap-4 pb-24">
      {/* Compact ZED Companion + Clear Chat Button */}
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <ChatZedWidget
            mood={mood}
            moodKey={moodKey}
            line={zedLine}
            isPro={isPro}
            onPoke={() => {
              const line = POKE_LINES[pokeIdx % POKE_LINES.length];
              setPokeIdx((i) => i + 1);
              setZedMood('annoyed', line);
            }}
          />
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              stopZedVoice();
              setZedMood('smug', 'Xóa sạch rồi! Gõ ý tưởng mới đi 😏');
            }}
            title="Chat mới"
            className="p-3 rounded-2xl bg-white/85 border border-white text-slate-500 hover:text-indigo-600 hover:bg-white shadow-xs transition cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {messages.length === 0 ? (
        <div className="space-y-4 animate-spring-in">
          {/* Rich Visual 4-AI Parallel Pipeline Diagram (Zero text clutter!) */}
          <div className="relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-md border-2 border-white shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 max-w-md mx-auto">
              {PIPELINE_LOGOS.map((item, idx) => (
                <div key={item.id} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={onOpenAccounts}
                    title={item.name}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border-2 shadow-sm flex items-center justify-center transition-all hover:scale-110 cursor-pointer shrink-0 ${
                      accounts[item.id].connected
                        ? 'border-indigo-200/90'
                        : 'border-slate-200 opacity-40 grayscale'
                    }`}
                  >
                    <AiLogo id={item.id} size={26} />
                    <span
                      className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                        accounts[item.id].connected ? 'bg-emerald-400' : 'bg-slate-300'
                      }`}
                    />
                  </button>

                  {idx < PIPELINE_LOGOS.length - 1 && (
                    <div className="flex-1 h-1 mx-1.5 sm:mx-2 rounded-full bg-gradient-to-r from-indigo-300 via-pink-400 to-sky-400 animate-flow-beam opacity-80" />
                  )}
                </div>
              ))}
            </div>

            {/* Animated Live Signal Equalizer Bars */}
            <div className="mt-4 flex items-end justify-center gap-1.5 h-5">
              {[0.1, 0.25, 0.4, 0.15, 0.5, 0.3, 0.2, 0.45, 0.12].map((d, i) => (
                <span
                  key={i}
                  style={{ animationDelay: `${d}s` }}
                  className="w-1.5 h-4 rounded-full bg-gradient-to-t from-indigo-500 via-violet-500 to-pink-400 animate-eq-wave opacity-70"
                />
              ))}
            </div>
          </div>

          {/* 2x2 Tactile Visual Quick-Prompt Cards */}
          <div className="grid grid-cols-2 gap-3">
            {QUICK_CHIPS.map((s, idx) => (
              <button
                key={s.label}
                style={{ animationDelay: `${idx * 65}ms` }}
                onClick={() => handleSend(s.question)}
                className="animate-spring-in group rounded-2xl bg-white/90 backdrop-blur-md border-2 border-white border-b-4 border-b-indigo-200/70 hover:border-indigo-300 hover:-translate-y-0.5 active:translate-y-0.5 p-4 flex items-center gap-3 text-left transition-all cursor-pointer shadow-xs"
              >
                <span className="group-hover-wiggle w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl shrink-0">
                  {s.emoji}
                </span>
                <span className="font-bold text-xs sm:text-sm text-indigo-950 leading-snug">
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`animate-msg-in flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'user' ? (
                <div
                  className={`max-w-[82%] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm font-medium leading-relaxed shadow-sm transition-all duration-500 ${theme.userBubble}`}
                >
                  {msg.text}
                </div>
              ) : (
                <div className="w-full rounded-3xl bg-white/90 backdrop-blur-md border border-white p-3.5 sm:p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
                  {msg.answer && (
                    <ChatAnswerCard
                      userIdea={msg.userIdea ?? msg.answer.understoodIdea}
                      plannedByCore={Boolean(msg.plannedByCore)}
                      autoStart
                      answer={msg.answer}
                      accounts={accounts}
                      isPro={isPro}
                      accentBtnClass={theme.accentBg}
                      onOpenAccounts={onOpenAccounts}
                      onOpenPricing={onOpenPricing}
                      onMoodEvent={setZedMood}
                    />
                  )}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="animate-msg-in inline-flex items-center gap-1.5 rounded-2xl bg-white/90 border border-white px-4 py-3 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-dot-1" />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-dot-2" />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-dot-3" />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Floating Bottom Chat Input Bar */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-[#F4F6FF] via-[#F4F6FF]/90 to-transparent pt-5 pb-4 px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className={`max-w-3xl mx-auto rounded-2xl bg-white border-2 border-indigo-100 shadow-xl focus-within:ring-4 transition-all flex items-center gap-2 p-2 pl-4 ${theme.ring}`}
        >
          <Sparkles
            className={`w-4 h-4 shrink-0 transition-colors duration-500 ${theme.accentText}`}
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Gõ ý tưởng..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl disabled:opacity-40 text-white transition-all duration-500 cursor-pointer shrink-0 ${theme.accentBg} ${
              input.trim() && !isTyping ? 'animate-send-pulse' : ''
            }`}
            aria-label="Gửi"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
