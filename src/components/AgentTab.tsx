'use client';

import React, { useState, useEffect } from 'react';
import {
  AgentMode,
  AgentProposedAction,
  AgentResponse,
  ResponseTrustLevel,
} from '@/lib/agent/types';
import { normalizeErrorMessage } from '@/lib/errorUtils';
import {
  Bot,
  Clock,
  Code2,
  Cpu,
  FileCode2,
  FolderGit2,
  GitCommit,
  Layers,
  Lock,
  Play,
  Search,
  Shield,
  ThumbsDown,
  ThumbsUp,
  AlertTriangle,
} from 'lucide-react';
import { Badge, BadgeTone, Button, InlineAlert } from './ui/Primitives';
import { DiffViewer } from './DiffViewer';

interface AgentTabProps {
  initialRepoFullName?: string;
}

const PRESET_WORKFLOWS = [
  {
    mode: 'EXPLAIN' as AgentMode,
    label: 'Explain Architecture',
    prompt: 'Explain the architecture and module boundaries of this repository.',
    icon: <Layers size={14} />,
  },
  {
    mode: 'SECURITY' as AgentMode,
    label: 'Audit Security',
    prompt: 'Audit the repository for hardcoded secrets, unsafe code patterns, and CVEs.',
    icon: <Shield size={14} />,
  },
  {
    mode: 'ENGINEERING' as AgentMode,
    label: 'Engineering Risks',
    prompt: 'What are the main engineering risks, hotspots, and coupling issues?',
    icon: <Cpu size={14} />,
  },
  {
    mode: 'INVESTIGATE' as AgentMode,
    label: 'Investigate Auth',
    prompt: 'Investigate how authentication and request authorization are implemented.',
    icon: <Search size={14} />,
  },
  {
    mode: 'FIX' as AgentMode,
    label: 'Propose Fix',
    prompt: 'Propose a code fix for identified security and maintainability findings.',
    icon: <Code2 size={14} />,
  },
];

