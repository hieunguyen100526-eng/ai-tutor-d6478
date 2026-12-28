import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { speakZed, stopZedVoice } from '../utils/zedVoice';

export type MascotMood = 'smug' | 'roast' | 'scan' | 'impressed' | 'annoyed';
export interface MascotTargetPos { x: number; y: number; }

export function FlyingMascot({
  pos,
  mood,
  message,
  messageKey,
  voiceEnabled,
  isPro,
  onToggleVoice,
  onPoke,
}: {
  pos: MascotTargetPos;
  mood: MascotMood;
  message: string;
  messageKey: number;
  voiceEnabled: boolean;
  isPro: boolean;
  onToggleVoice: () => void;
  onPoke: () => void;
}) {
  const [displayed, setDisplayed] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setIsTyping(true);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setDisplayed(message.slice(0, idx));
      if (idx >= message.length) { window.clearInterval(timer); setIsTyping(false); }
    }, 14);
    return () => window.clearInterval(timer);
  }, [message, messageKey]);

  useEffect(() => {
    if (!voiceEnabled) { stopZedVoice(); return; }
    speakZed(message, mood);
    return () => stopZedVoice();
  }, [message, messageKey, voiceEnabled, mood]);

  const accent = mood === 'impressed' ? '#10b981' : mood === 'roast' || mood === 'annoyed' ? '#ec4899' : '#6366f1';
  const reactionClass = mood === 'roast' || mood === 'annoyed' ? 'animate-zed-roast' : mood === 'impressed' ? 'animate-zed-joy' : '';
  const bubbleOnLeft = typeof window !== 'undefined' && pos.x > window.innerWidth * 0.56;

  return (
    <div className="fixed top-0 left-0 z-50 pointer-events-none" style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, transition: 'transform 0.55s cubic-bezier(0.22, 1.32, 0.36, 1)' }}>
      <div className={`relative flex items-center gap-2.5 ${bubbleOnLeft ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="animate-zed-bob pointer-events-auto shrink-0">
          <button type="button" onClick={onPoke} key={`zed-${messageKey}`} title="Chọc ZED!" className={`relative cursor-pointer focus:outline-none select-none ${reactionClass}`}>
            {mood === 'roast' && <span className="absolute -top-2 -right-1 text-lg">🔥</span>}
            {mood === 'impressed' && <span className="absolute -top-2 -right-1 text-lg">⚡</span>}
            <svg width={78} height={78} viewBox="0 0 140 140" fill="none" className="drop-shadow-[0_10px_20px_rgba(79,70,229,0.25)]">
              <g className="animate-thruster">
                <path d="M58 108 L70 135 L82 108 Z" fill="#7c3aed" />
                <path d="M64 108 L70 124 L76 108 Z" fill="#38bdf8" />
              </g>
              <g className="animate-hyper-ear">
                <path d="M34 48 L20 12 L54 34 Z" fill="#ffffff" stroke="#312e81" strokeWidth="3" strokeLinejoin="round" />
                <path d="M35 42 L27 22 L46 35 Z" fill="#7c3aed" opacity="0.75" />
              </g>
              <g className="animate-hyper-ear" style={{ animationDelay: '0.25s' }}>
                <path d="M106 48 L120 12 L86 34 Z" fill="#ffffff" stroke="#312e81" strokeWidth="3" strokeLinejoin="round" />
                <path d="M105 42 L113 22 L94 35 Z" fill="#7c3aed" opacity="0.75" />
              </g>
              {isPro && <path d="M52 28 L56 10 L64 19 L70 7 L76 19 L84 10 L88 28 Z" fill="#fbbf24" stroke="#312e81" strokeWidth="2.2" strokeLinejoin="round" />}
              <path d="M30 56 C30 37, 46 28, 70 28 C94 28, 110 37, 110 56 L106 86 C104 100, 90 108, 70 108 C50 108, 36 100, 34 86 Z" fill="#ffffff" stroke="#312e81" strokeWidth="3" />
              <path d="M24 64 L32 58 L32 78 L24 74 Z" fill="#ec4899" />
              <path d="M116 64 L108 58 L108 78 L116 74 Z" fill="#ec4899" />
              <path d="M38 54 C38 48, 44 46, 70 46 C96 46, 102 48, 102 54 L99 77 C98 84, 90 88, 70 88 C50 88, 42 84, 41 77 Z" fill="#1e1b4b" />
              {mood === 'roast' || mood === 'annoyed' ? (
                <>
                  <path d="M46 57 L62 63 L48 67 Z" fill="#f472b6" />
                  <path d="M94 57 L78 63 L92 67 Z" fill="#f472b6" />
                </>
              ) : mood === 'impressed' ? (
                <>
                  <path d="M47 64 L54 56 L61 64" stroke="#34d399" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M79 64 L86 56 L93 64" stroke="#34d399" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
                </>
              ) : (
                <>
                  <rect x="46" y="59" width="16" height="6.5" rx="3" fill="#38bdf8" />
                  <rect x="78" y="59" width="16" height="6.5" rx="3" fill="#38bdf8" />
                </>
              )}
              {isTyping ? (
                <g>
                  <rect x="58" y="74" width="4" height="7" rx="2" fill="#ffffff" className="animate-eq-talk" />
                  <rect x="65" y="72" width="4" height="10" rx="2" fill="#ffffff" className="animate-eq-talk" style={{ animationDelay: '0.07s' }} />
                  <rect x="72" y="73" width="4" height="9" rx="2" fill="#ffffff" className="animate-eq-talk" style={{ animationDelay: '0.14s' }} />
                </g>
              ) : (
                <path d="M60 77 Q70 81 82 74" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>

        <div key={`bubble-${messageKey}`} className="pointer-events-auto animate-spring-in max-w-[260px] sm:max-w-[300px] rounded-2xl bg-white/95 backdrop-blur-md border border-indigo-100 shadow-[0_12px_30px_rgba(79,70,229,0.14)] px-3.5 py-2.5 flex items-start gap-2">
          <p className="text-xs sm:text-[13px] font-medium text-indigo-950 leading-snug flex-1">
            <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md text-white mr-1.5 align-middle" style={{ backgroundColor: accent }}>ZED</span>
            <span className="align-middle">{displayed}</span>
          </p>
          <button type="button" onClick={onToggleVoice} className={`shrink-0 p-1.5 rounded-lg transition cursor-pointer ${voiceEnabled ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-400 hover:text-indigo-700'}`}>
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
