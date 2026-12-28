import type { AiProviderId } from '../data/chatEngine';

interface AiLogoProps {
  id: AiProviderId;
  size?: number;
  className?: string;
}

export function AiLogo({ id, size = 18, className = '' }: AiLogoProps) {
  switch (id) {
    case 'gemini':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-label="Gemini"
          className={className}
        >
          <defs>
            <linearGradient id="geminiGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <path
            d="M12 2C12.7 7.6 16.4 11.3 22 12C16.4 12.7 12.7 16.4 12 22C11.3 16.4 7.6 12.7 2 12C7.6 11.3 11.3 7.6 12 2Z"
            fill="url(#geminiGrad)"
          />
        </svg>
      );

    case 'claude':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-label="Claude"
          className={className}
        >
          <g stroke="#D97757" strokeWidth="2.1" strokeLinecap="round">
            <line x1="12" y1="2.5" x2="12" y2="21.5" />
            <line x1="2.5" y1="12" x2="21.5" y2="12" />
            <line x1="5.2" y1="5.2" x2="18.8" y2="18.8" />
            <line x1="18.8" y1="5.2" x2="5.2" y2="18.8" />
          </g>
          <circle cx="12" cy="12" r="2.4" fill="#D97757" />
        </svg>
      );

    case 'chatgpt':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-label="ChatGPT"
          className={className}
        >
          <g stroke="#10A37F" strokeWidth="1.8" strokeLinejoin="round">
            <circle cx="12" cy="7.5" r="4.2" />
            <circle cx="15.9" cy="9.8" r="4.2" />
            <circle cx="15.9" cy="14.2" r="4.2" />
            <circle cx="12" cy="16.5" r="4.2" />
            <circle cx="8.1" cy="14.2" r="4.2" />
            <circle cx="8.1" cy="9.8" r="4.2" />
          </g>
          <circle cx="12" cy="12" r="2.1" fill="#ffffff" />
        </svg>
      );

    case 'perplexity':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-label="Perplexity"
          className={className}
        >
          <path
            d="M12 2.5V21.5M4.5 7L12 12L19.5 7M4.5 17L12 12L19.5 17M6.5 4.5H17.5V19.5H6.5V4.5Z"
            stroke="#0891B2"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
