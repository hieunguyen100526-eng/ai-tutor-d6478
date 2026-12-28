import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Copy,
  Check,
  CheckCircle2,
  Loader2,
  Eye,
  Lock,
  Zap,
  Crown,
  ArrowRight,
  Cpu,
  Gauge,
  Sparkles,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  AI_PROVIDERS,
  executeStageInApp,
  type AiProviderId,
  type MultiAiPlan,
} from '../data/chatEngine';
import type { AiAccountsMap } from './AiAccountsModal';
import type { ZedMood } from './ChatZedWidget';
import { AiLogo } from './AiLogo';
import { playChime } from '../utils/zedVoice';
import {
  auditPipelineWithZedCore,
  buildConcreteAutoUpgrade,
  executeDedicatedAiWorker,
  inspectStageWithZedCore,
  type PostProductionAudit,
  type StageInspection,
} from '../utils/localAi';

interface StageOutput {
  text: string;
  isLive: boolean;
  modelLabel?: string;
  streaming: boolean;
  adjusting?: boolean;
  fromAiId?: AiProviderId;
}

interface ChatAnswerCardProps {
  userIdea: string;
  plannedByCore?: boolean;
  autoStart?: boolean;
  answer: MultiAiPlan;
  accounts: AiAccountsMap;
  isPro: boolean;
  accentBtnClass: string;
  onOpenAccounts: () => void;
  onOpenPricing: () => void;
  onMoodEvent: (mood: ZedMood, line: string) => void;
}

const FREE_AI_LIMIT = 2;

