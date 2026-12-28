import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  ArrowLeft,
  ArrowRight,
  Crown,
  Send,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  Flame,
  RotateCcw,
  BookOpen,
  MessageSquareText,
  Volume2,
  VolumeX,
  Loader2,
  Library,
} from 'lucide-react';
import { FlyingMascot, type MascotMood, type MascotTargetPos } from './components/FlyingMascot';
import { MascotIntro } from './components/MascotIntro';
import { TopicIcon } from './components/TopicIcon';
import { BossSimulator } from './components/BossSimulator';
import { PricingModal } from './components/PricingModal';
import { ChatTab } from './components/ChatTab';
import { PromptVaultTab } from './components/PromptVaultTab';
import { AiLogo } from './components/AiLogo';
import {
  AiAccountsModal,
  DEFAULT_AI_ACCOUNTS,
  type AiAccountsMap,
} from './components/AiAccountsModal';
import type { AiProviderId } from './data/chatEngine';
import {
  WRITE_LESSONS,
  POKE_LINES,
  type PromptGrade,
  type TopicId,
} from './data/workLessons';
import { playChime, stopZedVoice } from './utils/zedVoice';
import {
  checkZedCoreStatus,
  gradePromptWithZedCore,
  type ZedCoreStatus,
} from './utils/localAi';

type Screen = 'intro' | 'home' | 'lesson' | 'vault' | 'chat' | 'boss';

interface BurstItem {
  id: number;
  emoji: string;
  x: number;
  y: number;
}

const HEADER_AI_IDS: AiProviderId[] = ['perplexity', 'gemini', 'claude', 'chatgpt'];

const CARD_THEMES: Record<TopicId, { iconBg: string; hoverBorder: string; dotColor: string }> = {
  email: { iconBg: 'from-indigo-500 to-violet-500', hoverBorder: 'hover:border-indigo-400', dotColor: 'bg-indigo-500' },
  summary: { iconBg: 'from-sky-500 to-cyan-500', hoverBorder: 'hover:border-sky-400', dotColor: 'bg-sky-500' },
  planning: { iconBg: 'from-pink-500 to-rose-500', hoverBorder: 'hover:border-pink-400', dotColor: 'bg-pink-500' },
  data: { iconBg: 'from-emerald-500 to-teal-500', hoverBorder: 'hover:border-emerald-400', dotColor: 'bg-emerald-500' },
};

const AMBIENT_SPARKS = [
  { top: '14%', left: '7%', delay: '0s', char: '✦', color: '#818cf8' },
  { top: '26%', right: '9%', delay: '1.1s', char: '✦', color: '#f472b6' },
  { top: '70%', left: '8%', delay: '2.2s', char: '⚡', color: '#38bdf8' },
  { top: '78%', right: '11%', delay: '0.7s', char: '✦', color: '#34d399' },
];

