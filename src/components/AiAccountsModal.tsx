import { X, Plug, CheckCircle2, KeyRound } from 'lucide-react';
import { AI_PROVIDERS, type AiProviderId } from '../data/chatEngine';
import { AiLogo } from './AiLogo';

export interface AiAccountState {
  connected: boolean;
  email: string;
  apiKey: string;
}

export type AiAccountsMap = Record<AiProviderId, AiAccountState>;

export const DEFAULT_AI_ACCOUNTS: AiAccountsMap = {
  perplexity: { connected: true, email: 'demo@workai.vn', apiKey: '' },
  claude: { connected: true, email: 'demo@workai.vn', apiKey: '' },
  chatgpt: { connected: true, email: 'demo@workai.vn', apiKey: '' },
  gemini: { connected: true, email: 'demo@workai.vn', apiKey: '' },
};

interface AiAccountsModalProps {
  accounts: AiAccountsMap;
  onToggleConnect: (id: AiProviderId) => void;
  onUpdateApiKey: (id: AiProviderId, key: string) => void;
  onClose: () => void;
}

const PROVIDER_ORDER: AiProviderId[] = ['perplexity', 'gemini', 'claude', 'chatgpt'];

export function AiAccountsModal({
  accounts,
  onToggleConnect,
  onUpdateApiKey,
  onClose,
}: AiAccountsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/40 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="animate-msg-in w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Plug className="w-3.5 h-3.5" />
            </span>
            <h3 className="font-display font-bold text-sm text-slate-900">
              Kết nối AI
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5 max-h-[70vh] overflow-y-auto">
          {PROVIDER_ORDER.map((id) => {
            const meta = AI_PROVIDERS[id];
            const acc = accounts[id];
            const supportsRealKey = id === 'gemini' || id === 'chatgpt';

            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      title={meta.name}
                      className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs"
                    >
                      <AiLogo id={id} size={20} />
                    </span>
                    {acc.connected && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>

                  <button
                    onClick={() => onToggleConnect(id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      acc.connected
                        ? 'bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {acc.connected ? 'Ngắt' : 'Kết nối'}
                  </button>
                </div>

                {acc.connected && supportsRealKey && (
                  <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-3 py-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="password"
                      value={acc.apiKey}
                      onChange={(e) => onUpdateApiKey(id, e.target.value)}
                      placeholder="API Key (tùy chọn)"
                      className="flex-1 text-xs bg-transparent text-slate-700 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
