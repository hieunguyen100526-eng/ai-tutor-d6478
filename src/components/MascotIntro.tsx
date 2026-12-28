import { ArrowRight } from 'lucide-react';
import { AiLogo } from './AiLogo';
import type { AiProviderId } from '../data/chatEngine';

interface MascotIntroProps {
  onStart: () => void;
}

const LOGOS: { id: AiProviderId; name: string }[] = [
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'claude', name: 'Claude' },
  { id: 'chatgpt', name: 'ChatGPT' },
];

export function MascotIntro({ onStart }: MascotIntroProps) {
  return (
    <div className="relative flex flex-col items-center justify-center text-center gap-6 py-6">
      {/* Organic ZED Birth Transformation */}
      <div className="relative w-64 h-56 flex items-center justify-center">
        <div
          className="pointer-events-none absolute bottom-3 w-28 h-5 rounded-full bg-indigo-500/15 blur-md animate-spring-in"
          style={{ animationDelay: '0.55s' }}
        />
        <div className="pointer-events-none absolute w-24 h-24 rounded-full border-2 border-indigo-500/50 anim-land-ripple" />
        <div className="pointer-events-none absolute w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 via-violet-500 to-sky-300 shadow-[0_0_32px_rgba(99,102,241,0.6)] anim-drop-morph" />

        <div className="anim-zed-liftoff relative z-10">
          <svg
            width={176}
            height={176}
            viewBox="0 0 140 140"
            fill="none"
            className="drop-shadow-[0_18px_28px_rgba(79,70,229,0.22)]"
          >
            <g className="anim-jet-ignite">
              <g className="animate-thruster">
                <path d="M58 108 L70 136 L82 108 Z" fill="#7c3aed" />
                <path d="M64 108 L70 125 L76 108 Z" fill="#38bdf8" />
              </g>
            </g>
            <g className="anim-ear-left">
              <g className="animate-hyper-ear">
                <path
                  d="M34 48 L20 12 L54 34 Z"
                  fill="#ffffff"
                  stroke="#312e81"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M35 42 L27 22 L46 35 Z" fill="#7c3aed" opacity="0.75" />
              </g>
            </g>
            <g className="anim-ear-right">
              <g className="animate-hyper-ear" style={{ animationDelay: '0.25s' }}>
                <path
                  d="M106 48 L120 12 L86 34 Z"
                  fill="#ffffff"
                  stroke="#312e81"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M105 42 L113 22 L94 35 Z" fill="#7c3aed" opacity="0.75" />
              </g>
            </g>
            <path d="M24 64 L32 58 L32 78 L24 74 Z" fill="#ec4899" className="anim-fin-left" />
            <path d="M116 64 L108 58 L108 78 L116 74 Z" fill="#ec4899" className="anim-fin-right" />
            <g className="anim-head-bloom">
              <path
                d="M30 56 C30 37, 46 28, 70 28 C94 28, 110 37, 110 56 L106 86 C104 100, 90 108, 70 108 C50 108, 36 100, 34 86 Z"
                fill="#ffffff"
              />
              <path
                d="M30 56 C30 37, 46 28, 70 28 C94 28, 110 37, 110 56 L106 86 C104 100, 90 108, 70 108 C50 108, 36 100, 34 86 Z"
                stroke="#312e81"
                strokeWidth="3"
                className="anim-draw-outline"
              />
            </g>
            <path
              d="M38 54 C38 48, 44 46, 70 46 C96 46, 102 48, 102 54 L99 77 C98 84, 90 88, 70 88 C50 88, 42 84, 41 77 Z"
              fill="#1e1b4b"
              className="anim-visor-unfold"
            />
            <g className="anim-eyes-wake">
              <path
                d="M47 64 L54 56 L61 64"
                stroke="#38bdf8"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M79 64 L86 56 L93 64"
                stroke="#38bdf8"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <path
              d="M60 77 Q70 82 82 74"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              className="anim-smirk-draw"
            />
          </svg>
        </div>
      </div>

      {/* Brand */}
      <h1
        className="animate-spring-in font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-indigo-950 leading-none"
        style={{ animationDelay: '2.15s' }}
      >
        AI{' '}
        <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 bg-clip-text text-transparent">
          TUTOR
        </span>
      </h1>

      {/* 4 AI Logo Icons Only (No Text) */}
      <div
        className="animate-spring-in flex items-center gap-2.5"
        style={{ animationDelay: '2.3s' }}
      >
        {LOGOS.map((item) => (
          <div
            key={item.id}
            title={item.name}
            className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-sm flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            <AiLogo id={item.id} size={20} />
          </div>
        ))}
      </div>

      {/* Single Clean CTA Button */}
      <button
        onClick={onStart}
        style={{ animationDelay: '2.45s' }}
        className="animate-spring-in btn-shimmer animate-pulse-ring inline-flex items-center gap-2 px-9 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 hover:brightness-105 transition cursor-pointer"
      >
        Bắt đầu <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}
