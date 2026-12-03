'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  Cpu,
  Database,
  GitPullRequest,
  Github,
  Key,
  Lock,
  LogOut,
  RefreshCw,
  Shield,
  Sliders,
  Terminal,
  User,
  Zap,
} from 'lucide-react';
import { useSession } from '@/lib/auth/useSession';
import { Badge, Button, InlineAlert } from './ui/Primitives';

interface HealthData {
  status: 'healthy' | 'degraded' | 'unhealthy';
  service: string;
  version: string;
  uptimeSeconds: number;
  environment: string;
  timestamp: string;
  dependencies: {
    githubApi: {
      configured: boolean;
      mode: string;
    };
    aiEngine: {
      configured: boolean;
      provider: string;
    };
    webhooks: {
      configured: boolean;
      signatureVerification: string;
    };
    database?: {
      configured: boolean;
      mode: string;
    };
    redis?: {
      configured: boolean;
      mode: string;
    };
    vectorStore: {
      isLoaded: boolean;
      cachedRepositories: number;
    };
    jobManager: {
      activeJobs: number;
      totalCompletedJobs: number;
    };
  };
}

interface WorkspacePreferences {
  defaultRepo: string;
  autoPollWebhooks: boolean;
  notifyCriticalSecurity: boolean;
  notifyFailedJobs: boolean;
  requireDiffConfirm: boolean;
}

const PREF_STORAGE_KEY = 'devpulse_workspace_prefs_v1';

const DEFAULT_PREFS: WorkspacePreferences = {
  defaultRepo: 'Gopalkrishna10845445/devpulse-ai',
  autoPollWebhooks: true,
  notifyCriticalSecurity: true,
  notifyFailedJobs: true,
  requireDiffConfirm: true,
};