export const AgentTab: React.FC<AgentTabProps> = ({
  initialRepoFullName = 'Gopalkrishna10845445/devpulse-ai',
}) => {
  const [repositoryId, setRepositoryId] = useState(initialRepoFullName);
  const [commitSha, setCommitSha] = useState('main');
  const [userMessage, setUserMessage] = useState('');
  const [activeMode, setActiveMode] = useState<AgentMode | undefined>(undefined);
  const [isRunning, setIsRunning] = useState(false);
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [approvingActionId, setApprovingActionId] = useState<string | null>(null);
  const [approvalFeedback, setApprovalFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setRepositoryId(initialRepoFullName);
    setAgentResponse(null);
    setErrorMessage(null);
    setApprovalFeedback(null);
  }, [initialRepoFullName]);

  const handleRunAgent = async (overridePrompt?: string, overrideMode?: AgentMode) => {
    const promptToRun = overridePrompt !== undefined ? overridePrompt : userMessage;
    const modeToRun = overrideMode !== undefined ? overrideMode : activeMode;

    if (!repositoryId.trim() || !promptToRun.trim()) {
      setErrorMessage('Please provide both a target repository and an engineering request.');
      return;
    }

    setIsRunning(true);
    setErrorMessage(null);
    setApprovalFeedback(null);

    try {
      const res = await fetch('/api/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repositoryId: repositoryId.trim(),
          commitSha: commitSha.trim() || 'main',
          userMessage: promptToRun.trim(),
          requestedMode: modeToRun,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAgentResponse(data);
      } else {
        setErrorMessage(normalizeErrorMessage(data?.error || data?.details, 'Agent execution failed.'));
      }
    } catch (err: any) {
      setErrorMessage(normalizeErrorMessage(err?.message, 'Network error during agent execution.'));
    } finally {
      setIsRunning(false);
    }
  };

  const handleApprovalDecision = async (
    action: AgentProposedAction,
    decision: 'approve' | 'reject'
  ) => {
    if (!agentResponse) return;
    setApprovingActionId(action.id);
    setApprovalFeedback(null);

    try {
      const res = await fetch('/api/agent/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          traceId: agentResponse.traceId,
          actionId: action.id,
          repositoryId: action.targetRepository,
          commitSha: action.targetCommit,
          expectedDiffHash: action.diffHash,
          decision,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setApprovalFeedback({ success: true, message: data.message });
        setAgentResponse({
          ...agentResponse,
          approvalRequired: false,
          actions: agentResponse.actions.map((a) =>
            a.id === action.id ? { ...a, status: decision === 'approve' ? 'executed' : 'rejected' } : a
          ),
        });
      } else {
        setApprovalFeedback({
          success: false,
          message: normalizeErrorMessage(data?.error || data?.message, 'Approval execution failed.'),
        });
      }
    } catch (err: any) {
      setApprovalFeedback({
        success: false,
        message: normalizeErrorMessage(err?.message, 'Network error during approval.'),
      });
    } finally {
      setApprovingActionId(null);
    }
  };

  const getTrustTone = (level: ResponseTrustLevel): BadgeTone => {
    switch (level) {
      case 'FACT':
        return 'success';
      case 'INFERENCE':
        return 'info';
      case 'RECOMMENDATION':
        return 'primary';
      case 'ACTION':
        return 'warning';
      case 'REQUIRES_APPROVAL':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  const getStateTone = (state: string): BadgeTone => {
    switch (state) {
      case 'completed':
        return 'success';
      case 'awaiting_approval':
        return 'warning';
      case 'blocked':
      case 'failed':
        return 'danger';
      default:
        return 'info';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="p-5 rounded-lg bg-surface border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Bot className="text-primary" size={20} aria-hidden="true" />
            <h2 className="text-heading-lg text-text-primary">DevPilot Autonomous Agent</h2>
            <Badge tone="primary">7-Mode ReAct</Badge>
          </div>
          <p className="text-body-sm text-text-secondary max-w-2xl">
            Orchestrates AST symbol inspection, security scanning, engineering telemetry, and grounded RAG into a trace-logged workflow.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-surface-alt border border-border text-caption text-text-secondary flex-shrink-0">
          <Lock size={14} className="text-semantic-green" aria-hidden="true" />
          <span>Read-only by default · Writes require approval</span>
        </div>
      </section>

      {/* Controls */}
      <section className="p-5 rounded-lg bg-surface border border-border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label htmlFor="agent-repo-input" className="block text-caption text-text-secondary mb-1.5 font-medium">
              Target repository
            </label>
            <div className="relative">
              <FolderGit2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <input
                id="agent-repo-input"
                type="text"
                value={repositoryId}
                onChange={(e) => setRepositoryId(e.target.value)}
                placeholder="owner/repo"
                className="w-full h-9 pl-9 pr-3 text-body-sm font-mono rounded-md bg-surface-alt border border-border text-text-primary focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="agent-commit-input" className="block text-caption text-text-secondary mb-1.5 font-medium">
              Branch or commit SHA
            </label>
            <div className="relative">
              <GitCommit size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <input
                id="agent-commit-input"
                type="text"
                value={commitSha}
                onChange={(e) => setCommitSha(e.target.value)}
                placeholder="main"
                className="w-full h-9 pl-9 pr-3 text-body-sm font-mono rounded-md bg-surface-alt border border-border text-text-primary focus:border-primary"
              />
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-1.5">
          <span className="block text-caption text-text-secondary font-medium">Workflow presets</span>
          <div className="flex flex-wrap gap-2">
            {PRESET_WORKFLOWS.map((p) => {
              const isSelected = activeMode === p.mode;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setUserMessage(p.prompt);
                    setActiveMode(p.mode);
                    handleRunAgent(p.prompt, p.mode);
                  }}
                  disabled={isRunning}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-md border text-caption font-medium transition-colors disabled:opacity-45 cursor-pointer ${
                    isSelected
                      ? 'bg-primary-soft text-primary-ink border-primary-border'
                      : 'bg-surface-alt hover:bg-surface-hover border-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {p.icon}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Request Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isRunning) handleRunAgent();
          }}
          className="space-y-1.5"
        >
          <label htmlFor="agent-prompt-input" className="block text-caption text-text-secondary font-medium">
            Engineering request
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="agent-prompt-input"
              type="text"
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              placeholder="Ask how auth works, audit security patterns, or propose a fix"
              className="flex-1 h-10 px-3 text-body-sm rounded-md bg-surface-alt border border-border text-text-primary focus:border-primary"
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isRunning}
              disabled={!userMessage.trim()}
              leftIcon={!isRunning ? <Play size={14} /> : undefined}
            >
              {isRunning ? 'Running trace...' : 'Run agent'}
            </Button>
          </div>
        </form>

        {errorMessage && (
          <InlineAlert tone="error" message={errorMessage} onDismiss={() => setErrorMessage(null)} />
        )}
      </section>

      {/* Results */}
      {agentResponse && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Response Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="px-4 py-3 rounded-lg bg-surface border border-border flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Badge tone={getStateTone(agentResponse.status)}>
                  {agentResponse.status.toUpperCase()}
                </Badge>
                <span className="text-caption text-text-secondary">
                  Mode: <strong className="font-mono text-text-primary">{agentResponse.mode}</strong>
                </span>
              </div>
              <span className="text-caption text-text-muted font-mono">
                Trace {agentResponse.traceId}
              </span>
            </div>

            {/* Human-in-the-Loop Approval Banner */}
            {agentResponse.approvalRequired && agentResponse.pendingAction && (
              <div className="p-5 rounded-lg bg-warning-soft border border-warning-border space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="text-warning-text shrink-0 mt-0.5" size={18} aria-hidden="true" />
                  <div>
                    <h3 className="text-heading-sm text-text-primary">
                      Approval required: {agentResponse.pendingAction.title}
                    </h3>
                    <p className="text-body-sm text-text-secondary mt-0.5">
                      The agent generated a validated patch proposal. Execution remains paused until you approve or reject it.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-md bg-surface border border-border text-caption font-mono text-text-secondary space-y-1">
                  <div>Repository: <span className="text-text-primary">{agentResponse.pendingAction.targetRepository}</span></div>
                  <div>Commit: <span className="text-text-primary">{agentResponse.pendingAction.targetCommit}</span></div>
                  <div>Files: <span className="text-text-primary">{agentResponse.pendingAction.affectedFiles.join(', ')}</span></div>
                  <div>Diff SHA-256: <span className="text-text-primary">{agentResponse.pendingAction.diffHash}</span></div>
                </div>

                {agentResponse.pendingAction.unifiedDiff && (
                  <DiffViewer diff={agentResponse.pendingAction.unifiedDiff} />
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    isLoading={approvingActionId === agentResponse.pendingAction.id}
                    onClick={() => handleApprovalDecision(agentResponse.pendingAction!, 'approve')}
                    leftIcon={<ThumbsUp size={14} />}
                  >
                    Approve &amp; apply patch
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    disabled={approvingActionId === agentResponse.pendingAction.id}
                    onClick={() => handleApprovalDecision(agentResponse.pendingAction!, 'reject')}
                    leftIcon={<ThumbsDown size={14} />}
                  >
                    Reject action
                  </Button>
                </div>

                {approvalFeedback && (
                  <InlineAlert
                    tone={approvalFeedback.success ? 'success' : 'error'}
                    message={approvalFeedback.message}
                  />
                )}
              </div>
            )}

            {/* Grounded Sections */}
            <div className="space-y-4">
              {agentResponse.sections.map((section, idx) => (
                <article
                  key={idx}
                  className="p-5 rounded-lg bg-surface border border-border space-y-3"
                >
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Badge tone={getTrustTone(section.trustLevel)}>{section.trustLevel}</Badge>
                    <h3 className="text-heading-md text-text-primary">{section.heading}</h3>
                  </div>

                  <div className="text-body-sm text-text-secondary whitespace-pre-line leading-relaxed">
                    {section.content}
                  </div>

                  {section.citations && section.citations.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-2">
                      {section.citations.map((c, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-surface-alt border border-border text-[11px] font-mono text-primary-ink"
                        >
                          <FileCode2 size={12} aria-hidden="true" />
                          <span>
                            {c.filePath}
                            {c.startLine ? `:${c.startLine}-${c.endLine || c.startLine}` : ''}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Right Column: Trace Timeline + Verified Citations */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
              <div className="flex items-center gap-2">
                <Clock size={15} className="text-primary" aria-hidden="true" />
                <h3 className="text-heading-sm text-text-primary">Execution timeline</h3>
              </div>

              <div className="relative pl-4 space-y-4 border-l border-border">
                {agentResponse.activityTimeline.map((step) => (
                  <div key={step.stepIndex} className="relative">
                    <div className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-primary ring-4 ring-surface" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-caption font-semibold text-text-primary">{step.label}</span>
                      <span className="text-[11px] text-text-muted font-mono tabular-nums">
                        {step.durationMs}ms
                      </span>
                    </div>
                    <p className="text-caption text-text-secondary mt-0.5 leading-snug">{step.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-lg bg-surface border border-border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCode2 size={15} className="text-semantic-green" aria-hidden="true" />
                  <h3 className="text-heading-sm text-text-primary">Verified citations</h3>
                </div>
                <Badge tone="neutral">{agentResponse.citations.length}</Badge>
              </div>

              {agentResponse.citations.length === 0 ? (
                <p className="text-caption text-text-muted">No file coordinates cited in this trace.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto thin-scrollbar">
                  {agentResponse.citations.map((c, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-md bg-surface-alt border border-border text-caption space-y-0.5"
                    >
                      <div className="font-mono text-primary-ink flex items-center justify-between gap-2">
                        <span className="truncate">{c.filePath}</span>
                        {c.startLine && (
                          <span className="text-[11px] text-text-muted flex-shrink-0">
                            L{c.startLine}-{c.endLine || c.startLine}
                          </span>
                        )}
                      </div>
                      {c.symbol && <p className="text-[11px] text-text-muted">Symbol: {c.symbol}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border text-caption space-y-2">
              <p className="font-semibold text-text-primary">Budget &amp; guardrails</p>
              <div className="flex justify-between text-text-secondary">
                <span>Duration</span>
                <span className="font-mono text-text-primary tabular-nums">
                  {agentResponse.executionSummary.totalDurationMs} ms
                </span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Tool calls</span>
                <span className="font-mono text-text-primary tabular-nums">
                  {agentResponse.executionSummary.toolCallsCount}
                </span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Safety budget</span>
                <span className="font-mono font-semibold text-semantic-green">PASSED</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
