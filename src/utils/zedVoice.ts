// Natural Vietnamese voice engine + lightweight Web Audio SFX for ZED

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickBestVietnameseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const viVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('vi') || /viet/i.test(v.name)
  );
  if (!viVoices.length) return null;

  // Prefer natural / neural / online / Google voices (Windows Edge HoaiMy/NamMinh or Chrome Google)
  const preferred =
    viVoices.find((v) => /natural|neural|online/i.test(v.name)) ||
    viVoices.find((v) => /google/i.test(v.name)) ||
    viVoices.find((v) => /hoaimy|namminh/i.test(v.name)) ||
    viVoices[0];

  cachedVoice = preferred;
  return preferred;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickBestVietnameseVoice();
  };
}

/** Remove emojis and noisy symbols so TTS reads smoothly and naturally */
function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}]/gu,
      ''
    )
    .replace(/[•|→✨⚡🔥👑😈😏😂💀🤩😡😤]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speakZed(rawMessage: string, mood: string = 'smug') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const text = cleanTextForSpeech(rawMessage);
  if (!text) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'vi-VN';

  const voice = cachedVoice || pickBestVietnameseVoice();
  if (voice) utter.voice = voice;

  // Expressive but natural Vietnamese cadence
  if (mood === 'roast' || mood === 'annoyed') {
    utter.rate = 1.08;
    utter.pitch = 1.06;
  } else if (mood === 'impressed') {
    utter.rate = 1.04;
    utter.pitch = 1.1;
  } else {
    utter.rate = 1.02;
    utter.pitch = 1.0;
  }

  window.speechSynthesis.speak(utter);
}

export function stopZedVoice() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/** Tiny crisp Web Audio chime (no external files) */
export function playChime(type: 'step' | 'win' | 'roast') {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (type === 'roast') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.16);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}