export const SettingsTab: React.FC = () => {
  const { user, authenticated, loading: sessionLoading, logout } = useSession();
  const [health, setHealth] = useState<HealthData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const [prefs, setPrefs] = useState<WorkspacePreferences>(DEFAULT_PREFS);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREF_STORAGE_KEY);
      if (raw) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const fetchHealthStatus = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error(`Health endpoint returned status ${res.status}`);
      const data = (await res.json()) as HealthData;
      setHealth(data);
      setLastRefreshed(new Date());
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch live health metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHealthStatus();
  }, []);

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(prefs));
      setPrefsSaved(true);
      setTimeout(() => setPrefsSaved(false), 2500);
    } catch {
      setError('Unable to persist workspace preferences in browser storage.');
    }
  };

  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-heading-xl text-text-primary">Settings &amp; System Configuration</h1>
          <p className="text-body-sm text-text-secondary mt-1">
            Manage account session, workspace defaults, GitHub integrations, notification signals, and agent safety boundaries.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastRefreshed && (
            <span className="text-caption font-mono text-text-muted hidden sm:inline">
              Checked {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="outline"
            size="md"
            onClick={fetchHealthStatus}
            isLoading={isLoading}
            leftIcon={!isLoading ? <RefreshCw size={14} /> : undefined}
          >
            Refresh probes
          </Button>
        </div>
      </div>

      {error && <InlineAlert tone="error" message={error} onDismiss={() => setError(null)} />}
      {prefsSaved && (
        <InlineAlert tone="success" message="Workspace preferences saved locally." />
      )}

      {/* Account & Profile Section */}
      <section className="p-5 rounded-lg bg-surface border border-border space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <User size={16} className="text-primary" aria-hidden="true" />
            <h3 className="text-heading-sm text-text-primary">Profile &amp; Authentication</h3>
          </div>
          {authenticated ? (
            <Badge tone="success">Session active</Badge>
          ) : (
            <Badge tone="neutral">Unauthenticated</Badge>
          )}
        </div>

        {sessionLoading ? (
          <p className="text-body-sm text-text-muted">Checking active session...</p>
        ) : authenticated && user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-surface-alt border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                {user.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName || user.githubLogin}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono font-semibold text-body-md text-text-primary">
                    {((user.displayName || user.githubLogin || 'U')[0] || 'U').toUpperCase()}
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                <p className="text-body-md font-semibold text-text-primary">
                  {user.displayName || user.githubLogin}
                </p>
                <p className="text-caption font-mono text-text-muted">
                  @{user.githubLogin} {user.email ? `· ${user.email}` : ''} · Role {user.role}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-border text-caption font-medium text-text-primary hover:bg-surface-alt transition-colors"
              >
                Auth details
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                leftIcon={<LogOut size={13} />}
              >
                Sign out
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-body-sm text-text-secondary">
              Connect a GitHub account via OAuth 2.0 to access private repositories and personalized repository listings.
            </p>
            <a
              href="/api/auth/github"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-white hover:bg-primary-hover text-body-sm font-medium transition-colors flex-shrink-0"
            >
              <Github size={15} />
              <span>Sign in with GitHub</span>
            </a>
          </div>
        )}
      </section>

      {/* Workspace & Notification Preferences */}
      <form onSubmit={handleSavePrefs} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Sliders size={16} className="text-primary" aria-hidden="true" />
            <h3 className="text-heading-sm text-text-primary">Workspace Preferences</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="pref-default-repo" className="block text-caption font-medium text-text-secondary mb-1.5">
                Default workspace repository
              </label>
              <input
                id="pref-default-repo"
                type="text"
                value={prefs.defaultRepo}
                onChange={(e) => setPrefs((p) => ({ ...p, defaultRepo: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-surface-alt border border-border text-caption font-mono text-text-primary focus:border-primary"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={prefs.requireDiffConfirm}
                onChange={(e) => setPrefs((p) => ({ ...p, requireDiffConfirm: e.target.checked }))}
                className="mt-1 rounded border-border text-primary"
              />
              <span className="text-body-sm text-text-secondary">
                Require explicit diff hash verification checkbox before applying AI code patches.
              </span>
            </label>
          </div>
        </section>

        <section className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Bell size={16} className="text-primary" aria-hidden="true" />
            <h3 className="text-heading-sm text-text-primary">Notifications &amp; Polling</h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.autoPollWebhooks}
                onChange={(e) => setPrefs((p) => ({ ...p, autoPollWebhooks: e.target.checked }))}
                className="mt-1 rounded border-border text-primary"
              />
              <span className="text-body-sm text-text-secondary">
                Auto-refresh webhook delivery stream when Events tab is visible.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.notifyCriticalSecurity}
                onChange={(e) => setPrefs((p) => ({ ...p, notifyCriticalSecurity: e.target.checked }))}
                className="mt-1 rounded border-border text-primary"
              />
              <span className="text-body-sm text-text-secondary">
                Highlight critical &amp; high security findings in TopBar system signals.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.notifyFailedJobs}
                onChange={(e) => setPrefs((p) => ({ ...p, notifyFailedJobs: e.target.checked }))}
                className="mt-1 rounded border-border text-primary"
              />
              <span className="text-body-sm text-text-secondary">
                Flag failed BullMQ / webhook pipeline jobs for manual retry.
              </span>
            </label>
          </div>
        </section>

        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" variant="primary" size="md">
            Save workspace preferences
          </Button>
        </div>
      </form>

      {/* Live Integrations & System Infrastructure */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Key size={15} className="text-text-primary" aria-hidden="true" />
              <h3 className="text-heading-sm text-text-primary">GitHub REST API</h3>
            </div>
            {health?.dependencies.githubApi.configured ? (
              <Badge tone="success">Authenticated</Badge>
            ) : (
              <Badge tone="warning">Public quota</Badge>
            )}
          </div>

          <div className="space-y-2 text-body-sm">
            <div className="flex justify-between py-1 border-b border-border/60">
              <span className="text-text-secondary">Rate limit tier</span>
              <span className="font-mono text-text-primary">
                {health?.dependencies.githubApi.mode || 'Detecting...'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-text-secondary">Server env key</span>
              <span className="font-mono text-text-muted">GITHUB_TOKEN</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Cpu size={15} className="text-text-primary" aria-hidden="true" />
              <h3 className="text-heading-sm text-text-primary">AI Engine &amp; Grounding</h3>
            </div>
            {health?.dependencies.aiEngine.configured ? (
              <Badge tone="success">Live model</Badge>
            ) : (
              <Badge tone="neutral">Deterministic baseline</Badge>
            )}
          </div>

          <div className="space-y-2 text-body-sm">
            <div className="flex justify-between py-1 border-b border-border/60">
              <span className="text-text-secondary">Active provider</span>
              <span className="font-mono text-text-primary">
                {health?.dependencies.aiEngine.provider || 'deterministic-fallback'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-text-secondary">Citation verification</span>
              <span className="font-mono text-semantic-green">Enforced</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-text-primary" aria-hidden="true" />
              <h3 className="text-heading-sm text-text-primary">Webhooks &amp; Queue</h3>
            </div>
            {health?.dependencies.webhooks.configured ? (
              <Badge tone="success">HMAC-SHA256</Badge>
            ) : (
              <Badge tone="neutral">Secret unset</Badge>
            )}
          </div>

          <div className="space-y-2 text-body-sm">
            <div className="flex justify-between py-1 border-b border-border/60">
              <span className="text-text-secondary">Redis / BullMQ</span>
              <span className="font-mono text-text-primary">
                {health?.dependencies.redis?.mode || 'in-memory-fallback'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-text-secondary">Pipeline jobs</span>
              <span className="font-mono text-text-primary tabular-nums">
                {health?.dependencies.jobManager.activeJobs ?? 0} active ·{' '}
                {health?.dependencies.jobManager.totalCompletedJobs ?? 0} completed
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Database size={15} className="text-text-primary" aria-hidden="true" />
              <h3 className="text-heading-sm text-text-primary">Database &amp; Vector Index</h3>
            </div>
            <Badge tone="success">
              {health?.dependencies.database?.configured ? 'PostgreSQL + pgvector' : 'In-memory fallback'}
            </Badge>
          </div>

          <div className="space-y-2 text-body-sm">
            <div className="flex justify-between py-1 border-b border-border/60">
              <span className="text-text-secondary">Traversal bounds</span>
              <span className="font-mono text-text-primary">2,000 files · 256 KB max</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-text-secondary">AST languages</span>
              <span className="font-mono text-text-primary">TS, JS, Python, Go</span>
            </div>
          </div>
        </div>
      </div>

      {/* Security Guardrails */}
      <section className="p-5 rounded-lg bg-surface border border-border space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Shield size={16} className="text-primary" aria-hidden="true" />
          <div>
            <h3 className="text-heading-sm text-text-primary">Security &amp; Agent Guardrails</h3>
            <p className="text-caption text-text-muted">
              Enforced across all ReAct planning loops, API route handlers, and RAG retrieval pipelines.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              title: 'Read-only default',
              desc: 'Write operations require human confirmation.',
              icon: <Lock size={13} className="text-semantic-green" />,
            },
            {
              title: 'Execution budget',
              desc: 'Max 8 steps, 10 tool calls, 30s timeout.',
              icon: <Terminal size={13} className="text-text-secondary" />,
            },
            {
              title: 'Stale SHA guard',
              desc: 'Invalidates patches if base commit advances.',
              icon: <GitPullRequest size={13} className="text-text-secondary" />,
            },
            {
              title: 'Secret redaction',
              desc: 'Zero-leak masking across logs and responses.',
              icon: <Lock size={13} className="text-semantic-green" />,
            },
            {
              title: 'Prompt fencing',
              desc: 'Untrusted repository text isolated via XML boundaries.',
              icon: <Shield size={13} className="text-semantic-green" />,
            },
            {
              title: 'Command allowlist',
              desc: 'Restricted to validation commands (tsc, vitest, lint).',
              icon: <CheckCircle2 size={13} className="text-text-secondary" />,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-3.5 rounded-md bg-surface-alt border border-border space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-caption font-semibold text-text-primary">{item.title}</span>
                {item.icon}
              </div>
              <p className="text-caption text-text-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Runtime Strip */}
      <div className="p-4 rounded-lg bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-caption font-mono text-text-muted">
        <span>
          {health?.service || 'devpulse-ai'} v{health?.version || '1.0.0'} ·{' '}
          {health?.environment || 'development'}
        </span>
        <span>Uptime: {health ? formatUptime(health.uptimeSeconds) : '—'}</span>
      </div>
    </div>
  );
};