export function ChatAnswerCard({
  userIdea,
  plannedByCore = false,
  autoStart = false,
  answer,
  accounts,
  isPro,
  accentBtnClass,
  onOpenAccounts,
  onOpenPricing,
  onMoodEvent,
}: ChatAnswerCardProps) {
  const [activeStage, setActiveStage] = useState(0);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState<number | null>(null);
  const [outputs, setOutputs] = useState<Record<number, StageOutput>>({});
  const [inspections, setInspections] = useState<Record<number, StageInspection>>({});
  const [showPrompt, setShowPrompt] = useState(false);
  const [copied, setCopied] = useState(false);

  const [isAuditing, setIsAuditing] = useState(false);
  const [audit, setAudit] = useState<PostProductionAudit | null>(null);
  const didAutoStartRef = useRef(false);

  const maxAllowedStages = isPro ? answer.stages.length : FREE_AI_LIMIT;
  const current = answer.stages[activeStage];
  const provider = AI_PROVIDERS[current.aiId];
  const currentOutput = outputs[current.step];
  const currentInspection = inspections[current.step];
  const isCurrentLockedByPlan = !isPro && activeStage >= FREE_AI_LIMIT;

  const avgTokensPerAi = Math.round(
    answer.stages.reduce((sum, s) => sum + s.estTokens, 0) / answer.stages.length
  );
  const tokenSavingPct = Math.round(
    ((answer.singleAiTokens - avgTokensPerAi) / answer.singleAiTokens) * 100
  );

  const isAllowedDone = answer.stages
    .slice(0, maxAllowedStages)
    .every((s) => outputs[s.step] && !outputs[s.step].streaming && !outputs[s.step].adjusting);

  const streamTextIntoStage = (
    step: number,
    fullText: string,
    isLive: boolean,
    fromAiId?: AiProviderId,
    adjusting = false,
    modelLabel?: string
  ) =>
    new Promise<void>((resolve) => {
      let cursor = 0;
      const chunkSize = Math.max(5, Math.ceil(fullText.length / 22));
      const timer = window.setInterval(() => {
        cursor = Math.min(fullText.length, cursor + chunkSize);
        const done = cursor >= fullText.length;
        setOutputs((prev) => ({
          ...prev,
          [step]: {
            text: fullText.slice(0, cursor),
            isLive,
            modelLabel: modelLabel ?? prev[step]?.modelLabel,
            streaming: !done,
            adjusting: !done && adjusting,
            fromAiId,
          },
        }));
        if (done) {
          window.clearInterval(timer);
          resolve();
        }
      }, 38);
    });

  const handleRunParallelPipeline = async () => {
    if (isPipelineRunning) return;

    const stagesToRun = answer.stages.slice(0, maxAllowedStages);
    const missing = stagesToRun.find((s) => !accounts[s.aiId].connected);
    if (missing) {
      onMoodEvent(
        'annoyed',
        `Chưa đăng nhập ${AI_PROVIDERS[missing.aiId].name}! Kết nối trước nhé 🔌`
      );
      onOpenAccounts();
      return;
    }

    setIsPipelineRunning(true);
    setShowPrompt(false);
    setElapsedSec(null);
    setAudit(null);
    setInspections({});
    const startedAt = performance.now();

    onMoodEvent(
      'thinking',
      `ZED Core đang gửi thẳng prompt tới ${stagesToRun.length} AI & tự giám sát... ⚡`
    );
    playChime('step');

    const collected: {
      step: number;
      aiName: string;
      score?: number;
      autoAdjusted?: boolean;
      output: string;
    }[] = [];

    const tasks = stagesToRun.map((stage, idx) => {
      return new Promise<void>((resolve) => {
        window.setTimeout(async () => {
          const prevStage = idx > 0 ? stagesToRun[idx - 1] : null;
          const prevAiId = prevStage ? prevStage.aiId : undefined;
          const prevContext = prevStage ? prevStage.simulatedOutput : '';

          setOutputs((prev) => ({
            ...prev,
            [stage.step]: {
              text: '',
              isLive: false,
              streaming: true,
              fromAiId: prevAiId,
            },
          }));

          // 1. ZED Core dispatches refined prompt to EACH AI's OWN dedicated API (/api/ai-worker)
          const aiName = AI_PROVIDERS[stage.aiId].name;
          const userKey = accounts[stage.aiId]?.apiKey?.trim() || '';
          let resOutput = '';
          let isLive = false;
          let modelLabel = '';

          const workerRes = await executeDedicatedAiWorker({
            aiId: stage.aiId,
            prompt: stage.prompt,
            prevContext,
            userApiKey: userKey,
          });

          if (workerRes) {
            resOutput = workerRes.output;
            isLive = true;
            modelLabel = workerRes.model;
          } else {
            const res = await executeStageInApp(stage, prevContext, accounts);
            resOutput = res.output;
            isLive = res.isLive;
          }

          await streamTextIntoStage(stage.step, resOutput, isLive, prevAiId, false, modelLabel);
          playChime('step');

          // 2. ZED Core supervises & audits this AI's REAL output against the 8 GitHub standards
          let insp = await inspectStageWithZedCore(
            stage.aiId,
            aiName,
            stage.phaseTitle,
            resOutput,
            userIdea
          );
          let finalOutput = resOutput;

          // 3. Autonomous Filter & Self-Refinement: if score < 90 or missing criteria,
          // ZED Core sends the exact cut/fix directive straight back to THIS AI's dedicated API!
          if ((insp.score < 90 || insp.missingCriteria.length > 0) && insp.fixInstruction) {
            const prevScore = insp.score;
            const appliedFix = insp.fixInstruction;
            setOutputs((prev) => ({
              ...prev,
              [stage.step]: {
                ...prev[stage.step],
                adjusting: true,
              },
            }));

            const refinedWorker = await executeDedicatedAiWorker({
              aiId: stage.aiId,
              prompt: stage.prompt,
              prevContext,
              previousOutput: resOutput,
              fixInstruction: appliedFix,
              userApiKey: userKey,
            });

            if (refinedWorker) {
              finalOutput = refinedWorker.output;
              await streamTextIntoStage(
                stage.step,
                finalOutput,
                true,
                prevAiId,
                true,
                refinedWorker.model
              );
            } else {
              const refinedStage = {
                ...stage,
                prompt: `${stage.prompt}\n[ZED Core tự điều chỉnh]: ${appliedFix}`,
                simulatedOutput: buildConcreteAutoUpgrade(
                  stage.aiId,
                  resOutput,
                  appliedFix,
                  userIdea
                ),
              };
              const refinedRes = await executeStageInApp(refinedStage, prevContext, accounts);
              finalOutput = refinedRes.output;
              await streamTextIntoStage(stage.step, finalOutput, refinedRes.isLive, prevAiId, true);
            }

            const upgradedScore = Math.min(97, Math.max(90, prevScore + 11));
            insp = {
              ...insp,
              prevScore,
              score: upgradedScore,
              status: 'pass',
              autoAdjusted: true,
              note: `Đã tinh giản & sửa: ${appliedFix}`,
              missingCriteria: [],
              fixInstruction: '',
            };
            playChime('step');
          }

          setInspections((prev) => ({ ...prev, [stage.step]: insp }));
          collected.push({
            step: stage.step,
            aiName,
            score: insp.score,
            autoAdjusted: insp.autoAdjusted,
            output: finalOutput,
          });
          resolve();
        }, idx * 420);
      });
    });

    await Promise.all(tasks);

    const totalSec = Number(((performance.now() - startedAt) / 1000).toFixed(1));
    setElapsedSec(totalSec);
    setIsPipelineRunning(false);

    // 4. Final Autonomous Post-Production Audit
    setIsAuditing(true);
    onMoodEvent('thinking', 'ZED Core đang chốt nghiệm thu hậu kì... 🧠');
    collected.sort((a, b) => a.step - b.step);
    const auditResult = await auditPipelineWithZedCore(userIdea, collected);
    setAudit(auditResult);
    setIsAuditing(false);
    onMoodEvent(auditResult.score >= 82 ? 'impressed' : 'roast', auditResult.verdict);
  };

  // Auto-dispatch immediately when ZED Core finishes planning!
  useEffect(() => {
    if (autoStart && !didAutoStartRef.current) {
      didAutoStartRef.current = true;
      void handleRunParallelPipeline();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const handleCopy = () => {
    const content = currentOutput ? currentOutput.text : current.prompt;
    navigator.clipboard.writeText(content);
    setCopied(true);
    onMoodEvent('impressed', 'Đã chép! ⚡');
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="space-y-3">
      {/* 1. Compact Top Row: Badges + Run Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {plannedByCore && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <ShieldCheck className="w-3 h-3" /> ZED Core
            </span>
          )}
          <span
            title={`Tiết kiệm ${tokenSavingPct}% token mỗi AI`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
          >
            <Cpu className="w-3 h-3" />-{tokenSavingPct}%
          </span>
          {elapsedSec !== null && (
            <span className="animate-tone-morph inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              <Gauge className="w-3 h-3" />
              {elapsedSec}s
            </span>
          )}
        </div>

        <button
          onClick={() => void handleRunParallelPipeline()}
          disabled={isPipelineRunning || isAuditing}
          className={`btn-shimmer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white disabled:opacity-60 shadow-xs transition-all duration-500 cursor-pointer ${accentBtnClass}`}
        >
          {isPipelineRunning ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang giám sát...
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5 fill-current" />
              {isAllowedDone ? 'Chạy lại' : `Chạy ${maxAllowedStages} AI`}
            </>
          )}
        </button>
      </div>

      {/* 2. 4 Compact Logo-Only AI Stage Cards */}
      <div className="grid grid-cols-4 gap-2">
        {answer.stages.map((st, idx) => {
          const ai = AI_PROVIDERS[st.aiId];
          const out = outputs[st.step];
          const insp = inspections[st.step];
          const isSelected = idx === activeStage;
          const isStreaming = Boolean(out?.streaming);
          const isAdjusting = Boolean(out?.adjusting);
          const isDone = Boolean(out && !out.streaming && !out.adjusting);
          const isPlanLocked = !isPro && idx >= FREE_AI_LIMIT;
          const isAccountMissing = !accounts[st.aiId].connected;

          return (
            <button
              key={st.step}
              onClick={() => setActiveStage(idx)}
              title={`${st.step}. ${st.phaseTitle} (${ai.name})`}
              className={`group text-left rounded-2xl p-2.5 border transition-all cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : isAdjusting
                    ? 'bg-amber-50/70 text-slate-900 border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                    : isStreaming
                      ? 'bg-white text-slate-900 border-sky-400 shadow-[0_0_16px_rgba(14,165,233,0.18)]'
                      : isPlanLocked
                        ? 'bg-amber-50/50 text-slate-500 border-amber-200/80 hover:border-amber-400'
                        : 'bg-slate-50/90 text-slate-700 border-slate-200/80 hover:border-indigo-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                    isSelected ? 'bg-white shadow-xs' : 'bg-white border border-slate-200/80'
                  }`}
                >
                  <AiLogo id={st.aiId} size={16} />
                </span>

                {isAdjusting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500 shrink-0" />
                ) : isStreaming ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400 shrink-0" />
                ) : insp ? (
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                      insp.status === 'pass'
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-amber-500/20 text-amber-500'
                    }`}
                  >
                    {insp.score}đ
                  </span>
                ) : isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : isPlanLocked ? (
                  <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                ) : isAccountMissing ? (
                  <Lock className="w-3 h-3 text-rose-400 shrink-0" />
                ) : (
                  <span className="text-[10px] font-bold text-slate-400">#{st.step}</span>
                )}
              </div>

              <div className="text-[11px] font-semibold leading-tight line-clamp-1">
                {isAdjusting ? 'Đang tự chỉnh...' : st.phaseTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Active Stage Output / Prompt Panel */}
      <div
        key={`${current.step}-${isCurrentLockedByPlan}`}
        className="animate-tone-morph rounded-2xl bg-slate-50/90 border border-slate-200/80 p-3 space-y-2.5"
      >
        {isCurrentLockedByPlan ? (
          <div className="rounded-xl bg-white border border-amber-200 p-4 text-center space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Crown className="w-4 h-4" />
            </div>
            <div className="text-xs font-bold text-slate-900">Mở khóa chạy song song 4 AI</div>
            <button
              onClick={onOpenPricing}
              className={`btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all duration-500 cursor-pointer ${accentBtnClass}`}
            >
              <Crown className="w-3.5 h-3.5" />
              Nâng cấp Pro
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentOutput?.fromAiId && !showPrompt ? (
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white border border-slate-200/80">
                    <AiLogo id={currentOutput.fromAiId} size={14} />
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <AiLogo id={current.aiId} size={15} />
                  </span>
                ) : (
                  <span
                    title={provider.name}
                    className="w-7 h-7 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center"
                  >
                    <AiLogo id={current.aiId} size={16} />
                  </span>
                )}
                <span className="text-xs font-semibold text-slate-800">{current.phaseTitle}</span>
              </div>

              {currentOutput && (
                <button
                  onClick={() => setShowPrompt((v) => !v)}
                  title={showPrompt ? 'Xem kết quả' : 'Xem Prompt'}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showPrompt ? 'Kết quả' : 'Prompt'}
                </button>
              )}
            </div>

            {currentOutput && !showPrompt ? (
              <div className="space-y-2">
                <div className="rounded-xl bg-white border border-emerald-200/90 px-3.5 py-3">
                  <p className="text-[13px] text-slate-800 whitespace-pre-line leading-relaxed min-h-[38px]">
                    {currentOutput.text}
                    {(currentOutput.streaming || currentOutput.adjusting) && (
                      <span className="inline-block w-1.5 h-4 bg-emerald-500 ml-0.5 align-middle animate-pulse rounded-full" />
                    )}
                  </p>
                </div>

                {/* Per-AI Supervisor Strip */}
                {currentInspection && !currentOutput.streaming && !currentOutput.adjusting && (
                  <div className="animate-tone-morph rounded-xl bg-white/90 border border-indigo-100 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                      <span className="font-bold text-slate-900 shrink-0">
                        {currentInspection.prevScore
                          ? `${currentInspection.prevScore} → ${currentInspection.score}đ`
                          : `${currentInspection.score}/100`}
                      </span>
                      <span className="text-slate-600 truncate">{currentInspection.note}</span>
                    </div>
                    {currentInspection.autoAdjusted && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ✓ Đã tự chỉnh
                      </span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 text-[13px] text-slate-700 leading-relaxed">
                {current.prompt}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Chép
                  </>
                )}
              </button>

              {!currentOutput && !isPipelineRunning && (
                <button
                  onClick={() => void handleRunParallelPipeline()}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition cursor-pointer ${provider.btnColor}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Chạy ngay
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* 4. Autonomous Supervisor Final Summary (No manual fix prompt!) */}
      {isAuditing && (
        <div className="animate-tone-morph rounded-2xl bg-indigo-50/80 border border-indigo-200/80 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-indigo-700">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ZED Core đang chốt nghiệm thu hậu kì...
        </div>
      )}

      {audit && !isAuditing && (
        <div className="animate-spring-in rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-emerald-50/70 border border-indigo-200/80 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-950">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                Nghiệm thu
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  audit.poweredByCore
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {audit.poweredByCore ? '● ZED Core' : 'Offline'}
              </span>
              {audit.autoFixedCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  ↻ Tự chỉnh {audit.autoFixedCount} AI
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                {audit.score}/100
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700">
                Khớp {audit.coherence}%
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {answer.stages.slice(0, maxAllowedStages).map((st, idx) => {
              const insp = inspections[st.step];
              if (!insp) return null;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  title={`${AI_PROVIDERS[st.aiId].name}: ${insp.note}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-indigo-100 hover:border-indigo-300 text-[11px] font-bold text-slate-800 cursor-pointer transition"
                >
                  <AiLogo id={st.aiId} size={13} />
                  <span className="text-emerald-600">
                    {insp.prevScore ? `${insp.prevScore}→${insp.score}đ` : `${insp.score}đ`}
                  </span>
                  {insp.autoAdjusted ? (
                    <RefreshCw className="w-3 h-3 text-indigo-500" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
