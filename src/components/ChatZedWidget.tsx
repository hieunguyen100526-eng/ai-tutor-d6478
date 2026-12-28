export type ZedMood = 'smug' | 'roast' | 'thinking' | 'impressed' | 'annoyed';

interface ChatZedWidgetProps {
  mood: ZedMood;
  moodKey: number;
  line: string;
  isPro: boolean;
  onPoke: () => void;
}

const MOOD_META: Record<
  ZedMood,
  { badge: string; badgeClass: string; borderClass: string; ringColor: string }
> = {
  smug: {
    badge: '😏 Cà khịa nhẹ',
    badgeClass: 'bg-indigo-100 text-indigo-700',
    borderClass: 'border-indigo-200/80 shadow-[0_8px_28px_rgba(99,102,241,0.14)]',
    ringColor: '#6366f1',
  },
  roast: {
    badge: '🔥 Khịa cực gắt',
    badgeClass: 'bg-rose-100 text-rose-700',
    borderClass: 'border-rose-300/90 shadow-[0_8px_30px_rgba(244,63,94,0.18)]',
    ringColor: '#f43f5e',
  },
  annoyed: {
    badge: '💢 Bực rồi đó',
    badgeClass: 'bg-orange-100 text-orange-700',
    borderClass: 'border-orange-300/90 shadow-[0_8px_30px_rgba(249,115,22,0.18)]',
    ringColor: '#f97316',
  },
  thinking: {
    badge: '⚡ Đang quét não',
    badgeClass: 'bg-sky-100 text-sky-700',
    borderClass: 'border-sky-300/90 shadow-[0_8px_28px_rgba(14,165,233,0.18)]',
    ringColor: '#0ea5e9',
  },
  impressed: {
    badge: '✨ Quá đỉnh',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    borderClass: 'border-emerald-300/90 shadow-[0_8px_30px_rgba(16,185,129,0.18)]',
    ringColor: '#10b981',
  },
};

export function ChatZedWidget({
  mood,
  moodKey,
  line,
  isPro,
  onPoke,
}: ChatZedWidgetProps) {
  const meta = MOOD_META[mood];
  const reaction =
    mood === 'roast' || mood === 'annoyed'
      ? 'animate-zed-roast'
      : mood === 'impressed'
        ? 'animate-zed-joy'
        : '';

  return (
    <div
      className={`rounded-2xl bg-white/85 backdrop-blur-md border-2 px-4 py-2.5 flex items-center gap-3.5 transition-all duration-500 ${meta.borderClass}`}
    >
      {/* Animated Hyperactive ZED (Click to poke!) */}
      <div className="animate-zed-bob shrink-0">
        <button
          type="button"
          onClick={onPoke}
          key={`zed-${moodKey}`}
          title="Chọc ZED thử coi!"
          className={`relative cursor-pointer focus:outline-none select-none ${reaction}`}
        >
          <svg
            width={58}
            height={58}
            viewBox="0 0 140 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-md"
          >
            <g className="animate-thruster">
              <path d="M58 108 L70 135 L82 108 Z" fill={meta.ringColor} />
              <path d="M64 108 L70 124 L76 108 Z" fill="#fef08a" />
            </g>

            <g className="animate-hyper-ear">
              <path
                d="M34 48 L20 12 L54 34 Z"
                fill="#ffffff"
                stroke="#312e81"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M35 42 L27 22 L46 35 Z" fill={meta.ringColor} opacity="0.75" />
            </g>
            <g className="animate-hyper-ear" style={{ animationDelay: '0.25s' }}>
              <path
                d="M106 48 L120 12 L86 34 Z"
                fill="#ffffff"
                stroke="#312e81"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M105 42 L113 22 L94 35 Z" fill={meta.ringColor} opacity="0.75" />
            </g>

            {isPro && (
              <path
                d="M52 28 L56 10 L64 19 L70 7 L76 19 L84 10 L88 28 Z"
                fill="#fbbf24"
                stroke="#312e81"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}

            <path
              d="M30 56 C30 37, 46 28, 70 28 C94 28, 110 37, 110 56 L106 86 C104 100, 90 108, 70 108 C50 108, 36 100, 34 86 Z"
              fill="#ffffff"
              stroke="#312e81"
              strokeWidth="3.2"
            />
            <path d="M24 64 L32 58 L32 78 L24 74 Z" fill={meta.ringColor} />
            <path d="M116 64 L108 58 L108 78 L116 74 Z" fill={meta.ringColor} />

            <path
              d="M38 54 C38 48, 44 46, 70 46 C96 46, 102 48, 102 54 L99 77 C98 84, 90 88, 70 88 C50 88, 42 84, 41 77 Z"
              fill="#1e1b4b"
            />

            {mood === 'thinking' && (
              <rect
                x="42"
                y="64"
                width="56"
                height="4"
                rx="2"
                fill="#38bdf8"
                className="animate-laser"
              />
            )}

            {mood === 'roast' || mood === 'annoyed' ? (
              <>
                <path d="M46 57 L62 63 L48 67 Z" fill="#fb7185" />
                <path d="M94 57 L78 63 L92 67 Z" fill="#fb7185" />
              </>
            ) : mood === 'impressed' ? (
              <>
                <path
                  d="M47 64 L54 56 L61 64"
                  stroke="#34d399"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M79 64 L86 56 L93 64"
                  stroke="#34d399"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <>
                <rect x="46" y="59" width="16" height="6.5" rx="3" fill="#38bdf8" />
                <rect x="78" y="59" width="16" height="6.5" rx="3" fill="#38bdf8" />
              </>
            )}

            <path
              d="M60 77 Q70 81 82 74"
              stroke="#ffffff"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Minimal Live Line */}
      <div className="flex-1 min-w-0">
        <p
          key={`line-${moodKey}`}
          className="animate-msg-in text-xs sm:text-sm font-semibold text-slate-700 leading-snug line-clamp-2"
        >
          {line}
        </p>
      </div>
    </div>
  );
}
