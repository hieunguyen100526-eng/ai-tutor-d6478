import { useState } from 'react';
import { Copy, Check, Zap } from 'lucide-react';
import {
  PROMPT_VAULT,
  VAULT_CATEGORIES,
  type VaultCategory,
  type VaultPromptItem,
} from '../data/promptVault';
import { AiLogo } from './AiLogo';
import { AI_PROVIDERS } from '../data/chatEngine';
import type { MascotMood } from './FlyingMascot';

interface PromptVaultTabProps {
  onRunInChat: (seedIdea: string) => void;
  onMascotAction: (el: HTMLElement | null, msg: string, mood?: MascotMood) => void;
}

export function PromptVaultTab({ onRunInChat, onMascotAction }: PromptVaultTabProps) {
  const [category, setCategory] = useState<VaultCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const items =
    category === 'all'
      ? PROMPT_VAULT
      : PROMPT_VAULT.filter((item) => item.category === category);

  const handleCopy = (item: VaultPromptItem, el: HTMLElement) => {
    navigator.clipboard.writeText(item.prompt);
    setCopiedId(item.id);
    onMascotAction(el, `Đã chép mẫu "${item.title}"! Thay chữ trong [...] rồi dán ngay! ⚡`, 'impressed');
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1500);
  };

  return (
    <div className="space-y-4 animate-spring-in">
      {/* Compact Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {VAULT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-bold border-2 transition cursor-pointer ${
              category === cat.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white/90 text-indigo-950 border-white hover:border-indigo-200'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Clean 2-Column Tactile Prompt Cards (Logo-Only AI Badge, Minimal Text!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item, idx) => {
          const isExpanded = expandedId === item.id;
          const isCopied = copiedId === item.id;

          return (
            <div
              key={item.id}
              style={{ animationDelay: `${idx * 40}ms` }}
              className="animate-spring-in rounded-3xl bg-white/90 backdrop-blur-md border-2 border-white hover:border-indigo-200 shadow-sm p-4 flex flex-col justify-between gap-3 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                  >
                    <span className="w-9 h-9 rounded-2xl bg-indigo-50 flex items-center justify-center text-lg shrink-0">
                      {item.emoji}
                    </span>
                    <span className="font-display font-bold text-sm text-indigo-950 truncate">
                      {item.title}
                    </span>
                  </button>

                  <span
                    title={AI_PROVIDERS[item.bestAi].name}
                    className="w-7 h-7 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0"
                  >
                    <AiLogo id={item.bestAi} size={15} />
                  </span>
                </div>

                <p
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className={`text-xs text-slate-600 whitespace-pre-line leading-relaxed cursor-pointer ${
                    isExpanded ? '' : 'line-clamp-2'
                  }`}
                >
                  {item.prompt}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  onClick={(e) => handleCopy(item, e.currentTarget)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 transition cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Đã chép
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Chép
                    </>
                  )}
                </button>

                <button
                  onClick={() => onRunInChat(item.chatSeed)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-105 transition cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" /> Chạy đa AI
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