export function App() {
  const [screen, setScreen] = useState<Screen>('intro');
  const [topicId, setTopicId] = useState<TopicId>('email');
  const [userAnswer, setUserAnswer] = useState('');
  const [grade, setGrade] = useState<(PromptGrade & { fixedPrompt?: string; poweredByCore?: boolean }) | null>(null);
  const [isGradingLesson, setIsGradingLesson] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [copiedFixed, setCopiedFixed] = useState(false);
  const [zedCore, setZedCore] = useState<ZedCoreStatus>({ online: false, mode: 'offline', model: '' });

  const [completedTopics, setCompletedTopics] = useState<TopicId[]>([]);
  const [xp, setXp] = useState(20);
  const [isPro, setIsPro] = useState(false);
  const [freeLeft, setFreeLeft] = useState(3);
  const [showPricing, setShowPricing] = useState(false);

  const [aiAccounts, setAiAccounts] = useState<AiAccountsMap>(DEFAULT_AI_ACCOUNTS);
  const [showAccounts, setShowAccounts] = useState(false);
  const [pendingChatSeed, setPendingChatSeed] = useState<string | null>(null);

  const [pointer, setPointer] = useState({ x: 50, y: 30 });
  const [bursts, setBursts] = useState<BurstItem[]>([]);
  const burstRef = useRef(0);
  const [mascotPos, setMascotPos] = useState<MascotTargetPos>({ x: 32, y: 84 });
  const [mood, setMood] = useState<MascotMood>('smug');
  const [speech, setSpeech] = useState('Rê nút nào tui bay tới đó! Chọn 1 việc đi! 😏');
  const [speechKey, setSpeechKey] = useState(0);
  const [pokeCount, setPokeCount] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  useEffect(() => {
    setMascotPos({
      x: Math.max(20, Math.min(window.innerWidth - 360, window.innerWidth * 0.5 - 170)),
      y: 76,
    });
    void checkZedCoreStatus().then(setZedCore);
  }, []);

  useEffect(() => {
    if (!grade) {
      setDisplayScore(0);
      return;
    }
    let current = 0;
    const step = Math.max(2, Math.ceil(grade.score / 18));
    const timer = window.setInterval(() => {
      current = Math.min(grade.score, current + step);
      setDisplayScore(current);
      if (current >= grade.score) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [grade]);

  const spawnBurst = useCallback((emojis: string[]) => {
    const created: BurstItem[] = emojis.map((emoji, i) => ({
      id: ++burstRef.current,
      emoji,
      x: 38 + Math.random() * 24 + (i - 1) * 7,
      y: 34 + Math.random() * 14,
    }));
    setBursts((prev) => [...prev, ...created]);
    window.setTimeout(
      () => setBursts((prev) => prev.filter((b) => !created.some((c) => c.id === b.id))),
      1050
    );
  }, []);

  const flyToElement = useCallback((el: HTMLElement | null) => {
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    let targetX = rect.right - 24;
    if (targetX + 340 > window.innerWidth) targetX = Math.max(16, rect.left - 82);
    const targetY = Math.max(68, Math.min(window.innerHeight - 110, rect.top - 52));
    setMascotPos({ x: Math.round(targetX), y: Math.round(targetY) });
  }, []);

  const triggerMascot = useCallback(
    (el: HTMLElement | null, msg: string, nextMood: MascotMood = 'smug') => {
      if (el) flyToElement(el);
      setSpeech(msg);
      setMood(nextMood);
      setSpeechKey((k) => k + 1);
      if (nextMood === 'impressed') {
        spawnBurst(['⚡', '🎉', '✨']);
        playChime('win');
      }
      if (nextMood === 'roast' || nextMood === 'annoyed') {
        spawnBurst(['🔥', '😂']);
        playChime('roast');
      }
    },
    [flyToElement, spawnBurst]
  );

  const lesson = useMemo(
    () => WRITE_LESSONS.find((l) => l.id === topicId) ?? WRITE_LESSONS[0],
    [topicId]
  );

  const handleOpenLesson = (id: TopicId, el: HTMLElement) => {
    setTopicId(id);
    setUserAnswer('');
    setGrade(null);
    setScreen('lesson');
    triggerMascot(el, 'Gõ câu lệnh của bạn trước đi rồi tui mới chữa! 😈', 'smug');
  };

  const handleSubmitAnswer = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const targetEl = e.currentTarget;
    if (!userAnswer.trim() || isGradingLesson) {
      if (!userAnswer.trim()) {
        triggerMascot(targetEl, 'Chưa gõ chữ nào mà đòi chữa hả? Nhập thử 1 câu đi! 😂', 'roast');
      }
      return;
    }
    setIsGradingLesson(true);
    triggerMascot(targetEl, 'ZED Core đang chấm bài của bạn... 🧠', 'smug');

    const result = await gradePromptWithZedCore(
      lesson.task,
      userAnswer,
      lesson.fixedPrompt,
      lesson.topicKeywords
    );

    setGrade(result);
    setIsGradingLesson(false);
    setXp((x) => x + Math.max(15, Math.round(result.score / 2)));
    if (!completedTopics.includes(lesson.id)) setCompletedTopics((prev) => [...prev, lesson.id]);
    triggerMascot(targetEl, result.roast, result.score >= 75 ? 'impressed' : 'roast');
  };

  const handleToggleVoice = () => {
    setVoiceEnabled((v) => {
      if (v) stopZedVoice();
      return !v;
    });
  };

  const progressPct = Math.round((completedTopics.length / WRITE_LESSONS.length) * 100);
  const ringCircumference = 2 * Math.PI * 26;
  const ringOffset = ringCircumference * (1 - Math.max(0.08, progressPct / 100));

  const showFlyingMascot =
    screen === 'home' || screen === 'lesson' || screen === 'vault' || screen === 'boss';

  return (
    <div
      onMouseMove={(e) => {
        setPointer({
          x: (e.clientX / window.innerWidth) * 100,
          y: (e.clientY / window.innerHeight) * 100,
        });
      }}
      className="relative min-h-screen flex flex-col bg-gradient-to-br from-[#F4F6FF] via-[#FDF4FF] to-[#EEF9FF] text-[#1E1B4B] overflow-x-hidden"
    >
      {/* Animated Dot-Mesh + Cursor Spotlight + Aurora + Shooting Streaks + Sparks */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-dot-mesh opacity-60" />
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(500px circle at ${pointer.x}% ${pointer.y}%, rgba(99, 102, 241, 0.12), transparent 70%)`,
          }}
        />
        <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-indigo-300/35 blur-3xl animate-aurora-a" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-pink-300/30 blur-3xl animate-aurora-b" />
        <div
          className="absolute -bottom-28 left-1/3 w-96 h-96 rounded-full bg-sky-300/35 blur-3xl animate-aurora-a"
          style={{ animationDelay: '2.5s' }}
        />
        <div
          className="absolute top-16 left-0 w-40 h-[2px] rounded-full animate-light-streak"
          style={{ background: 'linear-gradient(90deg, transparent, #818cf8, white)' }}
        />
        <div
          className="absolute top-2/3 left-0 w-32 h-[2px] rounded-full animate-light-streak"
          style={{
            background: 'linear-gradient(90deg, transparent, #f472b6, white)',
            animationDelay: '3.2s',
          }}
        />
        {AMBIENT_SPARKS.map((s, i) => (
          <span
            key={i}
            className="absolute text-lg font-bold animate-float-spark select-none"
            style={{ top: s.top, left: s.left, right: s.right, color: s.color, animationDelay: s.delay }}
          >
            {s.char}
          </span>
        ))}
      </div>

      {/* Confetti Burst Layer */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
        {bursts.map((b) => (
          <span
            key={b.id}
            className="absolute text-2xl sm:text-3xl animate-confetti select-none"
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
          >
            {b.emoji}
          </span>
        ))}
      </div>

      {/* Flying ZED on Learn / Lesson / Boss screens */}
      {showFlyingMascot && (
        <FlyingMascot
          pos={mascotPos}
          mood={mood}
          message={speech}
          messageKey={speechKey}
          voiceEnabled={voiceEnabled}
          isPro={isPro}
          onToggleVoice={handleToggleVoice}
          onPoke={() => {
            const line = POKE_LINES[pokeCount % POKE_LINES.length];
            setPokeCount((c) => c + 1);
            triggerMascot(null, line, 'annoyed');
          }}
        />
      )}

      {/* Unified Top Header */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-lg border-b border-indigo-100/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-5 h-15 flex items-center justify-between gap-2">
          {/* Left: Brand or Back */}
          {screen === 'lesson' ? (
            <button
              onMouseEnter={(e) => flyToElement(e.currentTarget)}
              onClick={(e) => {
                setScreen('home');
                triggerMascot(e.currentTarget, 'Chọn bài khác đi! 😏', 'smug');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-indigo-100 border-b-4 active:border-b-2 text-xs font-bold text-indigo-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại
            </button>
          ) : (
            <button
              onClick={() => setScreen(screen === 'intro' ? 'home' : 'intro')}
              className="group flex items-center gap-2 cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm group-hover:scale-110 transition">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="font-display font-bold text-base tracking-tight text-indigo-950">
                AI <span className="text-indigo-600">TUTOR</span>
              </span>
            </button>
          )}

          {/* Center: 3-Mode Pill Switcher (Hidden on Intro) */}
          {screen !== 'intro' && (
            <nav className="flex items-center gap-1 p-1 rounded-2xl bg-indigo-50/90 border border-indigo-100/90">
              <button
                onClick={() => {
                  setScreen('home');
                  playChime('step');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  screen === 'home' || screen === 'lesson'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-indigo-900/60 hover:text-indigo-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Học</span>
              </button>

              <button
                onClick={() => {
                  setScreen('vault');
                  playChime('step');
                  triggerMascot(null, '12 mẫu prompt chuẩn 100 điểm — chép hoặc chạy đa AI luôn! ⚡', 'smug');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  screen === 'vault'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-indigo-900/60 hover:text-indigo-900'
                }`}
              >
                <Library className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Kho</span>
              </button>

              <button
                onClick={() => {
                  setScreen('chat');
                  playChime('step');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  screen === 'chat'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-indigo-900/60 hover:text-indigo-900'
                }`}
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Chat AI</span>
              </button>

              <button
                onClick={() => {
                  setScreen('boss');
                  playChime('step');
                  triggerMascot(null, 'Vào thử thách coi vượt qua nổi không nha! 😈', 'roast');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  screen === 'boss'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-xs'
                    : 'text-indigo-900/60 hover:text-indigo-900'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Thử thách</span>
              </button>
            </nav>
          )}

          {/* Right: ZED Core Status + Logo-only AI Dock + Voice + PRO */}
          <div className="flex items-center gap-1.5 shrink-0">
            {screen !== 'intro' && (
              <span
                title={
                  zedCore.online
                    ? `ZED Core Online (${zedCore.model})`
                    : 'ZED Core Offline'
                }
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-bold border ${
                  zedCore.online
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    zedCore.online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
                ZED Core
              </span>
            )}
            {screen !== 'intro' && (
              <button
                onClick={() => setShowAccounts(true)}
                title="Kết nối AI"
                className="hidden sm:inline-flex items-center gap-0.5 px-2 py-1.5 rounded-xl bg-white border border-indigo-100 hover:border-indigo-300 transition cursor-pointer"
              >
                {HEADER_AI_IDS.map((id) => (
                  <span
                    key={id}
                    className={`w-5 h-5 rounded-md flex items-center justify-center ${
                      aiAccounts[id].connected ? 'opacity-100' : 'opacity-25 grayscale'
                    }`}
                  >
                    <AiLogo id={id} size={13} />
                  </span>
                ))}
              </button>
            )}

            {screen === 'chat' && (
              <button
                onClick={handleToggleVoice}
                title={voiceEnabled ? 'Tắt giọng ZED' : 'Bật giọng ZED'}
                className={`p-2 rounded-xl transition cursor-pointer ${
                  voiceEnabled
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            )}

            <button
              onClick={() => setShowPricing(true)}
              className={`btn-shimmer inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border-b-4 active:border-b-0 cursor-pointer ${
                isPro
                  ? 'bg-emerald-500 border-emerald-700 text-white'
                  : 'bg-gradient-to-r from-indigo-600 to-pink-500 border-indigo-800 text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5" /> PRO
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`relative z-10 flex-1 max-w-3xl w-full mx-auto px-4 sm:px-5 pb-10 flex flex-col ${
          screen === 'intro'
            ? 'justify-center pt-6'
            : screen === 'chat'
              ? 'pt-4'
              : 'justify-center pt-24'
        }`}
      >
        {screen === 'intro' && (
          <MascotIntro
            onStart={() => {
              setScreen('home');
              triggerMascot(null, 'Rê chuột qua nút nào tui bay tới đó! 😏', 'impressed');
            }}
          />
        )}

        {screen === 'home' && (
          <div className="space-y-4">
            {/* Bento Row 1: Visual XP Ring Card + Live Multi-AI Radar Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Left: Circular Progress Ring + Streak & Level */}
              <div className="animate-spring-in rounded-3xl bg-white/88 backdrop-blur-md border-2 border-white shadow-sm p-4 sm:p-5 flex items-center gap-4">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="#e0e7ff"
                      strokeWidth="6"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="url(#xpRingGrad)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-700"
                    />
                    <defs>
                      <linearGradient id="xpRingGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <span className="absolute font-display text-sm font-extrabold text-indigo-950">
                    {completedTopics.length}/4
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold">
                      🔥 1
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
                      ⚡ {xp} XP
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-pink-50 border border-pink-200 text-pink-700 text-xs font-bold">
                      Lv.{completedTopics.length + 1}
                    </span>
                  </div>

                  {/* 4 Mini Visual Topic Status Dots */}
                  <div className="flex items-center gap-2">
                    {WRITE_LESSONS.map((l) => {
                      const done = completedTopics.includes(l.id);
                      return (
                        <span
                          key={l.id}
                          title={l.label}
                          className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                            done
                              ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                              : 'bg-indigo-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Live 4-AI Parallel Chat Radar Shortcut (Logo-Only!) */}
              <button
                onMouseEnter={(e) =>
                  triggerMascot(e.currentTarget, 'Bấm vô đây tui điều phối 4 AI chạy song song! ⚡', 'impressed')
                }
                onClick={() => {
                  playChime('step');
                  setScreen('chat');
                }}
                className="animate-spring-in group rounded-3xl bg-white/88 backdrop-blur-md border-2 border-white border-b-4 border-b-indigo-200/80 hover:border-indigo-400 hover:-translate-y-0.5 active:translate-y-0.5 shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer"
                style={{ animationDelay: '70ms' }}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-1.5">
                    {HEADER_AI_IDS.map((id, i) => (
                      <div key={id} className="flex items-center">
                        <span className="w-8 h-8 rounded-xl bg-slate-50 border border-indigo-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <AiLogo id={id} size={17} />
                        </span>
                        {i < HEADER_AI_IDS.length - 1 && (
                          <span className="w-2.5 h-0.5 bg-gradient-to-r from-indigo-300 to-pink-400 mx-0.5 rounded-full" />
                        )}
                      </div>
                    ))}
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-500 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>

                <div className="flex items-center justify-between w-full">
                  <span className="font-display font-bold text-sm text-indigo-950">
                    Chat đa AI song song
                  </span>
                  <div className="flex items-end gap-1 h-4">
                    {[0.1, 0.3, 0.15, 0.4, 0.2].map((d, i) => (
                      <span
                        key={i}
                        style={{ animationDelay: `${d}s` }}
                        className="w-1 h-3 rounded-full bg-indigo-500/75 animate-eq-wave"
                      />
                    ))}
                  </div>
                </div>
              </button>
            </div>

            {/* Bento Row 2: 4 Tactile 3D Topic Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {WRITE_LESSONS.map((item, idx) => {
                const theme = CARD_THEMES[item.id];
                const done = completedTopics.includes(item.id);
                return (
                  <button
                    key={item.id}
                    style={{ animationDelay: `${(idx + 2) * 65}ms` }}
                    onMouseEnter={(e) => triggerMascot(e.currentTarget, item.hoverTroll, 'smug')}
                    onClick={(e) => handleOpenLesson(item.id, e.currentTarget)}
                    className={`relative animate-spring-in group rounded-3xl bg-white/92 border-2 border-white border-b-[6px] border-b-indigo-200/80 ${theme.hoverBorder} hover:scale-[1.04] hover:-rotate-1 active:border-b-2 active:translate-y-1 p-5 transition-all flex flex-col items-center justify-center gap-3 cursor-pointer shadow-sm`}
                  >
                    {done && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 absolute top-3 right-3" />
                    )}
                    <div
                      className={`group-hover-wiggle w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.iconBg} text-white flex items-center justify-center shadow-md`}
                    >
                      <TopicIcon topicId={item.id} className="w-7 h-7" />
                    </div>
                    <span className="font-bold text-sm text-indigo-950">{item.label}</span>
                    {/* Visual 3-bar indicator (zero text!) */}
                    <div className="flex items-center gap-1">
                      <span className={`w-3.5 h-1.5 rounded-full ${theme.dotColor}`} />
                      <span className={`w-3.5 h-1.5 rounded-full ${done ? theme.dotColor : 'bg-slate-200'}`} />
                      <span className={`w-3.5 h-1.5 rounded-full ${done ? theme.dotColor : 'bg-slate-200'}`} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bento Row 3: Visual Challenge Banner */}
            <button
              style={{ animationDelay: '360ms' }}
              onMouseEnter={(e) =>
                triggerMascot(
                  e.currentTarget,
                  'Thử thách thực chiến! Vào test trình độ ngay coi! 🔥',
                  'roast'
                )
              }
              onClick={(e) => {
                setScreen('boss');
                triggerMascot(e.currentTarget, 'Vào thử thách coi vượt qua nổi không nha! 😈', 'roast');
              }}
              className="btn-shimmer animate-spring-in group w-full rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 border-b-[6px] border-indigo-900 hover:scale-[1.015] active:border-b-2 text-white p-4 sm:px-6 shadow-md transition-all flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="group-hover-wiggle w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-base sm:text-lg">
                    Thử Thách
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-300 text-indigo-950">
                    PRO
                  </span>
                </div>
              </div>
              <span className="animate-pulse-ring shrink-0 text-xs font-bold px-4 py-2 rounded-xl bg-white text-indigo-700">
                Thử ngay →
              </span>
            </button>
          </div>
        )}

        {screen === 'lesson' && (
          <div className="space-y-4">
            <div className="animate-spring-in flex flex-wrap items-center justify-center gap-2">
              {WRITE_LESSONS.map((item) => (
                <button
                  key={item.id}
                  onMouseEnter={(e) => flyToElement(e.currentTarget)}
                  onClick={(e) => handleOpenLesson(item.id, e.currentTarget)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                    item.id === lesson.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white/90 text-indigo-900 border-indigo-100'
                  }`}
                >
                  <TopicIcon topicId={item.id} className="w-3.5 h-3.5" /> {item.label}
                </button>
              ))}
            </div>

            <div className="animate-spring-in rounded-3xl bg-white/90 border-2 border-indigo-100 p-5 shadow-sm space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-indigo-950 leading-snug">{lesson.task}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    setUserAnswer(lesson.weakDemo);
                    setGrade(null);
                    triggerMascot(
                      e.currentTarget,
                      'Điền câu yếu rồi đó! Bấm Chấm bài coi tui khịa cỡ nào! 😂',
                      'smug'
                    );
                  }}
                  className="shrink-0 text-[11px] font-bold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Mẫu yếu
                </button>
              </div>
              <textarea
                rows={3}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Nhập câu lệnh của bạn..."
                className="w-full rounded-2xl bg-indigo-50/40 border-2 border-indigo-100 px-4 py-3 text-sm font-medium text-indigo-950 focus:outline-none focus:bg-white focus:border-indigo-500 resize-none"
              />
              <button
                onMouseEnter={(e) => flyToElement(e.currentTarget)}
                onClick={(e) => void handleSubmitAnswer(e)}
                disabled={isGradingLesson}
                className="btn-shimmer animate-pulse-ring w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 border-b-4 border-indigo-800 disabled:opacity-60 cursor-pointer"
              >
                {isGradingLesson ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> ZED CORE ĐANG CHẤM...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> CHẤM &amp; CHỮA BÀI
                  </>
                )}
              </button>
            </div>

            {grade && (
              <div className="animate-spring-in rounded-3xl bg-white/95 border-2 border-indigo-100 p-5 shadow-md space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-4xl font-bold tabular-nums">
                    <span className={grade.score >= 75 ? 'text-emerald-600' : 'text-pink-600'}>
                      {displayScore}
                    </span>
                    <span className="text-sm text-indigo-300">/100</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { ok: grade.hasRole, label: 'Vai trò' },
                      { ok: grade.hasContext, label: 'Ngữ cảnh' },
                      { ok: grade.hasFormat, label: 'Định dạng' },
                    ].map((c) => (
                      <span
                        key={c.label}
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl border ${
                          c.ok
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-pink-50 text-pink-600 border-pink-200'
                        }`}
                      >
                        {c.ok ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}{' '}
                        {c.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700">
                      ✨ Bản chuẩn ZED (98/100)
                    </span>
                    <button
                      onClick={(e) => {
                        navigator.clipboard.writeText(grade.fixedPrompt ?? lesson.fixedPrompt);
                        setCopiedFixed(true);
                        triggerMascot(
                          e.currentTarget,
                          'Đã chép bản chuẩn! Dán ngay đi! ⚡',
                          'impressed'
                        );
                        setTimeout(() => setCopiedFixed(false), 1600);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white cursor-pointer"
                    >
                      {copiedFixed ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> ĐÃ CHÉP
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> CHÉP
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-sm font-medium text-indigo-950 whitespace-pre-line leading-relaxed">
                    {grade.fixedPrompt ?? lesson.fixedPrompt}
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setUserAnswer('');
                      setGrade(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === 'vault' && (
          <PromptVaultTab
            onRunInChat={(seed) => {
              setPendingChatSeed(seed);
              setScreen('chat');
              playChime('step');
            }}
            onMascotAction={triggerMascot}
          />
        )}

        {screen === 'chat' && (
          <ChatTab
            accounts={aiAccounts}
            isPro={isPro}
            voiceEnabled={voiceEnabled}
            pendingSeed={pendingChatSeed}
            onConsumeSeed={() => setPendingChatSeed(null)}
            onOpenAccounts={() => setShowAccounts(true)}
            onOpenPricing={() => setShowPricing(true)}
            onSpawnBurst={spawnBurst}
          />
        )}

        {screen === 'boss' && (
          <BossSimulator
            isPro={isPro}
            freeLeft={freeLeft}
            onConsumeFree={() => setFreeLeft((n) => Math.max(0, n - 1))}
            onOpenPricing={() => setShowPricing(true)}
            onMascotAction={triggerMascot}
          />
        )}
      </main>

      {showAccounts && (
        <AiAccountsModal
          accounts={aiAccounts}
          onToggleConnect={(id: AiProviderId) => {
            setAiAccounts((prev) => ({
              ...prev,
              [id]: { ...prev[id], connected: !prev[id].connected },
            }));
          }}
          onUpdateApiKey={(id: AiProviderId, key: string) => {
            setAiAccounts((prev) => ({
              ...prev,
              [id]: { ...prev[id], apiKey: key },
            }));
          }}
          onClose={() => setShowAccounts(false)}
        />
      )}

      {showPricing && (
        <PricingModal
          isPro={isPro}
          onActivatePro={() => {
            setIsPro(true);
            spawnBurst(['👑', '🎉', '⚡', '👑']);
            triggerMascot(null, 'Đại gia lên Pro rồi! Đeo vương miện liền! 👑', 'impressed');
          }}
          onClose={() => {
            setShowPricing(false);
            if (!isPro)
              triggerMascot(
                null,
                'Xem giá xong chạy mất dép hả? Tiếc 59k ráng chịu nha! 😂',
                'roast'
              );
          }}
        />
      )}
    </div>
  );
}

export default App;
